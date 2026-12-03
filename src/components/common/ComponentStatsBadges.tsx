"use client";

import { Download, Sparkles } from 'lucide-react';
import { useComponentStats, type ComponentUsageStats } from '@/lib/stats/component-stats';

interface ComponentStatsBadgesProps {
  slug: string;
  baseline?: Partial<ComponentUsageStats>;
  compact?: boolean;
}

export function ComponentStatsBadges({
  slug,
  baseline,
  compact = false,
}: ComponentStatsBadgesProps) {
  const stats = useComponentStats(slug, baseline);

  return (
    <div
      className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground"
      aria-label="Component usage counters"
    >
      <span
        className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5"
        title="Component downloads & code copies"
      >
        <Download size={11} strokeWidth={1.7} />
        <span>{stats.downloads}</span>
        {!compact && <span>downloads</span>}
      </span>
      <span
        className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5"
        title="AI prompt copies"
      >
        <Sparkles size={11} strokeWidth={1.7} />
        <span>{stats.promptCopies}</span>
        {!compact && <span>prompts</span>}
      </span>
    </div>
  );
}
