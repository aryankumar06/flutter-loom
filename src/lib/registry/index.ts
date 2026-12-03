import fs from 'node:fs';
import path from 'node:path';
import type {
  PublishedComponentManifest,
  RegistryIndex,
  RegistryIndexItem,
} from '@/types/component';

const PUBLIC_REGISTRY_INDEX_PATH = path.resolve(process.cwd(), 'public/r/registry.json');
const GENERATED_REGISTRY_INDEX_PATH = path.resolve(
  process.cwd(),
  'registry/generated/registry.json'
);
const PUBLIC_COMPONENTS_DIR = path.resolve(process.cwd(), 'public/r/components');

export function loadRegistryIndex(): RegistryIndex {
  const indexPath = fs.existsSync(PUBLIC_REGISTRY_INDEX_PATH)
    ? PUBLIC_REGISTRY_INDEX_PATH
    : GENERATED_REGISTRY_INDEX_PATH;

  if (!fs.existsSync(indexPath)) {
    throw new Error(
      'Generated registry index not found. Run `npm run build:registry` first.'
    );
  }

  return JSON.parse(fs.readFileSync(indexPath, 'utf8')) as RegistryIndex;
}

export function getAllComponents(): RegistryIndexItem[] {
  return loadRegistryIndex().items;
}

export function getFeaturedComponents(): RegistryIndexItem[] {
  return getAllComponents().filter((item) => item.featured);
}

export function getComponentManifestBySlug(
  slug: string
): PublishedComponentManifest | undefined {
  const manifestPath = path.resolve(PUBLIC_COMPONENTS_DIR, `${slug}.json`);
  if (!fs.existsSync(manifestPath)) {
    return undefined;
  }
  return JSON.parse(
    fs.readFileSync(manifestPath, 'utf8')
  ) as PublishedComponentManifest;
}

export function getRelatedComponents(
  component: PublishedComponentManifest
): RegistryIndexItem[] {
  const all = getAllComponents();
  if (component.relatedSlugs?.length) {
    return component.relatedSlugs
      .map((slug) => all.find((item) => item.slug === slug))
      .filter((item): item is RegistryIndexItem => Boolean(item));
  }
  return all
    .filter(
      (item) =>
        item.slug !== component.slug &&
        item.categories.some((cat) => component.categories.includes(cat))
    )
    .slice(0, 3);
}
