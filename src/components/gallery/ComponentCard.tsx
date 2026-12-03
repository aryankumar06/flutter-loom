import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getCategoryMeta } from '@/lib/registry/categories';
import type { FlutterComponent } from '@/types/component';

export function ComponentCard({ component }: { component: FlutterComponent }) {
  const category = getCategoryMeta(component.category);

  return (
    <Link
      href={`/components/${component.slug}`}
      className="group flex flex-col justify-between rounded-lg border border-border bg-background p-5 transition-colors hover:border-[#083da9]/50"
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
          <span>{category?.name ?? component.category}</span>
          <span>Flutter {component.flutterSdk}</span>
        </div>
        <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground group-hover:text-[#083da9]">
          {component.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{component.summary}</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
        <span>By {component.author.name}</span>
        <span className="inline-flex items-center gap-1 font-medium text-foreground">
          Inspect <ArrowUpRight size={13} strokeWidth={1.7} />
        </span>
      </div>
    </Link>
  );
}
