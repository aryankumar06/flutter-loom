import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { ExploreClient } from '@/components/gallery/ExploreClient';

export const metadata: Metadata = {
  title: 'Explore Components',
  description: 'Search and filter Flutter UI components, animations, and Material 3 widgets.',
};

export default function ExplorePage() {
  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="Component Discovery"
        title="Explore Flutter"
        emphasis="components."
        description="Search published widgets, filter across eight interaction categories, and inspect Dart code with agent prompts."
      />
      <Suspense
        fallback={
          <div className="subpage-container text-sm text-muted-foreground">
            Loading component explorer...
          </div>
        }
      >
        <ExploreClient />
      </Suspense>
    </main>
  );
}
