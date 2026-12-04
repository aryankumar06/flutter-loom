import 'dart:io';

import 'package:args/command_runner.dart';

import '../cli_runner.dart';
import '../installer/component_installer.dart';
import '../output/console.dart';

/// Downloads, verifies, and installs a component into the local Flutter project.
class AddCommand extends Command<int> {
  /// Creates an `add` command instance.
  AddCommand({
    required this.console,
    required this.configResolver,
    required this.clientFactory,
    this.workingDirectory,
    this.pubGetRunner,
  }) {
    argParser
      ..addOption(
        'version',
        abbr: 'v',
        help:
            'Install a specific semantic version instead of the latest stable release.',
      )
      ..addFlag(
        'dry-run',
        negatable: false,
        help:
            'Preview files and pubspec changes without modifying the project.',
      )
      ..addFlag(
        'force',
        abbr: 'f',
        negatable: false,
        help: 'Overwrite existing files without prompting.',
      )
      ..addFlag(
        'no-pub-get',
        negatable: false,
        help: 'Skip running `flutter pub get` after updating pubspec.yaml.',
      )
      ..addOption(
        'registry',
        help: 'Override registry base URL (e.g. http://localhost:3000/r).',
      );
  }

  /// Terminal output and prompt helper.
  final Console console;

  /// Callback used to resolve [CliConfig] for this command invocation.
  final ConfigResolver configResolver;

  /// Factory used to build a [RegistryClient] from resolved config.
  final RegistryClientFactory clientFactory;

  /// Optional working directory override for test and programmatic runs.
  final String? workingDirectory;

  /// Optional callback overriding `flutter pub get` subprocess execution.
  final PubGetRunner? pubGetRunner;

  @override
  String get name => 'add';

  @override
  String get description =>
      'Install a component from the Flutter Loom registry into this Flutter project.';

  @override
  String get invocation => 'flutter_loom add <component-slug> [options]';

  @override
  Future<int> run() async {
    final rest = argResults?.rest ?? const <String>[];
    if (rest.isEmpty) {
      usageException(
          'Missing component slug. Usage: flutter_loom add <component-slug>');
    }
    if (rest.length > 1) {
      usageException('Too many arguments: expected a single component slug.');
    }

    final slug = rest.first.trim();
    final results = argResults!;
    final requestedVersion = results.option('version');
    final dryRun = results.flag('dry-run');
    final force = results.flag('force');
    final noPubGet = results.flag('no-pub-get');
    final commandRegistry = results.option('registry');
    final globalRegistry = globalResults?.option('registry');

    final cwd = workingDirectory ?? Directory.current.path;
    final config = configResolver(
      cliRegistry: commandRegistry ?? globalRegistry,
      workingDirectory: cwd,
    );

    final client = clientFactory(config);
    try {
      final installer = ComponentInstaller(
        client: client,
        console: console,
        pubGetRunner: pubGetRunner,
      );
      await installer.install(
        slug: slug,
        projectDirectory: cwd,
        requestedVersion: requestedVersion,
        dryRun: dryRun,
        force: force,
        runPubGet: !noPubGet,
      );
      return 0;
    } finally {
      client.close();
    }
  }
}
