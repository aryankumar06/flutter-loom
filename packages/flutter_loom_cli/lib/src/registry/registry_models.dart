import 'package:pub_semver/pub_semver.dart';

class RegistryFormatException implements Exception {
  RegistryFormatException(this.message);

  final String message;

  @override
  String toString() => message;
}

class RegistryAuthor {
  const RegistryAuthor({
    required this.name,
    required this.github,
  });

  factory RegistryAuthor.fromJson(Map<String, dynamic> json) {
    return RegistryAuthor(
      name: _requireString(json, 'name'),
      github: _requireString(json, 'github'),
    );
  }

  final String name;
  final String github;
}

class RegistryRequirements {
  const RegistryRequirements({
    required this.flutter,
    required this.dart,
  });

  factory RegistryRequirements.fromJson(Map<String, dynamic> json) {
    return RegistryRequirements(
      flutter: _requireString(json, 'flutter'),
      dart: _requireString(json, 'dart'),
    );
  }

  final String flutter;
  final String dart;
}

class VersionReference {
  const VersionReference({
    required this.version,
    required this.manifestUrl,
    this.publishedAt,
  });

  factory VersionReference.fromJson(Map<String, dynamic> json) {
    return VersionReference(
      version: _requireString(json, 'version'),
      manifestUrl: _requireString(json, 'manifestUrl'),
      publishedAt: _optionalString(json, 'publishedAt'),
    );
  }

  final String version;
  final String manifestUrl;
  final String? publishedAt;
}

class RegistryPreviewMeta {
  const RegistryPreviewMeta({
    required this.route,
    required this.demoEntrypoint,
    this.demoWidget,
    this.demoUrl,
    this.screenshot,
    this.video,
  });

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

  final String route;
  final String demoEntrypoint;
  final String? demoWidget;
  final String? demoUrl;
  final String? screenshot;
  final String? video;
}

class FontAssetDeclaration {
  const FontAssetDeclaration({
    required this.asset,
    this.weight,
    this.style,
  });

  factory FontAssetDeclaration.fromJson(Map<String, dynamic> json) {
    final rawWeight = json['weight'];
    return FontAssetDeclaration(
      asset: _requireString(json, 'asset'),
      weight: rawWeight is int ? rawWeight : null,
      style: _optionalString(json, 'style'),
    );
  }

  final String asset;
  final int? weight;
  final String? style;
}

class FontFamilyDeclaration {
  const FontFamilyDeclaration({
    required this.family,
    required this.fonts,
  });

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

  final String family;
  final List<FontAssetDeclaration> fonts;
}

class ComponentPubspecDeclaration {
  const ComponentPubspecDeclaration({
    required this.assets,
    required this.shaders,
    required this.fonts,
  });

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

  final List<String> assets;
  final List<String> shaders;
  final List<FontFamilyDeclaration> fonts;
}

class ComponentFileDeclaration {
  const ComponentFileDeclaration({
    required this.source,
    required this.target,
    required this.type,
    required this.installable,
    required this.url,
    required this.sha256,
    required this.sizeBytes,
  });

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

  final String source;
  final String target;
  final String type;
  final bool installable;
  final String url;
  final String sha256;
  final int sizeBytes;
}

class RegistryIndexItem {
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

  final String name;
  final String slug;
  final String version;
  final String latestVersion;
  final List<VersionReference> versions;
  final String summary;
  final String description;
  final RegistryAuthor author;
  final String license;
  final List<String> categories;
  final String? subcategory;
  final List<String> tags;
  final List<String> platforms;
  final RegistryRequirements requirements;
  final Map<String, String> dependencies;
  final RegistryPreviewMeta? preview;
  final String manifestUrl;
  final String versionManifestUrl;
  final String? publishedAt;
}

class RegistryIndex {
  const RegistryIndex({
    required this.schemaVersion,
    required this.registryVersion,
    required this.componentCount,
    required this.items,
  });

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

  final String schemaVersion;
  final String registryVersion;
  final int componentCount;
  final List<RegistryIndexItem> items;
}

class ComponentManifest {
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

  final String schemaVersion;
  final String name;
  final String slug;
  final String version;
  final String latestVersion;
  final List<VersionReference> versions;
  final String manifestUrl;
  final String versionManifestUrl;
  final String summary;
  final String description;
  final RegistryAuthor author;
  final String license;
  final List<String> categories;
  final String? subcategory;
  final List<String> tags;
  final RegistryRequirements requirements;
  final List<String> platforms;
  final Map<String, String> dependencies;
  final Map<String, String> devDependencies;
  final List<ComponentFileDeclaration> files;
  final ComponentPubspecDeclaration pubspec;
  final String? installNotes;
  final String? publishedAt;
  final RegistryPreviewMeta? preview;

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
