# Flutter Loom Component Starter Template

Copy this `_template/` directory to `registry/components/<your-slug>/` to create a new Flutter Loom component. Do not edit `_template/` itself when submitting a component.

## 1. Naming & Slug Rules

- Directory name and `slug` in `component.json` **must match identically**.
- Use lowercase kebab-case matching `^[a-z0-9]+(?:-[a-z0-9]+)*$` (e.g., `glass-bottom-dock`, `mesh-gradient-card`).
- Reserved names (`index`, `registry`, `components`, `files`, `empty`, `schemas`, `generated`, or leading `_`) are disallowed.

## 2. Metadata (`component.json`)

- Validated against [component.schema.json](../../schemas/component.schema.json).
- Required fields: `$schema`, `schemaVersion`, `name`, `slug`, `version` (`1.0.0` for initial release), `description`, `author` (`name`, `github`), `license`, `categories`, `tags`, `requirements` (`flutter`, `dart`), `platforms`, `dependencies`, `files`, `pubspec`, and `preview`.
- Approved SPDX licenses: `MIT`, `BSD-3-Clause`, `BSD-2-Clause`, or `Apache-2.0` (`ISC` also permitted).
- Approved categories: `screens`, `3d-depth`, `animations`, `glass-materials`, `background-effects`, `cards`, `navigation`, `buttons-controls`, `creative-interactions`.

## 3. Dependencies

- Prefer zero third-party packages (`"dependencies": {}`) whenever standard Flutter SDK primitives suffice.
- When external packages are genuinely necessary, declare exact pub package names and semver constraints:
  ```json
  "dependencies": {
    "flutter_animate": "^4.5.0"
  }
  ```
- External dependencies require maintainer review before merge.

## 4. Files, Assets, Shaders, and Fonts

Every installable file inside `files/` must be explicitly declared in `component.json`'s `files[]` array:

- Destination `target` paths must be relative under:
  - `lib/` (for `type: "dart"`)
  - `assets/` (for `type: "asset"`)
  - `shaders/` (for `type: "shader"`)
  - `fonts/` (for `type: "font"`)
- Set `"installable": true` for files copied into developers' Flutter apps and `"installable": false` for `files/demo.dart`.
- Any asset, fragment shader, or font referenced in `pubspec` (`assets`, `shaders`, `fonts`) **must** have a corresponding declared entry in `files[]`.
- Executable extensions (`.sh`, `.exe`, `.js`, `.py`, etc.) and unsafe Dart FFI/process-spawning APIs are rejected by CI.

## 5. Supported Platforms

- List only platforms your widget has actually been verified to build and render on (`android`, `ios`, `web`, `macos`, `windows`, `linux`).
- Keep `files/demo.dart` importing `'component.dart'` via a relative import so it runs cleanly inside `flutter_preview/` and accepts `this.initialLightMode = false`.

## 6. Validate Locally Before Opening a PR

```bash
npm run validate:registry
npm run build:registry -- --out /tmp/loom-registry-check
npm run test:registry
(cd flutter_preview && dart format --output=none --set-exit-if-changed . && flutter analyze --fatal-infos && flutter test)
npm run typecheck && npm run build
```

Then capture your `files/preview.png` screenshot from `http://localhost:3000/flutter-preview/index.html?component=<your-slug>`, delete `PREVIEW_INSTRUCTIONS.md`, and run `npm run build:registry`.
