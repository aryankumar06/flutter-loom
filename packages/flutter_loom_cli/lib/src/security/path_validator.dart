import 'dart:io';

import 'package:path/path.dart' as p;

/// Exception thrown when a path, slug, extension, symlink, or URL fails safety checks.
class SecurityPathException implements Exception {
  /// Creates a path security error with [message].
  SecurityPathException(this.message);

  /// Human-readable explanation of the rejected path or URL.
  final String message;

  @override
  String toString() => message;
}

/// Validates component destination paths, file types, symlinks, and download URLs.
class PathValidator {
  const PathValidator._();

  /// Allowed top-level target folders inside a consumer Flutter project.
  static const List<String> permittedTargetPrefixes = [
    'lib/',
    'assets/',
    'shaders/',
    'fonts/',
  ];

  /// File extensions rejected regardless of declared file type.
  static const Set<String> blockedExtensions = {
    '.sh',
    '.bash',
    '.zsh',
    '.fish',
    '.bat',
    '.cmd',
    '.ps1',
    '.exe',
    '.dll',
    '.so',
    '.dylib',
    '.py',
    '.rb',
    '.pl',
    '.php',
    '.js',
    '.mjs',
    '.cjs',
    '.ts',
    '.mts',
    '.cts',
    '.jar',
    '.app',
    '.msi',
    '.dmg',
    '.pkg',
    '.deb',
    '.rpm',
  };

  /// Mapping from manifest file `type` values to permitted file extensions.
  static const Map<String, Set<String>> allowedExtensionsByType = {
    'dart': {'.dart'},
    'asset': {
      '.png',
      '.jpg',
      '.jpeg',
      '.webp',
      '.svg',
      '.json',
      '.riv',
      '.txt',
      '.mp4'
    },
    'shader': {'.frag', '.glsl', '.vert'},
    'font': {'.ttf', '.otf', '.woff2'},
  };

  static final RegExp _drivePrefixRegex = RegExp(r'^[a-zA-Z]:');
  static final RegExp _safeSlugRegex = RegExp(r'^[a-z0-9]+(?:-[a-z0-9]+)*$');

  /// Validates that [slug] uses lowercase kebab-case characters only.
  ///
  /// Throws a [SecurityPathException] if [slug] fails validation.
  static void validateSlug(String slug) {
    if (!_safeSlugRegex.hasMatch(slug)) {
      throw SecurityPathException(
        'Invalid component slug "$slug". Expected lowercase kebab-case.',
      );
    }
  }

  /// Validates that [rawPath] is a safe normalized POSIX relative path without traversal or tricks.
  static void validateSafeRelativePath(String rawPath,
      {String label = 'path'}) {
    if (rawPath.isEmpty || rawPath.trim() != rawPath) {
      throw SecurityPathException(
          'Invalid $label "$rawPath": empty or padded whitespace.');
    }
    if (rawPath.contains('\u0000') || rawPath.contains('\\')) {
      throw SecurityPathException(
        'Unsafe $label "$rawPath": null bytes and backslashes are not allowed.',
      );
    }
    final String decoded;
    try {
      decoded = Uri.decodeFull(rawPath);
    } on ArgumentError {
      throw SecurityPathException(
        'Unsafe $label "$rawPath": malformed percent-encoding.',
      );
    }
    if (decoded.contains('\\') || decoded.contains('..')) {
      throw SecurityPathException(
        'Unsafe $label "$rawPath": path traversal patterns are not allowed.',
      );
    }
    if (rawPath.startsWith('/') ||
        p.posix.isAbsolute(rawPath) ||
        _drivePrefixRegex.hasMatch(rawPath)) {
      throw SecurityPathException(
        'Unsafe $label "$rawPath": absolute paths are not permitted.',
      );
    }
    final segments = rawPath.split('/');
    if (segments.any((s) => s.isEmpty || s == '.' || s == '..')) {
      throw SecurityPathException(
        'Unsafe $label "$rawPath": contains empty, ".", or ".." traversal segments.',
      );
    }
  }

  /// Validates [targetPath] against permitted Flutter project directories and safe file extensions.
  static void validateInstallTarget(
    String targetPath, {
    required String fileType,
  }) {
    validateSafeRelativePath(targetPath, label: 'target path');

    final hasAllowedPrefix = permittedTargetPrefixes.any(targetPath.startsWith);
    if (!hasAllowedPrefix) {
      throw SecurityPathException(
        'Disallowed target path "$targetPath". Must install under lib/, assets/, shaders/, or fonts/.',
      );
    }

    final ext = p.posix.extension(targetPath).toLowerCase();
    if (blockedExtensions.contains(ext)) {
      throw SecurityPathException(
        'Blocked executable or script extension "$ext" on target "$targetPath".',
      );
    }

    final allowedExts = allowedExtensionsByType[fileType];
    if (allowedExts == null || !allowedExts.contains(ext)) {
      throw SecurityPathException(
        'Extension "$ext" is not permitted for declared type "$fileType" ($targetPath).',
      );
    }
  }

  /// Resolves [relativeTarget] inside [projectRoot] and rejects any symlink escaping [projectRoot].
  static String resolveContainedFilePath({
    required String projectRoot,
    required String relativeTarget,
  }) {
    validateSafeRelativePath(relativeTarget, label: 'target path');

    final rootDir = Directory(projectRoot);
    final canonicalRoot = rootDir.existsSync()
        ? p.normalize(rootDir.resolveSymbolicLinksSync())
        : p.normalize(p.absolute(projectRoot));

    final segments = relativeTarget.split('/');
    var currentPath = canonicalRoot;

    for (final segment in segments) {
      currentPath = p.normalize(p.join(currentPath, segment));
      final type = FileSystemEntity.typeSync(currentPath, followLinks: false);
      if (type == FileSystemEntityType.link) {
        final linkTarget = Link(currentPath).resolveSymbolicLinksSync();
        final normalizedTarget = p.normalize(linkTarget);
        if (!_isWithin(canonicalRoot, normalizedTarget)) {
          throw SecurityPathException(
            'Symlink escape detected at "$relativeTarget": points outside project root.',
          );
        }
      }
      if (!_isWithin(canonicalRoot, currentPath)) {
        throw SecurityPathException(
          'Resolved path "$relativeTarget" escapes Flutter project root.',
        );
      }
    }

    return p.joinAll([p.normalize(p.absolute(projectRoot)), ...segments]);
  }

  /// Validates and resolves a manifest download URL against [registryBaseUri].
  ///
  /// Relative paths starting with `/r/` resolve cleanly against [registryBaseUri]
  /// whether hosted at `<origin>/r` or a custom subpath mirror `<origin>/mirror/r`.
  static Uri resolveDownloadUri(String rawUrl, Uri registryBaseUri) {
    if (rawUrl.isEmpty ||
        rawUrl.contains('\u0000') ||
        rawUrl.contains('\\') ||
        rawUrl.contains('..')) {
      throw SecurityPathException('Unsafe download URL "$rawUrl".');
    }

    final parsed = Uri.tryParse(rawUrl);
    if (parsed == null) {
      throw SecurityPathException('Malformed download URL "$rawUrl".');
    }

    if (parsed.hasScheme) {
      if (parsed.scheme != 'http' && parsed.scheme != 'https') {
        throw SecurityPathException(
          'Unsupported URI scheme "${parsed.scheme}" in download URL "$rawUrl".',
        );
      }
      if (parsed.origin != registryBaseUri.origin) {
        throw SecurityPathException(
          'Cross-origin download URL "$rawUrl" rejected (expected origin ${registryBaseUri.origin}).',
        );
      }
      return parsed;
    }

    if (!rawUrl.startsWith('/')) {
      throw SecurityPathException(
        'Relative download URL "$rawUrl" must start with "/" or match registry origin.',
      );
    }

    final basePath = registryBaseUri.path.endsWith('/')
        ? registryBaseUri.path.substring(0, registryBaseUri.path.length - 1)
        : registryBaseUri.path;

    final String joinedPath;
    if (rawUrl.startsWith('/r/') && basePath.endsWith('/r')) {
      joinedPath = '$basePath${rawUrl.substring(2)}';
    } else if (rawUrl == '/r' && basePath.endsWith('/r')) {
      joinedPath = basePath;
    } else if (basePath.isNotEmpty &&
        basePath != '/' &&
        !rawUrl.startsWith(basePath)) {
      joinedPath = '$basePath$rawUrl';
    } else {
      joinedPath = rawUrl;
    }

    return registryBaseUri.replace(
        path: joinedPath, query: null, fragment: null);
  }

  static bool _isWithin(String root, String candidate) {
    return candidate == root || p.isWithin(root, candidate);
  }
}
