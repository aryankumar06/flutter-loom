export type ComponentCategoryId =
  | 'screens'
  | '3d-depth'
  | 'animations'
  | 'glass-materials'
  | 'background-effects'
  | 'cards'
  | 'navigation'
  | 'buttons-controls'
  | 'creative-interactions';

export type RegistryPlatformId =
  | 'android'
  | 'ios'
  | 'web'
  | 'macos'
  | 'windows'
  | 'linux';

export type ExploreSortOption = 'newest' | 'alphabetical' | 'category';

export interface ComponentCategoryMeta {
  id: ComponentCategoryId;
  name: string;
  description: string;
  iconName:
    | 'smartphone'
    | 'box'
    | 'sparkles'
    | 'layers'
    | 'waves'
    | 'credit-card'
    | 'compass'
    | 'mouse-pointer-click'
    | 'hand';
  subcategories?: string[];
}

export interface RegistryAuthor {
  name: string;
  github: string;
}

export interface VersionReference {
  version: string;
  manifestUrl: string;
  publishedAt?: string;
}

export interface PublishedFileEntry {
  source: string;
  target: string;
  type: 'dart' | 'asset' | 'shader' | 'font';
  installable: boolean;
  url: string;
  sha256: string;
  sizeBytes: number;
}

export interface FontAssetDeclaration {
  asset: string;
  weight?: number;
  style?: 'normal' | 'italic';
}

export interface FontFamilyDeclaration {
  family: string;
  fonts: FontAssetDeclaration[];
}

export interface ComponentPubspecDeclaration {
  assets: string[];
  shaders: string[];
  fonts: FontFamilyDeclaration[];
}

export interface RegistryPreviewMeta {
  route: string;
  demoEntrypoint: string;
  demoWidget: string;
  demoUrl: string;
  screenshot: string | null;
  video: string | null;
}

export interface RegistryIndexItem {
  name: string;
  slug: string;
  version: string;
  latestVersion: string;
  versions: VersionReference[];
  summary: string;
  description: string;
  author: RegistryAuthor;
  license: string;
  categories: ComponentCategoryId[];
  subcategory?: string;
  tags: string[];
  platforms: RegistryPlatformId[];
  requirements: {
    flutter: string;
    dart: string;
  };
  dependencies: Record<string, string>;
  preview: RegistryPreviewMeta;
  manifestUrl: string;
  versionManifestUrl: string;
  publishedAt?: string;
  featured?: boolean;
}

export interface RegistryIndex {
  schemaVersion: string;
  registryVersion: string;
  componentCount: number;
  items: RegistryIndexItem[];
}

export interface PublishedComponentManifest extends RegistryIndexItem {
  $schema: string;
  schemaVersion: string;
  files: PublishedFileEntry[];
  pubspec: ComponentPubspecDeclaration;
  installNotes?: string;
  relatedSlugs?: string[];
}
