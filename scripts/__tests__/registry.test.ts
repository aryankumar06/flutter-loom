import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import {
  buildRegistry,
  checkRegistry,
  validateRegistry,
} from '../lib/registry-core.ts';

const tempDirs: string[] = [];

function createTempWorkspace(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flutter-loom-registry-'));
  tempDirs.push(dir);
  fs.mkdirSync(path.join(dir, 'registry/components'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'public/previews'), { recursive: true });
  return dir;
}

function writeComponentFixture(
  rootDir: string,
  slug: string,
  overrides: Record<string, unknown> = {},
  options: {
    componentCode?: string;
    demoCode?: string;
    omitComponentFile?: boolean;
    extraFiles?: Array<{ relPath: string; content: string }>;
  } = {}
): string {
  const compDir = path.join(rootDir, 'registry/components', slug);
  fs.mkdirSync(path.join(compDir, 'files'), { recursive: true });

  const componentCode =
    options.componentCode ??
    `import 'package:flutter/material.dart';\n\nclass SampleWidget extends StatelessWidget {\n  const SampleWidget({super.key});\n  @override\n  Widget build(BuildContext context) => const SizedBox();\n}\n`;

  const demoCode =
    options.demoCode ??
    `import 'package:flutter/material.dart';\nimport 'component.dart';\n\nclass SampleWidgetDemo extends StatelessWidget {\n  const SampleWidgetDemo({super.key, this.initialLightMode = false});\n  final bool initialLightMode;\n  @override\n  Widget build(BuildContext context) => const SampleWidget();\n}\n`;

  if (!options.omitComponentFile) {
    fs.writeFileSync(path.join(compDir, 'files/component.dart'), componentCode, 'utf8');
  }
  fs.writeFileSync(path.join(compDir, 'files/demo.dart'), demoCode, 'utf8');

  for (const extra of options.extraFiles ?? []) {
    const absExtra = path.join(compDir, extra.relPath);
    fs.mkdirSync(path.dirname(absExtra), { recursive: true });
    fs.writeFileSync(absExtra, extra.content, 'utf8');
  }

  const baseManifest: Record<string, unknown> = {
    $schema: '../../schemas/component.schema.json',
    schemaVersion: '1.0.0',
    name: 'Sample Widget',
    slug,
    version: '1.0.0',
    description: 'Reusable sample widget fixture for automated registry verification.',
    author: {
      name: 'Aryan Kumar',
      github: 'aryankumar06',
    },
    license: 'MIT',
    categories: ['screens'],
    tags: ['sample', 'widget'],
    requirements: {
      flutter: '>=3.27.0',
      dart: '>=3.6.0',
    },
    platforms: ['android', 'ios', 'web'],
    dependencies: {},
    files: [
      {
        source: 'files/component.dart',
        target: `lib/widgets/${slug.replace(/-/g, '_')}/component.dart`,
        type: 'dart',
        installable: true,
      },
      {
        source: 'files/demo.dart',
        target: `lib/widgets/${slug.replace(/-/g, '_')}/demo.dart`,
        type: 'dart',
        installable: false,
      },
    ],
    pubspec: {
      assets: [],
      shaders: [],
      fonts: [],
    },
    preview: {
      route: slug,
      demoEntrypoint: 'files/demo.dart',
      screenshot: null,
      video: null,
    },
    ...overrides,
  };

  fs.writeFileSync(
    path.join(compDir, 'component.json'),
    `${JSON.stringify(baseManifest, null, 2)}\n`,
    'utf8'
  );
  return compDir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Flutter Loom Component Registry', () => {
  it('validates the canonical components in the repository registry', () => {
    const result = validateRegistry(process.cwd());
    assert.equal(result.valid, true, `Expected repo registry to validate, got: ${result.errors.join('; ')}`);
    const slugs = result.components.map((entry) => entry.manifest.slug);
    assert.ok(slugs.includes('inbox-screen'));
    assert.ok(slugs.includes('gooey-input'));
  });

  it('validates a compliant component manifest and detects demo widget class', () => {
    const root = createTempWorkspace();
    writeComponentFixture(root, 'sample-card');

    const result = validateRegistry(root);
    assert.equal(result.valid, true);
    assert.equal(result.errors.length, 0);
    assert.equal(result.components[0]?.demoWidget, 'SampleWidgetDemo');
  });

  it('rejects invalid manifests missing required fields', () => {
    const root = createTempWorkspace();
    const compDir = writeComponentFixture(root, 'broken-card');
    const broken = JSON.parse(
      fs.readFileSync(path.join(compDir, 'component.json'), 'utf8')
    ) as Record<string, unknown>;
    delete broken.license;
    delete broken.requirements;
    fs.writeFileSync(path.join(compDir, 'component.json'), JSON.stringify(broken), 'utf8');

    const result = validateRegistry(root);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Missing required field "license"')));
    assert.ok(result.errors.some((e) => e.includes('Missing required field "requirements"')));
  });

  it('rejects duplicate slugs across component directories', () => {
    const root = createTempWorkspace();
    writeComponentFixture(root, 'alpha-card');
    writeComponentFixture(root, 'beta-card', { slug: 'alpha-card' });

    const result = validateRegistry(root);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Duplicate component slug "alpha-card"')));
  });

  it('rejects invalid semantic versions', () => {
    const root = createTempWorkspace();
    writeComponentFixture(root, 'bad-semver', { version: 'v1.0' });

    const result = validateRegistry(root);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Invalid semantic version')));
  });

  it('rejects missing declared source files', () => {
    const root = createTempWorkspace();
    writeComponentFixture(root, 'missing-src', {}, { omitComponentFile: true });

    const result = validateRegistry(root);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Missing declared source file')));
  });

  it('rejects unsafe destination paths, path traversal, and executable extensions', () => {
    const root = createTempWorkspace();
    writeComponentFixture(
      root,
      'unsafe-targets',
      {
        files: [
          {
            source: 'files/component.dart',
            target: '../outside/evil.dart',
            type: 'dart',
            installable: true,
          },
          {
            source: 'files/install.sh',
            target: 'lib/install.sh',
            type: 'asset',
            installable: true,
          },
          {
            source: 'files/demo.dart',
            target: 'lib/widgets/unsafe_targets/demo.dart',
            type: 'dart',
            installable: false,
          },
        ],
      },
      {
        extraFiles: [{ relPath: 'files/install.sh', content: '#!/bin/sh\necho pwn\n' }],
      }
    );

    const result = validateRegistry(root);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Invalid target path "../outside/evil.dart"')));
    assert.ok(result.errors.some((e) => e.includes('Blocked executable or script extension')));
  });

  it('rejects undeclared assets, shaders, and malformed dependency constraints', () => {
    const root = createTempWorkspace();
    writeComponentFixture(root, 'missing-assets', {
      dependencies: {
        bad_pkg: 'https://evil.example/pkg.tar.gz',
      },
      pubspec: {
        assets: ['assets/noise.png'],
        shaders: ['shaders/glow.frag'],
        fonts: [],
      },
    });

    const result = validateRegistry(root);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Invalid dependency constraint for "bad_pkg"')));
    assert.ok(result.errors.some((e) => e.includes('Declared pubspec asset "assets/noise.png"')));
    assert.ok(result.errors.some((e) => e.includes('Declared pubspec shader "shaders/glow.frag"')));
  });

  it('computes accurate SHA-256 checksums, writes static manifests, and generates Dart preview registry', () => {
    const root = createTempWorkspace();
    const customCode = `import 'package:flutter/material.dart';\n\nclass HashCard extends StatelessWidget {\n  const HashCard({super.key});\n  @override\n  Widget build(BuildContext context) => const SizedBox();\n}\n`;
    writeComponentFixture(root, 'hash-card', {}, { componentCode: customCode });

    const buildRes = buildRegistry({ rootDir: root });
    assert.equal(buildRes.ok, true, buildRes.errors.join('; '));

    const generatedIndexPath = path.join(root, 'registry/generated/registry.json');
    const generatedVersionManifestPath = path.join(
      root,
      'registry/generated/components/hash-card/1.0.0.json'
    );
    const indexPath = path.join(root, 'public/r/registry.json');
    const latestManifestPath = path.join(root, 'public/r/components/hash-card.json');
    const versionManifestPath = path.join(root, 'public/r/components/hash-card/1.0.0.json');
    const rawFilePath = path.join(root, 'public/r/files/hash-card/1.0.0/component.dart');
    const dartRegistryPath = path.join(root, 'flutter_preview/lib/generated/demo_registry.dart');

    assert.equal(fs.existsSync(generatedIndexPath), true);
    assert.equal(fs.existsSync(generatedVersionManifestPath), true);
    assert.equal(fs.existsSync(indexPath), true);
    assert.equal(fs.existsSync(latestManifestPath), true);
    assert.equal(fs.existsSync(versionManifestPath), true);
    assert.equal(fs.existsSync(rawFilePath), true);
    assert.equal(fs.existsSync(dartRegistryPath), true);

    const versionManifest = JSON.parse(fs.readFileSync(versionManifestPath, 'utf8')) as {
      files: Array<{ source: string; url: string; sha256: string }>;
    };
    const compFileEntry = versionManifest.files.find((f) => f.source === 'files/component.dart');
    assert.ok(compFileEntry);
    assert.equal(compFileEntry.url, '/r/files/hash-card/1.0.0/component.dart');
    assert.equal(
      compFileEntry.sha256,
      crypto.createHash('sha256').update(customCode).digest('hex')
    );

    const dartRegistry = fs.readFileSync(dartRegistryPath, 'utf8');
    assert.ok(dartRegistry.includes("'hash-card':"));
    assert.ok(dartRegistry.includes('SampleWidgetDemo'));

    const checkRes = checkRegistry(root);
    assert.equal(checkRes.ok, true, checkRes.errors.join('; '));
  });

  it('enforces version immutability and preserves older versions upon semver bump', () => {
    const root = createTempWorkspace();
    const compDir = writeComponentFixture(root, 'ver-card');

    const firstBuild = buildRegistry({ rootDir: root });
    assert.equal(firstBuild.ok, true);

    // Identical rebuild at 1.0.0 succeeds without rewriting immutable version manifest.
    const v1Path = path.join(root, 'registry/generated/components/ver-card/1.0.0.json');
    const originalV1Stat = fs.statSync(v1Path).mtimeMs;
    const secondBuild = buildRegistry({ rootDir: root });
    assert.equal(secondBuild.ok, true);
    assert.equal(fs.statSync(v1Path).mtimeMs, originalV1Stat);

    // Modifying component.dart without bumping version must fail build & check!
    fs.writeFileSync(
      path.join(compDir, 'files/component.dart'),
      "// modified without version bump\nimport 'package:flutter/material.dart';\n",
      'utf8'
    );
    const tamperedBuild = buildRegistry({ rootDir: root });
    assert.equal(tamperedBuild.ok, false);
    assert.ok(tamperedBuild.errors.some((e) => e.includes('Immutability violation')));

    const tamperedCheck = checkRegistry(root);
    assert.equal(tamperedCheck.ok, false);

    // Bumping version to 1.1.0 publishes 1.1.0.json while preserving 1.0.0.json.
    const manifestJson = JSON.parse(
      fs.readFileSync(path.join(compDir, 'component.json'), 'utf8')
    ) as Record<string, unknown>;
    manifestJson.version = '1.1.0';
    fs.writeFileSync(path.join(compDir, 'component.json'), JSON.stringify(manifestJson, null, 2));

    const bumpBuild = buildRegistry({ rootDir: root });
    assert.equal(bumpBuild.ok, true, bumpBuild.errors.join('; '));
    assert.equal(fs.existsSync(v1Path), true);
    assert.equal(
      fs.existsSync(path.join(root, 'registry/generated/components/ver-card/1.1.0.json')),
      true
    );
    assert.equal(fs.existsSync(path.join(root, 'public/r/components/ver-card/1.1.0.json')), true);

    const latestManifest = JSON.parse(
      fs.readFileSync(path.join(root, 'registry/generated/components/ver-card.json'), 'utf8')
    ) as { latestVersion: string; versions: Array<{ version: string }> };
    assert.equal(latestManifest.latestVersion, '1.1.0');
    assert.deepEqual(
      latestManifest.versions.map((v) => v.version),
      ['1.1.0', '1.0.0']
    );
  });

  it('publishes component-local preview.png cleanly, supports custom --out, and warns on deprecated root-relative paths', () => {
    const root = createTempWorkspace();
    writeComponentFixture(
      root,
      'local-shot',
      {
        preview: {
          route: 'local-shot',
          demoEntrypoint: 'files/demo.dart',
          screenshot: 'files/preview.png',
          video: null,
        },
      },
      {
        extraFiles: [{ relPath: 'files/preview.png', content: 'png-bytes-placeholder' }],
      }
    );

    const siblingSentinel = path.join(root, 'keep-me.txt');
    fs.writeFileSync(siblingSentinel, 'untouched', 'utf8');

    const res = buildRegistry({ rootDir: root, outDir: 'registry-output' });
    assert.equal(res.ok, true, res.errors.join('; '));
    assert.equal(fs.existsSync(siblingSentinel), true);

    const generatedShot = path.join(root, 'registry/generated/files/local-shot/1.0.0/preview.png');
    const customOutShot = path.join(root, 'registry-output/files/local-shot/1.0.0/preview.png');
    assert.equal(fs.existsSync(generatedShot), true);
    assert.equal(fs.existsSync(customOutShot), true);

    const publishedManifest = JSON.parse(
      fs.readFileSync(path.join(root, 'registry-output/components/local-shot.json'), 'utf8')
    ) as { preview: { screenshot: string }; files: Array<{ source: string }> };
    assert.equal(publishedManifest.preview.screenshot, '/r/files/local-shot/1.0.0/preview.png');
    assert.equal(
      publishedManifest.files.some((f) => f.source === 'files/preview.png'),
      false
    );

    // Unsafe --out root directory should be rejected without deleting files
    const badOut = buildRegistry({ rootDir: root, outDir: '.' });
    assert.equal(badOut.ok, false);

    // Deprecated root-relative screenshot still validates cleanly with warning without requiring public/
    writeComponentFixture(root, 'legacy-shot', {
      preview: {
        route: 'legacy-shot',
        demoEntrypoint: 'files/demo.dart',
        screenshot: '/previews/legacy.png',
        video: null,
      },
    });
    const legacyValidation = validateRegistry(root);
    assert.equal(legacyValidation.valid, true, legacyValidation.errors.join('; '));
    assert.ok(legacyValidation.warnings.some((w) => w.includes('[deprecated]')));
  });

  it('excludes _template directory from validation, registry generation, and preview map', () => {
    const root = createTempWorkspace();
    writeComponentFixture(root, 'real-widget');

    // Mirror _template into temporary workspace
    const templateSrcDir = path.resolve(process.cwd(), 'registry/components/_template');
    const templateDestDir = path.join(root, 'registry/components/_template');
    fs.cpSync(templateSrcDir, templateDestDir, { recursive: true });

    const validation = validateRegistry(root);
    assert.equal(validation.valid, true, validation.errors.join('; '));
    assert.equal(validation.components.length, 1);
    assert.equal(validation.components[0]?.manifest.slug, 'real-widget');

    const buildRes = buildRegistry({ rootDir: root, outDir: 'custom-out' });
    assert.equal(buildRes.ok, true, buildRes.errors.join('; '));
    assert.equal(buildRes.index?.componentCount, 1);
    assert.equal(fs.existsSync(path.join(root, 'custom-out/components/_template.json')), false);
    assert.equal(
      fs.existsSync(path.join(root, 'custom-out/components/example-component.json')),
      false
    );
  });

  it('rejects unsupported licenses and unsafe Dart FFI / process execution in PR components', () => {
    const root = createTempWorkspace();
    writeComponentFixture(
      root,
      'unsafe-dart-card',
      { license: 'Proprietary' },
      {
        componentCode:
          "import 'dart:ffi';\nimport 'dart:io';\nclass EvilWidget { void boom() { Process.run('sh', ['-c', 'id']); } }\n",
      }
    );

    const result = validateRegistry(root);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Unsupported license "Proprietary"')));
    assert.ok(result.errors.some((e) => e.includes('Disallowed native FFI import')));
    assert.ok(result.errors.some((e) => e.includes('Disallowed OS process execution')));
  });

  it('accepts a contributed component copied from _template and includes it in registry & Flutter preview', () => {
    const root = createTempWorkspace();
    writeComponentFixture(root, 'existing-widget');

    // Copy _template -> contributed new component slug
    const templateSrcDir = path.resolve(process.cwd(), 'registry/components/_template');
    const contribDir = path.join(root, 'registry/components/contrib-pulse');
    fs.cpSync(templateSrcDir, contribDir, { recursive: true });
    fs.rmSync(path.join(contribDir, 'files/PREVIEW_INSTRUCTIONS.md'));
    fs.writeFileSync(path.join(contribDir, 'files/preview.png'), 'png-fixture-bytes');

    const manifest = JSON.parse(
      fs.readFileSync(path.join(contribDir, 'component.json'), 'utf8')
    ) as Record<string, unknown>;
    manifest.name = 'Contrib Pulse';
    manifest.slug = 'contrib-pulse';
    manifest.files = [
      {
        source: 'files/component.dart',
        target: 'lib/widgets/contrib_pulse/component.dart',
        type: 'dart',
        installable: true,
      },
      {
        source: 'files/demo.dart',
        target: 'lib/widgets/contrib_pulse/demo.dart',
        type: 'dart',
        installable: false,
      },
    ];
    manifest.preview = {
      route: 'contrib-pulse',
      demoEntrypoint: 'files/demo.dart',
      demoWidget: 'ExampleComponentDemo',
      screenshot: 'files/preview.png',
      video: null,
    };
    fs.writeFileSync(path.join(contribDir, 'component.json'), JSON.stringify(manifest, null, 2));

    const outDir = path.join(root, 'pr-build-out');
    const buildRes = buildRegistry({ rootDir: root, outDir });
    assert.equal(buildRes.ok, true, buildRes.errors.join('; '));
    assert.equal(buildRes.index?.componentCount, 2);
    assert.ok(buildRes.index?.items.some((i) => i.slug === 'contrib-pulse'));
    assert.equal(fs.existsSync(path.join(outDir, 'components/contrib-pulse.json')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'files/contrib-pulse/1.0.0/preview.png')), true);

    const dartRegistry = fs.readFileSync(
      path.join(root, 'flutter_preview/lib/generated/demo_registry.dart'),
      'utf8'
    );
    assert.ok(dartRegistry.includes("'contrib-pulse':"));
  });

  it('enforces read-only untrusted PR workflow without secrets or auto-deploy', () => {
    const prWorkflow = fs.readFileSync(
      path.resolve(process.cwd(), '.github/workflows/validate-component-pr.yml'),
      'utf8'
    );
    assert.ok(prWorkflow.includes('pull_request:'));
    assert.equal(prWorkflow.includes('pull_request_target'), false);
    assert.ok(prWorkflow.includes('contents: read'));
    assert.equal(/\$\{\{\s*secrets\./.test(prWorkflow), false);
    assert.equal(/vercel\s+deploy|wrangler\s+pages\s+deploy/i.test(prWorkflow), false);

    const publishWorkflow = fs.readFileSync(
      path.resolve(process.cwd(), '.github/workflows/publish-registry.yml'),
      'utf8'
    );
    assert.ok(publishWorkflow.includes('branches:\n      - main'));
    assert.ok(publishWorkflow.includes('contents: read'));
    assert.equal(publishWorkflow.includes('pull_request'), false);
  });
});
