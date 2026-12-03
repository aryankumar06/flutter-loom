import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'Contribute',
  description: 'How Flutter developers can contribute UI components to Flutter Loom via GitHub.',
};

const METADATA_SCHEMA_SAMPLE = `{
  "slug": "bento-mesh-aura-background",
  "name": "Bento Mesh Aura Background",
  "category": "background-effects",
  "flutterSdk": ">=3.27.0",
  "dartSdk": ">=3.6.0",
  "platforms": ["Android", "iOS", "Web", "macOS", "Windows", "Linux"],
  "dependencies": []
}`;

const CONTRIBUTION_STEPS = [
  {
    step: '01',
    title: 'Fork and clone the repository',
    body: 'Start from main on GitHub and create a dedicated branch for your Flutter widget.',
  },
  {
    step: '02',
    title: 'Prepare self-contained Dart source',
    body: 'Keep dependencies minimal, target Material 3, and verify flutter analyze and widget tests pass.',
  },
  {
    step: '03',
    title: 'Include complete component metadata',
    body: 'Provide category, SDK constraints, supported platforms, installation notes, and an accurate AI build prompt.',
  },
  {
    step: '04',
    title: 'Open a GitHub pull request',
    body: 'Include your demo screen and preview screenshot so maintainers can review and publish it.',
  },
];

export default function ContributePage() {
  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="Open Source Contributions"
        title="Contribute to"
        emphasis="Flutter Loom."
        description="Submit reusable Flutter components via GitHub pull requests. Self-serve web uploads and accounts are out of scope."
        actions={
          <>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="empty-state-primary"
            >
              <span>Open GitHub repository</span>
              <ArrowUpRight size={14} />
            </a>
            <a
              href={siteConfig.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 inline-flex items-center gap-1.5"
            >
              <span>Propose a component</span>
              <ArrowUpRight size={13} />
            </a>
          </>
        }
      />

      <div className="subpage-container space-y-12">
        <section className="grid gap-4 sm:grid-cols-2">
          {CONTRIBUTION_STEPS.map((item) => (
            <div key={item.step} className="rounded-lg border border-border bg-background p-5">
              <span className="font-mono text-xs text-[#083da9]">{item.step}</span>
              <h2 className="mt-2 text-base font-semibold text-foreground">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Component metadata format</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Every published component follows the `FlutterComponent` schema defined in{' '}
                <code className="font-mono text-xs">src/types/component.ts</code>.
              </p>
            </div>
            <Link href="/docs" className="text-xs font-medium text-[#083da9] hover:underline">
              Read full docs
            </Link>
          </div>
          <CodeBlock
            code={METADATA_SCHEMA_SAMPLE}
            language="json"
            fileName="component-metadata.json"
            theme="dark"
          />
        </section>
      </div>
    </main>
  );
}
