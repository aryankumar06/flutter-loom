import 'dart:io';

import 'package:flutter_loom_cli/flutter_loom_cli.dart';
import 'package:test/test.dart';

import '../fixtures/test_registry_server.dart';

void main() {
  late TestRegistryServer server;

  setUp(() async {
    server = await TestRegistryServer.start();
    server.registerComponent(
      slug: 'inbox-screen',
      name: 'Inbox Screen',
      version: '1.0.0',
      files: [
        {
          'source': 'files/component.dart',
          'target': 'lib/screens/inbox_screen/component.dart',
          'type': 'dart',
          'installable': true,
        },
      ],
      fileContents: {
        'files/component.dart': 'class InboxScreen {}',
      },
    );
  });

  tearDown(() async {
    await server.close();
  });

  group('RegistryClient & RegistryResolver', () {
    test(
        'fetches global index, looks up component, and resolves latest & explicit versions',
        () async {
      final client = RegistryClient(baseUri: server.baseUri);
      final resolver = RegistryResolver(client);

      final index = await client.fetchRegistryIndex();
      expect(index.componentCount, 1);
      expect(index.items.single.slug, 'inbox-screen');

      final resolvedLatest =
          await resolver.resolveManifest(slug: 'inbox-screen');
      expect(resolvedLatest.version, '1.0.0');
      expect(resolvedLatest.installableFiles.single.target,
          'lib/screens/inbox_screen/component.dart');

      server.registerComponent(
        slug: 'inbox-screen',
        name: 'Inbox Screen',
        version: '1.1.0',
        setAsLatest: false,
        files: [
          {
            'source': 'files/component.dart',
            'target': 'lib/screens/inbox_screen/component.dart',
            'type': 'dart',
            'installable': true,
          },
        ],
        fileContents: {
          'files/component.dart': 'class InboxScreenV110 {}',
        },
      );

      final resolvedExplicit = await resolver.resolveManifest(
        slug: 'inbox-screen',
        requestedVersion: '1.1.0',
      );
      expect(resolvedExplicit.version, '1.1.0');
      client.close();
    });

    test('throws ComponentNotFoundException on missing component 404',
        () async {
      final client = RegistryClient(baseUri: server.baseUri);
      expect(
        () => client.fetchLatestManifest('does-not-exist'),
        throwsA(isA<ComponentNotFoundException>()),
      );
      client.close();
    });

    test('throws VersionNotFoundException on missing version 404', () async {
      final client = RegistryClient(baseUri: server.baseUri);
      expect(
        () => client.fetchVersionManifest('inbox-screen', '9.9.9'),
        throwsA(isA<VersionNotFoundException>()),
      );
      client.close();
    });

    test('throws RegistryFormatException on malformed JSON', () async {
      server.setRoute(
          '/r/registry.json', RouteResponse.text('{not-valid-json'));
      final client = RegistryClient(baseUri: server.baseUri);
      expect(
        () => client.fetchRegistryIndex(),
        throwsA(isA<RegistryFormatException>()),
      );
      client.close();
    });

    test('throws RegistryHttpException on HTTP 500 error', () async {
      server.setRoute('/r/registry.json',
          RouteResponse.text('Server Error', statusCode: 500));
      final client = RegistryClient(baseUri: server.baseUri);
      expect(
        () => client.fetchRegistryIndex(),
        throwsA(isA<RegistryHttpException>()),
      );
      client.close();
    });

    test('resolves CLI configuration precedence cleanly', () {
      final tempDir = Directory.systemTemp.createTempSync('loom_cfg_');
      try {
        File('${tempDir.path}/.flutter_loom.json').writeAsStringSync(
          '{"registryUrl": "https://config-file.example/r"}',
        );

        final fromFile = CliConfig.resolve(
          workingDirectory: tempDir.path,
          environment: const {},
        );
        expect(
            fromFile.registryUri.toString(), 'https://config-file.example/r');

        final fromEnv = CliConfig.resolve(
          workingDirectory: tempDir.path,
          environment: const {registryEnvVar: 'https://env.example/r'},
        );
        expect(fromEnv.registryUri.toString(), 'https://env.example/r');

        final fromFlag = CliConfig.resolve(
          cliRegistry: 'http://localhost:3000/r/',
          workingDirectory: tempDir.path,
          environment: const {registryEnvVar: 'https://env.example/r'},
        );
        expect(fromFlag.registryUri.toString(), 'http://localhost:3000/r');
      } finally {
        tempDir.deleteSync(recursive: true);
      }
    });
  });
}
