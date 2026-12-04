import 'dart:io';
import 'dart:typed_data';

import 'package:path/path.dart' as p;

import '../security/path_validator.dart';

/// Exception thrown when target files already exist and overwriting is disabled.
class FileConflictException implements Exception {
  /// Creates a file conflict exception listing [conflictingTargets].
  FileConflictException(this.conflictingTargets);

  /// Relative target paths that already exist on disk.
  final List<String> conflictingTargets;

  @override
  String toString() =>
      'Existing file conflict(s) detected: ${conflictingTargets.join(', ')}. Re-run with --force to overwrite.';
}

/// Planned atomic file write within the target Flutter project.
class PlannedFileWrite {
  /// Creates a [PlannedFileWrite] record for [relativeTarget].
  PlannedFileWrite({
    required this.relativeTarget,
    required this.absolutePath,
    required this.bytes,
    required this.alreadyExists,
  });

  /// Normalized project-relative destination path.
  final String relativeTarget;

  /// Resolved path inside the project root.
  final String absolutePath;

  /// Verified file bytes to write.
  final Uint8List bytes;

  /// Whether a file already exists at [absolutePath].
  final bool alreadyExists;
}

class _BackupRecord {
  _BackupRecord({
    required this.file,
    required this.existedBefore,
    required this.previousBytes,
  });

  final File file;
  final bool existedBefore;
  final Uint8List? previousBytes;
}

/// Manages contained atomic file writes inside the target Flutter project with rollback support.
class FileManager {
  /// Creates a stateless [FileManager].
  const FileManager();

  /// Resolves every target inside [projectRoot] (checking symlink escapes) and marks conflicts.
  List<PlannedFileWrite> planWrites({
    required String projectRoot,
    required Map<String, Uint8List> bytesByTarget,
  }) {
    final plans = <PlannedFileWrite>[];
    for (final entry in bytesByTarget.entries) {
      final absPath = PathValidator.resolveContainedFilePath(
        projectRoot: projectRoot,
        relativeTarget: entry.key,
      );
      final exists = File(absPath).existsSync();
      plans.add(
        PlannedFileWrite(
          relativeTarget: entry.key,
          absolutePath: absPath,
          bytes: entry.value,
          alreadyExists: exists,
        ),
      );
    }
    return plans;
  }

  /// Writes all [plans] to disk cleanly. If any write fails, rolls back all files modified in this batch.
  FileWriteTransaction applyWrites({
    required String projectRoot,
    required List<PlannedFileWrite> plans,
    required bool overwriteExisting,
  }) {
    final transaction = FileWriteTransaction(projectRoot: projectRoot);
    try {
      for (final plan in plans) {
        if (plan.alreadyExists && !overwriteExisting) {
          throw FileConflictException([plan.relativeTarget]);
        }

        // Re-verify target containment right before touching disk.
        final verifiedPath = PathValidator.resolveContainedFilePath(
          projectRoot: projectRoot,
          relativeTarget: plan.relativeTarget,
        );
        final file = File(verifiedPath);
        final existed = file.existsSync();
        final previousBytes = existed ? file.readAsBytesSync() : null;

        transaction._recordBackup(
          _BackupRecord(
            file: file,
            existedBefore: existed,
            previousBytes: previousBytes,
          ),
        );

        final parentDir = file.parent;
        if (!parentDir.existsSync()) {
          parentDir.createSync(recursive: true);
        }

        final tempFile = File(
          p.join(
            parentDir.path,
            '.${p.basename(file.path)}.tmp.${DateTime.now().microsecondsSinceEpoch}',
          ),
        );
        try {
          tempFile.writeAsBytesSync(plan.bytes, flush: true);
          tempFile.renameSync(file.path);
        } finally {
          if (tempFile.existsSync()) {
            tempFile.deleteSync();
          }
        }

        if (existed) {
          transaction.updatedTargets.add(plan.relativeTarget);
        } else {
          transaction.createdTargets.add(plan.relativeTarget);
        }
      }
      return transaction;
    } catch (_) {
      transaction.rollback();
      rethrow;
    }
  }
}

/// Tracks written files and restores original contents if installation fails.
class FileWriteTransaction {
  /// Creates a rollback transaction rooted at [projectRoot].
  FileWriteTransaction({required this.projectRoot});

  /// Absolute path to the target Flutter project root.
  final String projectRoot;
  final List<_BackupRecord> _records = [];

  /// Project-relative paths newly created during this transaction.
  final List<String> createdTargets = [];

  /// Project-relative paths overwritten during this transaction.
  final List<String> updatedTargets = [];

  void _recordBackup(_BackupRecord record) {
    _records.add(record);
  }

  /// Restores any overwritten files and removes newly created files in reverse order.
  void rollback() {
    for (final record in _records.reversed) {
      if (record.existedBefore && record.previousBytes != null) {
        record.file.parent.createSync(recursive: true);
        record.file.writeAsBytesSync(record.previousBytes!, flush: true);
      } else if (!record.existedBefore && record.file.existsSync()) {
        record.file.deleteSync();
      }
    }
  }
}
