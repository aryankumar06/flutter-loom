## Component Summary

- **Component Name:**
- **Slug (`registry/components/<slug>/`):**
- **Version:** `1.0.0`
- **Category / Subcategory:**
- **Description:**

## Preview Screenshot

> Store a clean screenshot inside `registry/components/<slug>/files/preview.png` and reference `"screenshot": "files/preview.png"` in `component.json`. Paste or drag-and-drop a preview image below as well so maintainers can review visual quality quickly.

<!-- Attach preview screenshot here -->

## Supported Platforms & Compatibility

Checked platforms where the component has been tested:
- [ ] Android
- [ ] iOS
- [ ] Web
- [ ] macOS
- [ ] Windows
- [ ] Linux

- **Flutter SDK constraint:** e.g. `>=3.27.0`
- **Dart SDK constraint:** e.g. `>=3.6.0`

## Dependencies & Resources

- **External pub.dev dependencies:** `None (Flutter SDK only)` or list packages and why each is required
- **Assets / Shaders / Fonts added:** `None` or list target paths declared in `pubspec`

## License

- **SPDX License:** `MIT` / `BSD-3-Clause` / `Apache-2.0` / `ISC`

## Testing Details

Explain how you verified the widget (widget tests added, devices/simulators tested, interactive demo tested in `flutter_preview`):

-

Run these local checks before submitting your PR:

```bash
npm run validate:registry
npm run build:registry -- --out /tmp/flutter-loom-pr-check
npm run test:registry
(cd flutter_preview && dart format --output=none --set-exit-if-changed . && flutter analyze --fatal-infos && flutter test)
npm run typecheck && npm run lint && npm run build
```

## Ownership & Compliance Confirmation

- [ ] I created this code or hold explicit rights/permission to contribute it under the declared open-source license.
- [ ] This component contains zero obfuscated binaries, shell scripts, `dart:ffi`, or private credentials/API keys.
- [ ] `registry/components/<slug>/files/demo.dart` compiles standalone and respects `initialLightMode`.
- [ ] All local validation, formatting, analyzer, and test checks pass.
