import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:http/http.dart' as http;

import '../security/path_validator.dart';
import 'registry_models.dart';

/// Exception thrown when a registry HTTP request returns a non-success status code.
class RegistryHttpException implements Exception {
  /// Creates an HTTP exception for [uri] and [statusCode].
  RegistryHttpException({
    required this.uri,
    required this.statusCode,
    this.reasonPhrase,
  });

  /// Endpoint URI that returned the failing HTTP status.
  final Uri uri;

  /// HTTP response status code.
  final int statusCode;

  /// Optional HTTP reason phrase returned by the server.
  final String? reasonPhrase;

  @override
  String toString() =>
      'HTTP $statusCode fetching $uri${reasonPhrase != null && reasonPhrase!.isNotEmpty ? ' ($reasonPhrase)' : ''}.';
}

/// Exception thrown when network connectivity or timeouts prevent reaching the registry.
class RegistryNetworkException implements Exception {
  /// Creates a network error with [message].
  RegistryNetworkException(this.message);

  /// Human-readable description of the connectivity failure.
  final String message;

  @override
  String toString() => message;
}

/// Exception thrown when a requested component [slug] is absent from the registry.
class ComponentNotFoundException implements Exception {
  /// Creates a missing component exception for [slug] at [uri].
  ComponentNotFoundException(this.slug, this.uri);

  /// Slug of the missing component.
  final String slug;

  /// Registry manifest URI that returned HTTP 404.
  final Uri uri;

  @override
  String toString() => 'Component "$slug" was not found in registry ($uri).';
}

/// Exception thrown when a specific component [version] is absent from the registry.
class VersionNotFoundException implements Exception {
  /// Creates a missing version exception for [slug] and [version] at [uri].
  VersionNotFoundException(this.slug, this.version, this.uri);

  /// Component slug whose version could not be found.
  final String slug;

  /// Requested semantic version string.
  final String version;

  /// Versioned manifest URI that returned HTTP 404.
  final Uri uri;

  @override
  String toString() =>
      'Version "$version" of component "$slug" was not found ($uri).';
}

/// HTTP client for fetching static JSON endpoints and component assets from a Flutter Loom registry.
class RegistryClient {
  /// Creates a [RegistryClient] targeting [baseUri].
  RegistryClient({
    required this.baseUri,
    http.Client? httpClient,
    this.timeout = const Duration(seconds: 20),
  })  : _client = httpClient ?? http.Client(),
        _ownsClient = httpClient == null;

  /// Base URI of the remote or local registry mirror.
  final Uri baseUri;

  /// Maximum duration allowed for individual HTTP GET requests.
  final Duration timeout;
  final http.Client _client;
  final bool _ownsClient;

  /// Resolves a registry [relativeEndpointPath] cleanly against [baseUri].
  Uri endpointFor(String relativeEndpointPath) =>
      PathValidator.resolveDownloadUri(relativeEndpointPath, baseUri);

  /// Fetches and parses `/r/registry.json` from [baseUri].
  Future<RegistryIndex> fetchRegistryIndex() async {
    final uri = endpointFor('/r/registry.json');
    final jsonMap = await _getJsonMap(uri);
    return RegistryIndex.fromJson(jsonMap);
  }

  /// Fetches the latest stable manifest for [slug].
  ///
  /// Throws a [ComponentNotFoundException] when the registry returns HTTP 404.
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

  /// Fetches the immutable manifest for [slug] at [version].
  ///
  /// Throws a [VersionNotFoundException] when the registry returns HTTP 404.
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

  /// Downloads raw file bytes from [downloadUrl] after same-origin validation.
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

  /// Closes the underlying HTTP client if it was created by [RegistryClient.new].
  void close() {
    if (_ownsClient) {
      _client.close();
    }
  }
}
