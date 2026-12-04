## 0.1.1

- Added comprehensive `///` Dartdoc API documentation across `flutter_loom_cli` libraries, models, exceptions, installer components, and commands (`public_member_api_docs` compliant).

## 0.1.0

- Initial release of `flutter_loom_cli` supporting `list`, `info`, and `add` commands against the static Flutter Loom JSON registry.
- Added SHA-256 checksum verification, traversal/symlink containment checks, extension restrictions, and safe `pubspec.yaml` updates for dependencies, assets, shaders, and fonts with automatic rollback.
- Configured default production registry endpoint at `https://flutterloom.in/r` with `--registry`, `FLUTTER_LOOM_REGISTRY`, and `.flutter_loom.json` overrides.
