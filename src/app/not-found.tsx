"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { ComponentNotFound } from '@/components/component-details/ComponentNotFound';

export default function NotFoundPage() {
  const pathname = usePathname() ?? '';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isComponentRoute = mounted && pathname.startsWith('/components/');
  const slug = isComponentRoute ? decodeURIComponent(pathname.replace('/components/', '')) : '';

  if (isComponentRoute) {
    return (
      <main className="subpage-shell">
        <SubpageHero
          kicker="Component Registry"
          title="Component"
          emphasis="not found."
          description="No published component matched the requested slug."
        />
        <ComponentNotFound slug={slug} />
      </main>
    );
  }

  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="404"
        title="Page"
        emphasis="not found."
        description="The page you requested does not exist on Flutter Loom."
      />
      <div className="subpage-container">
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="empty-state-primary">
            Go home
          </Link>
          <Link href="/explore" className="empty-state-btn">
            Explore components
          </Link>
        </div>
      </div>
    </main>
  );
}
