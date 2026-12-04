import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { CopyCode } from '@/components/ui/copy-code-button';

export const metadata: Metadata = {
  title: 'Documentation',
  description:
    'Architecture, metadata schema, versioning policy, static endpoints, and validation reference for Flutter Loom.',
  alternates: { canonical: '/docs' },
  openGraph: {
    title: 'Documentation | Flutter Loom',
    description:
      'Architecture, metadata schema, versioning policy, static endpoints, and validation reference for Flutter Loom.',
    url: '/docs',
  },
};

const REGISTRY_TREE_SNIPPET = `registry/
  components/
    inbox-screen/
      component.json
      files/
        component.dart
        demo.dart
        preview.png
        assets/
        shaders/
  schemas/
    component.schema.json
  generated/
    registry.json
    components/
      inbox-screen.json
      inbox-screen/1.0.0.json
    files/
      inbox-screen/1.0.0/
        component.dart
        demo.dart
        preview.png
scripts/
  build-registry.ts
  validate-registry.ts
  check-registry.ts
public/r/                  # synced default website output (--out)
flutter_preview/lib/generated/`;

const MANIFEST_SNIPPET = `{
  "$schema": "../../schemas/component.schema.json",
  "schemaVersion": "1.0.0",
  "name": "Inbox Screen",
  "slug": "inbox-screen",
  "version": "1.0.0",
  "description": "Standalone Inbox UI screen with gradient hero, search, filters, and conversation list.",
  "author": {
    "name": "Aryan Kumar",
    "github": "aryankumar06"
  },
  "license": "MIT",
  "categories": ["screens"],
  "subcategory": "Inbox UI",
  "tags": ["inbox", "inbox-ui", "screens", "messaging"],
  "requirements": {
    "flutter": ">=3.27.0",
    "dart": ">=3.6.0"
  },
  "platforms": ["android", "ios", "web", "macos", "windows", "linux"],
  "dependencies": {},
  "files": [
    {
      "source": "files/component.dart",
      "target": "lib/screens/inbox_screen/component.dart",
      "type": "dart",
      "installable": true
    },
    {
      "source": "files/demo.dart",
      "target": "lib/screens/inbox_screen/demo.dart",
      "type": "dart",
      "installable": false
    }
  ],
  "pubspec": {
    "assets": [],
    "shaders": [],
    "fonts": []
  },
  "preview": {
    "route": "inbox-screen",
    "demoEntrypoint": "files/demo.dart",
    "demoWidget": "InboxScreenDemo",
    "screenshot": "files/preview.png",
    "video": null
  }
}`;

const VALIDATION_COMMANDS_SNIPPET = `# Validate every component.json, source file, destination path, and pubspec rule
npm run validate:registry

# Build registry into registry/generated/ and sync to default public/r/ (or custom --out)
npm run build:registry
npm run build:registry -- --out registry-output

# Verify manifests + confirm generated artifacts match canonical sources cleanly
npm run check:registry

# Run registry validation, checksum, security, and immutability tests
npm run test:registry`;

const DOC_SECTIONS = [
  { id: 'architecture', label: 'Registry Architecture' },
  { id: 'conventions-schema', label: 'Folder & Schema' },
  { id: 'versioning-security', label: 'Versioning & Security' },
  { id: 'assets-dependencies', label: 'Dependencies & Assets' },
  { id: 'generation-validation', label: 'Build & Validation' },
  { id: 'contributing', label: 'Contributing' },
];

export default function DocsPage() {
  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="Documentation"
        title="Flutter Loom"
        emphasis="registry reference."
        description="How the static canonical component registry validates manifests, enforces semantic version immutability, publishes static /r/ JSON endpoints, and feeds both Next.js and Flutter Web."
      />

      <div className="subpage-container">
        <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              On this page
            </p>
            <nav aria-label="Documentation sections" className="mt-3 flex flex-col gap-2">
              {DOC_SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {section.label}
                </a>
              ))}
            </nav>
          </aside>

          <div className="space-y-12">
            <section aria-label="CLI installation" className="space-y-2.5">
              <p className="text-sm text-muted-foreground">
                Install the published CLI globally from{' '}
                <a
                  href="https://pub.dev/packages/flutter_loom_cli"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  pub.dev
                </a>{' '}
                and add any component in one command:
              </p>
              <CopyCode
                title="Flutter Loom CLI Setup"
                commands={[
                  { label: 'Install CLI', command: 'dart pub global activate flutter_loom_cli' },
                  { label: 'List components', command: 'flutter_loom list' },
                  { label: 'Add component', command: 'flutter_loom add <slug>' },
                ]}
              />
            </section>

            <section id="architecture" className="scroll-mt-24 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  1. Registry Architecture
                </h2>
                <span className="rounded border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Static-First · Zero Backend
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every component lives exclusively under{' '}
                <code className="font-mono text-xs">registry/components/&lt;slug&gt;/</code>. The
                build pipeline compiles manifests into static JSON endpoints under{' '}
                <code className="font-mono text-xs">public/r/</code> for the website and the{' '}
                <code className="font-mono text-xs">flutter_loom</code> CLI while generating{' '}
                <code className="font-mono text-xs">
                  flutter_preview/lib/generated/demo_registry.dart
                </code>{' '}
                for the reusable Flutter Web preview runner.
              </p>
              <CodeBlock
                code={REGISTRY_TREE_SNIPPET}
                language="bash"
                fileName="registry-layout"
                theme="dark"
                initialLines={32}
              />
            </section>

            <section
              id="conventions-schema"
              className="scroll-mt-24 space-y-3 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                2. Component Folder Conventions &amp; Metadata Schema
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Each component folder matches its kebab-case slug and contains{' '}
                <code className="font-mono text-xs">component.json</code> paired with{' '}
                <code className="font-mono text-xs">files/component.dart</code>,{' '}
                <code className="font-mono text-xs">files/demo.dart</code>, and optional{' '}
                <code className="font-mono text-xs">files/assets/</code> or{' '}
                <code className="font-mono text-xs">files/shaders/</code>. All manifests are
                validated against{' '}
                <code className="font-mono text-xs">registry/schemas/component.schema.json</code>.
              </p>
              <CodeBlock
                code={MANIFEST_SNIPPET}
                language="json"
                fileName="registry/components/inbox-screen/component.json"
                theme="dark"
                initialLines={30}
              />
            </section>

            <section
              id="versioning-security"
              className="scroll-mt-24 space-y-3 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                3. Versioning Policy, Endpoints &amp; Security
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Components follow strict semantic versioning. Once{' '}
                <code className="font-mono text-xs">
                  public/r/components/&lt;slug&gt;/&lt;version&gt;.json
                </code>{' '}
                and its raw files are published, they are immutable: modifying any file or field
                without incrementing <code className="font-mono text-xs">version</code> fails{' '}
                <code className="font-mono text-xs">build:registry</code> and{' '}
                <code className="font-mono text-xs">check:registry</code>. All file targets must stay
                under <code className="font-mono text-xs">lib/</code>,{' '}
                <code className="font-mono text-xs">assets/</code>,{' '}
                <code className="font-mono text-xs">shaders/</code>, or{' '}
                <code className="font-mono text-xs">fonts/</code>, pass SHA-256 verification, and
                never reference traversal segments or executable extensions.
              </p>
              <ul className="space-y-1.5 font-mono text-xs text-muted-foreground">
                <li>GET /r/registry.json — global index of all components and latest versions</li>
                <li>GET /r/components/&lt;slug&gt;.json — latest stable manifest pointer</li>
                <li>GET /r/components/&lt;slug&gt;/&lt;version&gt;.json — immutable snapshot + SHA-256s</li>
                <li>GET /r/files/&lt;slug&gt;/&lt;version&gt;/component.dart — canonical Dart source</li>
              </ul>
            </section>

            <section
              id="assets-dependencies"
              className="scroll-mt-24 space-y-3 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                4. File Declarations, Dependencies, Assets &amp; Shaders
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every file in <code className="font-mono text-xs">files[]</code> declares{' '}
                <code className="font-mono text-xs">source</code>, destination{' '}
                <code className="font-mono text-xs">target</code>,{' '}
                <code className="font-mono text-xs">type</code> (dart, asset, shader, or font), and
                boolean <code className="font-mono text-xs">installable</code>. Every entry in{' '}
                <code className="font-mono text-xs">pubspec.assets</code>,{' '}
                <code className="font-mono text-xs">pubspec.shaders</code>, and{' '}
                <code className="font-mono text-xs">pubspec.fonts</code> must match a declared target
                path in <code className="font-mono text-xs">files[]</code>, and{' '}
                <code className="font-mono text-xs">dependencies</code> accepts valid pub package names
                with semver constraints.
              </p>
            </section>

            <section
              id="generation-validation"
              className="scroll-mt-24 space-y-3 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                5. Registry Generation &amp; Validation Commands
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Run validation, generation, staleness checks, and automated integrity tests from the
                repository root before committing changes:
              </p>
              <CodeBlock
                code={VALIDATION_COMMANDS_SNIPPET}
                language="bash"
                fileName="package.json scripts"
                theme="dark"
                initialLines={30}
              />
            </section>

            <section
              id="contributing"
              className="scroll-mt-24 space-y-4 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                6. Contributing Components
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Future contributors submit new widgets by adding a canonical directory under{' '}
                <code className="font-mono text-xs">registry/components/&lt;slug&gt;/</code> and
                running registry validation, Flutter tests, and a clean static export before opening
                a GitHub pull request.
              </p>
              <Link href="/contribute" className="empty-state-primary">
                <span>Read the contribution guide</span>
                <ArrowRight size={14} />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
