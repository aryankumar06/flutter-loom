import 'package:pub_semver/pub_semver.dart';

import '../security/checksum_verifier.dart';
import '../security/path_validator.dart';
import 'registry_client.dart';
import 'registry_models.dart';

/// Resolves component versions cleanly and validates manifest integrity before downloads begin.
class RegistryResolver {
  /// Creates a [RegistryResolver] backed by [client].
  RegistryResolver(this.client);

  /// HTTP client used to retrieve index and component manifests.
  final RegistryClient client;

  /// Resolves either the requested [version] or the component's current stable `latestVersion`,
  /// fetches the immutable version manifest (`/r/components/<slug>/<version>.json`), and
  /// validates every declared file, destination target, download URL, and SHA-256 format.
  Future<ComponentManifest> resolveManifest({
    required String slug,
    String? requestedVersion,
  }) async {
    PathValidator.validateSlug(slug);

    final String targetVersion;
    if (requestedVersion != null && requestedVersion.trim().isNotEmpty) {
      final cleaned = requestedVersion.trim();
      try {
        Version.parse(cleaned);
      } on FormatException {
        throw RegistryFormatException(
          'Invalid semantic version "$cleaned". Expected MAJOR.MINOR.PATCH.',
        );
      }
      targetVersion = cleaned;
    } else {
      final latestManifest = await client.fetchLatestManifest(slug);
      targetVersion = latestManifest.latestVersion;
    }

    final versionManifest =
        await client.fetchVersionManifest(slug, targetVersion);
    if (versionManifest.slug != slug) {
      throw RegistryFormatException(
        'Manifest slug mismatch: expected "$slug", got "${versionManifest.slug}".',
      );
    }
    if (versionManifest.version != targetVersion) {
      throw RegistryFormatException(
        'Manifest version mismatch: expected "$targetVersion", got "${versionManifest.version}".',
      );
    }

    _validateManifestSecurityAndAssets(versionManifest);
    return versionManifest;
  }

  void _validateManifestSecurityAndAssets(ComponentManifest manifest) {
    final declaredTargets = <String>{};

    for (final file in manifest.files) {
      PathValidator.validateSafeRelativePath(file.source, label: 'source path');
      PathValidator.validateInstallTarget(file.target, fileType: file.type);
      if (!declaredTargets.add(file.target)) {
        throw SecurityPathException(
          'Duplicate target path "${file.target}" in manifest ${manifest.slug}@${manifest.version}.',
        );
      }
      PathValidator.resolveDownloadUri(file.url, client.baseUri);
      if (!ChecksumVerifier.isValidSha256Hex(file.sha256)) {
        throw ChecksumFormatException(
          'Malformed SHA-256 checksum "${file.sha256}" declared for "${file.target}".',
        );
      }
    }

    for (final asset in manifest.pubspec.assets) {
      if (!declaredTargets.contains(asset)) {
        throw RegistryFormatException(
          'Declared pubspec asset "$asset" has no matching file entry in manifest.',
        );
      }
    }

    for (final shader in manifest.pubspec.shaders) {
      if (!declaredTargets.contains(shader)) {
        throw RegistryFormatException(
          'Declared pubspec shader "$shader" has no matching file entry in manifest.',
        );
      }
    }

    for (final family in manifest.pubspec.fonts) {
      for (final font in family.fonts) {
        if (!declaredTargets.contains(font.asset)) {
          throw RegistryFormatException(
            'Declared font asset "${font.asset}" has no matching file entry in manifest.',
          );
        }
      }
    }
  }
}
