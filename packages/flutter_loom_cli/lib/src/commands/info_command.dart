import 'package:args/command_runner.dart';

import '../cli_runner.dart';
import '../output/console.dart';
import '../registry/registry_resolver.dart';

/// Displays complete manifest metadata for a single component.
class InfoCommand extends Command<int> {
  /// Creates an `info` command instance.
  InfoCommand({
    required this.console,
    required this.configResolver,
    required this.clientFactory,
  }) {
    argParser
      ..addOption(
        'version',
        abbr: 'v',
        help:
            'Inspect a specific semantic version instead of the latest stable release.',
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

  @override
  String get name => 'info';

  @override
  String get description =>
      'Show detailed metadata for a Flutter Loom component.';

  @override
  String get invocation => 'flutter_loom info <component-slug> [options]';

  @override
  Future<int> run() async {
    final rest = argResults?.rest ?? const <String>[];
    if (rest.isEmpty) {
      usageException(
          'Missing component slug. Usage: flutter_loom info <component-slug>');
    }
    if (rest.length > 1) {
      usageException('Too many arguments: expected a single component slug.');
    }

    final slug = rest.first.trim();
    final requestedVersion = argResults?.option('version');
    final globalRegistry = globalResults?.option('registry');
    final commandRegistry = argResults?.option('registry');

    final config = configResolver(
      cliRegistry: commandRegistry ?? globalRegistry,
    );

    final client = clientFactory(config);
    try {
      final resolver = RegistryResolver(client);
      final manifest = await resolver.resolveManifest(
        slug: slug,
        requestedVersion: requestedVersion,
      );

      final resolvedManifestUri =
          client.endpointFor(manifest.versionManifestUrl);
      console.header('${manifest.name} (${manifest.slug})');
      console.info(manifest.description);
      console.writeln('');
      console.info(
          'Version: ${manifest.version} (latest: ${manifest.latestVersion})');
      console
          .info('Author: ${manifest.author.name} (@${manifest.author.github})');
      console.info('License: ${manifest.license}');
      console.info(
        'Requirements: Flutter ${manifest.requirements.flutter}, Dart ${manifest.requirements.dart}',
      );
      console.info('Platforms: ${manifest.platforms.join(', ')}');
      console.info('Registry URL: $resolvedManifestUri');
      console.writeln('');

      console.info('Dependencies:');
      if (manifest.dependencies.isEmpty) {
        console.info('  None (Flutter SDK only)');
      } else {
        for (final dep in manifest.dependencies.entries) {
          console.info('  ${dep.key}: ${dep.value}');
        }
      }

      console.writeln('');
      console.info('Files:');
      for (final file in manifest.files) {
        final modeTag = file.installable ? 'installable' : 'preview/reference';
        console
            .info('  ${file.target} (${file.type}, $modeTag) -> ${file.url}');
      }

      console.writeln('');
      console.info('Assets:');
      if (manifest.pubspec.assets.isEmpty) {
        console.info('  None');
      } else {
        for (final asset in manifest.pubspec.assets) {
          console.info('  $asset');
        }
      }

      console.info('Shaders:');
      if (manifest.pubspec.shaders.isEmpty) {
        console.info('  None');
      } else {
        for (final shader in manifest.pubspec.shaders) {
          console.info('  $shader');
        }
      }

      console.info('Fonts:');
      if (manifest.pubspec.fonts.isEmpty) {
        console.info('  None');
      } else {
        for (final family in manifest.pubspec.fonts) {
          final assetsList = family.fonts.map((f) => f.asset).join(', ');
          console.info('  ${family.family}: $assetsList');
        }
      }

      return 0;
    } finally {
      client.close();
    }
  }
}
