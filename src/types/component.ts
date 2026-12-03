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

export type ComponentPlatform =
  | 'Android'
  | 'iOS'
  | 'Web'
  | 'macOS'
  | 'Windows'
  | 'Linux';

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

export interface ComponentAuthor {
  name: string;
  handle: string;
  githubUrl?: string;
}

export interface ComponentSourceFile {
  fileName: string;
  language: 'dart' | 'yaml';
  code: string;
}

export interface ComponentDependency {
  name: string;
  version: string;
  pubDevUrl?: string;
}

export interface FlutterComponent {
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: ComponentCategoryId;
  subcategory?: string;
  tags: string[];
  author: ComponentAuthor;
  flutterSdk: string;
  dartSdk: string;
  platforms: ComponentPlatform[];
  dependencies: ComponentDependency[];
  files: ComponentSourceFile[];
  aiPrompt: string;
  installNotes: string;
  publishedAt: string;
  previewUrl?: string;
  previewImage?: string;
  featured?: boolean;
  relatedSlugs?: string[];
}
