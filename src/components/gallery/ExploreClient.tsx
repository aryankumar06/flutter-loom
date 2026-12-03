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
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [sort, setSort] = useState<ExploreSortOption>('newest');

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
    const cat = searchParams.get('category');
    setSelectedCategory(
      componentCategories.some((c) => c.id === cat) ? (cat as ComponentCategoryId) : 'all'
    );
    setSelectedSubcategory('all');
  }, [searchParams]);

  const activeCategoryMeta =
    selectedCategory === 'all'
      ? undefined
      : componentCategories.find((c) => c.id === selectedCategory);
  const availableSubcategories =
    activeCategoryMeta?.subcategories ??
    componentCategories.flatMap((c) => c.subcategories ?? []);

  const allComponents = getAllComponents();
  const filtered = filterComponents({
    query,
    category: selectedCategory,
    subcategory: selectedSubcategory === 'all' ? undefined : selectedSubcategory,
    sort,
  });

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setSort('newest');
  };

  return (
    <div className="subpage-container space-y-12">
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
            onClick={() => {
              setSelectedCategory('all');
              setSelectedSubcategory('all');
            }}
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
              onClick={() => {
                setSelectedCategory(category.id);
                setSelectedSubcategory('all');
              }}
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

        {availableSubcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1" aria-label="Subcategories">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Subcategory
            </span>
            <button
              type="button"
              onClick={() => setSelectedSubcategory('all')}
              aria-pressed={selectedSubcategory === 'all'}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                selectedSubcategory === 'all'
                  ? 'border-[#083da9] bg-[#083da9]/10 text-[#083da9]'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              All
            </button>
            {availableSubcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                aria-pressed={selectedSubcategory === sub}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  selectedSubcategory === sub
                    ? 'border-[#083da9] bg-[#083da9]/10 text-[#083da9]'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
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
