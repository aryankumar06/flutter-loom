import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ComponentStatsBadges } from '@/components/common/ComponentStatsBadges';
import { getCategoryMeta } from '@/lib/registry/categories';
import type { RegistryIndexItem } from '@/types/component';

export function ComponentCard({ component }: { component: RegistryIndexItem }) {
  const primaryCategoryId = component.categories[0];
  const category = primaryCategoryId ? getCategoryMeta(primaryCategoryId) : undefined;

  return (
    <Link
      href={`/components/${component.slug}`}
      className="group flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-background transition-colors hover:border-[#083da9]/50"
    >
      <div>
        {component.preview.screenshot && (
          <div className="aspect-[16/10] w-full overflow-hidden border-b border-border bg-[#060710]">
            <img
              src={component.preview.screenshot}
              alt={`${component.name} preview`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        )}
        <div className="p-5 pb-0">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
            <span>
              {category?.name ?? primaryCategoryId}
              {component.subcategory ? ` -> ${component.subcategory}` : ''}
            </span>
            <span>v{component.latestVersion} · Flutter {component.requirements.flutter}</span>
          </div>
          <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground group-hover:text-[#083da9]">
            {component.name}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {component.summary}
          </p>
        </div>
      </div>

      <div className="mx-5 mb-5 mt-5 space-y-3 border-t border-border pt-3 text-xs text-muted-foreground">
        <ComponentStatsBadges slug={component.slug} />
        <div className="flex items-center justify-between">
          <span>By {component.author.name}</span>
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            Inspect <ArrowUpRight size={13} strokeWidth={1.7} />
          </span>
        </div>
      </div>
    </Link>
  );
}
