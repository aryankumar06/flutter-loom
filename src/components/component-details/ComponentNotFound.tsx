import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Layers } from 'lucide-react';
import { siteConfig } from '@/lib/config/site';

export function ComponentNotFound({ slug }: { slug?: string }) {
  return (
    <div className="subpage-container">
      <div className="mx-auto max-w-2xl rounded-lg border border-border bg-background p-8 sm:p-10">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          <Layers size={14} strokeWidth={1.7} />
          <span>Component Registry</span>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {slug ? `Component "${slug}" was not found` : 'Component not found'}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          No published component matched this slug in the Flutter Loom registry. Source files, live
          previews, and dependency metadata will appear here once components are added.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link href="/explore" className="empty-state-primary">
            <ArrowLeft size={14} strokeWidth={1.7} />
            <span>Back to Explore</span>
          </Link>
          <Link href="/contribute" className="empty-state-btn">
            Contribute a component
          </Link>
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="empty-state-btn"
          >
            GitHub <ArrowUpRight size={13} strokeWidth={1.7} />
          </a>
        </div>
      </div>
    </div>
  );
}
