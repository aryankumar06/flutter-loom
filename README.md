# Flutter Loom

An open-source Flutter UI component registry, live Flutter Web preview runner, static component explorer, and Dart CLI.

## Quick Start (Flutter Loom CLI)

Once published to pub.dev:

```bash
dart pub global activate flutter_loom_cli
flutter_loom list
flutter_loom add inbox-screen
```

From a local clone today:

```bash
dart pub global activate --source path packages/flutter_loom_cli
flutter_loom list --registry http://localhost:3000/r
flutter_loom add inbox-screen --registry http://localhost:3000/r
```

See [packages/flutter_loom_cli/README.md](packages/flutter_loom_cli/README.md) for all CLI commands, options, security checks, and troubleshooting.

## Repository Architecture

```text
registry/
  schemas/component.schema.json       # Canonical JSON Schema for component manifests
  components/<slug>/                  # Canonical Dart source, demo, screenshots & assets
  generated/                          # Self-contained built static registry snapshot
scripts/                              # Framework-agnostic validate, build, and check CLI
packages/flutter_loom_cli/            # Independent Dart CLI package consuming static /r/ JSON
flutter_preview/                      # Reusable Flutter Web preview runner (demoRegistry)
public/r/                             # Default static website output synced from registry/generated/
src/                                  # Next.js website & component documentation explorer
```

## Registry Commands

```bash
npm run validate:registry
npm run build:registry
npm run build:registry -- --out registry-output
npm run check:registry
npm run test:registry
```

## Community & Recognition

- **Discussions:** [GitHub Discussions](https://github.com/aryankumar06/flutter-loom/discussions)
- **Roadmap:** [ROADMAP.md](ROADMAP.md)
- **Guidelines:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [CONTRIBUTING.md](CONTRIBUTING.md)
- **Contributor Recognition:** Every accepted component credits its author (`author.name` & `author.github`) directly in `component.json`, `/r/registry.json`, component cards, detail pages, and `flutter_loom info`.

### Maintainers & Contributors

- **Aryan Kumar** ([@aryankumar06](https://github.com/aryankumar06)) — Creator & Lead Maintainer (`inbox-screen`, core registry, website, and CLI)

