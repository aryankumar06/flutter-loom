import 'dart:io';

import 'package:yaml/yaml.dart';
import 'package:yaml_edit/yaml_edit.dart';

import '../registry/registry_models.dart';
import 'dependency_manager.dart';

class PubspecUpdateSummary {
  const PubspecUpdateSummary({
    required this.addedDependencies,
    required this.addedDevDependencies,
    required this.addedAssets,
    required this.addedShaders,
    required this.addedFonts,
    required this.modified,
  });

  final Map<String, String> addedDependencies;
  final Map<String, String> addedDevDependencies;
  final List<String> addedAssets;
  final List<String> addedShaders;
  final List<String> addedFonts;
  final bool modified;
}

class PubspecBackup {
  PubspecBackup({required this.file, required this.originalContent});

  final File file;
  final String originalContent;

  void restore() {
    file.writeAsStringSync(originalContent, flush: true);
  }
}

/// Surgically updates `pubspec.yaml` dependencies, assets, shaders, and fonts while
/// preserving existing entries, formatting, and user comments.
class PubspecManager {
  const PubspecManager({
    this.dependencyManager = const DependencyManager(),
  });

  final DependencyManager dependencyManager;

  PubspecUpdateSummary planUpdates({
    required File pubspecFile,
    required Map<String, Object?> existingDependencies,
    required Map<String, Object?> existingDevDependencies,
    required ComponentManifest manifest,
  }) {
    final depPlan = dependencyManager.planChanges(
      existingDependencies: existingDependencies,
      existingDevDependencies: existingDevDependencies,
      requiredDependencies: manifest.dependencies,
      requiredDevDependencies: manifest.devDependencies,
    );

    final raw = pubspecFile.readAsStringSync();
    final root = loadYaml(raw) as YamlMap;
    final flutterSection =
        root['flutter'] is YamlMap ? root['flutter'] as YamlMap : null;

    final existingAssets = _readStringList(flutterSection?['assets']);
    final existingShaders = _readStringList(flutterSection?['shaders']);
    final existingFontKeys = _readExistingFontKeys(flutterSection?['fonts']);

    final addedAssets = manifest.pubspec.assets
        .where((asset) => !existingAssets.contains(asset))
        .toList();
    final addedShaders = manifest.pubspec.shaders
        .where((shader) => !existingShaders.contains(shader))
        .toList();

    final addedFonts = <String>[];
    for (final family in manifest.pubspec.fonts) {
      for (final font in family.fonts) {
        final key = '${family.family}::${font.asset}';
        if (!existingFontKeys.contains(key)) {
          addedFonts.add('${family.family} (${font.asset})');
        }
      }
    }

    final modified = depPlan.hasChanges ||
        addedAssets.isNotEmpty ||
        addedShaders.isNotEmpty ||
        addedFonts.isNotEmpty;

    return PubspecUpdateSummary(
      addedDependencies: depPlan.addedDependencies,
      addedDevDependencies: depPlan.addedDevDependencies,
      addedAssets: addedAssets,
      addedShaders: addedShaders,
      addedFonts: addedFonts,
      modified: modified,
    );
  }

  /// Applies verified dependency, asset, shader, and font updates to [pubspecFile]
  /// and returns a backup handle so callers can roll back cleanly if `pub get` fails.
  PubspecBackup applyUpdates({
    required File pubspecFile,
    required PubspecUpdateSummary summary,
    required ComponentManifest manifest,
  }) {
    final originalContent = pubspecFile.readAsStringSync();
    final backup =
        PubspecBackup(file: pubspecFile, originalContent: originalContent);

    if (!summary.modified) {
      return backup;
    }

    final editor = YamlEditor(originalContent);

    _mergeDependencySection(editor, 'dependencies', summary.addedDependencies);
    _mergeDependencySection(
        editor, 'dev_dependencies', summary.addedDevDependencies);

    final hasFlutterChanges = summary.addedAssets.isNotEmpty ||
        summary.addedShaders.isNotEmpty ||
        summary.addedFonts.isNotEmpty;

    if (hasFlutterChanges) {
      _ensureMapNode(editor, ['flutter']);

      if (summary.addedAssets.isNotEmpty) {
        _appendUniqueStringList(
            editor, ['flutter', 'assets'], summary.addedAssets);
      }
      if (summary.addedShaders.isNotEmpty) {
        _appendUniqueStringList(
            editor, ['flutter', 'shaders'], summary.addedShaders);
      }
      if (summary.addedFonts.isNotEmpty) {
        _mergeFonts(editor, manifest.pubspec.fonts);
      }
    }

    final updatedContent = editor.toString();
    // Validate resulting YAML before writing to disk.
    loadYaml(updatedContent);

    pubspecFile.writeAsStringSync(updatedContent, flush: true);
    return backup;
  }

  void _mergeDependencySection(
    YamlEditor editor,
    String sectionKey,
    Map<String, String> additions,
  ) {
    if (additions.isEmpty) return;
    _ensureMapNode(editor, [sectionKey]);
    for (final entry in additions.entries) {
      editor.update([sectionKey, entry.key], entry.value);
    }
  }

  void _ensureMapNode(YamlEditor editor, List<Object?> path) {
    final existing = editor.parseAt(path, orElse: () => YamlScalar.wrap(null));
    if (existing is! YamlMap) {
      editor.update(path, <String, Object?>{});
    }
  }

  void _appendUniqueStringList(
    YamlEditor editor,
    List<Object?> path,
    List<String> itemsToAdd,
  ) {
    final node = editor.parseAt(path, orElse: () => YamlScalar.wrap(null));
    if (node is! YamlList) {
      editor.update(path, itemsToAdd);
      return;
    }
    final existingSet = node.map((e) => e.toString()).toSet();
    for (final item in itemsToAdd) {
      if (!existingSet.contains(item)) {
        editor.appendToList(path, item);
        existingSet.add(item);
      }
    }
  }

  void _mergeFonts(
    YamlEditor editor,
    List<FontFamilyDeclaration> requiredFamilies,
  ) {
    const fontsPath = ['flutter', 'fonts'];
    final node = editor.parseAt(fontsPath, orElse: () => YamlScalar.wrap(null));

    if (node is! YamlList) {
      editor.update(
        fontsPath,
        requiredFamilies.map(_familyToYamlCompatibleMap).toList(),
      );
      return;
    }

    for (final reqFamily in requiredFamilies) {
      var foundIdx = -1;
      for (var i = 0; i < node.length; i += 1) {
        final item = node[i];
        if (item is YamlMap && item['family']?.toString() == reqFamily.family) {
          foundIdx = i;
          break;
        }
      }

      if (foundIdx == -1) {
        editor.appendToList(fontsPath, _familyToYamlCompatibleMap(reqFamily));
        continue;
      }

      final existingFamilyMap = node[foundIdx] as YamlMap;
      final existingFontsList = existingFamilyMap['fonts'];
      final familyFontsPath = ['flutter', 'fonts', foundIdx, 'fonts'];

      if (existingFontsList is! YamlList) {
        editor.update(
          familyFontsPath,
          reqFamily.fonts.map(_fontAssetToMap).toList(),
        );
        continue;
      }

      final existingAssets = <String>{};
      for (final f in existingFontsList) {
        if (f is YamlMap && f['asset'] != null) {
          existingAssets.add(f['asset'].toString());
        }
      }

      for (final font in reqFamily.fonts) {
        if (!existingAssets.contains(font.asset)) {
          editor.appendToList(familyFontsPath, _fontAssetToMap(font));
          existingAssets.add(font.asset);
        }
      }
    }
  }

  Map<String, Object?> _familyToYamlCompatibleMap(
          FontFamilyDeclaration family) =>
      {
        'family': family.family,
        'fonts': family.fonts.map(_fontAssetToMap).toList(),
      };

  Map<String, Object?> _fontAssetToMap(FontAssetDeclaration font) {
    final map = <String, Object?>{'asset': font.asset};
    if (font.weight != null) map['weight'] = font.weight;
    if (font.style != null) map['style'] = font.style;
    return map;
  }

  Set<String> _readStringList(Object? raw) {
    if (raw is! YamlList) return <String>{};
    return raw.map((item) => item.toString()).toSet();
  }

  Set<String> _readExistingFontKeys(Object? raw) {
    if (raw is! YamlList) return <String>{};
    final out = <String>{};
    for (final familyNode in raw) {
      if (familyNode is! YamlMap) continue;
      final familyName = familyNode['family']?.toString();
      final fontsList = familyNode['fonts'];
      if (familyName == null || fontsList is! YamlList) continue;
      for (final fontEntry in fontsList) {
        if (fontEntry is YamlMap && fontEntry['asset'] != null) {
          out.add('$familyName::${fontEntry['asset']}');
        }
      }
    }
    return out;
  }
}
