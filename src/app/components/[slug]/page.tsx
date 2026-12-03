import type { Metadata } from 'next';
import { ComponentDetailView } from '@/components/component-details/ComponentDetailView';
import { ComponentNotFound } from '@/components/component-details/ComponentNotFound';
import { componentRegistry, getComponentBySlug, getRelatedComponents } from '@/lib/registry';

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

  return (
    <main className="subpage-theme-dark min-h-[75vh]">
      {component ? (
        <ComponentDetailView
          component={component}
          related={getRelatedComponents(component)}
        />
      ) : (
        <ComponentNotFound slug={slug === 'empty' ? undefined : slug} />
      )}
    </main>
  );
}
