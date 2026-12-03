"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ComponentNotFound } from '@/components/component-details/ComponentNotFound';

export default function NotFoundPage() {
  const pathname = usePathname() ?? '';
  const isComponentRoute = pathname.startsWith('/components/');
  const slug = isComponentRoute ? decodeURIComponent(pathname.replace('/components/', '')) : '';

  if (isComponentRoute) {
    return (
      <main className="subpage-theme-dark min-h-[75vh]">
        <ComponentNotFound slug={slug} />
      </main>
    );
  }

  return (
    <main className="subpage-theme-dark min-h-[75vh]">
      <div className="subpage-container">
        <div className="mx-auto max-w-xl rounded-lg border border-border bg-background p-8">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">404</p>
          <h1 className="mt-3 text-2xl font-semibold text-foreground">Page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The page you requested does not exist on Flutter Loom.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/" className="empty-state-primary">
              Go home
            </Link>
            <Link href="/explore" className="empty-state-btn">
              Explore components
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
