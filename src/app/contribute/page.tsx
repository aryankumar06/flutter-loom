import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight, GitPullRequest } from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'Contribute',
  description: 'How Flutter developers can contribute UI components to Flutter Loom via GitHub.',
};

const METADATA_SCHEMA_SAMPLE = `{
  "slug": "your-component-slug",
  "name": "Component Name",
  "category": "animations",
  "flutterSdk": ">=3.19.0",
  "dartSdk": ">=3.3.0",
  "platforms": ["Android", "iOS", "Web"],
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
    body: 'Keep dependencies minimal, target Material 3, and verify null-safety across mobile, web, and desktop.',
  },
  {
    step: '03',
    title: 'Include complete component metadata',
    body: 'Provide category, SDK constraints, supported platforms, installation notes, and an accurate AI build prompt.',
  },
  {
    step: '04',
    title: 'Open a GitHub pull request',
    body: 'Share a short description and preview recording in your PR so maintainers can review and publish it.',
  },
];

export default function ContributePage() {
  return (
    <main className="subpage-theme-dark min-h-[75vh]">
      <div className="subpage-container space-y-12">
        <div className="space-y-3 border-b border-border pb-8">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            <GitPullRequest size={14} strokeWidth={1.7} />
            <span>Open Source Contributions</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Contribute to Flutter Loom
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Flutter Loom accepts community component submissions through GitHub pull requests.
            Self-serve web uploads and accounts are intentionally out of scope for Phase 1.
          </p>

          <div className="flex flex-wrap gap-3 pt-3">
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
              className="empty-state-btn"
            >
              <span>Propose a component issue</span>
              <ArrowUpRight size={13} />
            </a>
            <Link href="/docs" className="empty-state-btn">
              Documentation
            </Link>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-2">
          {CONTRIBUTION_STEPS.map((item) => (
            <div key={item.step} className="rounded-lg border border-border bg-background p-5">
              <span className="font-mono text-xs text-[#4f83eb]">{item.step}</span>
              <h2 className="mt-2 text-base font-semibold text-foreground">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Component metadata format</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every published component follows the `FlutterComponent` schema defined in{' '}
              <code className="font-mono text-xs">src/types/component.ts</code>.
            </p>
          </div>
          <CodeBlock
            code={METADATA_SCHEMA_SAMPLE}
            language="json"
            fileName="component-metadata.json"
          />
        </section>
      </div>
    </main>
  );
}
