"use client";

import { useEffect, useState } from 'react';

export interface ComponentUsageStats {
  downloads: number;
  promptCopies: number;
}

const STORAGE_KEY = 'flutter_loom_component_stats_v1';
const STATS_EVENT = 'flutter-loom:component-stats-updated';
const EMPTY_STATS: ComponentUsageStats = { downloads: 0, promptCopies: 0 };

function readAllStats(): Record<string, ComponentUsageStats> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<ComponentUsageStats>>;
    const clean: Record<string, ComponentUsageStats> = {};
    for (const [slug, val] of Object.entries(parsed)) {
      clean[slug] = {
        downloads: typeof val?.downloads === 'number' && val.downloads >= 0 ? val.downloads : 0,
        promptCopies:
          typeof val?.promptCopies === 'number' && val.promptCopies >= 0 ? val.promptCopies : 0,
      };
    }
    return clean;
  } catch {
    return {};
  }
}

export function getComponentStats(
  slug: string,
  baseline?: Partial<ComponentUsageStats>
): ComponentUsageStats {
  const local = readAllStats()[slug] ?? EMPTY_STATS;
  return {
    downloads: (baseline?.downloads ?? 0) + local.downloads,
    promptCopies: (baseline?.promptCopies ?? 0) + local.promptCopies,
  };
}

function updateStats(
  slug: string,
  updater: (current: ComponentUsageStats) => ComponentUsageStats
): ComponentUsageStats {
  if (typeof window === 'undefined') return EMPTY_STATS;
  const all = readAllStats();
  const current = all[slug] ?? EMPTY_STATS;
  const next = updater(current);
  all[slug] = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(STATS_EVENT, { detail: { slug } }));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
  return next;
}

export function recordComponentDownload(slug: string): ComponentUsageStats {
  return updateStats(slug, (curr) => ({
    ...curr,
    downloads: curr.downloads + 1,
  }));
}

export function recordPromptCopy(slug: string): ComponentUsageStats {
  return updateStats(slug, (curr) => ({
    ...curr,
    promptCopies: curr.promptCopies + 1,
  }));
}

export function useComponentStats(
  slug: string,
  baseline?: Partial<ComponentUsageStats>
): ComponentUsageStats {
  const baseDownloads = baseline?.downloads ?? 0;
  const basePrompts = baseline?.promptCopies ?? 0;
  const [stats, setStats] = useState<ComponentUsageStats>({
    downloads: baseDownloads,
    promptCopies: basePrompts,
  });

  useEffect(() => {
    const sync = () => {
      setStats(getComponentStats(slug, { downloads: baseDownloads, promptCopies: basePrompts }));
    };
    sync();

    const onStatsEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ slug?: string }>).detail;
      if (!detail?.slug || detail.slug === slug) {
        sync();
      }
    };

    window.addEventListener(STATS_EVENT, onStatsEvent);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STATS_EVENT, onStatsEvent);
      window.removeEventListener('storage', sync);
    };
  }, [slug, baseDownloads, basePrompts]);

  return stats;
}
