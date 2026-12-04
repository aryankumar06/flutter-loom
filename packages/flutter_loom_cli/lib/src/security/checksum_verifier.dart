import 'dart:convert';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';

/// Exception thrown when a downloaded file's SHA-256 digest does not match.
class ChecksumMismatchException implements Exception {
  /// Creates a checksum mismatch error for [targetPath].
  ChecksumMismatchException({
    required this.targetPath,
    required this.expectedSha256,
    required this.actualSha256,
  });

  /// Relative destination path of the failing artifact.
  final String targetPath;

  /// Lowercase hex SHA-256 digest declared by the registry manifest.
  final String expectedSha256;

  /// Actual lowercase hex SHA-256 digest computed from downloaded bytes.
  final String actualSha256;

  @override
  String toString() =>
      'SHA-256 checksum mismatch for "$targetPath": expected $expectedSha256, got $actualSha256.';
}

/// Exception thrown when a manifest declares a malformed SHA-256 digest string.
class ChecksumFormatException implements Exception {
  /// Creates a checksum format error with [message].
  ChecksumFormatException(this.message);

  /// Human-readable description of the invalid digest format.
  final String message;

  @override
  String toString() => message;
}

/// Computes and verifies SHA-256 checksums for downloaded registry files.
class ChecksumVerifier {
  /// Creates a stateless [ChecksumVerifier].
  const ChecksumVerifier();

  static final RegExp _sha256Regex = RegExp(r'^[a-fA-F0-9]{64}$');

  /// Returns whether [value] is a 64-character hexadecimal SHA-256 string.
  static bool isValidSha256Hex(String value) => _sha256Regex.hasMatch(value);

  /// Computes the lowercase hexadecimal SHA-256 digest of [bytes].
  static String computeSha256(Uint8List bytes) =>
      sha256.convert(bytes).toString();

  /// Computes the lowercase hexadecimal SHA-256 digest of UTF-8 [text].
  static String computeStringSha256(String text) =>
      sha256.convert(utf8.encode(text)).toString();

  /// Verifies [bytes] against [expectedSha256].
  ///
  /// Throws [ChecksumFormatException] when [expectedSha256] is malformed, or
  /// [ChecksumMismatchException] when the computed digest differs.
  static void verifyBytes({
    required String targetPath,
    required Uint8List bytes,
    required String expectedSha256,
  }) {
    if (!isValidSha256Hex(expectedSha256)) {
      throw ChecksumFormatException(
        'Invalid SHA-256 digest "$expectedSha256" declared for "$targetPath".',
      );
    }
    final actual = computeSha256(bytes);
    if (actual.toLowerCase() != expectedSha256.toLowerCase()) {
      throw ChecksumMismatchException(
        targetPath: targetPath,
        expectedSha256: expectedSha256.toLowerCase(),
        actualSha256: actual.toLowerCase(),
      );
    }
  }
}
