import Link from 'next/link';
import { ArrowUpRight, Layers, SearchX } from 'lucide-react';
import { siteConfig } from '@/lib/config/site';

interface GalleryEmptyStateProps {
  variant: 'empty-registry' | 'no-results';
  query?: string;
  onResetFilters?: () => void;
}

export function GalleryEmptyState({
  variant,
  query,
  onResetFilters,
}: GalleryEmptyStateProps) {
  if (variant === 'no-results') {
    return (
      <div className="empty-state-box">
        <SearchX size={20} strokeWidth={1.6} className="text-muted-foreground" />
        <h3>No matching components</h3>
        <p>
          {query
            ? `No published components matched "${query}".`
            : 'No published components match the selected category filter.'}
        </p>
        {onResetFilters && (
          <button type="button" onClick={onResetFilters} className="empty-state-btn">
            Clear search and filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="empty-state-box">
      <Layers size={20} strokeWidth={1.6} className="text-muted-foreground" />
      <h3>No components published yet</h3>
      <p>
        The Phase 1 registry is ready for the first Flutter component. Component cards, Dart source
        tabs, and agent prompts will populate here as submissions are merged.
      </p>
      <div className="empty-state-actions">
        <Link href="/contribute" className="empty-state-primary">
          Read contribution guide
        </Link>
        <Link href="/docs" className="empty-state-btn">
          View documentation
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
  );
}
