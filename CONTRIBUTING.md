# Contributing to Flutter Loom

Thank you for contributing UI components, screens, animations, and shaders to **Flutter Loom**.
Every component in the ecosystem lives as canonical Dart source code and metadata inside `registry/components/<slug>/` and is reviewed and published strictly through GitHub Pull Requests.

---

## 1. Contributor Quickstart

### Fork & Clone

1. Fork `https://github.com/aryankumar06/flutter-loom` on GitHub.
2. Clone your fork and create a topic branch:
   ```bash
   git clone https://github.com/<your-username>/flutter-loom.git
   cd flutter-loom
   git checkout -b feat/my-component-slug
   ```
3. Install dependencies:
   ```bash
   npm ci
   (cd flutter_preview && flutter pub get)
   (cd packages/flutter_loom_cli && dart pub get)
   ```

### Create Your Component From `_template`

Copy the starter template (never modify `_template/` directly):

```bash
cp -R registry/components/_template registry/components/<your-slug>
```

Your folder layout:

```text
registry/components/<your-slug>/
  component.json
  README.md               # optional local notes; safe to remove or customize
  files/
    component.dart        # installable reusable widget(s)
    demo.dart             # standalone preview demo with initialLightMode
    preview.png           # crisp screenshot referenced by preview.screenshot
    assets/               # optional declared assets
    shaders/              # optional declared fragment shaders
```

Remove `files/PREVIEW_INSTRUCTIONS.md` once `files/preview.png` is saved.

### Metadata, Security & Code Standards

- **Slug & Directory Match:** Lowercase kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) matching `registry/components/<slug>/`. Reserved names (`index`, `registry`, `components`, `files`, `empty`, `schemas`, `generated`, `_template`) are rejected.
- **Approved Licenses:** `MIT`, `BSD-3-Clause`, `BSD-2-Clause`, `Apache-2.0`, or `ISC`.
- **Target Directories Only:** Every declared file's `target` must start with `lib/`, `assets/`, `shaders/`, or `fonts/`. Traversal (`..`), absolute paths, symlinks, executable scripts (`.sh`, `.exe`, `.js`, `.py`, etc.), `dart:ffi`, `dart:mirrors`, and `Process.run` / `Process.start` are rejected.
- **Pubspec Consistency:** Every asset, shader, or font in `pubspec` must match a declared entry in `files[]`. Preview screenshots (`files/preview.png`) go in `preview.screenshot`, not `files[]`.
- **Zero Duplicate Sources:** `registry/components/<slug>/files/` is the only canonical source directory. Never copy component code manually into `flutter_preview/` or `src/`.

### Verify Locally Before Opening a PR

Run all checks from the repository root:

```bash
npm run validate:registry
npm run build:registry -- --out /tmp/flutter-loom-pr-check
npm run test:registry
(cd flutter_preview && dart format --output=none --set-exit-if-changed . && flutter analyze --fatal-infos && flutter test)
(cd flutter_preview && flutter build web --release --base-href /flutter-preview/)
(cd packages/flutter_loom_cli && dart format --output=none --set-exit-if-changed . && dart analyze --fatal-infos && dart test)
npm run typecheck && npm run lint && npm run build
```

When opening your Pull Request, complete every section in [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) and attach your preview screenshot.

---

## 2. Maintainer Review & Publishing Workflow

Pull Requests from forks run under read-only GitHub Actions permissions (`validate-component-pr.yml`) with zero production secrets and no automatic deployment. Maintainers must inspect every submission manually before merging.

### Reviewing Component Submissions

1. **Code Quality & Modularity:** Verify clean, idiomatic Flutter/Dart code with shallow nesting, explicit types, zero app-specific lock-in (no Riverpod/Bloc/Firebase/router assumptions), and graceful responsive sizing across mobile, tablet, and desktop.
2. **License & Provenance:** Confirm the SPDX license in `component.json` matches the contributor's declaration and contains no unattributed copied third-party code.
3. **Dependencies Audit:** Confirm `"dependencies"` are genuinely required, use safe pub semver ranges, and introduce zero suspicious or abandoned packages. Prefer zero-dependency Flutter SDK widgets whenever feasible.
4. **Compatibility Verification:** Verify `requirements.flutter` / `requirements.dart` and confirm declared `platforms` are accurate (do not check Android/iOS/macOS unless compatible with native targets, not only Flutter Web).
5. **Preview Quality:** Verify `files/demo.dart` compiles cleanly via `demo_registry.dart`, toggles cleanly between light and dark preview modes, and matches `files/preview.png`.
6. **Security Check:** Inspect all Dart files and assets manually in addition to automated CI checks (checksums, target paths, disallowed imports, executable blocks).

### Handling Rejected Submissions

If a PR fails standards or safety review:
- Leave concrete line-level feedback citing the schema rule, analyzer/test failure, license issue, or dependency concern.
- Request changes cleanly, or close with a clear explanation if incompatible with the registry's security/licensing standards.

### Approving, Merging & Publishing Versions

1. Once approved, ensure generated artifacts are in sync on the branch (or immediately after merge):
   ```bash
   npm run build:registry
   npm run check:registry
   (cd flutter_preview && flutter build web --release --base-href /flutter-preview/ && rm -rf ../public/flutter-preview && cp -R build/web ../public/flutter-preview && rm -f ../public/flutter-preview/.last_build_id)
   ```
2. Merge the approved PR into `main`.
3. `publish-registry.yml` verifies release artifacts cleanly on `main`, and Vercel's Git integration automatically deploys the updated static site + `/r/**` endpoints.
4. **Publishing New Versions of an Existing Component:**
   - Never modify an already-published `<version>.json` or its files (`build:registry` & `check:registry` enforce immutability).
   - Bump `version` in `component.json` (e.g., `1.0.0` -> `1.0.1` or `1.1.0`), run `npm run build:registry`, verify prior versions remain untouched in `registry/generated/components/<slug>/`, and commit.
