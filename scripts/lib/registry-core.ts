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

export interface ValidatedComponentRecord {
  dirName: string;
  componentDir: string;
  manifest: ComponentManifestInput;
  demoWidget: string;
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
  components: ValidatedComponentRecord[];
}

export interface RegistryBuildOptions {
  rootDir?: string;
  dryRun?: boolean;
}

export interface RegistryArtifactPlan {
  jsonFiles: Map<string, string>;
  binaryFiles: Map<string, Buffer>;
  textFiles: Map<string, string>;
  staleFiles: string[];
  index: RegistryIndex;
  manifestsBySlug: Map<string, PublishedComponentManifest>;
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
  const match = demoSource.match(/class\s+([A-Z][A-Za-z0-9_]*)\s+extends\s+(?:StatefulWidget|StatelessWidget)/);
  return match ? match[1] : null;
}

export function validateDownloadUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.includes('..') || url.includes('\\') || url.includes('\0')) return false;
  return SAFE_DOWNLOAD_URL_REGEX.test(url);
}

export function validateRegistry(rootDir = process.cwd()): ValidationResult {
  const errors: string[] = [];
  const componentsRoot = path.resolve(rootDir, 'registry/components');
  const validatedComponents: ValidatedComponentRecord[] = [];

  if (!fs.existsSync(componentsRoot)) {
    return {
      valid: false,
      errors: [`Missing registry components directory: ${componentsRoot}`],
      components: [],
    };
  }

  const entries = fs
    .readdirSync(componentsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  if (entries.length === 0) {
    return {
      valid: false,
      errors: ['Registry must contain at least one component directory under registry/components/.'],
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
          componentErrors.push(`${prefix} File "${source || target}" must specify boolean "installable".`);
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
          if (!isPlainObject(fontFamily) || typeof fontFamily.family !== 'string' || !Array.isArray(fontFamily.fonts)) {
            componentErrors.push(`${prefix} Invalid pubspec font family entry.`);
            continue;
          }
          for (const fontItem of fontFamily.fonts) {
            if (!isPlainObject(fontItem) || typeof fontItem.asset !== 'string' || !declaredTargets.has(fontItem.asset)) {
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
        if (typeof screenshot !== 'string' || screenshot.includes('..')) {
          componentErrors.push(`${prefix} Invalid preview.screenshot "${String(screenshot)}".`);
        } else if (screenshot.startsWith('/')) {
          const publicImg = path.resolve(rootDir, 'public', screenshot.slice(1));
          if (!fs.existsSync(publicImg)) {
            componentErrors.push(`${prefix} Missing preview screenshot file "${publicImg}".`);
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
      filesWithChecksums: validatedFiles,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    components: validatedComponents,
  };
}

function collectPublishedVersions(
  publicSlugDir: string,
  currentVersion: string,
  currentPublishedAt?: string
): { versions: VersionReference[]; highestPriorVersion: string | null } {
  const map = new Map<string, VersionReference>();

  if (fs.existsSync(publicSlugDir)) {
    const entries = fs.readdirSync(publicSlugDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      const ver = entry.name.slice(0, -'.json'.length);
      if (!SEMVER_REGEX.test(ver)) continue;
      let publishedAt: string | undefined;
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(publicSlugDir, entry.name), 'utf8')) as {
          publishedAt?: string;
        };
        publishedAt = parsed.publishedAt;
      } catch {
        publishedAt = undefined;
      }
      map.set(ver, {
        version: ver,
        manifestUrl: `/r/components/${path.basename(publicSlugDir)}/${ver}.json`,
        ...(publishedAt ? { publishedAt } : {}),
      });
    }
  }

  const slug = path.basename(publicSlugDir);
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
    // latestVersion & versions track history across newer releases, while the
    // snapshot of this specific version's metadata & file checksums is immutable.
    versions: undefined,
    latestVersion: undefined,
  };
  return JSON.stringify(clone);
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
  const jsonFiles = new Map<string, string>();
  const binaryFiles = new Map<string, Buffer>();
  const textFiles = new Map<string, string>();
  const indexItems: RegistryIndexItem[] = [];
  const manifestsBySlug = new Map<string, PublishedComponentManifest>();

  const dartImports: string[] = [];
  const dartMapEntries: string[] = [];

  for (const [idx, component] of validation.components.entries()) {
    const { manifest, demoWidget, filesWithChecksums } = component;
    const slug = manifest.slug;
    const version = manifest.version;
    const snakeSlug = slugToSnakeCase(slug);
    const publicSlugDir = path.resolve(rootDir, 'public/r/components', slug);

    const { versions, highestPriorVersion } = collectPublishedVersions(
      publicSlugDir,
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
    const demoRel = demoFile ? demoFile.relativeFromFiles : stripFilesPrefix(manifest.preview.demoEntrypoint);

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
        screenshot: manifest.preview.screenshot ?? null,
        video: manifest.preview.video ?? null,
      },
    };

    // Enforce version immutability if public/r/components/<slug>/<version>.json already exists.
    const existingVersionManifestPath = path.resolve(rootDir, 'public/r/components', slug, `${version}.json`);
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
          'public/r/files',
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
    }

    manifestsBySlug.set(slug, fullManifest);

    // 1. Versioned manifest (only write if not already present cleanly)
    const versionManifestDiskPath = `public/r/components/${slug}/${version}.json`;
    if (!fs.existsSync(path.resolve(rootDir, versionManifestDiskPath))) {
      jsonFiles.set(versionManifestDiskPath, `${JSON.stringify(fullManifest, null, 2)}\n`);
    }

    // 2. Latest component manifest alias
    jsonFiles.set(`public/r/components/${slug}.json`, `${JSON.stringify(fullManifest, null, 2)}\n`);

    // 3. Versioned raw files under public/r/files/ and Flutter preview generated components
    for (const file of filesWithChecksums) {
      const publicFileRel = `public/r/files/${slug}/${version}/${file.relativeFromFiles}`;
      if (!fs.existsSync(path.resolve(rootDir, publicFileRel))) {
        binaryFiles.set(publicFileRel, file.contentBuffer);
      }
      const previewComponentRel = `flutter_preview/lib/generated/components/${snakeSlug}/${file.relativeFromFiles}`;
      binaryFiles.set(previewComponentRel, file.contentBuffer);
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

  jsonFiles.set('registry/generated/registry.json', `${JSON.stringify(index, null, 2)}\n`);
  jsonFiles.set('public/r/registry.json', `${JSON.stringify(index, null, 2)}\n`);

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

  textFiles.set('flutter_preview/lib/generated/demo_registry.dart', dartRegistry);

  const staleFiles: string[] = [];
  const expectedPreviewFiles = new Set(
    [...binaryFiles.keys()].filter((p) => p.startsWith('flutter_preview/lib/generated/components/'))
  );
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
            staleFiles.push(rel);
          }
        }
      }
    };
    walk(previewComponentsRoot);
  }

  return {
    plan: {
      jsonFiles,
      binaryFiles,
      textFiles,
      staleFiles,
      index,
      manifestsBySlug,
    },
    errors: [],
  };
}

export function buildRegistry(options: RegistryBuildOptions = {}): {
  ok: boolean;
  errors: string[];
  index?: RegistryIndex;
  writtenFiles: string[];
} {
  const rootDir = path.resolve(options.rootDir ?? process.cwd());
  const { plan, errors } = buildRegistryPlan({ rootDir });
  if (!plan || errors.length > 0) {
    return { ok: false, errors, writtenFiles: [] };
  }

  const writtenFiles: string[] = [];
  if (options.dryRun) {
    return { ok: true, errors: [], index: plan.index, writtenFiles };
  }

  for (const [relPath, content] of plan.jsonFiles.entries()) {
    const absPath = path.resolve(rootDir, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, 'utf8');
    writtenFiles.push(relPath);
  }

  for (const [relPath, content] of plan.textFiles.entries()) {
    const absPath = path.resolve(rootDir, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, 'utf8');
    writtenFiles.push(relPath);
  }

  for (const [relPath, buf] of plan.binaryFiles.entries()) {
    const absPath = path.resolve(rootDir, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, buf);
    writtenFiles.push(relPath);
  }

  for (const staleRel of plan.staleFiles) {
    const absPath = path.resolve(rootDir, staleRel);
    if (fs.existsSync(absPath)) {
      fs.unlinkSync(absPath);
    }
  }

  return {
    ok: true,
    errors: [],
    index: plan.index,
    writtenFiles,
  };
}

export function checkRegistry(rootDir = process.cwd()): {
  ok: boolean;
  errors: string[];
} {
  const resolvedRoot = path.resolve(rootDir);
  const { plan, errors } = buildRegistryPlan({ rootDir: resolvedRoot });
  if (!plan || errors.length > 0) {
    return { ok: false, errors };
  }

  const checkErrors: string[] = [];

  for (const [relPath, expectedContent] of plan.jsonFiles.entries()) {
    const absPath = path.resolve(resolvedRoot, relPath);
    if (!fs.existsSync(absPath)) {
      checkErrors.push(`Missing generated artifact "${relPath}". Run npm run build:registry.`);
      continue;
    }
    const actual = fs.readFileSync(absPath, 'utf8');
    if (actual !== expectedContent) {
      checkErrors.push(`Out-of-date generated artifact "${relPath}". Run npm run build:registry.`);
    }
  }

  for (const [relPath, expectedText] of plan.textFiles.entries()) {
    const absPath = path.resolve(resolvedRoot, relPath);
    if (!fs.existsSync(absPath)) {
      checkErrors.push(`Missing generated file "${relPath}". Run npm run build:registry.`);
      continue;
    }
    const actual = fs.readFileSync(absPath, 'utf8');
    if (actual !== expectedText) {
      checkErrors.push(`Out-of-date generated file "${relPath}". Run npm run build:registry.`);
    }
  }

  for (const [relPath, expectedBuf] of plan.binaryFiles.entries()) {
    const absPath = path.resolve(resolvedRoot, relPath);
    if (!fs.existsSync(absPath)) {
      checkErrors.push(`Missing generated file "${relPath}". Run npm run build:registry.`);
      continue;
    }
    const actualHash = sha256Hex(fs.readFileSync(absPath));
    const expectedHash = sha256Hex(expectedBuf);
    if (actualHash !== expectedHash) {
      checkErrors.push(`Out-of-date generated file "${relPath}". Run npm run build:registry.`);
    }
  }

  for (const staleRel of plan.staleFiles) {
    checkErrors.push(`Stale generated file "${staleRel}". Run npm run build:registry.`);
  }

  return {
    ok: checkErrors.length === 0,
    errors: checkErrors,
  };
}
