import type {
  ComponentCategoryId,
  ExploreSortOption,
  RegistryIndexItem,
} from '@/types/component';

export function extractTagsFromItems(items: RegistryIndexItem[]): string[] {
  const tagSet = new Set<string>();
  for (const item of items) {
    for (const tag of item.tags) {
      tagSet.add(tag);
    }
  }
  return [...tagSet].sort((a, b) => a.localeCompare(b));
}

export function filterRegistryItems(
  items: RegistryIndexItem[],
  {
    query = '',
    category = 'all',
    subcategory,
    tag = 'all',
    sort = 'newest',
  }: {
    query?: string;
    category?: ComponentCategoryId | 'all';
    subcategory?: string;
    tag?: string | 'all';
    sort?: ExploreSortOption;
  }
): RegistryIndexItem[] {
  const normalized = query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    const matchesCategory =
      category === 'all' || item.categories.includes(category);
    if (!matchesCategory) return false;

    const matchesSubcategory =
      !subcategory ||
      (item.subcategory ?? '').toLowerCase() === subcategory.trim().toLowerCase();
    if (!matchesSubcategory) return false;

    const matchesTag = tag === 'all' || item.tags.includes(tag);
    if (!matchesTag) return false;

    if (!normalized) return true;

    const haystack = [
      item.name,
      item.summary,
      item.description,
      ...item.categories,
      item.subcategory ?? '',
      item.author.name,
      item.author.github,
      ...item.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'alphabetical') return a.name.localeCompare(b.name);
    if (sort === 'category') {
      return (a.categories[0] ?? '').localeCompare(b.categories[0] ?? '');
    }
    return (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '');
  });
}
