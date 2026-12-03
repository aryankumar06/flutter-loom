Place your licensed Ritteru font file in this folder using one of the following filenames:
- ritteru.woff2 (recommended for web)
- ritteru.ttf

The @font-face rule in src/index.css checks local('Ritteru') first and then /fonts/ritteru.woff2 and /fonts/ritteru.ttf.
Until a local or hosted Ritteru font is present, the hero falls back to Syne / Plus Jakarta Sans.
