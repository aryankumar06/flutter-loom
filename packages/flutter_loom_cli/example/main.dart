import 'dart:io';

import 'package:flutter_loom_cli/flutter_loom_cli.dart';

/// Demonstrates querying the Flutter Loom registry and running a dry-run install.
Future<void> main(List<String> args) async {
  final config = CliConfig.resolve(
    cliRegistry: args.isNotEmpty ? args.first : null,
  );
  final client = RegistryClient(baseUri: config.registryUri);

  try {
    final index = await client.fetchRegistryIndex();
    stdout.writeln('Components available: ${index.componentCount}');
    for (final item in index.items) {
      stdout.writeln('- ${item.slug}@${item.latestVersion}: ${item.summary}');
    }
  } finally {
    client.close();
  }
}
