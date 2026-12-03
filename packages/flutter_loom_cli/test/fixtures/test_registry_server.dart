import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';

class RouteResponse {
  RouteResponse.json(Object body, {this.statusCode = 200})
      : bytes = Uint8List.fromList(utf8.encode(jsonEncode(body))),
        contentType = ContentType.json;

  RouteResponse.text(String body, {this.statusCode = 200})
      : bytes = Uint8List.fromList(utf8.encode(body)),
        contentType = ContentType.text;

  RouteResponse.bytes(this.bytes, {this.statusCode = 200, ContentType? type})
      : contentType = type ?? ContentType.binary;

  final int statusCode;
  final Uint8List bytes;
  final ContentType contentType;
}

/// Lightweight local `HttpServer` fixture for registry, security, and CLI tests.
class TestRegistryServer {
  TestRegistryServer._(this._server, this._routes);

  final HttpServer _server;
  final Map<String, RouteResponse> _routes;

  Uri get baseUri =>
      Uri.parse('http://${_server.address.address}:${_server.port}/r');

  static Future<TestRegistryServer> start() async {
    final routes = <String, RouteResponse>{};
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    server.listen((HttpRequest request) async {
      final path = request.uri.path;
      final hit = routes[path];
      if (hit == null) {
        request.response
          ..statusCode = HttpStatus.notFound
          ..write('Not Found');
        await request.response.close();
        return;
      }
      request.response
        ..statusCode = hit.statusCode
        ..headers.contentType = hit.contentType
        ..add(hit.bytes);
      await request.response.close();
    });
    return TestRegistryServer._(server, routes);
  }

  void setRoute(String path, RouteResponse response) {
    _routes[path] = response;
  }

  void registerComponent({
    required String slug,
    required String name,
    required String version,
    required List<Map<String, Object?>> files,
    Map<String, String> fileContents = const {},
    Map<String, String> dependencies = const {},
    Map<String, String> devDependencies = const {},
    Map<String, Object?>? pubspec,
    bool setAsLatest = true,
    String? forcedSha256Override,
  }) {
    final builtFiles = <Map<String, Object?>>[];
    for (final rawFile in files) {
      final source = rawFile['source'] as String;
      final rel = source.startsWith('files/') ? source.substring(6) : source;
      final url = rawFile['url'] as String? ?? '/r/files/$slug/$version/$rel';
      final content = fileContents[source] ?? '// $source';
      final bytes = Uint8List.fromList(utf8.encode(content));
      final digest = forcedSha256Override ?? sha256.convert(bytes).toString();

      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        setRoute(url, RouteResponse.bytes(bytes, type: ContentType.text));
      }

      builtFiles.add({
        'source': source,
        'target': rawFile['target'],
        'type': rawFile['type'],
        'installable': rawFile['installable'],
        'url': url,
        'sha256': rawFile['sha256'] ?? digest,
        'sizeBytes': bytes.length,
      });
    }

    final manifest = <String, Object?>{
      r'$schema': '../../schemas/component.schema.json',
      'schemaVersion': '1.0.0',
      'name': name,
      'slug': slug,
      'version': version,
      'latestVersion': version,
      'versions': [
        {
          'version': version,
          'manifestUrl': '/r/components/$slug/$version.json',
          'publishedAt': '2026-12-04',
        },
      ],
      'manifestUrl': '/r/components/$slug.json',
      'versionManifestUrl': '/r/components/$slug/$version.json',
      'summary': '$name component fixture',
      'description': '$name reusable Flutter component fixture description.',
      'author': {
        'name': 'Aryan Kumar',
        'github': 'aryankumar06',
      },
      'license': 'MIT',
      'categories': ['screens'],
      'subcategory': 'Inbox UI',
      'tags': ['inbox', 'ui'],
      'requirements': {
        'flutter': '>=3.27.0',
        'dart': '>=3.6.0',
      },
      'platforms': ['android', 'ios', 'web'],
      'dependencies': dependencies,
      if (devDependencies.isNotEmpty) 'devDependencies': devDependencies,
      'files': builtFiles,
      'pubspec': pubspec ??
          {
            'assets': <String>[],
            'shaders': <String>[],
            'fonts': <Object>[],
          },
      'installNotes': 'Import cleanly into your app.',
      'preview': {
        'route': slug,
        'demoEntrypoint': 'files/demo.dart',
        'demoWidget': 'DemoWidget',
        'screenshot': null,
        'video': null,
      },
    };

    setRoute('/r/components/$slug/$version.json', RouteResponse.json(manifest));
    if (setAsLatest) {
      setRoute('/r/components/$slug.json', RouteResponse.json(manifest));
      setRoute(
        '/r/registry.json',
        RouteResponse.json({
          'schemaVersion': '1.0.0',
          'registryVersion': '1.0.0',
          'componentCount': 1,
          'items': [
            {
              'name': name,
              'slug': slug,
              'version': version,
              'latestVersion': version,
              'versions': manifest['versions'],
              'summary': manifest['summary'],
              'description': manifest['description'],
              'author': manifest['author'],
              'license': manifest['license'],
              'categories': manifest['categories'],
              'subcategory': manifest['subcategory'],
              'tags': manifest['tags'],
              'platforms': manifest['platforms'],
              'requirements': manifest['requirements'],
              'dependencies': dependencies,
              'preview': manifest['preview'],
              'manifestUrl': manifest['manifestUrl'],
              'versionManifestUrl': manifest['versionManifestUrl'],
            },
          ],
        }),
      );
    }
  }

  Future<void> close() => _server.close(force: true);
}

String createTempFlutterProject({
  String name = 'sample_app',
  String dartSdk = '>=3.6.0 <4.0.0',
  String? flutterSdk,
  String? extraDependenciesYaml,
  String? extraFlutterSectionYaml,
  String? extraCommentHeader,
}) {
  final dir = Directory.systemTemp.createTempSync('flutter_loom_proj_');
  final buffer = StringBuffer();
  if (extraCommentHeader != null) {
    buffer.writeln(extraCommentHeader);
  }
  buffer
    ..writeln('name: $name')
    ..writeln('description: Test Flutter project')
    ..writeln("version: 1.0.0+1")
    ..writeln('')
    ..writeln('environment:')
    ..writeln("  sdk: '$dartSdk'");
  if (flutterSdk != null) {
    buffer.writeln("  flutter: '$flutterSdk'");
  }
  buffer
    ..writeln('')
    ..writeln('dependencies:')
    ..writeln('  flutter:')
    ..writeln('    sdk: flutter');
  if (extraDependenciesYaml != null && extraDependenciesYaml.isNotEmpty) {
    buffer.writeln(extraDependenciesYaml);
  }
  buffer
    ..writeln('')
    ..writeln('flutter:')
    ..writeln('  uses-material-design: true');
  if (extraFlutterSectionYaml != null && extraFlutterSectionYaml.isNotEmpty) {
    buffer.writeln(extraFlutterSectionYaml);
  }

  File('${dir.path}/pubspec.yaml').writeAsStringSync(buffer.toString());
  Directory('${dir.path}/lib').createSync();
  return dir.path;
}
