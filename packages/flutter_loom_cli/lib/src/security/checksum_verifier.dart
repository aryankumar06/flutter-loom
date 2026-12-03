import 'dart:convert';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';

class ChecksumMismatchException implements Exception {
  ChecksumMismatchException({
    required this.targetPath,
    required this.expectedSha256,
    required this.actualSha256,
  });

  final String targetPath;
  final String expectedSha256;
  final String actualSha256;

  @override
  String toString() =>
      'SHA-256 checksum mismatch for "$targetPath": expected $expectedSha256, got $actualSha256.';
}

class ChecksumFormatException implements Exception {
  ChecksumFormatException(this.message);

  final String message;

  @override
  String toString() => message;
}

/// Computes and verifies SHA-256 checksums for downloaded registry files.
class ChecksumVerifier {
  const ChecksumVerifier();

  static final RegExp _sha256Regex = RegExp(r'^[a-fA-F0-9]{64}$');

  static bool isValidSha256Hex(String value) => _sha256Regex.hasMatch(value);

  static String computeSha256(Uint8List bytes) =>
      sha256.convert(bytes).toString();

  static String computeStringSha256(String text) =>
      sha256.convert(utf8.encode(text)).toString();

  /// Verifies [bytes] against [expectedSha256]. Throws on format error or mismatch.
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
