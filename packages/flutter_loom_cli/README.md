# flutter_loom_cli

Official Dart command-line tool for discovering and installing UI components from the Flutter Loom static component registry.

> Note: `flutter_loom_cli` is currently distributed from this repository and has not been published to pub.dev yet. Once published, it can be activated directly by package name.

## Installation

### From local checkout (current)

```bash
dart pub global activate --source path packages/flutter_loom_cli
```

Or run directly during development:

```bash
dart run --package=flutter_loom_cli flutter_loom --help
```

### Once published to pub.dev (future)

```bash
dart pub global activate flutter_loom_cli
```

## Configuration

The CLI resolves its registry base URL in the following precedence order:

1. `--registry <url>` command option
2. `FLUTTER_LOOM_REGISTRY` environment variable
3. `.flutter_loom.json` in the current directory (`{"registryUrl": "https://..."}`)
4. `~/.flutter_loom/config.json` (`{"registryUrl": "https://..."}`)
5. Default (`https://flutterloom.dev/r`)

For local testing against the repository's Next.js or static server:

```bash
flutter_loom list --registry http://localhost:3000/r
```

Or set the environment variable:

```bash
export FLUTTER_LOOM_REGISTRY=http://localhost:3000/r
```

## Commands

### Help & Version

```bash
flutter_loom --help
flutter_loom --version
```

### List Components

```bash
flutter_loom list
flutter_loom list --registry http://localhost:3000/r
```

Displays component name, slug, summary, latest stable version, categories, and supported platforms.

### Inspect Component Info

```bash
flutter_loom info inbox-screen
flutter_loom info inbox-screen --version 1.0.0 --registry http://localhost:3000/r
```

Shows description, version, author, license, Flutter/Dart SDK requirements, dependencies, declared files, assets, shaders, fonts, platforms, and resolved registry URL.

### Add Component to a Flutter Project

Run inside the root directory of an existing Flutter project containing `pubspec.yaml`:

```bash
flutter_loom add inbox-screen
```

Options:

- `--version <semver>` (`-v`): Install a specific semantic version (e.g. `--version 1.0.0`)
- `--dry-run`: Preview files, dependencies, and resource updates without modifying disk
- `--force` (`-f`): Overwrite conflicting existing files without prompting
- `--no-pub-get`: Skip running `flutter pub get` after editing `pubspec.yaml`
- `--registry <url>`: Override the registry base URL

Examples:

```bash
flutter_loom add inbox-screen --version 1.0.0
flutter_loom add inbox-screen --dry-run
flutter_loom add inbox-screen --force
flutter_loom add inbox-screen --no-pub-get
```

## Dependencies, Assets, Shaders, and Fonts

When a component declares external packages or Flutter resources:

- **Dependencies**: Missing dependencies are added surgically to `pubspec.yaml` while preserving comments and formatting. Incompatible existing version constraints fail before any file is written (existing constraints are never silently downgraded).
- **Assets, Shaders & Fonts**: Copied to their validated destinations under `assets/`, `shaders/`, or `fonts/` and merged cleanly into `flutter:` in `pubspec.yaml` without duplicating or removing existing entries.
- **Rollback**: If writing files or running `flutter pub get` fails, modified `pubspec.yaml` and newly created/overwritten files are rolled back automatically.

## Security Guarantees

- Verifies SHA-256 checksums for every downloaded file before modifying the project.
- Blocks absolute paths, `..` / backslash / percent-encoded traversal, symlink escapes outside the project root, cross-origin download URLs, and executable extensions (`.sh`, `.exe`, `.bat`, `.py`, `.js`, etc.).
- Never executes shell scripts or untrusted commands from registry metadata.

## Troubleshooting

- **`No pubspec.yaml found`**: Run `flutter_loom add` inside the root of an existing Flutter project.
- **`Existing file conflict(s) detected`**: In non-interactive shells, pass `--force` to confirm overwriting existing files or `--dry-run` to inspect conflicts first.
- **`Incompatible Dart/Flutter SDK constraint`**: Upgrade your Flutter/Dart SDK or update `environment` constraints in `pubspec.yaml` to match component requirements.
- **`Timed out / Failed to reach registry`**: Verify `--registry <url>` or `FLUTTER_LOOM_REGISTRY` points to a reachable registry host serving `/r/registry.json`.
