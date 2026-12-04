import 'package:pub_semver/pub_semver.dart';

/// Exception thrown when required package constraints conflict with `pubspec.yaml`.
class DependencyConflictException implements Exception {
  /// Creates a dependency conflict error with [message].
  DependencyConflictException(this.message);

  /// Human-readable description of the conflicting constraint.
  final String message;

  @override
  String toString() => message;
}

/// Summary of package dependency changes planned for `pubspec.yaml`.
class DependencyPlan {
  /// Creates a [DependencyPlan].
  const DependencyPlan({
    required this.addedDependencies,
    required this.addedDevDependencies,
    required this.alreadySatisfied,
  });

  /// Packages to add under `dependencies`.
  final Map<String, String> addedDependencies;

  /// Packages to add under `dev_dependencies`.
  final Map<String, String> addedDevDependencies;

  /// Required packages already satisfied by existing project constraints.
  final List<String> alreadySatisfied;

  /// Whether at least one new dependency needs to be written to `pubspec.yaml`.
  bool get hasChanges =>
      addedDependencies.isNotEmpty || addedDevDependencies.isNotEmpty;
}

/// Validates dependency version compatibility without ever silently downgrading user constraints.
class DependencyManager {
  /// Creates a stateless [DependencyManager].
  const DependencyManager();

  /// Computes a [DependencyPlan] from existing project dependencies and component requirements.
  ///
  /// Throws a [DependencyConflictException] if an existing constraint is incompatible.
  DependencyPlan planChanges({
    required Map<String, Object?> existingDependencies,
    required Map<String, Object?> existingDevDependencies,
    required Map<String, String> requiredDependencies,
    Map<String, String> requiredDevDependencies = const {},
  }) {
    final addedDeps = <String, String>{};
    final addedDevDeps = <String, String>{};
    final satisfied = <String>[];

    _evaluateGroup(
      groupLabel: 'dependencies',
      existing: existingDependencies,
      requiredMap: requiredDependencies,
      outAdd: addedDeps,
      outSatisfied: satisfied,
    );

    _evaluateGroup(
      groupLabel: 'dev_dependencies',
      existing: existingDevDependencies,
      requiredMap: requiredDevDependencies,
      outAdd: addedDevDeps,
      outSatisfied: satisfied,
    );

    return DependencyPlan(
      addedDependencies: addedDeps,
      addedDevDependencies: addedDevDeps,
      alreadySatisfied: satisfied,
    );
  }

  void _evaluateGroup({
    required String groupLabel,
    required Map<String, Object?> existing,
    required Map<String, String> requiredMap,
    required Map<String, String> outAdd,
    required List<String> outSatisfied,
  }) {
    for (final entry in requiredMap.entries) {
      final pkg = entry.key;
      final reqRaw = entry.value.trim();
      final VersionConstraint reqConstraint;
      try {
        reqConstraint = VersionConstraint.parse(reqRaw);
      } on FormatException catch (e) {
        throw DependencyConflictException(
          'Invalid version constraint "$reqRaw" for "$pkg": ${e.message}',
        );
      }

      if (!existing.containsKey(pkg)) {
        outAdd[pkg] = reqRaw;
        continue;
      }

      final existingValue = existing[pkg];
      if (existingValue == null) {
        // Explicit `pkg:` (any version) in pubspec.yaml matches all semver constraints.
        outSatisfied.add(pkg);
        continue;
      }
      if (existingValue is! String) {
        throw DependencyConflictException(
          'Cannot reconcile $groupLabel."$pkg": existing entry uses non-semver specification ($existingValue), while component requires "$reqRaw".',
        );
      }

      final VersionConstraint existingConstraint;
      try {
        existingConstraint = VersionConstraint.parse(existingValue.trim());
      } on FormatException catch (e) {
        throw DependencyConflictException(
          'Invalid existing constraint "$existingValue" for "$pkg" in pubspec.yaml: ${e.message}',
        );
      }

      if (!existingConstraint.allowsAny(reqConstraint)) {
        throw DependencyConflictException(
          'Dependency conflict in $groupLabel for "$pkg": project specifies "$existingConstraint", component requires "$reqConstraint".',
        );
      }

      // Preserve user's existing constraint rather than silently modifying or downgrading it.
      outSatisfied.add(pkg);
    }
  }
}
