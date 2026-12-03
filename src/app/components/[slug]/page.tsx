import type { Metadata } from 'next';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { ComponentDetailView } from '@/components/component-details/ComponentDetailView';
import { ComponentNotFound } from '@/components/component-details/ComponentNotFound';
import { componentRegistry, getComponentBySlug, getRelatedComponents } from '@/lib/registry';
import { getCategoryMeta } from '@/lib/registry/categories';

export function generateStaticParams() {
  if (componentRegistry.length === 0) {
    return [{ slug: 'empty' }];
  }
  return componentRegistry.map((component) => ({ slug: component.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const component = getComponentBySlug(slug);
  if (!component) {
    return {
      title: 'Component Not Found',
      description: 'Requested component is not yet published in the Flutter Loom registry.',
    };
  }
  return {
    title: component.name,
    description: component.summary,
  };
}

export default async function ComponentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const component = getComponentBySlug(slug);

  if (!component) {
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

  const category = getCategoryMeta(component.category);
  const heroKicker = [category?.name ?? component.category, component.subcategory]
    .filter(Boolean)
    .join(' -> ');

  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker={heroKicker}
        title={component.name}
        emphasis={`Flutter ${component.flutterSdk}`}
        description={component.description}
      />
      <ComponentDetailView
        component={component}
        related={getRelatedComponents(component)}
      />
    </main>
  );
}
