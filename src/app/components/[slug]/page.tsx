import type { Metadata } from 'next';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { ComponentDetailView } from '@/components/component-details/ComponentDetailView';
import { ComponentNotFound } from '@/components/component-details/ComponentNotFound';
import {
  getAllComponents,
  getComponentManifestBySlug,
  getRelatedComponents,
} from '@/lib/registry';
import { getCategoryMeta } from '@/lib/registry/categories';

export function generateStaticParams() {
  const all = getAllComponents();
  if (all.length === 0) {
    return [{ slug: 'empty' }];
  }
  return all.map((component) => ({ slug: component.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const manifest = getComponentManifestBySlug(slug);
  if (!manifest) {
    return {
      title: 'Component Not Found',
      description: 'Requested component is not yet published in the Flutter Loom registry.',
    };
  }
  return {
    title: `${manifest.name} v${manifest.latestVersion}`,
    description: manifest.summary,
    alternates: {
      canonical: `/components/${manifest.slug}`,
    },
    openGraph: {
      title: `${manifest.name} v${manifest.latestVersion} | Flutter Loom`,
      description: manifest.summary,
      url: `/components/${manifest.slug}`,
      ...(manifest.preview.screenshot
        ? {
            images: [
              {
                url: manifest.preview.screenshot,
                alt: `${manifest.name} preview`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${manifest.name} v${manifest.latestVersion} | Flutter Loom`,
      description: manifest.summary,
      images: [manifest.preview.screenshot ?? '/og-hero.jpg'],
    },
  };
}

export default async function ComponentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const manifest = getComponentManifestBySlug(slug);

  if (!manifest) {
    return (
      <main className="subpage-shell">
        <SubpageHero
          kicker="Component Registry"
          title="Component"
          emphasis="not found."
          description="No published component matched the requested slug."
        />
        <ComponentNotFound slug={slug === 'empty' ? undefined : slug} />
      </main>
    );
  }

  const primaryCategoryId = manifest.categories[0];
  const category = primaryCategoryId ? getCategoryMeta(primaryCategoryId) : undefined;
  const heroKicker = [category?.name ?? primaryCategoryId, manifest.subcategory]
    .filter(Boolean)
    .join(' -> ');

  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker={heroKicker}
        title={manifest.name}
        emphasis={`Flutter ${manifest.requirements.flutter}`}
        description={manifest.description}
      />
      <ComponentDetailView
        manifest={manifest}
        related={getRelatedComponents(manifest)}
      />
    </main>
  );
}
