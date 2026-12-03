import type {
  PublishedComponentManifest,
  RegistryPlatformId,
} from '@/types/component';

const PLATFORM_LABELS: Record<RegistryPlatformId, string> = {
  android: 'Android',
  ios: 'iOS',
  web: 'Web',
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
};

export function formatPlatformLabel(platform: RegistryPlatformId): string {
  return PLATFORM_LABELS[platform] ?? platform;
}

export function buildAiPromptFromManifest(
  manifest: PublishedComponentManifest,
  fileContentsByUrl: Record<string, string>
): string {
  const depsEntries = Object.entries(manifest.dependencies);
  const depsSection =
    depsEntries.length > 0
      ? depsEntries.map(([name, ver]) => `  ${name}: ${ver}`).join('\n')
      : 'None (Flutter SDK only)';

  const installableFiles = manifest.files.filter((file) => file.installable);
  const fileDestinations = installableFiles
    .map(
      (file) =>
        `- ${file.target} (${file.type}, sha256: ${file.sha256.slice(0, 12)}..., source URL: ${file.url})`
    )
    .join('\n');

  const assetsList =
    manifest.pubspec.assets.length > 0
      ? manifest.pubspec.assets.join(', ')
      : 'None';
  const shadersList =
    manifest.pubspec.shaders.length > 0
      ? manifest.pubspec.shaders.join(', ')
      : 'None';
  const fontsList =
    manifest.pubspec.fonts.length > 0
      ? manifest.pubspec.fonts.map((f) => f.family).join(', ')
      : 'None';

  const sourceSections = installableFiles
    .map((file) => {
      const code = fileContentsByUrl[file.url];
      if (!code) {
        return `### ${file.target}\nFetch canonical source from: ${file.url}`;
      }
      return `### ${file.target}\n\`\`\`dart\n${code.trimEnd()}\n\`\`\``;
    })
    .join('\n\n');

  return [
    `Integrate the Flutter Loom component "${manifest.name}" (${manifest.slug}@${manifest.latestVersion}).`,
    '',
    `Description: ${manifest.description}`,
    `Requirements: Flutter ${manifest.requirements.flutter}, Dart ${manifest.requirements.dart}`,
    `Platforms: ${manifest.platforms.map(formatPlatformLabel).join(', ')}`,
    `Dependencies:\n${depsSection}`,
    `Pubspec Declarations: assets=[${assetsList}], shaders=[${shadersList}], fonts=[${fontsList}]`,
    '',
    'Target file destinations:',
    fileDestinations,
    manifest.installNotes ? `\nInstallation notes: ${manifest.installNotes}` : '',
    '',
    'Component source files:',
    sourceSections,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}
