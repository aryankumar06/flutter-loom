import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const ALLOWED_CATEGORIES = [
  'screens',
  '3d-depth',
  'animations',
  'glass-materials',
  'background-effects',
  'cards',
  'navigation',
  'buttons-controls',
  'creative-interactions',
] as const;

export const ALLOWED_PLATFORMS = [
  'android',
  'ios',
  'web',
  'macos',
  'windows',
  'linux',
] as const;

export const ALLOWED_FILE_TYPES = ['dart', 'asset', 'shader', 'font'] as const;

export const PERMITTED_TARGET_PREFIXES = ['lib/', 'assets/', 'shaders/', 'fonts/'] as const;

export const RESERVED_SLUGS = new Set([
  'index',
  'registry',
  'components',
  'files',
  'empty',
  'schemas',
  'generated',
]);

export const BLOCKED_EXTENSIONS = new Set([
  '.sh',
  '.bash',
  '.zsh',
  '.fish',
  '.bat',
  '.cmd',
  '.ps1',
  '.exe',
  '.dll',
  '.so',
  '.dylib',
  '.py',
  '.rb',
  '.pl',
  '.php',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.mts',
  '.cts',
  '.jar',
  '.app',
  '.msi',
  '.dmg',
  '.pkg',
  '.deb',
  '.rpm',
]);

export const ALLOWED_EXTENSIONS_BY_TYPE: Record<RegistryFileType, ReadonlySet<string>> = {
  dart: new Set(['.dart']),
  asset: new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.json', '.riv', '.txt', '.mp4']),
  shader: new Set(['.frag', '.glsl', '.vert']),
  font: new Set(['.ttf', '.otf', '.woff2']),
};

export const ALLOWED_PREVIEW_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.svg',
]);

export const ALLOWED_LICENSES = new Set([
  'MIT',
  'BSD-3-Clause',
  'BSD-2-Clause',
  'Apache-2.0',
  'ISC',
]);

const UNSAFE_DART_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /import\s+['"]dart:ffi['"]/,
    reason: 'Disallowed native FFI import (`dart:ffi`) in UI component.',
  },
  {
    pattern: /import\s+['"]dart:mirrors['"]/,
    reason: 'Disallowed reflection import (`dart:mirrors`) in UI component.',
  },
  {
    pattern: /\bProcess\.(?:run|runSync|start)\s*\(/,
    reason: 'Disallowed OS process execution (`Process.run`/`start`) in UI component.',
  },
];

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
export const PACKAGE_NAME_REGEX = /^[a-z_][a-z0-9_]*$/;
export const GITHUB_HANDLE_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
export const SAFE_DOWNLOAD_URL_REGEX = /^\/r\/files\/[a-z0-9-]+\/[a-zA-Z0-9.+-]+\/[a-zA-Z0-9._/-]+$/;
export const VERSION_CONSTRAINT_REGEX =
  /^(any|\^[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?|(?:>=|>|<=|<|=)?\s*[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?(?:\s+(?:<|<=|=|>|>=)\s*[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?)?)$/;

export type RegistryFileType = (typeof ALLOWED_FILE_TYPES)[number];
export type RegistryPlatform = (typeof ALLOWED_PLATFORMS)[number];
export type RegistryCategory = (typeof ALLOWED_CATEGORIES)[number];

export interface FontAssetDeclaration {
  asset: string;
  weight?: number;
  style?: 'normal' | 'italic';
}

export interface FontFamilyDeclaration {
  family: string;
  fonts: FontAssetDeclaration[];
}

export interface PubspecDeclaration {
  assets: string[];
  shaders: string[];
  fonts: FontFamilyDeclaration[];
}

export interface CanonicalFileDeclaration {
  source: string;
  target: string;
  type: RegistryFileType;
  installable: boolean;
}

export interface ComponentManifestInput {
  $schema: string;
  schemaVersion: string;
  name: string;
  slug: string;
  version: string;
  summary?: string;
  description: string;
  author: {
    name: string;
    github: string;
  };
  license: string;
  categories: string[];
  subcategory?: string;
  tags: string[];
  requirements: {
    flutter: string;
    dart: string;
  };
  platforms: string[];
  dependencies: Record<string, string>;
  files: CanonicalFileDeclaration[];
  pubspec: PubspecDeclaration;
  installNotes?: string;
  publishedAt?: string;
  featured?: boolean;
  relatedSlugs?: string[];
  preview: {
    route: string;
    demoEntrypoint: string;
    demoWidget?: string;
    screenshot?: string | null;
    video?: string | null;
  };
}

export interface PublishedFileEntry {
  source: string;
  target: string;
  type: RegistryFileType;
  installable: boolean;
  url: string;
  sha256: string;
  sizeBytes: number;
}

export interface VersionReference {
  version: string;
  manifestUrl: string;
  publishedAt?: string;
}

export interface PublishedComponentManifest {
  $schema: string;
  schemaVersion: string;
  name: string;
  slug: string;
  version: string;
  latestVersion: string;
  versions: VersionReference[];
  manifestUrl: string;
  versionManifestUrl: string;
  summary: string;
  description: string;
  author: {
    name: string;
    github: string;
  };
  license: string;
  categories: string[];
  subcategory?: string;
  tags: string[];
  requirements: {
    flutter: string;
    dart: string;
  };
  platforms: string[];
  dependencies: Record<string, string>;
  files: PublishedFileEntry[];
  pubspec: PubspecDeclaration;
  installNotes?: string;
  publishedAt?: string;
  featured?: boolean;
  relatedSlugs?: string[];
  preview: {
    route: string;
    demoEntrypoint: string;
    demoWidget: string;
    demoUrl: string;
    screenshot: string | null;
    video: string | null;
  };
}

export interface RegistryIndexItem {
  name: string;
  slug: string;
  version: string;
  latestVersion: string;
  versions: VersionReference[];
  summary: string;
  description: string;
  author: {
    name: string;
    github: string;
  };
  license: string;
  categories: string[];
  subcategory?: string;
  tags: string[];
  platforms: string[];
  requirements: {
    flutter: string;
    dart: string;
  };
  dependencies: Record<string, string>;
  preview: {
    route: string;
    demoEntrypoint: string;
    demoWidget: string;
    demoUrl: string;
    screenshot: string | null;
    video: string | null;
  };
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

export interface ValidatedPreviewAsset {
  source: string;
  relativeFromFiles: string;
  absSourcePath: string;
  url: string;
  contentBuffer: Buffer;
}

export interface ValidatedComponentRecord {
  dirName: string;
  componentDir: string;
  manifest: ComponentManifestInput;
  demoWidget: string;
  previewScreenshotUrl: string | null;
  previewAsset: ValidatedPreviewAsset | null;
  filesWithChecksums: Array<
    PublishedFileEntry & {
      absSourcePath: string;
      relativeFromFiles: string;
      contentBuffer: Buffer;
    }
  >;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  components: ValidatedComponentRecord[];
}

export interface RegistryBuildOptions {
  rootDir?: string;
  outDir?: string;
  dryRun?: boolean;
}

export interface RegistryArtifactPlan {
  registryJsonFiles: Map<string, string>;
  registryBinaryFiles: Map<string, Buffer>;
  previewTextFiles: Map<string, string>;
  previewBinaryFiles: Map<string, Buffer>;
  stalePreviewFiles: string[];
  index: RegistryIndex;
  manifestsBySlug: Map<string, PublishedComponentManifest>;
  warnings: string[];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizePosix(value: string): string {
  return value.replace(/\\/g, '/');
}

export function isUnsafeRelativePath(rawPath: string): boolean {
  if (!rawPath || typeof rawPath !== 'string') return true;
  if (rawPath.includes('\0') || rawPath.includes('\\')) return true;
  if (path.isAbsolute(rawPath) || /^[a-zA-Z]:/.test(rawPath)) return true;
  const trimmed = rawPath.trim();
  if (trimmed !== rawPath || trimmed.startsWith('/')) return true;
  const segments = rawPath.split('/');
  return segments.some((seg) => seg === '' || seg === '.' || seg === '..');
}

export function resolveContainedPath(baseDir: string, relativePath: string): string | null {
  if (isUnsafeRelativePath(relativePath)) return null;
  const baseResolved = path.resolve(baseDir);
  const candidate = path.resolve(baseResolved, relativePath);
  const rel = path.relative(baseResolved, candidate);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  return candidate;
}

export function sha256Hex(buffer: Buffer | string): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function compareSemver(a: string, b: string): number {
  const cleanA = a.split(/[+-]/)[0] ?? '0.0.0';
  const cleanB = b.split(/[+-]/)[0] ?? '0.0.0';
  const partsA = cleanA.split('.').map((n) => Number.parseInt(n, 10));
  const partsB = cleanB.split('.').map((n) => Number.parseInt(n, 10));
  for (let i = 0; i < 3; i += 1) {
    const diff = (partsA[i] ?? 0) - (partsB[i] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  if (a === b) return 0;
  return a.localeCompare(b);
}

export function slugToSnakeCase(slug: string): string {
  return slug.replace(/-/g, '_');
}

export function stripFilesPrefix(sourcePath: string): string {
  return sourcePath.startsWith('files/') ? sourcePath.slice('files/'.length) : sourcePath;
}

function isAllowedTargetPath(targetPath: string): boolean {
  if (isUnsafeRelativePath(targetPath)) return false;
  return PERMITTED_TARGET_PREFIXES.some((prefix) => targetPath.startsWith(prefix));
}

function detectDemoWidgetClass(demoSource: string, requestedName?: string): string | null {
  if (requestedName) {
    const explicitRegex = new RegExp(
      `class\\s+${requestedName}\\s+extends\\s+(?:StatefulWidget|StatelessWidget)`
    );
    return explicitRegex.test(demoSource) ? requestedName : null;
  }
  const match = demoSource.match(
    /class\s+([A-Z][A-Za-z0-9_]*)\s+extends\s+(?:StatefulWidget|StatelessWidget)/
  );
  return match ? match[1] : null;
}

export function validateDownloadUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.includes('..') || url.includes('\\') || url.includes('\0')) return false;
  return SAFE_DOWNLOAD_URL_REGEX.test(url);
}

export function validateRegistry(rootDir = process.cwd()): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const componentsRoot = path.resolve(rootDir, 'registry/components');
  const validatedComponents: ValidatedComponentRecord[] = [];

  if (!fs.existsSync(componentsRoot)) {
    return {
      valid: false,
      errors: [`Missing registry components directory: ${componentsRoot}`],
      warnings,
      components: [],
    };
  }

  const entries = fs
    .readdirSync(componentsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (entries.length === 0) {
    return {
      valid: false,
      errors: ['Registry must contain at least one component directory under registry/components/.'],
      warnings,
      components: [],
    };
  }

  const seenSlugs = new Set<string>();
  const seenRoutes = new Set<string>();

  for (const entry of entries) {
    const dirName = entry.name;
    const componentDir = path.join(componentsRoot, dirName);
    const manifestPath = path.join(componentDir, 'component.json');
    const prefix = `[${dirName}]`;

    if (!fs.existsSync(manifestPath)) {
      errors.push(`${prefix} Missing required manifest component.json`);
      continue;
    }

    let rawManifest: unknown;
    try {
      rawManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (err) {
      errors.push(`${prefix} Invalid JSON in component.json: ${(err as Error).message}`);
      continue;
    }

    if (!isPlainObject(rawManifest)) {
      errors.push(`${prefix} Manifest root must be a JSON object.`);
      continue;
    }

    const componentErrors: string[] = [];
    const requiredKeys = [
      '$schema',
      'schemaVersion',
      'name',
      'slug',
      'version',
      'description',
      'author',
      'license',
      'categories',
      'tags',
      'requirements',
      'platforms',
      'dependencies',
      'files',
      'pubspec',
      'preview',
    ];

    for (const key of requiredKeys) {
      if (!(key in rawManifest) || rawManifest[key] === undefined || rawManifest[key] === null) {
        componentErrors.push(`${prefix} Missing required field "${key}".`);
      }
    }

    const slug = typeof rawManifest.slug === 'string' ? rawManifest.slug : '';
    if (!SLUG_REGEX.test(slug) || RESERVED_SLUGS.has(slug)) {
      componentErrors.push(
        `${prefix} Invalid slug "${slug}". Expected kebab-case matching ^[a-z0-9]+(?:-[a-z0-9]+)*$ and not reserved.`
      );
    } else {
      if (slug !== dirName) {
        componentErrors.push(
          `${prefix} Component slug "${slug}" must match directory name "${dirName}".`
        );
      }
      if (seenSlugs.has(slug)) {
        componentErrors.push(`${prefix} Duplicate component slug "${slug}".`);
      }
      seenSlugs.add(slug);
    }

    const schemaVersion =
      typeof rawManifest.schemaVersion === 'string' ? rawManifest.schemaVersion : '';
    if (!SEMVER_REGEX.test(schemaVersion)) {
      componentErrors.push(`${prefix} Invalid schemaVersion "${schemaVersion}".`);
    }

    const version = typeof rawManifest.version === 'string' ? rawManifest.version : '';
    if (!SEMVER_REGEX.test(version)) {
      componentErrors.push(
        `${prefix} Invalid semantic version "${version}". Expected MAJOR.MINOR.PATCH.`
      );
    }

    if (typeof rawManifest.name !== 'string' || rawManifest.name.trim().length < 2) {
      componentErrors.push(`${prefix} Invalid component "name".`);
    }
    if (
      typeof rawManifest.description !== 'string' ||
      rawManifest.description.trim().length < 10
    ) {
      componentErrors.push(`${prefix} "description" must be at least 10 characters.`);
    }
    if (typeof rawManifest.license !== 'string' || rawManifest.license.trim().length === 0) {
      componentErrors.push(`${prefix} "license" is required.`);
    } else if (!ALLOWED_LICENSES.has(rawManifest.license.trim())) {
      componentErrors.push(
        `${prefix} Unsupported license "${rawManifest.license}". Allowed: ${[...ALLOWED_LICENSES].join(', ')}.`
      );
    }

    if (!isPlainObject(rawManifest.author)) {
      componentErrors.push(`${prefix} "author" must be an object with name and github.`);
    } else {
      if (
        typeof rawManifest.author.name !== 'string' ||
        rawManifest.author.name.trim().length === 0
      ) {
        componentErrors.push(`${prefix} "author.name" must be a non-empty string.`);
      }
      if (
        typeof rawManifest.author.github !== 'string' ||
        !GITHUB_HANDLE_REGEX.test(rawManifest.author.github)
      ) {
        componentErrors.push(`${prefix} Invalid "author.github" handle.`);
      }
    }

    if (!Array.isArray(rawManifest.categories) || rawManifest.categories.length === 0) {
      componentErrors.push(`${prefix} "categories" must be a non-empty array.`);
    } else {
      for (const cat of rawManifest.categories) {
        if (typeof cat !== 'string' || !ALLOWED_CATEGORIES.includes(cat as RegistryCategory)) {
          componentErrors.push(`${prefix} Invalid category "${String(cat)}".`);
        }
      }
    }

    if (!Array.isArray(rawManifest.tags) || rawManifest.tags.length === 0) {
      componentErrors.push(`${prefix} "tags" must be a non-empty array.`);
    } else {
      for (const tag of rawManifest.tags) {
        if (typeof tag !== 'string' || tag.trim().length === 0) {
          componentErrors.push(`${prefix} Every tag must be a non-empty string.`);
        }
      }
    }

    if (!isPlainObject(rawManifest.requirements)) {
      componentErrors.push(`${prefix} "requirements" must be an object.`);
    } else {
      if (
        typeof rawManifest.requirements.flutter !== 'string' ||
        !rawManifest.requirements.flutter.trim()
      ) {
        componentErrors.push(`${prefix} "requirements.flutter" is required.`);
      }
      if (
        typeof rawManifest.requirements.dart !== 'string' ||
        !rawManifest.requirements.dart.trim()
      ) {
        componentErrors.push(`${prefix} "requirements.dart" is required.`);
      }
    }

    if (!Array.isArray(rawManifest.platforms) || rawManifest.platforms.length === 0) {
      componentErrors.push(`${prefix} "platforms" must be a non-empty array.`);
    } else {
      const seenPlatforms = new Set<string>();
      for (const platform of rawManifest.platforms) {
        if (
          typeof platform !== 'string' ||
          !ALLOWED_PLATFORMS.includes(platform as RegistryPlatform)
        ) {
          componentErrors.push(`${prefix} Unsupported platform "${String(platform)}".`);
        } else if (seenPlatforms.has(platform)) {
          componentErrors.push(`${prefix} Duplicate platform "${platform}".`);
        } else {
          seenPlatforms.add(platform);
        }
      }
    }

    if (!isPlainObject(rawManifest.dependencies)) {
      componentErrors.push(`${prefix} "dependencies" must be a key-value map.`);
    } else {
      for (const [pkg, constraint] of Object.entries(rawManifest.dependencies)) {
        if (!PACKAGE_NAME_REGEX.test(pkg)) {
          componentErrors.push(`${prefix} Invalid pub package dependency name "${pkg}".`);
        }
        if (
          typeof constraint !== 'string' ||
          !VERSION_CONSTRAINT_REGEX.test(constraint.trim())
        ) {
          componentErrors.push(
            `${prefix} Invalid dependency constraint for "${pkg}": "${String(constraint)}".`
          );
        }
      }
    }

    const declaredTargets = new Set<string>();
    const declaredSources = new Set<string>();
    const validatedFiles: ValidatedComponentRecord['filesWithChecksums'] = [];

    if (!Array.isArray(rawManifest.files) || rawManifest.files.length === 0) {
      componentErrors.push(`${prefix} "files" must declare at least one file.`);
    } else {
      for (const fileEntry of rawManifest.files) {
        if (!isPlainObject(fileEntry)) {
          componentErrors.push(`${prefix} Every entry in "files" must be an object.`);
          continue;
        }
        const source = typeof fileEntry.source === 'string' ? fileEntry.source : '';
        const target = typeof fileEntry.target === 'string' ? fileEntry.target : '';
        const fileType = typeof fileEntry.type === 'string' ? fileEntry.type : '';
        const installable = fileEntry.installable;

        if (typeof installable !== 'boolean') {
          componentErrors.push(
            `${prefix} File "${source || target}" must specify boolean "installable".`
          );
        }

        if (!ALLOWED_FILE_TYPES.includes(fileType as RegistryFileType)) {
          componentErrors.push(`${prefix} Unsupported file type "${fileType}" for "${source}".`);
          continue;
        }

        if (!source.startsWith('files/') || isUnsafeRelativePath(source)) {
          componentErrors.push(
            `${prefix} Unsafe or invalid source path "${source}". Source files must live cleanly under files/.`
          );
          continue;
        }

        if (!isAllowedTargetPath(target)) {
          componentErrors.push(
            `${prefix} Invalid target path "${target}". Target paths must be relative under lib/, assets/, shaders/, or fonts/ without traversal.`
          );
          continue;
        }

        if (declaredTargets.has(target)) {
          componentErrors.push(`${prefix} Duplicate target path "${target}".`);
          continue;
        }
        declaredTargets.add(target);

        if (declaredSources.has(source)) {
          componentErrors.push(`${prefix} Duplicate source path "${source}".`);
          continue;
        }
        declaredSources.add(source);

        const ext = path.posix.extname(normalizePosix(source)).toLowerCase();
        const targetExt = path.posix.extname(normalizePosix(target)).toLowerCase();
        if (BLOCKED_EXTENSIONS.has(ext) || BLOCKED_EXTENSIONS.has(targetExt)) {
          componentErrors.push(
            `${prefix} Blocked executable or script extension on "${source}" -> "${target}".`
          );
          continue;
        }

        const allowedExts = ALLOWED_EXTENSIONS_BY_TYPE[fileType as RegistryFileType];
        if (!allowedExts.has(ext) || !allowedExts.has(targetExt)) {
          componentErrors.push(
            `${prefix} File extension "${ext}" does not match declared type "${fileType}" for "${source}".`
          );
          continue;
        }

        const absSourcePath = resolveContainedPath(componentDir, source);
        if (!absSourcePath || !fs.existsSync(absSourcePath)) {
          componentErrors.push(`${prefix} Missing declared source file "${source}".`);
          continue;
        }

        const stat = fs.lstatSync(absSourcePath);
        if (!stat.isFile() || stat.isSymbolicLink()) {
          componentErrors.push(`${prefix} Source "${source}" must be a regular file.`);
          continue;
        }

        const relativeFromFiles = stripFilesPrefix(source);
        const downloadUrl = `/r/files/${slug}/${version}/${relativeFromFiles}`;
        if (!validateDownloadUrl(downloadUrl)) {
          componentErrors.push(`${prefix} Generated invalid download URL "${downloadUrl}".`);
          continue;
        }

        const contentBuffer = fs.readFileSync(absSourcePath);
        if (fileType === 'dart') {
          const dartSource = contentBuffer.toString('utf8');
          for (const rule of UNSAFE_DART_PATTERNS) {
            if (rule.pattern.test(dartSource)) {
              componentErrors.push(`${prefix} Unsafe Dart code in "${source}": ${rule.reason}`);
            }
          }
        }
        validatedFiles.push({
          source,
          target,
          type: fileType as RegistryFileType,
          installable: Boolean(installable),
          url: downloadUrl,
          sha256: sha256Hex(contentBuffer),
          sizeBytes: contentBuffer.byteLength,
          absSourcePath,
          relativeFromFiles,
          contentBuffer,
        });
      }
    }

    if (!isPlainObject(rawManifest.pubspec)) {
      componentErrors.push(`${prefix} "pubspec" must be an object with assets, shaders, and fonts.`);
    } else {
      const assets = rawManifest.pubspec.assets;
      const shaders = rawManifest.pubspec.shaders;
      const fonts = rawManifest.pubspec.fonts;

      if (!Array.isArray(assets) || !Array.isArray(shaders) || !Array.isArray(fonts)) {
        componentErrors.push(`${prefix} "pubspec.assets", "shaders", and "fonts" must all be arrays.`);
      } else {
        for (const assetPath of assets) {
          if (typeof assetPath !== 'string' || !declaredTargets.has(assetPath)) {
            componentErrors.push(
              `${prefix} Declared pubspec asset "${String(assetPath)}" has no matching file target in "files".`
            );
          }
        }
        for (const shaderPath of shaders) {
          if (typeof shaderPath !== 'string' || !declaredTargets.has(shaderPath)) {
            componentErrors.push(
              `${prefix} Declared pubspec shader "${String(shaderPath)}" has no matching file target in "files".`
            );
          }
        }
        for (const fontFamily of fonts) {
          if (
            !isPlainObject(fontFamily) ||
            typeof fontFamily.family !== 'string' ||
            !Array.isArray(fontFamily.fonts)
          ) {
            componentErrors.push(`${prefix} Invalid pubspec font family entry.`);
            continue;
          }
          for (const fontItem of fontFamily.fonts) {
            if (
              !isPlainObject(fontItem) ||
              typeof fontItem.asset !== 'string' ||
              !declaredTargets.has(fontItem.asset)
            ) {
              componentErrors.push(
                `${prefix} Declared pubspec font asset "${String(
                  isPlainObject(fontItem) ? fontItem.asset : fontItem
                )}" has no matching file target in "files".`
              );
            }
          }
        }
      }
    }

    let demoWidget = '';
    let previewScreenshotUrl: string | null = null;
    let previewAsset: ValidatedPreviewAsset | null = null;

    if (!isPlainObject(rawManifest.preview)) {
      componentErrors.push(`${prefix} "preview" metadata block is required.`);
    } else {
      const route = typeof rawManifest.preview.route === 'string' ? rawManifest.preview.route : '';
      const demoEntrypoint =
        typeof rawManifest.preview.demoEntrypoint === 'string'
          ? rawManifest.preview.demoEntrypoint
          : '';
      const requestedWidget =
        typeof rawManifest.preview.demoWidget === 'string'
          ? rawManifest.preview.demoWidget
          : undefined;

      if (!SLUG_REGEX.test(route)) {
        componentErrors.push(`${prefix} Invalid preview.route "${route}".`);
      } else {
        if (seenRoutes.has(route)) {
          componentErrors.push(`${prefix} Duplicate preview.route "${route}".`);
        }
        seenRoutes.add(route);
      }

      const absDemoPath = resolveContainedPath(componentDir, demoEntrypoint);
      if (!demoEntrypoint.startsWith('files/') || !absDemoPath || !fs.existsSync(absDemoPath)) {
        componentErrors.push(`${prefix} Missing preview.demoEntrypoint file "${demoEntrypoint}".`);
      } else {
        if (!declaredSources.has(demoEntrypoint)) {
          componentErrors.push(
            `${prefix} preview.demoEntrypoint "${demoEntrypoint}" must also be declared in "files".`
          );
        }
        const demoSource = fs.readFileSync(absDemoPath, 'utf8');
        const detectedWidget = detectDemoWidgetClass(demoSource, requestedWidget);
        if (!detectedWidget) {
          componentErrors.push(
            `${prefix} Could not find StatefulWidget/StatelessWidget "${
              requestedWidget ?? '<DemoWidget>'
            }" in "${demoEntrypoint}".`
          );
        } else {
          demoWidget = detectedWidget;
        }
      }

      const screenshot = rawManifest.preview.screenshot;
      if (screenshot !== undefined && screenshot !== null) {
        if (typeof screenshot !== 'string' || screenshot.trim().length === 0) {
          componentErrors.push(`${prefix} preview.screenshot must be a non-empty string or null.`);
        } else if (screenshot.startsWith('/')) {
          if (screenshot.includes('..') || screenshot.includes('\\') || screenshot.includes('\0')) {
            componentErrors.push(`${prefix} Invalid preview.screenshot "${screenshot}".`);
          } else {
            // Deprecated root-relative screenshot convention preserved for backward compatibility
            // without requiring a website-specific public/ folder during registry builds.
            warnings.push(
              `${prefix} [deprecated] Root-relative preview.screenshot "${screenshot}" assumes external web hosting; store component screenshots under files/ (e.g. "files/preview.png").`
            );
            previewScreenshotUrl = screenshot;
          }
        } else if (isUnsafeRelativePath(screenshot) || !screenshot.startsWith('files/')) {
          componentErrors.push(
            `${prefix} Unsafe or invalid preview.screenshot "${screenshot}". Component screenshots must live cleanly under files/.`
          );
        } else {
          const ext = path.posix.extname(normalizePosix(screenshot)).toLowerCase();
          if (BLOCKED_EXTENSIONS.has(ext) || !ALLOWED_PREVIEW_IMAGE_EXTENSIONS.has(ext)) {
            componentErrors.push(
              `${prefix} Unsupported preview.screenshot extension "${ext}". Allowed: .png, .jpg, .jpeg, .webp, .svg.`
            );
          } else {
            const absScreenshotPath = resolveContainedPath(componentDir, screenshot);
            if (!absScreenshotPath || !fs.existsSync(absScreenshotPath)) {
              componentErrors.push(`${prefix} Missing preview.screenshot file "${screenshot}".`);
            } else {
              const stat = fs.lstatSync(absScreenshotPath);
              if (!stat.isFile() || stat.isSymbolicLink()) {
                componentErrors.push(`${prefix} preview.screenshot "${screenshot}" must be a regular file.`);
              } else {
                const relativeFromFiles = stripFilesPrefix(screenshot);
                const generatedUrl = `/r/files/${slug}/${version}/${relativeFromFiles}`;
                if (!validateDownloadUrl(generatedUrl)) {
                  componentErrors.push(
                    `${prefix} Generated invalid preview screenshot URL "${generatedUrl}".`
                  );
                } else {
                  previewScreenshotUrl = generatedUrl;
                  previewAsset = {
                    source: screenshot,
                    relativeFromFiles,
                    absSourcePath: absScreenshotPath,
                    url: generatedUrl,
                    contentBuffer: fs.readFileSync(absScreenshotPath),
                  };
                }
              }
            }
          }
        }
      }
    }

    if (componentErrors.length > 0) {
      errors.push(...componentErrors);
      continue;
    }

    validatedComponents.push({
      dirName,
      componentDir,
      manifest: rawManifest as unknown as ComponentManifestInput,
      demoWidget,
      previewScreenshotUrl,
      previewAsset,
      filesWithChecksums: validatedFiles,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    components: validatedComponents,
  };
}

function collectPublishedVersions(
  generatedSlugDir: string,
  slug: string,
  currentVersion: string,
  currentPublishedAt?: string
): { versions: VersionReference[]; highestPriorVersion: string | null } {
  const map = new Map<string, VersionReference>();

  if (fs.existsSync(generatedSlugDir)) {
    const entries = fs.readdirSync(generatedSlugDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      const ver = entry.name.slice(0, -'.json'.length);
      if (!SEMVER_REGEX.test(ver)) continue;
      let publishedAt: string | undefined;
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(generatedSlugDir, entry.name), 'utf8')) as {
          publishedAt?: string;
        };
        publishedAt = parsed.publishedAt;
      } catch {
        publishedAt = undefined;
      }
      map.set(ver, {
        version: ver,
        manifestUrl: `/r/components/${slug}/${ver}.json`,
        ...(publishedAt ? { publishedAt } : {}),
      });
    }
  }

  const priorVersions = [...map.keys()].sort((a, b) => compareSemver(b, a));
  const highestPriorVersion = priorVersions[0] ?? null;

  map.set(currentVersion, {
    version: currentVersion,
    manifestUrl: `/r/components/${slug}/${currentVersion}.json`,
    ...(currentPublishedAt ? { publishedAt: currentPublishedAt } : {}),
  });

  const sortedVersions = [...map.values()].sort((a, b) => compareSemver(b.version, a.version));
  return { versions: sortedVersions, highestPriorVersion };
}

function stripMutableIndexFieldsForImmutabilityCheck(manifest: PublishedComponentManifest): string {
  const clone = {
    ...manifest,
    versions: undefined,
    latestVersion: undefined,
  };
  return JSON.stringify(clone);
}

function assertSafeOutputDirectory(rootDir: string, rawOutDir: string): string | null {
  if (!rawOutDir || rawOutDir.includes('\0')) return null;
  const resolvedRoot = path.resolve(rootDir);
  const resolvedOut = path.resolve(resolvedRoot, rawOutDir);
  const forbidden = new Set([
    path.parse(resolvedOut).root,
    resolvedRoot,
    path.resolve(resolvedRoot, 'registry'),
    path.resolve(resolvedRoot, 'registry/components'),
    path.resolve(resolvedRoot, 'registry/schemas'),
    path.resolve(resolvedRoot, 'registry/generated'),
    path.resolve(resolvedRoot, 'src'),
    path.resolve(resolvedRoot, 'scripts'),
    path.resolve(resolvedRoot, 'flutter_preview'),
    path.resolve(resolvedRoot, 'packages'),
  ]);
  if (forbidden.has(resolvedOut)) {
    return null;
  }
  return resolvedOut;
}

function validateGeneratedBundle(bundleRoot: string): string[] {
  const errors: string[] = [];
  const indexPath = path.join(bundleRoot, 'registry.json');
  if (!fs.existsSync(indexPath)) {
    return [`Missing staged registry index at ${indexPath}`];
  }

  let indexData: RegistryIndex;
  try {
    indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8')) as RegistryIndex;
  } catch (err) {
    return [`Corrupt staged registry.json: ${(err as Error).message}`];
  }

  for (const item of indexData.items) {
    const latestRel = item.manifestUrl.replace(/^\/r\//, '');
    const versionRel = item.versionManifestUrl.replace(/^\/r\//, '');
    const latestPath = path.join(bundleRoot, latestRel);
    const versionPath = path.join(bundleRoot, versionRel);

    if (!fs.existsSync(latestPath) || !fs.existsSync(versionPath)) {
      errors.push(`[${item.slug}] Missing generated manifest in bundle (${latestRel} / ${versionRel}).`);
      continue;
    }

    const manifest = JSON.parse(fs.readFileSync(versionPath, 'utf8')) as PublishedComponentManifest;
    for (const file of manifest.files) {
      const fileRel = file.url.replace(/^\/r\//, '');
      const filePath = path.join(bundleRoot, fileRel);
      if (!fs.existsSync(filePath)) {
        errors.push(`[${item.slug}] Missing generated file in bundle: ${fileRel}`);
        continue;
      }
      const actualHash = sha256Hex(fs.readFileSync(filePath));
      if (actualHash !== file.sha256) {
        errors.push(`[${item.slug}] Checksum mismatch in generated bundle for ${fileRel}`);
      }
    }

    if (manifest.preview.screenshot?.startsWith('/r/')) {
      const shotRel = manifest.preview.screenshot.replace(/^\/r\//, '');
      if (!fs.existsSync(path.join(bundleRoot, shotRel))) {
        errors.push(`[${item.slug}] Missing generated preview screenshot in bundle: ${shotRel}`);
      }
    }
  }

  return errors;
}

function copyDirectoryRecursive(srcDir: string, destDir: string): void {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      const stat = fs.statSync(srcPath);
      fs.copyFileSync(srcPath, destPath);
      fs.utimesSync(destPath, stat.atime, stat.mtime);
    }
  }
}

function syncDirectorySafely(sourceDir: string, targetDir: string): void {
  const parentDir = path.dirname(targetDir);
  fs.mkdirSync(parentDir, { recursive: true });
  const stageDir = fs.mkdtempSync(path.join(parentDir, '.tmp-registry-sync-'));
  let backupDir: string | null = null;

  try {
    copyDirectoryRecursive(sourceDir, stageDir);

    if (fs.existsSync(targetDir)) {
      backupDir = fs.mkdtempSync(path.join(parentDir, '.tmp-registry-backup-'));
      fs.rmSync(backupDir, { recursive: true, force: true });
      fs.renameSync(targetDir, backupDir);
    }

    fs.renameSync(stageDir, targetDir);

    if (backupDir && fs.existsSync(backupDir)) {
      fs.rmSync(backupDir, { recursive: true, force: true });
    }
  } catch (err) {
    if (backupDir && fs.existsSync(backupDir) && !fs.existsSync(targetDir)) {
      fs.renameSync(backupDir, targetDir);
    }
    throw err;
  } finally {
    if (fs.existsSync(stageDir)) {
      fs.rmSync(stageDir, { recursive: true, force: true });
    }
    if (backupDir && fs.existsSync(backupDir)) {
      fs.rmSync(backupDir, { recursive: true, force: true });
    }
  }
}

function compareDirectoriesExact(expectedDir: string, actualDir: string): string[] {
  const diffs: string[] = [];
  if (!fs.existsSync(actualDir)) {
    return [`Missing directory "${actualDir}".`];
  }

  const walk = (dir: string, root: string, out: Map<string, Buffer>) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, root, out);
      } else if (entry.isFile()) {
        out.set(normalizePosix(path.relative(root, full)), fs.readFileSync(full));
      }
    }
  };

  const expectedMap = new Map<string, Buffer>();
  const actualMap = new Map<string, Buffer>();
  walk(expectedDir, expectedDir, expectedMap);
  walk(actualDir, actualDir, actualMap);

  for (const [rel, expectedBuf] of expectedMap.entries()) {
    const actualBuf = actualMap.get(rel);
    if (!actualBuf) {
      diffs.push(`Missing synced file "${rel}".`);
      continue;
    }
    if (sha256Hex(actualBuf) !== sha256Hex(expectedBuf)) {
      diffs.push(`Out-of-date synced file "${rel}".`);
    }
  }

  for (const rel of actualMap.keys()) {
    if (!expectedMap.has(rel)) {
      diffs.push(`Unexpected extra file "${rel}" in output directory.`);
    }
  }

  return diffs;
}

export function buildRegistryPlan(options: RegistryBuildOptions = {}): {
  plan?: RegistryArtifactPlan;
  errors: string[];
} {
  const rootDir = path.resolve(options.rootDir ?? process.cwd());
  const validation = validateRegistry(rootDir);
  if (!validation.valid) {
    return { errors: validation.errors };
  }

  const errors: string[] = [];
  const registryJsonFiles = new Map<string, string>();
  const registryBinaryFiles = new Map<string, Buffer>();
  const previewTextFiles = new Map<string, string>();
  const previewBinaryFiles = new Map<string, Buffer>();
  const indexItems: RegistryIndexItem[] = [];
  const manifestsBySlug = new Map<string, PublishedComponentManifest>();

  const dartImports: string[] = [];
  const dartMapEntries: string[] = [];

  for (const [idx, component] of validation.components.entries()) {
    const {
      manifest,
      demoWidget,
      previewScreenshotUrl,
      previewAsset,
      filesWithChecksums,
    } = component;
    const slug = manifest.slug;
    const version = manifest.version;
    const snakeSlug = slugToSnakeCase(slug);
    const generatedSlugDir = path.resolve(rootDir, 'registry/generated/components', slug);

    const { versions, highestPriorVersion } = collectPublishedVersions(
      generatedSlugDir,
      slug,
      version,
      manifest.publishedAt
    );

    if (highestPriorVersion && compareSemver(version, highestPriorVersion) < 0) {
      errors.push(
        `[${slug}] Version regression: "${version}" is lower than already published version "${highestPriorVersion}".`
      );
      continue;
    }

    const demoFile = filesWithChecksums.find((f) => f.source === manifest.preview.demoEntrypoint);
    const demoRel = demoFile
      ? demoFile.relativeFromFiles
      : stripFilesPrefix(manifest.preview.demoEntrypoint);

    const publishedFiles: PublishedFileEntry[] = filesWithChecksums.map((file) => ({
      source: file.source,
      target: file.target,
      type: file.type,
      installable: file.installable,
      url: file.url,
      sha256: file.sha256,
      sizeBytes: file.sizeBytes,
    }));

    const versionManifestUrl = `/r/components/${slug}/${version}.json`;
    const latestManifestUrl = `/r/components/${slug}.json`;
    const summary = manifest.summary ?? manifest.description;

    const fullManifest: PublishedComponentManifest = {
      $schema: manifest.$schema,
      schemaVersion: manifest.schemaVersion,
      name: manifest.name,
      slug,
      version,
      latestVersion: version,
      versions,
      manifestUrl: latestManifestUrl,
      versionManifestUrl,
      summary,
      description: manifest.description,
      author: manifest.author,
      license: manifest.license,
      categories: manifest.categories,
      ...(manifest.subcategory ? { subcategory: manifest.subcategory } : {}),
      tags: manifest.tags,
      requirements: manifest.requirements,
      platforms: manifest.platforms,
      dependencies: manifest.dependencies,
      files: publishedFiles,
      pubspec: manifest.pubspec,
      ...(manifest.installNotes ? { installNotes: manifest.installNotes } : {}),
      ...(manifest.publishedAt ? { publishedAt: manifest.publishedAt } : {}),
      ...(manifest.featured !== undefined ? { featured: manifest.featured } : {}),
      ...(manifest.relatedSlugs?.length ? { relatedSlugs: manifest.relatedSlugs } : {}),
      preview: {
        route: manifest.preview.route,
        demoEntrypoint: manifest.preview.demoEntrypoint,
        demoWidget,
        demoUrl: `/flutter-preview/index.html?component=${encodeURIComponent(manifest.preview.route)}`,
        screenshot: previewScreenshotUrl,
        video: manifest.preview.video ?? null,
      },
    };

    // Enforce version immutability against registry/generated/components/<slug>/<version>.json
    const existingVersionManifestPath = path.resolve(
      rootDir,
      'registry/generated/components',
      slug,
      `${version}.json`
    );
    if (fs.existsSync(existingVersionManifestPath)) {
      let existingManifest: PublishedComponentManifest;
      try {
        existingManifest = JSON.parse(
          fs.readFileSync(existingVersionManifestPath, 'utf8')
        ) as PublishedComponentManifest;
      } catch (err) {
        errors.push(
          `[${slug}@${version}] Existing published manifest is unreadable JSON: ${(err as Error).message}`
        );
        continue;
      }

      const existingComparable = stripMutableIndexFieldsForImmutabilityCheck(existingManifest);
      const nextComparable = stripMutableIndexFieldsForImmutabilityCheck(fullManifest);
      if (existingComparable !== nextComparable) {
        errors.push(
          `[${slug}@${version}] Immutability violation: version "${version}" is already published and cannot be modified without bumping "version" in component.json.`
        );
        continue;
      }

      for (const file of filesWithChecksums) {
        const existingPublishedFilePath = path.resolve(
          rootDir,
          'registry/generated/files',
          slug,
          version,
          file.relativeFromFiles
        );
        if (!fs.existsSync(existingPublishedFilePath)) {
          errors.push(
            `[${slug}@${version}] Missing published file for immutable version: "${existingPublishedFilePath}".`
          );
          continue;
        }
        const existingHash = sha256Hex(fs.readFileSync(existingPublishedFilePath));
        if (existingHash !== file.sha256) {
          errors.push(
            `[${slug}@${version}] Immutability violation: source file "${file.source}" changed without bumping "version" in component.json.`
          );
        }
      }

      if (previewAsset) {
        const existingShotPath = path.resolve(
          rootDir,
          'registry/generated/files',
          slug,
          version,
          previewAsset.relativeFromFiles
        );
        if (!fs.existsSync(existingShotPath)) {
          errors.push(
            `[${slug}@${version}] Missing published preview screenshot for immutable version: "${existingShotPath}".`
          );
        } else if (sha256Hex(fs.readFileSync(existingShotPath)) !== sha256Hex(previewAsset.contentBuffer)) {
          errors.push(
            `[${slug}@${version}] Immutability violation: preview screenshot "${previewAsset.source}" changed without bumping "version" in component.json.`
          );
        }
      }
    }

    manifestsBySlug.set(slug, fullManifest);

    // Canonical registry/generated/ paths (relative to registry/generated/)
    registryJsonFiles.set(
      `components/${slug}/${version}.json`,
      `${JSON.stringify(fullManifest, null, 2)}\n`
    );
    registryJsonFiles.set(
      `components/${slug}.json`,
      `${JSON.stringify(fullManifest, null, 2)}\n`
    );

    for (const file of filesWithChecksums) {
      registryBinaryFiles.set(
        `files/${slug}/${version}/${file.relativeFromFiles}`,
        file.contentBuffer
      );
      previewBinaryFiles.set(
        `flutter_preview/lib/generated/components/${snakeSlug}/${file.relativeFromFiles}`,
        file.contentBuffer
      );
    }

    // Copy component-local preview screenshot ONLY into generated registry distribution (never into widget install files or flutter_preview sources unless declared in files[])
    if (previewAsset) {
      registryBinaryFiles.set(
        `files/${slug}/${version}/${previewAsset.relativeFromFiles}`,
        previewAsset.contentBuffer
      );
    }

    indexItems.push({
      name: fullManifest.name,
      slug,
      version,
      latestVersion: version,
      versions,
      summary: fullManifest.summary,
      description: fullManifest.description,
      author: fullManifest.author,
      license: fullManifest.license,
      categories: fullManifest.categories,
      ...(fullManifest.subcategory ? { subcategory: fullManifest.subcategory } : {}),
      tags: fullManifest.tags,
      platforms: fullManifest.platforms,
      requirements: fullManifest.requirements,
      dependencies: fullManifest.dependencies,
      preview: fullManifest.preview,
      manifestUrl: latestManifestUrl,
      versionManifestUrl,
      ...(fullManifest.publishedAt ? { publishedAt: fullManifest.publishedAt } : {}),
      ...(fullManifest.featured !== undefined ? { featured: fullManifest.featured } : {}),
    });

    const alias = `preview_${idx}`;
    dartImports.push(`import 'components/${snakeSlug}/${demoRel}' as ${alias};`);
    dartMapEntries.push(
      `  '${manifest.preview.route}': ({bool initialLightMode = false}) =>\n      ${alias}.${demoWidget}(initialLightMode: initialLightMode),`
    );
  }

  if (errors.length > 0) {
    return { errors };
  }

  const index: RegistryIndex = {
    schemaVersion: '1.0.0',
    registryVersion: '1.0.0',
    componentCount: indexItems.length,
    items: indexItems,
  };

  registryJsonFiles.set('registry.json', `${JSON.stringify(index, null, 2)}\n`);

  const dartRegistry = [
    '// GENERATED CODE - DO NOT MODIFY BY HAND',
    '// Generated by scripts/build-registry.ts from registry/components/*/component.json',
    '',
    "import 'package:flutter/widgets.dart';",
    '',
    ...dartImports,
    '',
    'typedef PreviewDemoBuilder = Widget Function({bool initialLightMode});',
    '',
    'final Map<String, PreviewDemoBuilder> demoRegistry = {',
    ...dartMapEntries,
    '};',
    '',
  ].join('\n');

  previewTextFiles.set('flutter_preview/lib/generated/demo_registry.dart', dartRegistry);

  const stalePreviewFiles: string[] = [];
  const expectedPreviewFiles = new Set(previewBinaryFiles.keys());
  const previewComponentsRoot = path.resolve(rootDir, 'flutter_preview/lib/generated/components');
  if (fs.existsSync(previewComponentsRoot)) {
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else {
          const rel = normalizePosix(path.relative(rootDir, full));
          if (!expectedPreviewFiles.has(rel)) {
            stalePreviewFiles.push(rel);
          }
        }
      }
    };
    walk(previewComponentsRoot);
  }

  return {
    plan: {
      registryJsonFiles,
      registryBinaryFiles,
      previewTextFiles,
      previewBinaryFiles,
      stalePreviewFiles,
      index,
      manifestsBySlug,
      warnings: validation.warnings,
    },
    errors: [],
  };
}

export function buildRegistry(options: RegistryBuildOptions = {}): {
  ok: boolean;
  errors: string[];
  warnings: string[];
  index?: RegistryIndex;
  outDir: string;
  generatedDir: string;
  writtenFiles: string[];
} {
  const rootDir = path.resolve(options.rootDir ?? process.cwd());
  const generatedDir = path.resolve(rootDir, 'registry/generated');
  const requestedOut = options.outDir ?? 'public/r';
  const resolvedOutDir = assertSafeOutputDirectory(rootDir, requestedOut);

  if (!resolvedOutDir) {
    return {
      ok: false,
      errors: [`Unsafe or protected --out directory "${requestedOut}".`],
      warnings: [],
      outDir: requestedOut,
      generatedDir,
      writtenFiles: [],
    };
  }

  const { plan, errors } = buildRegistryPlan({ rootDir });
  if (!plan || errors.length > 0) {
    return {
      ok: false,
      errors,
      warnings: [],
      outDir: resolvedOutDir,
      generatedDir,
      writtenFiles: [],
    };
  }

  const writtenFiles: string[] = [];
  if (options.dryRun) {
    return {
      ok: true,
      errors: [],
      warnings: plan.warnings,
      index: plan.index,
      outDir: resolvedOutDir,
      generatedDir,
      writtenFiles,
    };
  }

  // Stage full self-contained registry/generated/ tree safely in a sibling temp dir first
  fs.mkdirSync(path.dirname(generatedDir), { recursive: true });
  const stageGeneratedDir = fs.mkdtempSync(
    path.join(path.dirname(generatedDir), '.tmp-registry-stage-')
  );

  try {
    // Carry forward any historical immutable version snapshots & files from existing registry/generated/
    if (fs.existsSync(generatedDir)) {
      copyDirectoryRecursive(generatedDir, stageGeneratedDir);
    }

    for (const [relPath, content] of plan.registryJsonFiles.entries()) {
      const target = path.join(stageGeneratedDir, relPath);
      const isVersionSnapshot = /^components\/[^/]+\/[^/]+\.json$/.test(relPath);
      if (isVersionSnapshot && fs.existsSync(target)) {
        // Already validated as identical/immutable in buildRegistryPlan; never overwrite.
        continue;
      }
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, 'utf8');
      writtenFiles.push(`registry/generated/${relPath}`);
    }

    for (const [relPath, buf] of plan.registryBinaryFiles.entries()) {
      const target = path.join(stageGeneratedDir, relPath);
      if (fs.existsSync(target) && sha256Hex(fs.readFileSync(target)) === sha256Hex(buf)) {
        continue;
      }
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, buf);
      writtenFiles.push(`registry/generated/${relPath}`);
    }

    // Validate complete staged bundle before replacing generatedDir or syncing to outDir
    const stageValidationErrors = validateGeneratedBundle(stageGeneratedDir);
    if (stageValidationErrors.length > 0) {
      return {
        ok: false,
        errors: stageValidationErrors,
        warnings: plan.warnings,
        outDir: resolvedOutDir,
        generatedDir,
        writtenFiles: [],
      };
    }

    syncDirectorySafely(stageGeneratedDir, generatedDir);
    syncDirectorySafely(generatedDir, resolvedOutDir);
  } finally {
    if (fs.existsSync(stageGeneratedDir)) {
      fs.rmSync(stageGeneratedDir, { recursive: true, force: true });
    }
  }

  // Write Flutter Web preview generated files
  for (const [relPath, content] of plan.previewTextFiles.entries()) {
    const absPath = path.resolve(rootDir, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, 'utf8');
    writtenFiles.push(relPath);
  }

  for (const [relPath, buf] of plan.previewBinaryFiles.entries()) {
    const absPath = path.resolve(rootDir, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, buf);
    writtenFiles.push(relPath);
  }

  for (const staleRel of plan.stalePreviewFiles) {
    const absPath = path.resolve(rootDir, staleRel);
    if (fs.existsSync(absPath)) {
      fs.unlinkSync(absPath);
    }
  }

  return {
    ok: true,
    errors: [],
    warnings: plan.warnings,
    index: plan.index,
    outDir: resolvedOutDir,
    generatedDir,
    writtenFiles,
  };
}

export function checkRegistry(
  rootDir = process.cwd(),
  options: { outDir?: string } = {}
): {
  ok: boolean;
  errors: string[];
  warnings: string[];
} {
  const resolvedRoot = path.resolve(rootDir);
  const { plan, errors } = buildRegistryPlan({ rootDir: resolvedRoot });
  if (!plan || errors.length > 0) {
    return { ok: false, errors, warnings: [] };
  }

  const checkErrors: string[] = [];
  const generatedDir = path.resolve(resolvedRoot, 'registry/generated');
  const outDir = path.resolve(resolvedRoot, options.outDir ?? 'public/r');

  if (!fs.existsSync(generatedDir)) {
    checkErrors.push('Missing generated registry directory "registry/generated". Run npm run build:registry.');
  } else {
    for (const [relPath, expectedContent] of plan.registryJsonFiles.entries()) {
      const absPath = path.join(generatedDir, relPath);
      if (!fs.existsSync(absPath)) {
        checkErrors.push(`Missing generated artifact "registry/generated/${relPath}". Run npm run build:registry.`);
        continue;
      }
      if (fs.readFileSync(absPath, 'utf8') !== expectedContent) {
        checkErrors.push(`Out-of-date generated artifact "registry/generated/${relPath}". Run npm run build:registry.`);
      }
    }

    for (const [relPath, expectedBuf] of plan.registryBinaryFiles.entries()) {
      const absPath = path.join(generatedDir, relPath);
      if (!fs.existsSync(absPath)) {
        checkErrors.push(`Missing generated file "registry/generated/${relPath}". Run npm run build:registry.`);
        continue;
      }
      if (sha256Hex(fs.readFileSync(absPath)) !== sha256Hex(expectedBuf)) {
        checkErrors.push(`Out-of-date generated file "registry/generated/${relPath}". Run npm run build:registry.`);
      }
    }

    for (const diff of compareDirectoriesExact(generatedDir, outDir)) {
      checkErrors.push(`[sync ${path.relative(resolvedRoot, outDir) || outDir}] ${diff}`);
    }
  }

  for (const [relPath, expectedText] of plan.previewTextFiles.entries()) {
    const absPath = path.resolve(resolvedRoot, relPath);
    if (!fs.existsSync(absPath)) {
      checkErrors.push(`Missing generated preview file "${relPath}". Run npm run build:registry.`);
      continue;
    }
    if (fs.readFileSync(absPath, 'utf8') !== expectedText) {
      checkErrors.push(`Out-of-date generated preview file "${relPath}". Run npm run build:registry.`);
    }
  }

  for (const [relPath, expectedBuf] of plan.previewBinaryFiles.entries()) {
    const absPath = path.resolve(resolvedRoot, relPath);
    if (!fs.existsSync(absPath)) {
      checkErrors.push(`Missing generated preview file "${relPath}". Run npm run build:registry.`);
      continue;
    }
    if (sha256Hex(fs.readFileSync(absPath)) !== sha256Hex(expectedBuf)) {
      checkErrors.push(`Out-of-date generated preview file "${relPath}". Run npm run build:registry.`);
    }
  }

  for (const staleRel of plan.stalePreviewFiles) {
    checkErrors.push(`Stale generated preview file "${staleRel}". Run npm run build:registry.`);
  }

  return {
    ok: checkErrors.length === 0,
    errors: checkErrors,
    warnings: plan.warnings,
  };
}
