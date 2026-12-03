import type { PublishedComponentManifest } from '@/types/component';

export function triggerBrowserDownload(content: string, filename: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function downloadRegistryFile(url: string, filename: string): Promise<boolean> {
  try {
    const response = await fetch(url);
    if (!response.ok) return false;
    const text = await response.text();
    triggerBrowserDownload(text, filename);
    return true;
  } catch {
    return false;
  }
}

export async function downloadComponentFromManifestUrl(
  slug: string,
  manifestUrl: string
): Promise<boolean> {
  try {
    const res = await fetch(manifestUrl);
    if (!res.ok) return false;
    const manifest = (await res.json()) as PublishedComponentManifest;
    const targetFile =
      manifest.files.find((f) => f.installable && f.type === 'dart') ??
      manifest.files.find((f) => f.installable) ??
      manifest.files[0];
    if (!targetFile) return false;

    const baseName = targetFile.target.split('/').pop() ?? `${slug}.dart`;
    const downloadName =
      targetFile.type === 'dart' ? `${slug.replace(/-/g, '_')}_${baseName}` : baseName;
    return await downloadRegistryFile(targetFile.url, downloadName);
  } catch {
    return false;
  }
}
