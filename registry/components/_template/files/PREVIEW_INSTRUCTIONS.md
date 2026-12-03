# Preview Screenshot Instructions (`files/preview.png`)

Before submitting your Pull Request, replace this note by capturing a real screenshot of your demo widget and saving it directly at:

```text
registry/components/<your-slug>/files/preview.png
```

Recommended guidelines:
- Format: `.png` (`.jpg`, `.jpeg`, `.webp`, and `.svg` are also supported)
- Aspect ratio: crisp 16:10 or desktop preview frame (e.g., `1280x800`) matching what renders in `files/demo.dart`
- Never add `files/preview.png` to `files[]` in `component.json` — only reference it in `preview.screenshot`:
  ```json
  "preview": {
    "route": "<your-slug>",
    "demoEntrypoint": "files/demo.dart",
    "demoWidget": "<YourDemoWidget>",
    "screenshot": "files/preview.png",
    "video": null
  }
  ```
- Delete this `PREVIEW_INSTRUCTIONS.md` file inside your copied component folder before committing.
