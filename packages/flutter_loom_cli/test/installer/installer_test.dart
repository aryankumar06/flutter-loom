import 'dart:io';

import 'package:flutter_loom_cli/flutter_loom_cli.dart';
import 'package:test/test.dart';
import 'package:yaml/yaml.dart';

import '../fixtures/test_registry_server.dart';

void main() {
  group('FlutterProject validation & compatibility', () {
    test('rejects directory without pubspec.yaml', () {
      final dir = Directory.systemTemp.createTempSync('loom_empty_');
      try {
        expect(
          () => FlutterProject.load(dir.path),
          throwsA(isA<FlutterProjectException>()),
        );
      } finally {
        dir.deleteSync(recursive: true);
      }
    });

    test('rejects non-Flutter pure Dart package', () {
      final dir = Directory.systemTemp.createTempSync('loom_dart_only_');
      try {
        File('${dir.path}/pubspec.yaml').writeAsStringSync(
          "name: pure_dart\nenvironment:\n  sdk: '^3.6.0'\ndependencies:\n  path: ^1.9.0\n",
        );
        expect(
          () => FlutterProject.load(dir.path),
          throwsA(isA<FlutterProjectException>()),
        );
      } finally {
        dir.deleteSync(recursive: true);
      }
    });

    test('rejects malformed pubspec.yaml', () {
      final dir = Directory.systemTemp.createTempSync('loom_bad_yaml_');
      try {
        File('${dir.path}/pubspec.yaml')
            .writeAsStringSync('name: broken\ndependencies: [invalid');
        expect(
          () => FlutterProject.load(dir.path),
          throwsA(isA<FlutterProjectException>()),
        );
      } finally {
        dir.deleteSync(recursive: true);
      }
    });

    test('rejects incompatible SDK constraint', () {
      final dir = createTempFlutterProject(
        dartSdk: '>=2.18.0 <3.0.0',
      );
      try {
        final proj = FlutterProject.load(dir);
        expect(
          () => proj.verifyCompatibility(
            const RegistryRequirements(flutter: '>=3.27.0', dart: '>=3.6.0'),
          ),
          throwsA(isA<SdkCompatibilityException>()),
        );
      } finally {
        Directory(dir).deleteSync(recursive: true);
      }
    });
  });

  group('ComponentInstaller & PubspecManager', () {
    late TestRegistryServer server;

    setUp(() async {
      server = await TestRegistryServer.start();
    });

    tearDown(() async {
      await server.close();
    });

    test(
        'installs multi-file component, dependencies, assets, shaders, and fonts preserving comments',
        () async {
      final projDir = createTempFlutterProject(
        extraCommentHeader: '# Keep this top comment intact',
        extraDependenciesYaml:
            '  cupertino_icons: ^1.0.8 # keep inline comment',
        extraFlutterSectionYaml: '  assets:\n    - assets/existing.png',
      );

      server.registerComponent(
        slug: 'rich-card',
        name: 'Rich Card',
        version: '1.2.0',
        dependencies: {
          'flutter_animate': '^4.5.0',
          'cupertino_icons':
              '^1.0.0', // Already compatible — must NOT downgrade/duplicate
        },
        pubspec: {
          'assets': ['assets/rich_card/bg.png'],
          'shaders': ['shaders/rich_card/shimmer.frag'],
          'fonts': [
            {
              'family': 'LoomMono',
              'fonts': [
                {'asset': 'fonts/LoomMono-Regular.ttf', 'weight': 400},
              ],
            },
          ],
        },
        files: [
          {
            'source': 'files/component.dart',
            'target': 'lib/widgets/rich_card/component.dart',
            'type': 'dart',
            'installable': true,
          },
          {
            'source': 'files/helpers.dart',
            'target': 'lib/widgets/rich_card/helpers.dart',
            'type': 'dart',
            'installable': true,
          },
          {
            'source': 'files/demo.dart',
            'target': 'lib/widgets/rich_card/demo.dart',
            'type': 'dart',
            'installable': false,
          },
          {
            'source': 'files/assets/bg.png',
            'target': 'assets/rich_card/bg.png',
            'type': 'asset',
            'installable': true,
          },
          {
            'source': 'files/shaders/shimmer.frag',
            'target': 'shaders/rich_card/shimmer.frag',
            'type': 'shader',
            'installable': true,
          },
          {
            'source': 'files/fonts/LoomMono-Regular.ttf',
            'target': 'fonts/LoomMono-Regular.ttf',
            'type': 'font',
            'installable': true,
          },
        ],
        fileContents: {
          'files/component.dart': 'class RichCard {}',
          'files/helpers.dart': 'class RichHelpers {}',
          'files/assets/bg.png': 'png-data',
          'files/shaders/shimmer.frag': 'void main() {}',
          'files/fonts/LoomMono-Regular.ttf': 'ttf-data',
        },
      );

      var pubGetCalled = false;
      final client = RegistryClient(baseUri: server.baseUri);
      final installer = ComponentInstaller(
        client: client,
        console: Console(
            out: StringBuffer(),
            err: StringBuffer(),
            enableAnsi: false,
            interactive: false),
        pubGetRunner: (_) async {
          pubGetCalled = true;
          return ProcessResult(0, 0, 'Got dependencies!', '');
        },
      );

      try {
        final report = await installer.install(
          slug: 'rich-card',
          projectDirectory: projDir,
        );

        expect(report.createdFiles, hasLength(5));
        expect(
            File('$projDir/lib/widgets/rich_card/component.dart')
                .readAsStringSync(),
            'class RichCard {}');
        expect(
            File('$projDir/lib/widgets/rich_card/helpers.dart')
                .readAsStringSync(),
            'class RichHelpers {}');
        expect(File('$projDir/lib/widgets/rich_card/demo.dart').existsSync(),
            isFalse);
        expect(File('$projDir/assets/rich_card/bg.png').existsSync(), isTrue);
        expect(File('$projDir/shaders/rich_card/shimmer.frag').existsSync(),
            isTrue);
        expect(
            File('$projDir/fonts/LoomMono-Regular.ttf').existsSync(), isTrue);
        expect(pubGetCalled, isTrue);

        final updatedPubspecText =
            File('$projDir/pubspec.yaml').readAsStringSync();
        expect(updatedPubspecText, contains('# Keep this top comment intact'));
        expect(updatedPubspecText, contains('^1.0.8 # keep inline comment'));

        final parsedPubspec = loadYaml(updatedPubspecText) as YamlMap;
        final deps = parsedPubspec['dependencies'] as YamlMap;
        expect(deps['flutter_animate'], '^4.5.0');
        expect(deps['cupertino_icons'], '^1.0.8'); // Never downgraded!

        final flutterMap = parsedPubspec['flutter'] as YamlMap;
        expect((flutterMap['assets'] as YamlList).toList(),
            containsAll(['assets/existing.png', 'assets/rich_card/bg.png']));
        expect((flutterMap['shaders'] as YamlList).toList(),
            contains('shaders/rich_card/shimmer.frag'));
        final fonts = flutterMap['fonts'] as YamlList;
        expect((fonts.first as YamlMap)['family'], 'LoomMono');
      } finally {
        client.close();
        Directory(projDir).deleteSync(recursive: true);
      }
    });

    test('detects dependency version conflict before writing any files',
        () async {
      final projDir = createTempFlutterProject(
        extraDependenciesYaml: '  flutter_animate: ^3.0.0',
      );
      server.registerComponent(
        slug: 'conflict-card',
        name: 'Conflict Card',
        version: '1.0.0',
        dependencies: {'flutter_animate': '^5.0.0'},
        files: [
          {
            'source': 'files/component.dart',
            'target': 'lib/widgets/conflict.dart',
            'type': 'dart',
            'installable': true,
          },
        ],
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
      try {
        await expectLater(
          () => installer.install(
              slug: 'conflict-card',
              projectDirectory: projDir,
              runPubGet: false),
          throwsA(isA<DependencyConflictException>()),
        );
        expect(
            File('$projDir/lib/widgets/conflict.dart').existsSync(), isFalse);
      } finally {
        client.close();
        Directory(projDir).deleteSync(recursive: true);
      }
    });

    test(
        'handles existing file conflicts, interactive confirm, --force, and --dry-run',
        () async {
      final projDir = createTempFlutterProject();
      server.registerComponent(
        slug: 'single-card',
        name: 'Single Card',
        version: '1.0.0',
        files: [
          {
            'source': 'files/component.dart',
            'target': 'lib/widgets/single_card.dart',
            'type': 'dart',
            'installable': true,
          },
        ],
        fileContents: {'files/component.dart': '// v1 registry code'},
      );

      final targetFile = File('$projDir/lib/widgets/single_card.dart')
        ..createSync(recursive: true)
        ..writeAsStringSync('// local edits');
      final originalPubspec = File('$projDir/pubspec.yaml').readAsStringSync();

      final client = RegistryClient(baseUri: server.baseUri);
      try {
        // 1. Dry-run makes zero filesystem changes even on conflicts
        final dryRunInstaller = ComponentInstaller(
          client: client,
          console: Console(
              out: StringBuffer(),
              err: StringBuffer(),
              enableAnsi: false,
              interactive: false),
        );
        final dryReport = await dryRunInstaller.install(
          slug: 'single-card',
          projectDirectory: projDir,
          dryRun: true,
        );
        expect(dryReport.dryRun, isTrue);
        expect(dryReport.updatedFiles, ['lib/widgets/single_card.dart']);
        expect(targetFile.readAsStringSync(), '// local edits');
        expect(
            File('$projDir/pubspec.yaml').readAsStringSync(), originalPubspec);

        // 2. Non-interactive install fails safely without overwriting
        await expectLater(
          () => dryRunInstaller.install(
              slug: 'single-card', projectDirectory: projDir, runPubGet: false),
          throwsA(isA<FileConflictException>()),
        );
        expect(targetFile.readAsStringSync(), '// local edits');

        // 3. Interactive declined cancels cleanly
        final declineInstaller = ComponentInstaller(
          client: client,
          console: Console(
            out: StringBuffer(),
            err: StringBuffer(),
            enableAnsi: false,
            interactive: true,
            readLine: () => 'n',
          ),
        );
        await expectLater(
          () => declineInstaller.install(
              slug: 'single-card', projectDirectory: projDir, runPubGet: false),
          throwsA(isA<InstallationCanceledException>()),
        );
        expect(targetFile.readAsStringSync(), '// local edits');

        // 4. --force overwrites cleanly
        await dryRunInstaller.install(
          slug: 'single-card',
          projectDirectory: projDir,
          force: true,
          runPubGet: false,
        );
        expect(targetFile.readAsStringSync(), '// v1 registry code');
      } finally {
        client.close();
        Directory(projDir).deleteSync(recursive: true);
      }
    });

    test('rolls back files and pubspec.yaml if flutter pub get fails',
        () async {
      final projDir = createTempFlutterProject();
      final existingFile = File('$projDir/lib/widgets/existing.dart')
        ..createSync(recursive: true)
        ..writeAsStringSync('// original existing bytes');
      final originalPubspec = File('$projDir/pubspec.yaml').readAsStringSync();

      server.registerComponent(
        slug: 'rollback-card',
        name: 'Rollback Card',
        version: '1.0.0',
        dependencies: {'some_pkg': '^1.0.0'},
        files: [
          {
            'source': 'files/existing.dart',
            'target': 'lib/widgets/existing.dart',
            'type': 'dart',
            'installable': true,
          },
          {
            'source': 'files/new_file.dart',
            'target': 'lib/widgets/new_file.dart',
            'type': 'dart',
            'installable': true,
          },
        ],
        fileContents: {
          'files/existing.dart': '// overwritten bytes',
          'files/new_file.dart': '// new file bytes',
        },
      );

      final client = RegistryClient(baseUri: server.baseUri);
      final installer = ComponentInstaller(
        client: client,
        console: Console(
            out: StringBuffer(),
            err: StringBuffer(),
            enableAnsi: false,
            interactive: false),
        pubGetRunner: (_) async =>
            ProcessResult(0, 1, '', 'Version solving failed.'),
      );

      try {
        await expectLater(
          () => installer.install(
            slug: 'rollback-card',
            projectDirectory: projDir,
            force: true,
          ),
          throwsA(isA<PubGetFailedException>()),
        );

        expect(existingFile.readAsStringSync(), '// original existing bytes');
        expect(
            File('$projDir/lib/widgets/new_file.dart').existsSync(), isFalse);
        expect(
            File('$projDir/pubspec.yaml').readAsStringSync(), originalPubspec);
      } finally {
        client.close();
        Directory(projDir).deleteSync(recursive: true);
      }
    });
  });
}
