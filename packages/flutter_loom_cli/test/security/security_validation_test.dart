import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_loom_cli/flutter_loom_cli.dart';
import 'package:test/test.dart';

import '../fixtures/test_registry_server.dart';

void main() {
  group('Security validation & verification', () {
    test('rejects SHA-256 checksum mismatches', () {
      final bytes = Uint8List.fromList('tampered widget'.codeUnits);
      expect(
        () => ChecksumVerifier.verifyBytes(
          targetPath: 'lib/widgets/a.dart',
          bytes: bytes,
          expectedSha256: '0' * 64,
        ),
        throwsA(isA<ChecksumMismatchException>()),
      );
    });

    test(
        'rejects path traversal, backslashes, null bytes, and absolute target paths',
        () {
      for (final badPath in [
        '../outside.dart',
        'lib/../../escape.dart',
        'lib/%2e%2e/escape.dart',
        r'lib\windows\file.dart',
        'lib/file.dart\u0000.png',
        '/etc/passwd',
        r'C:\Users\victim\file.dart',
        'bin/script.sh',
        'pubspec.yaml',
      ]) {
        expect(
          () => PathValidator.validateInstallTarget(badPath, fileType: 'dart'),
          throwsA(isA<SecurityPathException>()),
          reason: 'Expected "$badPath" to fail path validation',
        );
      }
    });

    test('rejects disallowed extensions and executable scripts', () {
      expect(
        () => PathValidator.validateInstallTarget('lib/install.sh',
            fileType: 'asset'),
        throwsA(isA<SecurityPathException>()),
      );
      expect(
        () => PathValidator.validateInstallTarget('lib/widget.png',
            fileType: 'dart'),
        throwsA(isA<SecurityPathException>()),
      );
    });

    test('detects and blocks symlink escapes outside project root', () {
      final projectDir =
          Directory.systemTemp.createTempSync('loom_symlink_proj_');
      final outsideDir = Directory.systemTemp.createTempSync('loom_outside_');
      try {
        Link('${projectDir.path}/lib').createSync(outsideDir.path);
        expect(
          () => PathValidator.resolveContainedFilePath(
            projectRoot: projectDir.path,
            relativeTarget: 'lib/evil/component.dart',
          ),
          throwsA(isA<SecurityPathException>()),
        );
      } finally {
        projectDir.deleteSync(recursive: true);
        outsideDir.deleteSync(recursive: true);
      }
    });

    test('rejects cross-origin and unsafe download URLs', () {
      final base = Uri.parse('http://localhost:3000/r');
      expect(
        () => PathValidator.resolveDownloadUri(
            'https://evil.example/payload.dart', base),
        throwsA(isA<SecurityPathException>()),
      );
      expect(
        () => PathValidator.resolveDownloadUri('/r/files/../../secret', base),
        throwsA(isA<SecurityPathException>()),
      );
      expect(
        () => PathValidator.resolveDownloadUri('file:///etc/passwd', base),
        throwsA(isA<SecurityPathException>()),
      );

      final valid = PathValidator.resolveDownloadUri(
        '/r/files/inbox-screen/1.0.0/component.dart',
        Uri.parse('https://cdn.example.com/mirror/r'),
      );
      expect(valid.toString(),
          'https://cdn.example.com/mirror/r/files/inbox-screen/1.0.0/component.dart');
    });

    test('installer rejects tampered download before writing any file to disk',
        () async {
      final server = await TestRegistryServer.start();
      final projDir = createTempFlutterProject();
      try {
        server.registerComponent(
          slug: 'bad-hash',
          name: 'Bad Hash Widget',
          version: '1.0.0',
          forcedSha256Override: 'f' * 64,
          files: [
            {
              'source': 'files/component.dart',
              'target': 'lib/widgets/bad_hash.dart',
              'type': 'dart',
              'installable': true,
            },
          ],
          fileContents: {'files/component.dart': 'class BadHash {}'},
        );

        final client = RegistryClient(baseUri: server.baseUri);
        final installer = ComponentInstaller(
          client: client,
          console: Console(
              out: StringBuffer(),
              err: StringBuffer(),
              enableAnsi: false,
              interactive: false),
        );

        await expectLater(
          () => installer.install(
            slug: 'bad-hash',
            projectDirectory: projDir,
            runPubGet: false,
          ),
          throwsA(isA<ChecksumMismatchException>()),
        );
        expect(
            File('$projDir/lib/widgets/bad_hash.dart').existsSync(), isFalse);
        client.close();
      } finally {
        await server.close();
        Directory(projDir).deleteSync(recursive: true);
      }
    });
  });
}
