import type {
  ComponentCategoryId,
  ExploreSortOption,
  FlutterComponent,
} from '@/types/component';

/**
 * Initially empty component registry for Phase 1.
 * Real Flutter components will be added here as they are reviewed and published.
 */
export const componentRegistry: FlutterComponent[] = [];

export function getAllComponents(): FlutterComponent[] {
  return componentRegistry;
}

export function getFeaturedComponents(): FlutterComponent[] {
  return componentRegistry.filter((item) => item.featured);
}

export function getComponentBySlug(slug: string): FlutterComponent | undefined {
  return componentRegistry.find((item) => item.slug === slug);
}

export function getRelatedComponents(component: FlutterComponent): FlutterComponent[] {
  if (component.relatedSlugs?.length) {
    return component.relatedSlugs
      .map((slug) => getComponentBySlug(slug))
      .filter((item): item is FlutterComponent => Boolean(item));
  }
  return componentRegistry
    .filter((item) => item.slug !== component.slug && item.category === component.category)
    .slice(0, 3);
}

export function filterComponents({
  query = '',
  category = 'all',
  sort = 'newest',
}: {
  query?: string;
  category?: ComponentCategoryId | 'all';
  sort?: ExploreSortOption;
}): FlutterComponent[] {
  const normalized = query.trim().toLowerCase();

  const filtered = componentRegistry.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;

    const haystack = [item.name, item.summary, item.description, item.author.name, ...item.tags]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'alphabetical') return a.name.localeCompare(b.name);
    if (sort === 'category') return a.category.localeCompare(b.category);
    return b.publishedAt.localeCompare(a.publishedAt);
  });
}
