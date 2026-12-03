import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ExploreClient } from '@/components/gallery/ExploreClient';

export const metadata: Metadata = {
  title: 'Explore Components',
  description: 'Search and filter Flutter UI components, animations, and Material 3 widgets.',
};

export default function ExplorePage() {
  return (
    <main className="subpage-theme-dark min-h-[75vh]">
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
