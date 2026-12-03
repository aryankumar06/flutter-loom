# Flutter Loom Public Roadmap

This roadmap tracks Flutter Loom's open-source milestones across the static registry, website, preview runner, and Dart CLI. No account, paywall, or proprietary lock-in is planned for core component discovery and installation.

## Completed Foundations (Phases 1 – 5)

- **Website & Explorer (`src/`):** Next.js App Router static explorer with category, subcategory, and tag filtering, live Flutter Web preview iframe switching (Mobile/Tablet/Desktop, Dark/Light themes), 30-line collapsible Shiki Dart viewer, Copy Code, and dynamic AI Coding-Agent prompts.
- **Canonical Component Registry (`registry/` & `public/r/`):** Static JSON Schema, SHA-256 checksums, semantic version immutability, self-contained `registry/generated/` builds with configurable `--out`, and automated validation/staleness scripts.
- **Flutter Web Preview Runner (`flutter_preview/`):** Single reusable CanvasKit runner wired to generated `demo_registry.dart` with unknown-slug handling.
- **Dart CLI (`packages/flutter_loom_cli/`):** `list`, `info`, and `add` commands (`--version`, `--dry-run`, `--force`, `--no-pub-get`, `--registry`) with pre-write SHA-256 verification, symlink/traversal guards, dependency conflict detection, and surgical `pubspec.yaml` updates for dependencies, assets, shaders, and fonts.
- **GitHub Contribution Infrastructure (`.github/`, `CONTRIBUTING.md`):** Starter component `_template`, PR/issue forms, `CODEOWNERS`, read-only PR validation workflow, and post-merge release verification.

## Launch & Next Milestones (Phase 6+)

- [ ] **Production Launch (`https://flutterloom.in`):** Connect `flutterloom.in` via Cloudflare Pages (`out/`), enable HTTPS, and verify live `/r/` endpoints.
- [ ] **`pub.dev` CLI Release (`flutter_loom_cli`):** Run final production verification against `https://flutterloom.in/r` and publish `0.1.0` to `pub.dev`.
- [ ] **Component Expansion:** Expand curated screens, animations, glass materials, shaders, and navigation widgets submitted via community PRs.
- [ ] **CLI Component Upgrades (`flutter_loom update`):** Design lockfile tracking (`.flutter_loom.lock.json`) to detect local edits safely before updating installed components.
- [ ] **Cross-Platform CI Matrix:** Expand automated CI verification to test Android and iOS build compatibility alongside Flutter Web and VM tests.

Have an idea for a new component or CLI feature? Open a [Component Proposal](https://github.com/aryankumar06/flutter-loom/issues/new/choose) or join [GitHub Discussions](https://github.com/aryankumar06/flutter-loom/discussions).
