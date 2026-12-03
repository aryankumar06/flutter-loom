import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { ExploreClient } from '@/components/gallery/ExploreClient';
import { getAllComponents } from '@/lib/registry';

export const metadata: Metadata = {
  title: 'Explore Components',
  description: 'Search and filter Flutter UI components, screens, animations, and Material 3 widgets.',
  alternates: { canonical: '/explore' },
  openGraph: {
    title: 'Explore Components | Flutter Loom',
    description: 'Search and filter Flutter UI components, screens, animations, and Material 3 widgets.',
    url: '/explore',
  },
};

export default function ExplorePage() {
  const initialItems = getAllComponents();

  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="Component Discovery"
        title="Explore Flutter"
        emphasis="components."
        description="Search published screens and widgets, filter across categories and tags, and inspect canonical registry Dart source with agent prompts."
      />
      <Suspense
        fallback={
          <div className="subpage-container text-sm text-muted-foreground">
            Loading component explorer...
          </div>
        }
      >
        <ExploreClient initialItems={initialItems} />
      </Suspense>
    </main>
  );
}
