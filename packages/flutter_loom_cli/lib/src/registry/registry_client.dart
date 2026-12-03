import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:http/http.dart' as http;

import '../security/path_validator.dart';
import 'registry_models.dart';

class RegistryHttpException implements Exception {
  RegistryHttpException({
    required this.uri,
    required this.statusCode,
    this.reasonPhrase,
  });

  final Uri uri;
  final int statusCode;
  final String? reasonPhrase;

  @override
  String toString() =>
      'HTTP $statusCode fetching $uri${reasonPhrase != null && reasonPhrase!.isNotEmpty ? ' ($reasonPhrase)' : ''}.';
}

class RegistryNetworkException implements Exception {
  RegistryNetworkException(this.message);

  final String message;

  @override
  String toString() => message;
}

class ComponentNotFoundException implements Exception {
  ComponentNotFoundException(this.slug, this.uri);

  final String slug;
  final Uri uri;

  @override
  String toString() => 'Component "$slug" was not found in registry ($uri).';
}

class VersionNotFoundException implements Exception {
  VersionNotFoundException(this.slug, this.version, this.uri);

  final String slug;
  final String version;
  final Uri uri;

  @override
  String toString() =>
      'Version "$version" of component "$slug" was not found ($uri).';
}

/// HTTP client for fetching static JSON endpoints and component assets from a Flutter Loom registry.
class RegistryClient {
  RegistryClient({
    required this.baseUri,
    http.Client? httpClient,
    this.timeout = const Duration(seconds: 20),
  })  : _client = httpClient ?? http.Client(),
        _ownsClient = httpClient == null;

  final Uri baseUri;
  final Duration timeout;
  final http.Client _client;
  final bool _ownsClient;

  Uri endpointFor(String relativeEndpointPath) =>
      PathValidator.resolveDownloadUri(relativeEndpointPath, baseUri);

  Future<RegistryIndex> fetchRegistryIndex() async {
    final uri = endpointFor('/r/registry.json');
    final jsonMap = await _getJsonMap(uri);
    return RegistryIndex.fromJson(jsonMap);
  }

  Future<ComponentManifest> fetchLatestManifest(String slug) async {
    PathValidator.validateSlug(slug);
    final uri = endpointFor('/r/components/$slug.json');
    try {
      final jsonMap = await _getJsonMap(uri);
      return ComponentManifest.fromJson(jsonMap);
    } on RegistryHttpException catch (e) {
      if (e.statusCode == 404) {
        throw ComponentNotFoundException(slug, uri);
      }
      rethrow;
    }
  }

  Future<ComponentManifest> fetchVersionManifest(
      String slug, String version) async {
    PathValidator.validateSlug(slug);
    PathValidator.validateSafeRelativePath(version, label: 'version');
    final uri = endpointFor('/r/components/$slug/$version.json');
    try {
      final jsonMap = await _getJsonMap(uri);
      return ComponentManifest.fromJson(jsonMap);
    } on RegistryHttpException catch (e) {
      if (e.statusCode == 404) {
        throw VersionNotFoundException(slug, version, uri);
      }
      rethrow;
    }
  }

  Future<Uint8List> downloadFileBytes(String downloadUrl) async {
    final uri = PathValidator.resolveDownloadUri(downloadUrl, baseUri);
    final response = await _sendGet(uri);
    if (response.statusCode != 200) {
      throw RegistryHttpException(
        uri: uri,
        statusCode: response.statusCode,
        reasonPhrase: response.reasonPhrase,
      );
    }
    return response.bodyBytes;
  }

  Future<Map<String, dynamic>> _getJsonMap(Uri uri) async {
    final response = await _sendGet(uri);
    if (response.statusCode != 200) {
      throw RegistryHttpException(
        uri: uri,
        statusCode: response.statusCode,
        reasonPhrase: response.reasonPhrase,
      );
    }
    final dynamic decoded;
    try {
      decoded = jsonDecode(utf8.decode(response.bodyBytes));
    } on FormatException catch (e) {
      throw RegistryFormatException(
          'Malformed JSON returned by $uri: ${e.message}');
    }
    if (decoded is! Map<String, dynamic>) {
      throw RegistryFormatException('Expected JSON object from $uri.');
    }
    return decoded;
  }

  Future<http.Response> _sendGet(Uri uri) async {
    try {
      return await _client.get(
        uri,
        headers: const {'Accept': 'application/json, text/plain, */*'},
      ).timeout(timeout);
    } on TimeoutException {
      throw RegistryNetworkException(
        'Timed out after ${timeout.inSeconds}s connecting to registry ($uri).',
      );
    } on SocketException catch (e) {
      throw RegistryNetworkException(
        'Failed to reach registry at $uri: ${e.message}',
      );
    } on http.ClientException catch (e) {
      throw RegistryNetworkException(
        'HTTP client error contacting $uri: ${e.message}',
      );
    }
  }

  void close() {
    if (_ownsClient) {
      _client.close();
    }
  }
}
