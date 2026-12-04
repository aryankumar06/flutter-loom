# Flutter Loom

Open-source Flutter UI component registry, interactive Flutter Web preview runner, static component explorer, and Dart CLI (`flutter_loom_cli`).

- **Website:** https://flutterloom.in
- **Explore Components:** https://flutterloom.in/explore
- **Public Registry Index:** https://flutterloom.in/r/registry.json
- **Documentation:** https://flutterloom.in/docs
- **Community:** https://flutterloom.in/community
- **pub.dev CLI Package:** https://pub.dev/packages/flutter_loom_cli

## Key Features

- **Framework-agnostic JSON registry (`/r/`):** Immutable versioned component manifests (`/r/components/<slug>/<version>.json`), floating latest manifests (`/r/components/<slug>.json`), SHA-256 checksums, and raw Dart/shader/asset artifacts.
- **Dart CLI (`flutter_loom_cli`):** Discover and install verified components directly into existing Flutter projects with traversal/symlink containment checks, dependency compatibility checks, and automatic `pubspec.yaml` + rollback handling.
- **Interactive Flutter Web previews:** Live dark/light themed Flutter Web renders alongside syntax-highlighted Dart source code, direct `.dart` file downloads, Copy Code, and AI-ready integration prompts.
- **PR-driven open-source registry:** Automated GitHub Actions checks verify manifest schemas, duplicate slugs/versions, license allowlists, `dart:ffi`/process safety rules, Dart formatting, `flutter analyze`, widget tests, and static website builds.

## Quick Start (CLI)

Install [`flutter_loom_cli`](https://pub.dev/packages/flutter_loom_cli) globally from `pub.dev`:

```bash
dart pub global activate flutter_loom_cli
```

*(Ensure `$HOME/.pub-cache/bin` is on your `PATH`, or run `dart pub global run flutter_loom_cli:flutter_loom ...`.)*

```bash
# List components from https://flutterloom.in/r
flutter_loom list

# Inspect metadata, dependencies, platforms, and SHA-256 checksums
flutter_loom info inbox-screen

# Preview changes without modifying project files
flutter_loom add inbox-screen --dry-run

# Install component into your Flutter project
flutter_loom add inbox-screen
```

From a local clone against a local dev server:

```bash
dart pub global activate --source path packages/flutter_loom_cli
flutter_loom list --registry http://localhost:3000/r
flutter_loom add inbox-screen --registry http://localhost:3000/r
```

See [packages/flutter_loom_cli/README.md](packages/flutter_loom_cli/README.md) for all commands, options, configuration precedence, and security checks.

## Repository Architecture

```text
registry/
  schemas/component.schema.json       # Canonical JSON Schema for component manifests
  components/<slug>/                  # Canonical Dart source, demo, screenshots & assets
  components/_template/               # Starter template for community contributions
  generated/                          # Built static registry snapshot
scripts/                              # Framework-agnostic validate, build, check, and test scripts
packages/flutter_loom_cli/            # Independent Dart CLI published on pub.dev
flutter_preview/                      # Reusable Flutter Web preview runner (demoRegistry)
public/r/                             # Static registry output synced from registry/generated/
public/flutter-preview/               # Prebuilt Flutter Web bundle served at /flutter-preview/
src/                                  # Next.js 15 App Router static export (deployed to Cloudflare Pages)
```

## Local Development & Verification

```bash
# Registry validation, build, and tests
npm run validate:registry
npm run build:registry
npm run check:registry
npm run test:registry

# Website typecheck, lint, and static export build (outputs to out/)
npm run typecheck
npm run lint
npm run build

# Flutter Web preview checks
(cd flutter_preview && dart format --output=none --set-exit-if-changed . && flutter analyze --fatal-infos && flutter test)

# Dart CLI static analysis and tests
(cd packages/flutter_loom_cli && dart format --output=none --set-exit-if-changed . && dart analyze --fatal-infos && dart test)
```

## Contributing a Component

Contributions happen cleanly through GitHub Pull Requests — no custom accounts or submission backend required:

1. Fork this repository and copy `registry/components/_template/` to `registry/components/<your-slug>/`.
2. Add your `component.json`, `files/component.dart`, `files/demo.dart`, and `files/preview.png`.
3. Run the local registry, Flutter, CLI, and website checks above.
4. Open a Pull Request using `.github/PULL_REQUEST_TEMPLATE.md`.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [flutterloom.in/contribute](https://flutterloom.in/contribute) for manifest rules, supported licenses, and maintainer review steps.

## Community & Contact

- **Community hub:** https://flutterloom.in/community *(Slack planned next)*
- **Discord server:** https://discord.gg/qBGhmg2N
- **Discussions & Proposals:** [GitHub Discussions](https://github.com/aryankumar06/flutter-loom/discussions) · [Issues](https://github.com/aryankumar06/flutter-loom/issues)
- **Roadmap:** [ROADMAP.md](ROADMAP.md)
- **Code of Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- **Business & Partnerships:** `contact@flutterloom.in`

### Maintainers & Recognition

Every accepted component credits its contributor (`author.name` & `author.github`) across `component.json`, `/r/registry.json`, component cards, detail pages, and `flutter_loom info`.

- **Aryan Kumar** ([@aryankumar06](https://github.com/aryankumar06)) — Creator & Lead Maintainer
