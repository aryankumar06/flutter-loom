import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { SubpageHero } from '@/components/layout/SubpageHero';

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Getting started, component registry architecture, and contribution docs for Flutter Loom.',
};

const PUBSPEC_SNIPPET = `environment:
  sdk: '>=3.6.0 <4.0.0'
  flutter: '>=3.27.0'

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
    <main className="subpage-shell">
      <SubpageHero
        kicker="Documentation"
        title="Flutter Loom"
        emphasis="reference guide."
        description="How the static component catalog works, target Flutter SDK requirements, and how components are installed."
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
            <section id="getting-started" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                1. Getting Started
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Flutter Loom is an open-source discovery and reference hub for Flutter UI widgets.
                Each published component includes a compiled Flutter Web preview, clean Dart source
                files, dependency notes, and a ready-to-use AI coding-agent prompt.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Recommended Flutter and Dart SDK baseline:
              </p>
              <CodeBlock code={PUBSPEC_SNIPPET} language="yaml" fileName="pubspec.yaml" theme="dark" />
            </section>

            <section
              id="using-components"
              className="scroll-mt-24 space-y-3 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                2. Using Components
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Browse components on{' '}
                <Link href="/explore" className="text-[#083da9] underline-offset-4 hover:underline">
                  /explore
                </Link>{' '}
                and open any detail page to toggle preview sizes, test live Flutter Web rendering,
                inspect Dart source files, or copy the prompt for your coding agent.
              </p>
            </section>

            <section
              id="component-registry"
              className="scroll-mt-24 space-y-3 border-t border-border pt-8"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  3. Component Registry
                </h2>
                <span className="rounded border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Static Registry · CLI Planned
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Components are registered as typed static metadata paired with self-contained Dart
                files and verified widget tests. A remote JSON registry CLI for direct terminal
                installation is planned for a future phase.
              </p>
            </section>

            <section
              id="installation"
              className="scroll-mt-24 space-y-3 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                4. Installation
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Copy the widget&apos;s Dart file directly into your Flutter project&apos;s{' '}
                <code className="font-mono text-xs">lib/widgets/</code> directory and add any listed
                pub.dev dependencies to <code className="font-mono text-xs">pubspec.yaml</code>.
              </p>
            </section>

            <section
              id="contributing"
              className="scroll-mt-24 space-y-4 border-t border-border pt-8"
            >
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                5. Contributing
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Components are submitted via GitHub pull requests against the repository. Review the
                required metadata fields and widget test standards before opening a PR.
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
