import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight, FolderGit2, GitPullRequest, BookOpen, MessageSquarePlus } from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'Contribute',
  description:
    'Submit reusable Flutter components, screens, and shaders to Flutter Loom through GitHub Pull Requests.',
  alternates: { canonical: '/contribute' },
  openGraph: {
    title: 'Contribute | Flutter Loom',
    description:
      'Submit reusable Flutter components, screens, and shaders to Flutter Loom through GitHub Pull Requests.',
    url: '/contribute',
  },
};

const METADATA_SCHEMA_SAMPLE = `{
  "$schema": "../../schemas/component.schema.json",
  "schemaVersion": "1.0.0",
  "name": "Example Component",
  "slug": "example-component",
  "version": "1.0.0",
  "author": { "name": "Your Name", "github": "your-github-handle" },
  "license": "MIT",
  "categories": ["cards"],
  "tags": ["card", "flutter", "material-3"],
  "requirements": {
    "flutter": ">=3.27.0",
    "dart": ">=3.6.0"
  },
  "platforms": ["android", "ios", "web", "macos", "windows", "linux"],
  "dependencies": {},
  "files": [
    {
      "source": "files/component.dart",
      "target": "lib/widgets/example_component/component.dart",
      "type": "dart",
      "installable": true
    },
    {
      "source": "files/demo.dart",
      "target": "lib/widgets/example_component/demo.dart",
      "type": "dart",
      "installable": false
    }
  ],
  "pubspec": { "assets": [], "shaders": [], "fonts": [] },
  "preview": {
    "route": "example-component",
    "demoEntrypoint": "files/demo.dart",
    "demoWidget": "ExampleComponentDemo",
    "screenshot": "files/preview.png",
    "video": null
  }
}`;

const VALIDATION_CHECKLIST_CMD = `# Validate manifest schema, paths, licenses, and Dart safety rules
npm run validate:registry

# Build registry into a temporary check directory and run automated tests
npm run build:registry -- --out /tmp/flutter-loom-pr-check
npm run test:registry

# Verify formatting, static analysis, widget tests, and Next.js build
(cd flutter_preview && dart format --output=none --set-exit-if-changed . && flutter analyze --fatal-infos && flutter test)
npm run typecheck && npm run lint && npm run build`;

const CONTRIBUTION_STEPS = [
  {
    step: '01',
    title: 'Fork & copy the starter template',
    body: 'Fork the repository on GitHub and copy registry/components/_template/ to registry/components/<your-slug>/.',
  },
  {
    step: '02',
    title: 'Implement component.dart, demo.dart & preview.png',
    body: 'Keep dependencies minimal, support light/dark preview modes in demo.dart, and save your screenshot at files/preview.png.',
  },
  {
    step: '03',
    title: 'Validate locally against schema & security rules',
    body: 'Run validate:registry, test:registry, flutter analyze --fatal-infos, flutter test, and website checks before committing.',
  },
  {
    step: '04',
    title: 'Submit a Pull Request for maintainer review',
    body: 'Fill out .github/PULL_REQUEST_TEMPLATE.md completely. Read-only PR CI validates every manifest before merge.',
  },
];

const STARTER_TEMPLATE_URL = `${siteConfig.githubUrl}/tree/main/registry/components/_template`;
const CONTRIBUTING_GUIDE_URL = `${siteConfig.githubUrl}/blob/main/CONTRIBUTING.md`;
const OPEN_PR_URL = `${siteConfig.githubUrl}/compare`;
const PROPOSE_COMPONENT_URL = `${siteConfig.githubUrl}/issues/new/choose`;

export default function ContributePage() {
  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="Community Registry"
        title="Contribute a Flutter"
        emphasis="component."
        description="Flutter Loom is built through GitHub Pull Requests. Copy the canonical starter template, pass registry and Flutter CI validation, and ship reusable widgets straight to Flutter developers."
      />

      <div className="subpage-container space-y-10">
        {/* Quick action cards */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Contribution resources">
          <a
            href={STARTER_TEMPLATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 transition-colors hover:border-[#083da9]/50"
          >
            <FolderGit2 size={16} strokeWidth={1.7} className="text-[#083da9]" />
            <div className="mt-4">
              <p className="text-sm font-semibold text-foreground">Starter template</p>
              <p className="mt-1 text-xs text-muted-foreground">registry/components/_template/</p>
            </div>
          </a>

          <a
            href={CONTRIBUTING_GUIDE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 transition-colors hover:border-[#083da9]/50"
          >
            <BookOpen size={16} strokeWidth={1.7} className="text-[#083da9]" />
            <div className="mt-4">
              <p className="text-sm font-semibold text-foreground">Contribution guidelines</p>
              <p className="mt-1 text-xs text-muted-foreground">CONTRIBUTING.md</p>
            </div>
          </a>

          <a
            href={PROPOSE_COMPONENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 transition-colors hover:border-[#083da9]/50"
          >
            <MessageSquarePlus size={16} strokeWidth={1.7} className="text-[#083da9]" />
            <div className="mt-4">
              <p className="text-sm font-semibold text-foreground">Propose a component</p>
              <p className="mt-1 text-xs text-muted-foreground">Open a GitHub issue proposal</p>
            </div>
          </a>

          <a
            href={OPEN_PR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 transition-colors hover:border-[#083da9]/50"
          >
            <GitPullRequest size={16} strokeWidth={1.7} className="text-[#083da9]" />
            <div className="mt-4">
              <p className="text-sm font-semibold text-foreground">Submit Pull Request</p>
              <p className="mt-1 text-xs text-muted-foreground">Open PR against main</p>
            </div>
          </a>
        </section>

        {/* Submission workflow steps */}
        <section className="grid gap-4 border-t border-border pt-8 sm:grid-cols-2" aria-label="Submission steps">
          {CONTRIBUTION_STEPS.map((item) => (
            <div key={item.step} className="rounded-lg border border-border bg-background p-5">
              <span className="font-mono text-xs text-[#083da9]">{item.step}</span>
              <h2 className="mt-2 text-base font-semibold text-foreground">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </section>

        {/* Starter component.json manifest */}
        <section className="space-y-3 border-t border-border pt-8">
          <h2 className="text-lg font-semibold text-foreground">
            Starter Manifest (<code className="font-mono text-base">component.json</code>)
          </h2>
          <p className="text-sm text-muted-foreground">
            Every submitted component uses a canonical manifest validated against{' '}
            <code className="font-mono text-xs">registry/schemas/component.schema.json</code>. The{' '}
            <code className="font-mono text-xs">_template</code> folder is excluded automatically
            from registry builds.
          </p>
          <CodeBlock
            code={METADATA_SCHEMA_SAMPLE}
            language="json"
            fileName="registry/components/_template/component.json"
            theme="dark"
            initialLines={30}
          />
        </section>

        {/* Local verification commands */}
        <section className="space-y-3 border-t border-border pt-8">
          <h2 className="text-lg font-semibold text-foreground">
            Local Validation Before Submitting a PR
          </h2>
          <p className="text-sm text-muted-foreground">
            Run the exact checks executed by GitHub Actions on pull requests:
          </p>
          <CodeBlock
            code={VALIDATION_CHECKLIST_CMD}
            language="bash"
            fileName="pr-validation-checklist.sh"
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
          <a
            href={OPEN_PR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="empty-state-btn"
          >
            <span>Create Pull Request</span>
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
