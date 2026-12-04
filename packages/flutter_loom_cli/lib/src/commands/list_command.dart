import 'package:args/command_runner.dart';

import '../cli_runner.dart';
import '../output/console.dart';

/// Lists available components from the Flutter Loom registry.
class ListCommand extends Command<int> {
  /// Creates a `list` command instance.
  ListCommand({
    required this.console,
    required this.configResolver,
    required this.clientFactory,
  }) {
    argParser.addOption(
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
  String get name => 'list';

  @override
  String get description =>
      'List available components from the Flutter Loom registry.';

  @override
  Future<int> run() async {
    final globalRegistry = globalResults?.option('registry');
    final commandRegistry = argResults?.option('registry');
    final config = configResolver(
      cliRegistry: commandRegistry ?? globalRegistry,
    );

    final client = clientFactory(config);
    try {
      final index = await client.fetchRegistryIndex();
      console.header(
        'Flutter Loom Registry (${index.componentCount} component${index.componentCount == 1 ? '' : 's'})',
      );
      console.info('Source: ${config.registryUri}');
      console.writeln('');

      if (index.items.isEmpty) {
        console.info('No components published yet.');
        return 0;
      }

      for (final item in index.items) {
        final categoryLabel = [
          ...item.categories,
          if (item.subcategory != null) item.subcategory!,
        ].join(' -> ');

        console.info('${item.name} (${item.slug}) · v${item.latestVersion}');
        console.info('  ${item.summary}');
        console.info('  Categories: $categoryLabel');
        console.info('  Platforms: ${item.platforms.join(', ')}');
        console.writeln('');
      }
      return 0;
    } finally {
      client.close();
    }
  }
}
