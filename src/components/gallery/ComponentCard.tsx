"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Download } from 'lucide-react';
import { ComponentStatsBadges } from '@/components/common/ComponentStatsBadges';
import { getCategoryMeta } from '@/lib/registry/categories';
import { downloadComponentFromManifestUrl } from '@/lib/registry/download';
import { recordComponentDownload } from '@/lib/stats/component-stats';
import type { RegistryIndexItem } from '@/types/component';

export function ComponentCard({ component }: { component: RegistryIndexItem }) {
  const primaryCategoryId = component.categories[0];
  const category = primaryCategoryId ? getCategoryMeta(primaryCategoryId) : undefined;
  const [downloaded, setDownloaded] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    const ok = await downloadComponentFromManifestUrl(component.slug, component.manifestUrl);
    setDownloading(false);
    if (ok) {
      recordComponentDownload(component.slug);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 1800);
    }
  };

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-background transition-colors hover:border-[#083da9]/50">
      <Link href={`/components/${component.slug}`} className="flex flex-1 flex-col">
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
      </Link>

      <div className="mx-5 mb-5 mt-5 space-y-3 border-t border-border pt-3 text-xs text-muted-foreground">
        <ComponentStatsBadges slug={component.slug} />
        <div className="flex items-center justify-between gap-2">
          <span>By {component.author.name}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-[#083da9]/50 hover:text-[#083da9] disabled:opacity-60"
              aria-label={`Download ${component.name}`}
            >
              {downloaded ? <Check size={12} /> : <Download size={12} />}
              <span>{downloaded ? 'Downloaded' : downloading ? 'Downloading...' : 'Download'}</span>
            </button>
            <Link
              href={`/components/${component.slug}`}
              className="inline-flex items-center gap-1 font-medium text-foreground hover:text-[#083da9]"
            >
              Inspect <ArrowUpRight size={13} strokeWidth={1.7} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
