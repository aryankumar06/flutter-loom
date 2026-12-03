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
        {
          'source': 'files/demo.dart',
          'target': 'lib/screens/inbox_screen/demo.dart',
          'type': 'dart',
          'installable': false,
        },
      ],
      fileContents: {
        'files/component.dart': 'class InboxScreen { const InboxScreen(); }',
      },
    );
  });

  tearDown(() async {
    await server.close();
  });

  group('CLI commands', () {
    test('supports --version and --help', () async {
      final outVer = StringBuffer();
      final errVer = StringBuffer();
      final verCode = await runCli(
        ['--version'],
        console: Console(
            out: outVer, err: errVer, enableAnsi: false, interactive: false),
      );
      expect(verCode, 0);
      expect(outVer.toString().trim(), 'flutter_loom_cli $cliVersion');

      final outHelp = StringBuffer();
      final helpCode = await runCli(
        ['--help'],
        console: Console(
            out: outHelp,
            err: StringBuffer(),
            enableAnsi: false,
            interactive: false),
      );
      expect(helpCode, 0);
      expect(outHelp.toString(), contains('Available commands:'));
      expect(outHelp.toString(), contains('add'));
      expect(outHelp.toString(), contains('list'));
      expect(outHelp.toString(), contains('info'));
    });

    test('returns usage exit code 64 on missing arguments or unknown commands',
        () async {
      final outBuf = StringBuffer();
      final errBuf = StringBuffer();
      final codeMissing = await runCli(
        ['add'],
        console: Console(
            out: outBuf, err: errBuf, enableAnsi: false, interactive: false),
      );
      expect(codeMissing, 64);
      expect(errBuf.toString(), contains('Missing component slug'));

      final errUnknown = StringBuffer();
      final codeUnknown = await runCli(
        ['bogus'],
        console: Console(
            out: StringBuffer(),
            err: errUnknown,
            enableAnsi: false,
            interactive: false),
      );
      expect(codeUnknown, 64);
      expect(errUnknown.toString(),
          contains('Could not find a command named "bogus"'));
    });

    test(
        'list and info commands display formatted registry output using --registry',
        () async {
      final listOut = StringBuffer();
      final listCode = await runCli(
        ['list', '--registry', server.baseUri.toString()],
        console: Console(
            out: listOut,
            err: StringBuffer(),
            enableAnsi: false,
            interactive: false),
      );
      expect(listCode, 0);
      expect(
          listOut.toString(), contains('Inbox Screen (inbox-screen) · v1.0.0'));
      expect(listOut.toString(), contains('Categories: screens -> Inbox UI'));
      expect(listOut.toString(), contains('Platforms: android, ios, web'));

      final infoOut = StringBuffer();
      final infoCode = await runCli(
        [
          'info',
          'inbox-screen',
          '--version',
          '1.0.0',
          '--registry',
          server.baseUri.toString()
        ],
        console: Console(
            out: infoOut,
            err: StringBuffer(),
            enableAnsi: false,
            interactive: false),
      );
      expect(infoCode, 0);
      expect(infoOut.toString(), contains('Inbox Screen (inbox-screen)'));
      expect(
          infoOut.toString(), contains('Author: Aryan Kumar (@aryankumar06)'));
      expect(infoOut.toString(), contains('License: MIT'));
      expect(infoOut.toString(),
          contains('Requirements: Flutter >=3.27.0, Dart >=3.6.0'));
      expect(infoOut.toString(),
          contains('lib/screens/inbox_screen/component.dart'));
    });

    test('add command installs component into Flutter project via --no-pub-get',
        () async {
      final projDir = createTempFlutterProject();
      final addOut = StringBuffer();
      final addErr = StringBuffer();
      try {
        final code = await runCli(
          [
            'add',
            'inbox-screen',
            '--no-pub-get',
            '--registry',
            server.baseUri.toString(),
          ],
          workingDirectory: projDir,
          console: Console(
              out: addOut, err: addErr, enableAnsi: false, interactive: false),
        );
        expect(code, 0, reason: addErr.toString());
        expect(addOut.toString(), contains('Installation successful!'));
        expect(addOut.toString(),
            contains('lib/screens/inbox_screen/component.dart'));
        expect(
          File('$projDir/lib/screens/inbox_screen/component.dart')
              .readAsStringSync(),
          'class InboxScreen { const InboxScreen(); }',
        );
      } finally {
        Directory(projDir).deleteSync(recursive: true);
      }
    });

    test(
        'bin/flutter_loom.dart executable subprocess works end-to-end against local server',
        () async {
      final result = await Process.run(
        Platform.executable,
        [
          'run',
          'bin/flutter_loom.dart',
          'list',
          '--registry',
          server.baseUri.toString()
        ],
        workingDirectory: Directory.current.path,
      );
      expect(result.exitCode, 0, reason: '${result.stderr}');
      expect(result.stdout.toString(),
          contains('Inbox Screen (inbox-screen) · v1.0.0'));
    });
  });
}
