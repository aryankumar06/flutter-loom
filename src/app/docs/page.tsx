import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen } from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Getting started, component registry architecture, and contribution docs for Flutter Loom.',
};

const PUBSPEC_SNIPPET = `environment:
  sdk: '>=3.3.0 <4.0.0'
  flutter: '>=3.19.0'

dependencies:
  flutter:
    sdk: flutter`;

const DOC_SECTIONS = [
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'using-components', label: 'Using Components' },
  { id: 'component-registry', label: 'Component Registry' },
  { id: 'installation', label: 'Installation' },
  { id: 'contributing', label: 'Contributing' },
];

export default function DocsPage() {
  return (
    <main className="subpage-theme-dark min-h-[75vh]">
      <div className="subpage-container">
        <div className="space-y-3 border-b border-border pb-8">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            <BookOpen size={14} strokeWidth={1.7} />
            <span>Documentation</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Flutter Loom Docs
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            How the static component catalog is organized in Phase 1, what Flutter SDK baselines
            components target, and how upcoming CLI installation will work.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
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
            <section id="getting-started" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                1. Getting Started
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Flutter Loom is an open-source discovery and reference hub for Flutter UI widgets.
                Phase 1 establishes the static web foundation, category taxonomy, metadata schema,
                and detail layouts before the first community-authored components are published.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Target Flutter and Dart baseline requirements for contributed widgets:
              </p>
              <CodeBlock code={PUBSPEC_SNIPPET} language="yaml" fileName="pubspec.yaml" />
            </section>

            <section id="using-components" className="scroll-mt-24 space-y-3 border-t border-border pt-8">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                2. Using Components
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Once components are added to the registry, each entry on{' '}
                <Link href="/explore" className="text-[#4f83eb] underline-offset-4 hover:underline">
                  /explore
                </Link>{' '}
                links to its detail view with responsive preview toggles, Dart source tabs,
                dependency notes, and a copyable AI prompt.
              </p>
            </section>

            <section id="component-registry" className="scroll-mt-24 space-y-3 border-t border-border pt-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  3. Component Registry
                </h2>
                <span className="rounded border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Phase 1 Static · CLI Planned
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                In Phase 1, the registry is backed by typed static metadata inside the repository.
                A versioned remote JSON registry and registry CLI are planned for a later phase and
                are not active yet.
              </p>
            </section>

            <section id="installation" className="scroll-mt-24 space-y-3 border-t border-border pt-8">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                4. Installation
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                When components are published, you will copy their Dart files directly into your
                Flutter project&apos;s <code className="font-mono text-xs">lib/widgets/</code>{' '}
                directory and add any listed pub.dev packages to{' '}
                <code className="font-mono text-xs">pubspec.yaml</code>.
              </p>
            </section>

            <section id="contributing" className="scroll-mt-24 space-y-4 border-t border-border pt-8">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                5. Contributing
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Components are submitted via GitHub pull requests against the repository. Review the
                required metadata fields and guidelines before opening a PR.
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
