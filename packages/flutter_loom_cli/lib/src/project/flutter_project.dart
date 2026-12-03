import 'dart:io';

import 'package:path/path.dart' as p;
import 'package:pub_semver/pub_semver.dart';
import 'package:yaml/yaml.dart';

import '../registry/registry_models.dart';

class FlutterProjectException implements Exception {
  FlutterProjectException(this.message);

  final String message;

  @override
  String toString() => message;
}

class SdkCompatibilityException implements Exception {
  SdkCompatibilityException(this.message);

  final String message;

  @override
  String toString() => message;
}

/// Inspects and validates the local Flutter project rooted at [rootDir].
class FlutterProject {
  FlutterProject({
    required this.rootDir,
    required this.pubspecFile,
    required this.packageName,
    required this.dartSdkConstraint,
    required this.flutterSdkConstraint,
    required this.dependencies,
    required this.devDependencies,
  });

  final String rootDir;
  final File pubspecFile;
  final String packageName;
  final VersionConstraint dartSdkConstraint;
  final VersionConstraint? flutterSdkConstraint;
  final Map<String, Object?> dependencies;
  final Map<String, Object?> devDependencies;

  static FlutterProject load(String directoryPath) {
    final normalizedRoot = p.normalize(p.absolute(directoryPath));
    final pubspecFile = File(p.join(normalizedRoot, 'pubspec.yaml'));

    if (!pubspecFile.existsSync()) {
      throw FlutterProjectException(
        'No pubspec.yaml found in "$normalizedRoot".\nRun this command inside the root of an existing Flutter project.',
      );
    }

    final rawContent = pubspecFile.readAsStringSync();
    final dynamic parsed;
    try {
      parsed = loadYaml(rawContent);
    } on YamlException catch (e) {
      throw FlutterProjectException(
        'Malformed pubspec.yaml in "$normalizedRoot": ${e.message}',
      );
    }

    if (parsed is! YamlMap) {
      throw FlutterProjectException(
        'Invalid pubspec.yaml in "$normalizedRoot": root document must be a YAML map.',
      );
    }

    final packageName = parsed['name'];
    if (packageName is! String || packageName.trim().isEmpty) {
      throw FlutterProjectException(
        'Invalid pubspec.yaml: missing package "name".',
      );
    }

    final depsRaw = parsed['dependencies'];
    final deps = _yamlMapToMap(depsRaw);
    final devDeps = _yamlMapToMap(parsed['dev_dependencies']);

    final envRaw = parsed['environment'];
    if (envRaw is! YamlMap) {
      throw FlutterProjectException(
        'Invalid pubspec.yaml: missing "environment" SDK constraints.',
      );
    }

    final flutterDep = deps['flutter'];
    final hasFlutterSdkDep =
        flutterDep is Map && flutterDep['sdk'] == 'flutter';
    final hasFlutterEnv = envRaw['flutter'] is String;
    if (!hasFlutterSdkDep && !hasFlutterEnv) {
      throw FlutterProjectException(
        'Project "$packageName" does not depend on the Flutter SDK (missing dependencies.flutter.sdk: flutter).',
      );
    }

    final rawDartSdk = envRaw['sdk'];
    if (rawDartSdk is! String || rawDartSdk.trim().isEmpty) {
      throw FlutterProjectException(
        'Invalid pubspec.yaml: missing "environment.sdk" Dart constraint.',
      );
    }

    final VersionConstraint dartConstraint;
    try {
      dartConstraint = VersionConstraint.parse(rawDartSdk.trim());
    } on FormatException catch (e) {
      throw FlutterProjectException(
        'Invalid Dart SDK constraint "$rawDartSdk" in pubspec.yaml: ${e.message}',
      );
    }

    VersionConstraint? flutterConstraint;
    final rawFlutterSdk = envRaw['flutter'];
    if (rawFlutterSdk != null) {
      if (rawFlutterSdk is! String || rawFlutterSdk.trim().isEmpty) {
        throw FlutterProjectException(
          'Invalid "environment.flutter" constraint in pubspec.yaml.',
        );
      }
      try {
        flutterConstraint = VersionConstraint.parse(rawFlutterSdk.trim());
      } on FormatException catch (e) {
        throw FlutterProjectException(
          'Invalid Flutter SDK constraint "$rawFlutterSdk" in pubspec.yaml: ${e.message}',
        );
      }
    }

    return FlutterProject(
      rootDir: normalizedRoot,
      pubspecFile: pubspecFile,
      packageName: packageName.trim(),
      dartSdkConstraint: dartConstraint,
      flutterSdkConstraint: flutterConstraint,
      dependencies: deps,
      devDependencies: devDeps,
    );
  }

  /// Validates that the project's Dart/Flutter constraints and active runtime Dart SDK
  /// are compatible with [requirements].
  void verifyCompatibility(RegistryRequirements requirements,
      {Version? activeDartVersion}) {
    final VersionConstraint requiredDart;
    try {
      requiredDart = VersionConstraint.parse(requirements.dart.trim());
    } on FormatException catch (e) {
      throw RegistryFormatException(
        'Invalid component Dart SDK constraint "${requirements.dart}": ${e.message}',
      );
    }

    final VersionConstraint requiredFlutter;
    try {
      requiredFlutter = VersionConstraint.parse(requirements.flutter.trim());
    } on FormatException catch (e) {
      throw RegistryFormatException(
        'Invalid component Flutter SDK constraint "${requirements.flutter}": ${e.message}',
      );
    }

    if (!dartSdkConstraint.allowsAny(requiredDart)) {
      throw SdkCompatibilityException(
        'Incompatible Dart SDK constraint: project "$packageName" uses "$dartSdkConstraint", '
        'while component requires "$requiredDart".',
      );
    }

    if (flutterSdkConstraint != null &&
        !flutterSdkConstraint!.allowsAny(requiredFlutter)) {
      throw SdkCompatibilityException(
        'Incompatible Flutter SDK constraint: project "$packageName" uses "$flutterSdkConstraint", '
        'while component requires "$requiredFlutter".',
      );
    }

    final currentDart = activeDartVersion ?? _tryParseActiveDartVersion();
    if (currentDart != null && !requiredDart.allows(currentDart)) {
      throw SdkCompatibilityException(
        'Installed Dart SDK ($currentDart) does not satisfy component requirement "$requiredDart".',
      );
    }
  }

  static Version? _tryParseActiveDartVersion() {
    final match = RegExp(r'^(\d+\.\d+\.\d+)').firstMatch(Platform.version);
    if (match == null) return null;
    try {
      return Version.parse(match.group(1)!);
    } on FormatException {
      return null;
    }
  }

  static Map<String, Object?> _yamlMapToMap(Object? raw) {
    if (raw is! YamlMap) return <String, Object?>{};
    final out = <String, Object?>{};
    for (final entry in raw.entries) {
      out[entry.key.toString()] = entry.value;
    }
    return out;
  }
}
