import 'package:pub_semver/pub_semver.dart';

/// Exception thrown when registry JSON fails schema or field validation.
class RegistryFormatException implements Exception {
  /// Creates a registry format exception with [message].
  RegistryFormatException(this.message);

  /// Human-readable description of the invalid field or JSON payload.
  final String message;

  @override
  String toString() => message;
}

/// Author metadata associated with a registry component.
class RegistryAuthor {
  /// Creates a [RegistryAuthor].
  const RegistryAuthor({
    required this.name,
    required this.github,
  });

  /// Parses a [RegistryAuthor] from decoded [json].
  factory RegistryAuthor.fromJson(Map<String, dynamic> json) {
    return RegistryAuthor(
      name: _requireString(json, 'name'),
      github: _requireString(json, 'github'),
    );
  }

  /// Display name of the component author.
  final String name;

  /// GitHub username of the component author.
  final String github;
}

/// Minimum Flutter and Dart SDK version constraints declared by a component.
class RegistryRequirements {
  /// Creates [RegistryRequirements].
  const RegistryRequirements({
    required this.flutter,
    required this.dart,
  });

  /// Parses [RegistryRequirements] from decoded [json].
  factory RegistryRequirements.fromJson(Map<String, dynamic> json) {
    return RegistryRequirements(
      flutter: _requireString(json, 'flutter'),
      dart: _requireString(json, 'dart'),
    );
  }

  /// Semantic version constraint required for Flutter.
  final String flutter;

  /// Semantic version constraint required for Dart.
  final String dart;
}

/// Pointer to an immutable published version manifest.
class VersionReference {
  /// Creates a [VersionReference].
  const VersionReference({
    required this.version,
    required this.manifestUrl,
    this.publishedAt,
  });

  /// Parses a [VersionReference] from decoded [json].
  factory VersionReference.fromJson(Map<String, dynamic> json) {
    return VersionReference(
      version: _requireString(json, 'version'),
      manifestUrl: _requireString(json, 'manifestUrl'),
      publishedAt: _optionalString(json, 'publishedAt'),
    );
  }

  /// Semantic version string for this snapshot.
  final String version;

  /// Relative or absolute URL to the versioned manifest JSON file.
  final String manifestUrl;

  /// Optional ISO-8601 publication timestamp.
  final String? publishedAt;
}

/// Preview routing and media metadata for a component.
class RegistryPreviewMeta {
  /// Creates [RegistryPreviewMeta].
  const RegistryPreviewMeta({
    required this.route,
    required this.demoEntrypoint,
    this.demoWidget,
    this.demoUrl,
    this.screenshot,
    this.video,
  });

  /// Parses [RegistryPreviewMeta] from decoded [json].
  factory RegistryPreviewMeta.fromJson(Map<String, dynamic> json) {
    return RegistryPreviewMeta(
      route: _requireString(json, 'route'),
      demoEntrypoint: _requireString(json, 'demoEntrypoint'),
      demoWidget: _optionalString(json, 'demoWidget'),
      demoUrl: _optionalString(json, 'demoUrl'),
      screenshot: _optionalString(json, 'screenshot'),
      video: _optionalString(json, 'video'),
    );
  }

  /// Flutter Web preview route slug.
  final String route;

  /// Relative source path of the demo Dart file.
  final String demoEntrypoint;

  /// Optional Dart demo widget class name.
  final String? demoWidget;

  /// Optional URL path to the interactive preview frame.
  final String? demoUrl;

  /// Optional URL or relative path to a static preview screenshot.
  final String? screenshot;

  /// Optional URL or relative path to a preview video.
  final String? video;
}

/// Single font asset declaration inside a [FontFamilyDeclaration].
class FontAssetDeclaration {
  /// Creates a [FontAssetDeclaration].
  const FontAssetDeclaration({
    required this.asset,
    this.weight,
    this.style,
  });

  /// Parses a [FontAssetDeclaration] from decoded [json].
  factory FontAssetDeclaration.fromJson(Map<String, dynamic> json) {
    final rawWeight = json['weight'];
    return FontAssetDeclaration(
      asset: _requireString(json, 'asset'),
      weight: rawWeight is int ? rawWeight : null,
      style: _optionalString(json, 'style'),
    );
  }

  /// Relative destination path of the font file inside the project.
  final String asset;

  /// Optional numeric font weight (e.g. `400`, `700`).
  final int? weight;

  /// Optional font style such as `normal` or `italic`.
  final String? style;
}

/// Font family entry declared for merging into `pubspec.yaml`.
class FontFamilyDeclaration {
  /// Creates a [FontFamilyDeclaration].
  const FontFamilyDeclaration({
    required this.family,
    required this.fonts,
  });

  /// Parses a [FontFamilyDeclaration] from decoded [json].
  factory FontFamilyDeclaration.fromJson(Map<String, dynamic> json) {
    final rawFonts = _requireList(json, 'fonts');
    return FontFamilyDeclaration(
      family: _requireString(json, 'family'),
      fonts: rawFonts
          .map((item) => FontAssetDeclaration.fromJson(
              _requireMapValue(item, 'pubspec.fonts[].fonts[]')))
          .toList(),
    );
  }

  /// Font family name matching the Flutter `pubspec.yaml` key.
  final String family;

  /// Individual font asset weights and styles belonging to [family].
  final List<FontAssetDeclaration> fonts;
}

/// Flutter `pubspec.yaml` asset, shader, and font declarations for a component.
class ComponentPubspecDeclaration {
  /// Creates a [ComponentPubspecDeclaration].
  const ComponentPubspecDeclaration({
    required this.assets,
    required this.shaders,
    required this.fonts,
  });

  /// Parses a [ComponentPubspecDeclaration] from decoded [json].
  factory ComponentPubspecDeclaration.fromJson(Map<String, dynamic> json) {
    return ComponentPubspecDeclaration(
      assets: _requireStringList(json, 'assets'),
      shaders: _requireStringList(json, 'shaders'),
      fonts: _requireList(json, 'fonts')
          .map((item) => FontFamilyDeclaration.fromJson(
              _requireMapValue(item, 'pubspec.fonts[]')))
          .toList(),
    );
  }

  /// Asset paths to register under `flutter.assets`.
  final List<String> assets;

  /// Fragment shader paths to register under `flutter.shaders`.
  final List<String> shaders;

  /// Font families to merge under `flutter.fonts`.
  final List<FontFamilyDeclaration> fonts;
}

/// Published artifact entry inside a [ComponentManifest].
class ComponentFileDeclaration {
  /// Creates a [ComponentFileDeclaration].
  const ComponentFileDeclaration({
    required this.source,
    required this.target,
    required this.type,
    required this.installable,
    required this.url,
    required this.sha256,
    required this.sizeBytes,
  });

  /// Parses a [ComponentFileDeclaration] from decoded [json].
  factory ComponentFileDeclaration.fromJson(Map<String, dynamic> json) {
    final installable = json['installable'];
    if (installable is! bool) {
      throw RegistryFormatException(
          'Manifest file entry requires boolean "installable".');
    }
    final sizeRaw = json['sizeBytes'];
    if (sizeRaw is! int || sizeRaw < 0) {
      throw RegistryFormatException(
          'Manifest file entry requires non-negative integer "sizeBytes".');
    }
    return ComponentFileDeclaration(
      source: _requireString(json, 'source'),
      target: _requireString(json, 'target'),
      type: _requireString(json, 'type'),
      installable: installable,
      url: _requireString(json, 'url'),
      sha256: _requireString(json, 'sha256'),
      sizeBytes: sizeRaw,
    );
  }

  /// Source path relative to the component directory in the registry repository.
  final String source;

  /// Relative target path inside the consumer Flutter project.
  final String target;

  /// Artifact classification (`dart`, `asset`, `shader`, or `font`).
  final String type;

  /// Whether this file should be copied into consumer apps during installation.
  final bool installable;

  /// Download URL for the immutable registry file.
  final String url;

  /// Lowercase hex SHA-256 checksum of the file bytes.
  final String sha256;

  /// File byte size recorded in the manifest.
  final int sizeBytes;
}

/// Component summary entry stored in [RegistryIndex.items].
class RegistryIndexItem {
  /// Creates a [RegistryIndexItem].
  const RegistryIndexItem({
    required this.name,
    required this.slug,
    required this.version,
    required this.latestVersion,
    required this.versions,
    required this.summary,
    required this.description,
    required this.author,
    required this.license,
    required this.categories,
    required this.tags,
    required this.platforms,
    required this.requirements,
    required this.dependencies,
    required this.manifestUrl,
    required this.versionManifestUrl,
    this.subcategory,
    this.preview,
    this.publishedAt,
  });

  /// Parses a [RegistryIndexItem] from decoded [json].
  factory RegistryIndexItem.fromJson(Map<String, dynamic> json) {
    final rawVersions = _requireList(json, 'versions');
    final rawPreview = json['preview'];
    return RegistryIndexItem(
      name: _requireString(json, 'name'),
      slug: _requireString(json, 'slug'),
      version: _requireString(json, 'version'),
      latestVersion: _requireString(json, 'latestVersion'),
      versions: rawVersions
          .map((item) =>
              VersionReference.fromJson(_requireMapValue(item, 'versions[]')))
          .toList(),
      summary: _optionalString(json, 'summary') ??
          _requireString(json, 'description'),
      description: _requireString(json, 'description'),
      author: RegistryAuthor.fromJson(_requireMap(json, 'author')),
      license: _requireString(json, 'license'),
      categories: _requireStringList(json, 'categories'),
      subcategory: _optionalString(json, 'subcategory'),
      tags: _requireStringList(json, 'tags'),
      platforms: _requireStringList(json, 'platforms'),
      requirements:
          RegistryRequirements.fromJson(_requireMap(json, 'requirements')),
      dependencies: _requireStringMap(json, 'dependencies'),
      manifestUrl: _requireString(json, 'manifestUrl'),
      versionManifestUrl: _requireString(json, 'versionManifestUrl'),
      preview: rawPreview is Map<String, dynamic>
          ? RegistryPreviewMeta.fromJson(rawPreview)
          : null,
      publishedAt: _optionalString(json, 'publishedAt'),
    );
  }

  /// Human-readable component name.
  final String name;

  /// Unique lowercase kebab-case identifier.
  final String slug;

  /// Version represented by this index summary.
  final String version;

  /// Latest stable semantic version published for this component.
  final String latestVersion;

  /// All immutable versions available for this component.
  final List<VersionReference> versions;

  /// Short summary shown in listings.
  final String summary;

  /// Detailed component description.
  final String description;

  /// Component author metadata.
  final RegistryAuthor author;

  /// SPDX license identifier.
  final String license;

  /// Registry categories assigned to this component.
  final List<String> categories;

  /// Optional subcategory label.
  final String? subcategory;

  /// Searchable topic tags.
  final List<String> tags;

  /// Supported Flutter target platforms.
  final List<String> platforms;

  /// Flutter and Dart SDK version requirements.
  final RegistryRequirements requirements;

  /// Package dependencies keyed by pub package name.
  final Map<String, String> dependencies;

  /// Optional live preview and screenshot metadata.
  final RegistryPreviewMeta? preview;

  /// Relative URL to the floating latest component manifest.
  final String manifestUrl;

  /// Relative URL to the immutable versioned manifest.
  final String versionManifestUrl;

  /// Optional ISO-8601 publication timestamp.
  final String? publishedAt;
}

/// Top-level `/r/registry.json` index response model.
class RegistryIndex {
  /// Creates a [RegistryIndex].
  const RegistryIndex({
    required this.schemaVersion,
    required this.registryVersion,
    required this.componentCount,
    required this.items,
  });

  /// Parses a [RegistryIndex] from decoded [json].
  factory RegistryIndex.fromJson(Map<String, dynamic> json) {
    final countRaw = json['componentCount'];
    if (countRaw is! int || countRaw < 0) {
      throw RegistryFormatException(
          'Registry index missing integer "componentCount".');
    }
    return RegistryIndex(
      schemaVersion: _requireString(json, 'schemaVersion'),
      registryVersion: _requireString(json, 'registryVersion'),
      componentCount: countRaw,
      items: _requireList(json, 'items')
          .map((item) =>
              RegistryIndexItem.fromJson(_requireMapValue(item, 'items[]')))
          .toList(),
    );
  }

  /// Registry manifest schema version.
  final String schemaVersion;

  /// Registry format version identifier.
  final String registryVersion;

  /// Total number of published components in [items].
  final int componentCount;

  /// Summary records for every published component.
  final List<RegistryIndexItem> items;
}

/// Full published manifest for a specific component version.
class ComponentManifest {
  /// Creates a [ComponentManifest].
  const ComponentManifest({
    required this.schemaVersion,
    required this.name,
    required this.slug,
    required this.version,
    required this.latestVersion,
    required this.versions,
    required this.manifestUrl,
    required this.versionManifestUrl,
    required this.summary,
    required this.description,
    required this.author,
    required this.license,
    required this.categories,
    required this.tags,
    required this.requirements,
    required this.platforms,
    required this.dependencies,
    required this.devDependencies,
    required this.files,
    required this.pubspec,
    this.subcategory,
    this.installNotes,
    this.publishedAt,
    this.preview,
  });

  /// Parses and validates a [ComponentManifest] from decoded [json].
  factory ComponentManifest.fromJson(Map<String, dynamic> json) {
    final version = _requireString(json, 'version');
    try {
      Version.parse(version);
    } on FormatException {
      throw RegistryFormatException(
          'Invalid semantic version "$version" in manifest.');
    }

    final rawDevDeps = json['devDependencies'];
    final devDependencies = rawDevDeps == null
        ? const <String, String>{}
        : _requireStringMap(json, 'devDependencies');

    final rawPreview = json['preview'];
    return ComponentManifest(
      schemaVersion: _requireString(json, 'schemaVersion'),
      name: _requireString(json, 'name'),
      slug: _requireString(json, 'slug'),
      version: version,
      latestVersion: _optionalString(json, 'latestVersion') ?? version,
      versions: (json['versions'] is List<dynamic>)
          ? (json['versions'] as List<dynamic>)
              .map((item) => VersionReference.fromJson(
                  _requireMapValue(item, 'versions[]')))
              .toList()
          : const [],
      manifestUrl: _requireString(json, 'manifestUrl'),
      versionManifestUrl: _requireString(json, 'versionManifestUrl'),
      summary: _optionalString(json, 'summary') ??
          _requireString(json, 'description'),
      description: _requireString(json, 'description'),
      author: RegistryAuthor.fromJson(_requireMap(json, 'author')),
      license: _requireString(json, 'license'),
      categories: _requireStringList(json, 'categories'),
      subcategory: _optionalString(json, 'subcategory'),
      tags: _requireStringList(json, 'tags'),
      requirements:
          RegistryRequirements.fromJson(_requireMap(json, 'requirements')),
      platforms: _requireStringList(json, 'platforms'),
      dependencies: _requireStringMap(json, 'dependencies'),
      devDependencies: devDependencies,
      files: _requireList(json, 'files')
          .map((item) => ComponentFileDeclaration.fromJson(
              _requireMapValue(item, 'files[]')))
          .toList(),
      pubspec:
          ComponentPubspecDeclaration.fromJson(_requireMap(json, 'pubspec')),
      installNotes: _optionalString(json, 'installNotes'),
      publishedAt: _optionalString(json, 'publishedAt'),
      preview: rawPreview is Map<String, dynamic>
          ? RegistryPreviewMeta.fromJson(rawPreview)
          : null,
    );
  }

  /// Manifest schema version.
  final String schemaVersion;

  /// Human-readable component display name.
  final String name;

  /// Unique lowercase kebab-case slug.
  final String slug;

  /// Semantic version described by this manifest.
  final String version;

  /// Latest stable semantic version published for [slug].
  final String latestVersion;

  /// All published version references for [slug].
  final List<VersionReference> versions;

  /// Floating URL pointing to the latest manifest for [slug].
  final String manifestUrl;

  /// Immutable URL pointing to this exact [version] manifest.
  final String versionManifestUrl;

  /// Short summary text.
  final String summary;

  /// Full component description.
  final String description;

  /// Component author metadata.
  final RegistryAuthor author;

  /// SPDX license identifier.
  final String license;

  /// Registry categories assigned to the component.
  final List<String> categories;

  /// Optional subcategory label.
  final String? subcategory;

  /// Descriptive search tags.
  final List<String> tags;

  /// Supported Flutter target platforms.
  final List<String> platforms;

  /// Minimum Flutter and Dart SDK requirements.
  final RegistryRequirements requirements;

  /// Required `dependencies` keyed by pub package name.
  final Map<String, String> dependencies;

  /// Optional `dev_dependencies` keyed by pub package name.
  final Map<String, String> devDependencies;

  /// Complete list of declared component files (installable and preview-only).
  final List<ComponentFileDeclaration> files;

  /// Pubspec resources (assets, shaders, fonts) required by this component.
  final ComponentPubspecDeclaration pubspec;

  /// Optional post-install notes displayed to the user after installation.
  final String? installNotes;

  /// Optional ISO-8601 publication timestamp.
  final String? publishedAt;

  /// Optional preview routing and media metadata.
  final RegistryPreviewMeta? preview;

  /// Files marked `installable: true` that should be copied into consumer apps.
  List<ComponentFileDeclaration> get installableFiles =>
      files.where((file) => file.installable).toList();
}

String _requireString(Map<String, dynamic> json, String key) {
  final value = json[key];
  if (value is! String || value.trim().isEmpty) {
    throw RegistryFormatException(
        'Manifest missing required string field "$key".');
  }
  return value;
}

String? _optionalString(Map<String, dynamic> json, String key) {
  final value = json[key];
  if (value == null) return null;
  if (value is! String) {
    throw RegistryFormatException(
        'Manifest field "$key" must be a string when present.');
  }
  return value;
}

Map<String, dynamic> _requireMap(Map<String, dynamic> json, String key) {
  final value = json[key];
  return _requireMapValue(value, key);
}

Map<String, dynamic> _requireMapValue(Object? value, String label) {
  if (value is! Map<String, dynamic>) {
    throw RegistryFormatException(
        'Manifest field "$label" must be a JSON object.');
  }
  return value;
}

List<dynamic> _requireList(Map<String, dynamic> json, String key) {
  final value = json[key];
  if (value is! List<dynamic>) {
    throw RegistryFormatException(
        'Manifest field "$key" must be a JSON array.');
  }
  return value;
}

List<String> _requireStringList(Map<String, dynamic> json, String key) {
  final raw = _requireList(json, key);
  return raw.map((item) {
    if (item is! String || item.isEmpty) {
      throw RegistryFormatException(
          'Elements of "$key" must be non-empty strings.');
    }
    return item;
  }).toList();
}

Map<String, String> _requireStringMap(Map<String, dynamic> json, String key) {
  final map = _requireMap(json, key);
  final out = <String, String>{};
  for (final entry in map.entries) {
    final val = entry.value;
    if (val is! String || val.trim().isEmpty) {
      throw RegistryFormatException(
          'Entry "$key.${entry.key}" must be a non-empty string.');
    }
    out[entry.key] = val;
  }
  return out;
}
