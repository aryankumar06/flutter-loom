"use client";

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { ComponentCard } from '@/components/gallery/ComponentCard';
import { GalleryEmptyState } from '@/components/gallery/GalleryEmptyState';
import { filterComponents, getAllComponents } from '@/lib/registry';
import { componentCategories } from '@/lib/registry/categories';
import type { ComponentCategoryId, ExploreSortOption } from '@/types/component';

export function ExploreClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialCategoryParam = searchParams.get('category');
  const validCategory = componentCategories.some((c) => c.id === initialCategoryParam)
    ? (initialCategoryParam as ComponentCategoryId)
    : 'all';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategoryId | 'all'>(
    validCategory
  );
  const [sort, setSort] = useState<ExploreSortOption>('newest');

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
    const cat = searchParams.get('category');
    setSelectedCategory(
      componentCategories.some((c) => c.id === cat) ? (cat as ComponentCategoryId) : 'all'
    );
  }, [searchParams]);

  const allComponents = getAllComponents();
  const filtered = filterComponents({ query, category: selectedCategory, sort });

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSort('newest');
  };

  return (
    <div className="subpage-container space-y-12">
      <div className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Component Discovery
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Explore Flutter components
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Search across published widgets, animations, shaders, and interactive Material 3
          patterns. Filter by category or sort order.
        </p>
      </div>

      {/* Search & Sort Controls */}
      <div className="flex flex-col gap-3 border-y border-border py-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex flex-1 items-center gap-2.5 rounded-md border border-border bg-background px-3 py-2 text-sm">
          <Search size={15} className="text-muted-foreground" />
          <span className="sr-only">Search components</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search components, tags, or authors..."
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as ExploreSortOption)}
              className="rounded-md border border-border bg-background px-2.5 py-2 text-xs text-foreground outline-none"
            >
              <option value="newest">Newest</option>
              <option value="alphabetical">Alphabetical</option>
              <option value="category">Category</option>
            </select>
          </label>
          <span className="font-mono text-[11px] text-muted-foreground">
            {filtered.length} / {allComponents.length}
          </span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <section id="categories" aria-label="Component categories" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'border-[#083da9] bg-[#083da9] text-white'
                : 'border-border bg-background text-muted-foreground hover:text-foreground'
            }`}
          >
            All categories
          </button>
          {componentCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              aria-pressed={selectedCategory === category.id}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'border-[#083da9] bg-[#083da9] text-white'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              <CategoryIcon name={category.iconName} size={13} />
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Results or Empty States */}
      <section aria-label="Component results">
        {allComponents.length === 0 ? (
          <GalleryEmptyState
            variant="empty-registry"
            onResetFilters={
              query || selectedCategory !== 'all' ? resetFilters : undefined
            }
          />
        ) : filtered.length === 0 ? (
          <GalleryEmptyState
            variant="no-results"
            query={query}
            onResetFilters={resetFilters}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((component) => (
              <ComponentCard key={component.slug} component={component} />
            ))}
          </div>
        )}
      </section>

      {/* Category Directory */}
      <section className="space-y-4 border-t border-border pt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Browse by category
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">
            {componentCategories.length} categories
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {componentCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              className={`rounded-lg border p-4 text-left transition-colors ${
                selectedCategory === category.id
                  ? 'border-[#083da9] bg-[#083da9]/5'
                  : 'border-border bg-background hover:border-[#083da9]/40'
              }`}
            >
              <div className="flex items-center gap-2 text-foreground">
                <CategoryIcon name={category.iconName} size={15} />
                <span className="text-sm font-medium">{category.name}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {category.description}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
