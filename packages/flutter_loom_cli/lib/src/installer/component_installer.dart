import 'dart:io';
import 'dart:typed_data';

import '../output/console.dart';
import '../project/flutter_project.dart';
import '../registry/registry_client.dart';
import '../registry/registry_models.dart';
import '../registry/registry_resolver.dart';
import '../security/checksum_verifier.dart';
import 'file_manager.dart';
import 'pubspec_manager.dart';

/// Callback executed to run `flutter pub get` inside [workingDirectory].
typedef PubGetRunner = Future<ProcessResult> Function(String workingDirectory);

/// Exception thrown when running `flutter pub get` exits with a non-zero code.
class PubGetFailedException implements Exception {
  /// Creates a `pub get` failure exception with [exitCode] and process [output].
  PubGetFailedException(this.exitCode, this.output);

  /// Process exit code returned by `flutter pub get`.
  final int exitCode;

  /// Combined standard output and error produced by `flutter pub get`.
  final String output;

  @override
  String toString() =>
      'flutter pub get failed with exit code $exitCode${output.trim().isNotEmpty ? ':\n$output' : '.'}';
}

/// Exception thrown when an interactive user declines overwriting existing files.
class InstallationCanceledException implements Exception {
  /// Creates a cancellation exception with [reason].
  InstallationCanceledException(this.reason);

  /// Explanation of why installation stopped.
  final String reason;

  @override
  String toString() => reason;
}

/// Result summary returned after installing or dry-running a component.
class InstallReport {
  /// Creates an [InstallReport].
  const InstallReport({
    required this.manifest,
    required this.createdFiles,
    required this.updatedFiles,
    required this.pubspecSummary,
    required this.dryRun,
    required this.ranPubGet,
  });

  /// Resolved component version manifest used for installation.
  final ComponentManifest manifest;

  /// Project-relative paths created (or planned during a dry run).
  final List<String> createdFiles;

  /// Project-relative paths overwritten (or planned during a dry run).
  final List<String> updatedFiles;

  /// Summary of `pubspec.yaml` dependency, asset, shader, and font updates.
  final PubspecUpdateSummary pubspecSummary;

  /// Whether installation ran in `--dry-run` mode without modifying files.
  final bool dryRun;

  /// Whether `flutter pub get` was executed after updating `pubspec.yaml`.
  final bool ranPubGet;
}

/// Orchestrates component resolution, compatibility checks, verified downloads, and installation.
class ComponentInstaller {
  /// Creates a [ComponentInstaller].
  ComponentInstaller({
    required this.client,
    required this.console,
    this.fileManager = const FileManager(),
    this.pubspecManager = const PubspecManager(),
    PubGetRunner? pubGetRunner,
  }) : _pubGetRunner = pubGetRunner ?? _defaultFlutterPubGet;

  /// Registry HTTP client used to fetch manifests and component files.
  final RegistryClient client;

  /// Terminal output and confirmation handler.
  final Console console;

  /// Atomic file writer used inside target Flutter projects.
  final FileManager fileManager;

  /// YAML updater used to merge dependencies, assets, shaders, and fonts.
  final PubspecManager pubspecManager;
  final PubGetRunner _pubGetRunner;

  /// Resolves, verifies, and installs component [slug] into [projectDirectory].
  ///
  /// When [dryRun] is `true`, validates compatibility and plans file writes
  /// without touching disk. When [force] is `true`, overwrites existing files
  /// without prompting.
  Future<InstallReport> install({
    required String slug,
    required String projectDirectory,
    String? requestedVersion,
    bool dryRun = false,
    bool force = false,
    bool runPubGet = true,
  }) async {
    final resolver = RegistryResolver(client);

    console.header('Flutter Loom');
    console.writeln('');

    // Pre-check Flutter project before hitting the network if possible.
    final project = FlutterProject.load(projectDirectory);

    console.step(1, 5, 'Resolving registry manifest');
    final manifest = await resolver.resolveManifest(
      slug: slug,
      requestedVersion: requestedVersion,
    );
    console.info('Installing: ${manifest.name}');
    console.info('Version: ${manifest.version}');

    final installables = manifest.installableFiles;
    if (installables.isEmpty) {
      throw RegistryFormatException(
        'Component "${manifest.slug}@${manifest.version}" declares no installable files.',
      );
    }

    console.step(2, 5, 'Checking Flutter compatibility');
    project.verifyCompatibility(manifest.requirements);
    final pubspecSummary = pubspecManager.planUpdates(
      pubspecFile: project.pubspecFile,
      existingDependencies: project.dependencies,
      existingDevDependencies: project.devDependencies,
      manifest: manifest,
    );

    console.step(3, 5, 'Downloading component files');
    final downloadedBytesByTarget = <String, Uint8List>{};
    for (final file in installables) {
      downloadedBytesByTarget[file.target] =
          await client.downloadFileBytes(file.url);
    }

    console.step(4, 5, 'Verifying SHA-256 checksums');
    for (final file in installables) {
      ChecksumVerifier.verifyBytes(
        targetPath: file.target,
        bytes: downloadedBytesByTarget[file.target]!,
        expectedSha256: file.sha256,
      );
    }

    final plannedWrites = fileManager.planWrites(
      projectRoot: project.rootDir,
      bytesByTarget: downloadedBytesByTarget,
    );

    final conflicts = plannedWrites
        .where((p) => p.alreadyExists)
        .map((p) => p.relativeTarget)
        .toList();

    var overwriteAllowed = force;
    if (conflicts.isNotEmpty && !force && !dryRun) {
      if (!console.isInteractive) {
        throw FileConflictException(conflicts);
      }
      final confirmed = console.confirm(
        'File(s) already exist (${conflicts.join(', ')}). Overwrite?',
      );
      if (!confirmed) {
        throw InstallationCanceledException('Installation canceled by user.');
      }
      overwriteAllowed = true;
    }

    console.step(
      5,
      5,
      dryRun
          ? 'Previewing installation (--dry-run)'
          : 'Installing files and dependencies',
    );

    if (dryRun) {
      final wouldCreate = plannedWrites
          .where((p) => !p.alreadyExists)
          .map((p) => p.relativeTarget)
          .toList();
      final wouldUpdate = plannedWrites
          .where((p) => p.alreadyExists)
          .map((p) => p.relativeTarget)
          .toList();

      _printSummary(
        manifest: manifest,
        created: wouldCreate,
        updated: wouldUpdate,
        pubspecSummary: pubspecSummary,
        dryRun: true,
        ranPubGet: false,
      );

      return InstallReport(
        manifest: manifest,
        createdFiles: wouldCreate,
        updatedFiles: wouldUpdate,
        pubspecSummary: pubspecSummary,
        dryRun: true,
        ranPubGet: false,
      );
    }

    final fileTx = fileManager.applyWrites(
      projectRoot: project.rootDir,
      plans: plannedWrites,
      overwriteExisting: overwriteAllowed,
    );

    PubspecBackup? pubspecBackup;
    var ranPubGetSuccessfully = false;

    try {
      pubspecBackup = pubspecManager.applyUpdates(
        pubspecFile: project.pubspecFile,
        summary: pubspecSummary,
        manifest: manifest,
      );

      final shouldRunPubGet = runPubGet && pubspecSummary.hasPendingPubGet;
      if (shouldRunPubGet) {
        final result = await _pubGetRunner(project.rootDir);
        if (result.exitCode != 0) {
          throw PubGetFailedException(
            result.exitCode,
            '${result.stdout}\n${result.stderr}',
          );
        }
        ranPubGetSuccessfully = true;
      }
    } catch (_) {
      pubspecBackup?.restore();
      fileTx.rollback();
      rethrow;
    }

    _printSummary(
      manifest: manifest,
      created: fileTx.createdTargets,
      updated: fileTx.updatedTargets,
      pubspecSummary: pubspecSummary,
      dryRun: false,
      ranPubGet: ranPubGetSuccessfully,
    );

    return InstallReport(
      manifest: manifest,
      createdFiles: fileTx.createdTargets,
      updatedFiles: fileTx.updatedTargets,
      pubspecSummary: pubspecSummary,
      dryRun: false,
      ranPubGet: ranPubGetSuccessfully,
    );
  }

  void _printSummary({
    required ComponentManifest manifest,
    required List<String> created,
    required List<String> updated,
    required PubspecUpdateSummary pubspecSummary,
    required bool dryRun,
    required bool ranPubGet,
  }) {
    console.writeln('');
    console.success(dryRun
        ? 'Dry-run complete (no files modified).'
        : 'Installation successful!');
    console.writeln('');

    if (created.isNotEmpty) {
      console.info(dryRun ? 'Files that would be created:' : 'Files created:');
      for (final file in created) {
        console.info('  $file');
      }
    }
    if (updated.isNotEmpty) {
      console.info(
          dryRun ? 'Files that would be overwritten:' : 'Files overwritten:');
      for (final file in updated) {
        console.info('  $file');
      }
    }

    if (pubspecSummary.addedDependencies.isNotEmpty ||
        pubspecSummary.addedDevDependencies.isNotEmpty) {
      console.writeln('');
      console.info(dryRun
          ? 'Dependencies that would be added:'
          : 'Dependencies updated:');
      for (final entry in pubspecSummary.addedDependencies.entries) {
        console.info('  ${entry.key}: ${entry.value}');
      }
      for (final entry in pubspecSummary.addedDevDependencies.entries) {
        console.info('  dev ${entry.key}: ${entry.value}');
      }
      if (ranPubGet) {
        console.info('  flutter pub get');
      }
    }

    if (pubspecSummary.addedAssets.isNotEmpty ||
        pubspecSummary.addedShaders.isNotEmpty ||
        pubspecSummary.addedFonts.isNotEmpty) {
      console.writeln('');
      console.info(dryRun
          ? 'Pubspec resources that would be added:'
          : 'Pubspec resources updated:');
      for (final asset in pubspecSummary.addedAssets) {
        console.info('  asset: $asset');
      }
      for (final shader in pubspecSummary.addedShaders) {
        console.info('  shader: $shader');
      }
      for (final font in pubspecSummary.addedFonts) {
        console.info('  font: $font');
      }
    }

    if (manifest.installNotes != null && manifest.installNotes!.isNotEmpty) {
      console.writeln('');
      console.info('Notes: ${manifest.installNotes}');
    }

    console.writeln('');
    console.success(
      dryRun
          ? 'Dry-run finished cleanly.'
          : 'Component installed successfully.',
    );
  }

  static Future<ProcessResult> _defaultFlutterPubGet(String workingDirectory) {
    return Process.run(
      'flutter',
      ['pub', 'get'],
      workingDirectory: workingDirectory,
      runInShell: Platform.isWindows,
    );
  }
}

extension on PubspecUpdateSummary {
  bool get hasPendingPubGet =>
      addedDependencies.isNotEmpty ||
      addedDevDependencies.isNotEmpty ||
      addedAssets.isNotEmpty ||
      addedShaders.isNotEmpty ||
      addedFonts.isNotEmpty;
}
