"use client";

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileJson,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
} from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { ComponentStatsBadges } from '@/components/common/ComponentStatsBadges';
import { CopyCode } from '@/components/ui/copy-code-button';
import { ComponentCard } from '@/components/gallery/ComponentCard';
import { buildAiPromptFromManifest, formatPlatformLabel } from '@/lib/registry/prompt';
import { downloadRegistryFile, triggerBrowserDownload } from '@/lib/registry/download';
import { recordComponentDownload, recordPromptCopy } from '@/lib/stats/component-stats';
import { copyToClipboard } from '@/lib/utils/clipboard';
import type {
  PublishedComponentManifest,
  PublishedFileEntry,
  RegistryIndexItem,
} from '@/types/component';

type PreviewDevice = 'mobile' | 'tablet' | 'desktop';
type PreviewMode = 'live' | 'screenshot';

interface ComponentDetailViewProps {
  manifest: PublishedComponentManifest;
  related: RegistryIndexItem[];
}

function fileDisplayName(file: PublishedFileEntry): string {
  const parts = file.target.split('/');
  return parts[parts.length - 1] ?? file.source;
}

export function ComponentDetailView({
  manifest: initialManifest,
  related,
}: ComponentDetailViewProps) {
  const [manifest, setManifest] = useState<PublishedComponentManifest>(initialManifest);
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [previewMode, setPreviewMode] = useState<PreviewMode>(
    initialManifest.preview.demoUrl ? 'live' : 'screenshot'
  );
  const [device, setDevice] = useState<PreviewDevice>(
    initialManifest.categories.includes('screens') ? 'mobile' : 'desktop'
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [fileContentsByUrl, setFileContentsByUrl] = useState<Record<string, string>>({});
  const [fileErrorsByUrl, setFileErrorsByUrl] = useState<Record<string, string>>({});
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState(false);

  // Hydrate latest manifest from static JSON endpoint /r/components/<slug>.json
  useEffect(() => {
    let active = true;
    fetch(initialManifest.manifestUrl)
      .then((res) => (res.ok ? (res.json() as Promise<PublishedComponentManifest>) : null))
      .then((remote) => {
        if (!active || !remote) return;
        setManifest(remote);
      })
      .catch(() => {
        // Initial server-loaded manifest remains active.
      });
    return () => {
      active = false;
    };
  }, [initialManifest.manifestUrl]);

  const fetchSourceForFile = useCallback(async (url: string): Promise<string | null> => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const text = await response.text();
      setFileContentsByUrl((prev) => ({ ...prev, [url]: text }));
      setFileErrorsByUrl((prev) => {
        if (!(url in prev)) return prev;
        const next = { ...prev };
        delete next[url];
        return next;
      });
      return text;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fetch error';
      setFileErrorsByUrl((prev) => ({ ...prev, [url]: message }));
      return null;
    }
  }, []);

  // Fetch all source files dynamically from their generated static registry URLs
  useEffect(() => {
    let active = true;
    Promise.all(
      manifest.files
        .filter((file) => file.type === 'dart' || file.type === 'shader')
        .map(async (file) => {
          const response = await fetch(file.url);
          if (!response.ok) {
            throw new Error(`${file.url} (${response.status})`);
          }
          const text = await response.text();
          return [file.url, text] as const;
        })
    )
      .then((entries) => {
        if (!active) return;
        setFileContentsByUrl((prev) => ({
          ...prev,
          ...Object.fromEntries(entries),
        }));
      })
      .catch(() => {
        // Fallback single-file fetch will retry for active file below.
      });

    return () => {
      active = false;
    };
  }, [manifest.files]);

  const codeFiles = manifest.files.filter(
    (file) => file.type === 'dart' || file.type === 'shader'
  );
  const activeFile = codeFiles[activeFileIndex] ?? codeFiles[0];
  const activeFileCode = activeFile ? fileContentsByUrl[activeFile.url] : undefined;
  const activeFileError = activeFile ? fileErrorsByUrl[activeFile.url] : undefined;

  useEffect(() => {
    if (!activeFile || activeFileCode !== undefined) return;
    fetchSourceForFile(activeFile.url);
  }, [activeFile, activeFileCode, fetchSourceForFile]);

  const handleCopyCode = async () => {
    if (!activeFile) return;
    const code = activeFileCode ?? (await fetchSourceForFile(activeFile.url));
    if (code && (await copyToClipboard(code))) {
      setCopiedCode(true);
      recordComponentDownload(manifest.slug);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const handleDownloadFile = async () => {
    const targetFile =
      activeFile ??
      manifest.files.find((file) => file.installable && file.type === 'dart') ??
      manifest.files[0];
    if (!targetFile) return;

    const baseName = fileDisplayName(targetFile);
    const filename =
      targetFile.type === 'dart'
        ? `${manifest.slug.replace(/-/g, '_')}_${baseName}`
        : baseName;

    const cached = fileContentsByUrl[targetFile.url];
    let ok = false;
    if (cached !== undefined) {
      triggerBrowserDownload(cached, filename);
      ok = true;
    } else {
      ok = await downloadRegistryFile(targetFile.url, filename);
    }

    if (ok) {
      setDownloadedFile(true);
      recordComponentDownload(manifest.slug);
      window.setTimeout(() => setDownloadedFile(false), 1800);
    }
  };

  const handleCopyPrompt = async () => {
    const resolvedMap = { ...fileContentsByUrl };
    const missingInstallable = manifest.files.filter(
      (file) => file.installable && !resolvedMap[file.url]
    );
    if (missingInstallable.length > 0) {
      await Promise.all(
        missingInstallable.map(async (file) => {
          const text = await fetchSourceForFile(file.url);
          if (text) resolvedMap[file.url] = text;
        })
      );
    }
    const promptText = buildAiPromptFromManifest(manifest, resolvedMap);
    if (await copyToClipboard(promptText)) {
      setCopiedPrompt(true);
      recordPromptCopy(manifest.slug);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  const previewWidthClass =
    device === 'mobile'
      ? 'w-full max-w-[375px]'
      : device === 'tablet'
        ? 'w-full max-w-[768px]'
        : 'w-full';

  const iframeSrc = manifest.preview.demoUrl
    ? `${manifest.preview.demoUrl}&theme=${previewTheme}`
    : undefined;

  const isScreenCategory = manifest.categories.includes('screens');
  const dependenciesList = Object.entries(manifest.dependencies);

  return (
    <div className="subpage-container space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={13} strokeWidth={1.7} />
          <span>Explore components</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <ComponentStatsBadges slug={manifest.slug} />
          <button type="button" onClick={handleDownloadFile} className="empty-state-btn">
            {downloadedFile ? <Check size={14} /> : <Download size={14} />}
            <span>{downloadedFile ? 'Downloaded' : 'Download'}</span>
          </button>
          <button type="button" onClick={handleCopyCode} className="empty-state-btn">
            {copiedCode ? <Check size={14} /> : <Copy size={14} />}
            <span>{copiedCode ? 'Code copied' : 'Copy Code'}</span>
          </button>
          <button type="button" onClick={handleCopyPrompt} className="empty-state-primary">
            {copiedPrompt ? <Check size={14} /> : <Sparkles size={14} />}
            <span>{copiedPrompt ? 'Prompt copied' : 'Copy AI Prompt'}</span>
          </button>
        </div>
      </div>

      <CopyCode
        title="Install via CLI"
        commands={[
          { label: 'Add component', command: `flutter_loom add ${manifest.slug}` },
          { label: 'Setup CLI', command: 'dart pub global activate flutter_loom_cli' },
          {
            label: 'Without PATH',
            command: `dart pub global run flutter_loom_cli:flutter_loom add ${manifest.slug}`,
          },
        ]}
        onCopy={() => recordComponentDownload(manifest.slug)}
      />

      {/* Preview stage */}
      <section
        aria-label="Component preview"
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 flex flex-col bg-background p-6'
            : 'rounded-lg border border-border bg-background'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {manifest.preview.demoUrl && manifest.preview.screenshot && (
              <div className="inline-flex rounded border border-border p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewMode('live')}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    previewMode === 'live'
                      ? 'bg-[#083da9] text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Play size={11} />
                  <span>Live Flutter Web</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('screenshot')}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    previewMode === 'screenshot'
                      ? 'bg-[#083da9] text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <ImageIcon size={11} />
                  <span>Screenshot</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="empty-state-btn"
              aria-label="Toggle preview theme"
            >
              {previewTheme === 'dark' ? <Moon size={13} /> : <Sun size={13} />}
              <span>{previewTheme === 'dark' ? 'Dark theme' : 'Light theme'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Viewport size">
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              aria-pressed={device === 'mobile'}
              className={`rounded border px-2.5 py-1.5 text-xs ${
                device === 'mobile'
                  ? 'border-[#083da9] bg-[#083da9] text-white'
                  : 'border-border text-muted-foreground'
              }`}
              aria-label="Mobile preview size"
            >
              <Smartphone size={13} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('tablet')}
              aria-pressed={device === 'tablet'}
              className={`rounded border px-2.5 py-1.5 text-xs ${
                device === 'tablet'
                  ? 'border-[#083da9] bg-[#083da9] text-white'
                  : 'border-border text-muted-foreground'
              }`}
              aria-label="Tablet preview size"
            >
              <Tablet size={13} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              aria-pressed={device === 'desktop'}
              className={`rounded border px-2.5 py-1.5 text-xs ${
                device === 'desktop'
                  ? 'border-[#083da9] bg-[#083da9] text-white'
                  : 'border-border text-muted-foreground'
              }`}
              aria-label="Desktop preview size"
            >
              <Monitor size={13} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              className="ml-2 rounded border border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground"
              aria-label={isFullscreen ? 'Exit fullscreen preview' : 'Enter fullscreen preview'}
            >
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
          </div>
        </div>

        <div className="flex min-h-[440px] flex-1 items-center justify-center bg-[#edf1f6] p-4 sm:p-6">
          <div
            className={`mx-auto overflow-hidden rounded-md border border-border bg-[#060710] shadow-sm transition-all ${previewWidthClass} ${
              isFullscreen ? 'h-full' : isScreenCategory ? 'h-[660px]' : 'h-[460px]'
            }`}
          >
            {previewMode === 'live' && iframeSrc ? (
              <iframe
                key={iframeSrc}
                src={iframeSrc}
                title={`${manifest.name} Flutter Web preview`}
                className="h-full w-full border-0"
              />
            ) : manifest.preview.screenshot ? (
              <img
                src={manifest.preview.screenshot}
                alt={`${manifest.name} preview screenshot`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm text-white/70">
                Preview unavailable.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Source code & registry metadata */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex flex-wrap items-center gap-2">
              {codeFiles.map((file, idx) => (
                <button
                  key={file.source}
                  type="button"
                  onClick={() => setActiveFileIndex(idx)}
                  className={`rounded px-3 py-1.5 font-mono text-xs transition-colors ${
                    activeFileIndex === idx
                      ? 'bg-[#083da9] text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {fileDisplayName(file)}
                </button>
              ))}
            </div>

            {activeFile && (
              <a
                href={activeFile.url}
                download
                onClick={() => recordComponentDownload(manifest.slug)}
                className="inline-flex max-w-full items-center gap-1 break-all font-mono text-[11px] text-muted-foreground hover:text-foreground"
              >
                <span className="truncate">{activeFile.url}</span>
                <ArrowUpRight size={11} className="shrink-0" />
              </a>
            )}
          </div>

          {activeFile && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                <span>Target: {activeFile.target}</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck size={12} className="text-[#083da9]" />
                  sha256:{activeFile.sha256.slice(0, 16)}...
                </span>
              </div>

              {activeFileCode !== undefined ? (
                <CodeBlock
                  code={activeFileCode}
                  language="dart"
                  fileName={activeFile.target}
                  theme="dark"
                  initialLines={30}
                  onCopy={() => recordComponentDownload(manifest.slug)}
                />
              ) : activeFileError ? (
                <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-6 font-mono text-xs text-red-600">
                  Failed to load registry source ({activeFile.url}): {activeFileError}
                </div>
              ) : (
                <div className="rounded-lg border border-border bg-[#0b1320] p-6 font-mono text-xs text-[#8899ae]">
                  Fetching {activeFile.url} from registry...
                </div>
              )}
            </>
          )}
        </div>

        <aside className="space-y-6 rounded-lg border border-border bg-background p-5 text-sm">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Author
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-medium text-foreground">{manifest.author.name}</span>
              <a
                href={`https://github.com/${manifest.author.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                @{manifest.author.github} <ArrowUpRight size={12} />
              </a>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Registry &amp; Version
            </p>
            <dl className="mt-2 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Latest version</dt>
                <dd className="font-mono text-foreground">v{manifest.latestVersion}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">License</dt>
                <dd className="font-mono text-foreground">{manifest.license}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Category</dt>
                <dd className="font-mono text-foreground">
                  {manifest.categories.join(', ')}
                  {manifest.subcategory ? ` -> ${manifest.subcategory}` : ''}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Flutter SDK</dt>
                <dd className="font-mono text-foreground">{manifest.requirements.flutter}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Dart SDK</dt>
                <dd className="font-mono text-foreground">{manifest.requirements.dart}</dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={manifest.manifestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1 rounded border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
              >
                <FileJson size={11} className="shrink-0" />
                <span className="truncate">{manifest.manifestUrl}</span>
              </a>
              <a
                href={manifest.versionManifestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1 rounded border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
              >
                <span className="truncate">{manifest.versionManifestUrl}</span>
              </a>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Platforms
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {manifest.platforms.map((platform) => (
                <span
                  key={platform}
                  className="rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {formatPlatformLabel(platform)}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Dependencies &amp; Pubspec
            </p>
            {dependenciesList.length > 0 ? (
              <ul className="mt-2 space-y-1.5 font-mono text-xs">
                {dependenciesList.map(([name, version]) => (
                  <li key={name} className="flex justify-between">
                    <span>{name}</span>
                    <span className="text-muted-foreground">{version}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Flutter SDK only (dart:math, material, services). No external pub.dev packages,
                custom fonts, assets, or shaders required.
              </p>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Installation
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {manifest.installNotes}
            </p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="border-t border-border pt-10">
          <h2 className="text-lg font-semibold text-foreground">Related components</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ComponentCard key={item.slug} component={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
