import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'Contribute',
  description: 'How Flutter developers can contribute components to Flutter Loom through the canonical registry.',
};

const METADATA_SCHEMA_SAMPLE = `{
  "$schema": "../../schemas/component.schema.json",
  "schemaVersion": "1.0.0",
  "name": "Inbox Screen",
  "slug": "inbox-screen",
  "version": "1.0.0",
  "categories": ["screens"],
  "subcategory": "Inbox UI",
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
  ]
}`;

const CONTRIBUTION_STEPS = [
  {
    step: '01',
    title: 'Create registry/components/<slug>/',
    body: 'Fork and clone main on GitHub, then create your component directory with component.json, files/component.dart, and files/demo.dart.',
  },
  {
    step: '02',
    title: 'Declare metadata, files, and pubspec assets',
    body: 'Specify exact Dart/Flutter constraints, allowed lib/ or assets/ target paths, and matching pubspec entries without duplicating files elsewhere.',
  },
  {
    step: '03',
    title: 'Generate and verify the registry',
    body: 'Run npm run build:registry, npm run check:registry, npm run test:registry, and flutter analyze/test inside flutter_preview/.',
  },
  {
    step: '04',
    title: 'Open a GitHub pull request',
    body: 'Bump semantic versions cleanly whenever updating previously released components—published version snapshots are immutable.',
  },
];

export default function ContributePage() {
  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="Open Source"
        title="Contribute a Flutter"
        emphasis="component."
        description="Submit clean, registry-validated widgets and screens through GitHub pull requests with generated preview routes and checksums."
      />

      <div className="subpage-container space-y-10">
        <section className="grid gap-4 sm:grid-cols-2" aria-label="Contribution steps">
          {CONTRIBUTION_STEPS.map((item) => (
            <div key={item.step} className="rounded-lg border border-border bg-background p-5">
              <span className="font-mono text-xs text-[#083da9]">{item.step}</span>
              <h2 className="mt-2 text-base font-semibold text-foreground">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </section>

        <section className="space-y-3 border-t border-border pt-8">
          <h2 className="text-lg font-semibold text-foreground">
            Canonical Component Manifest Sample
          </h2>
          <p className="text-sm text-muted-foreground">
            Each component defines a single{' '}
            <code className="font-mono text-xs">component.json</code> file validated against{' '}
            <code className="font-mono text-xs">registry/schemas/component.schema.json</code>.
          </p>
          <CodeBlock
            code={METADATA_SCHEMA_SAMPLE}
            language="json"
            fileName="registry/components/inbox-screen/component.json"
            theme="dark"
            initialLines={30}
          />
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-8">
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="empty-state-primary"
          >
            <span>Open GitHub repository</span>
            <ArrowUpRight size={14} />
          </a>
          <Link href="/docs" className="empty-state-btn">
            <span>Read registry docs</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
