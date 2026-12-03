"use client";

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
} from 'lucide-react';
import { CodeBlock } from '@/components/common/CodeBlock';
import { ComponentCard } from '@/components/gallery/ComponentCard';
import { getCategoryMeta } from '@/lib/registry/categories';
import { copyToClipboard } from '@/lib/utils/clipboard';
import type { FlutterComponent } from '@/types/component';

type PreviewDevice = 'mobile' | 'tablet' | 'desktop';

interface ComponentDetailViewProps {
  component: FlutterComponent;
  related: FlutterComponent[];
}

export function ComponentDetailView({ component, related }: ComponentDetailViewProps) {
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const category = getCategoryMeta(component.category);
  const activeFile = component.files[activeFileIndex] ?? component.files[0];

  const handleCopyCode = async () => {
    if (!activeFile) return;
    if (await copyToClipboard(activeFile.code)) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const handleCopyPrompt = async () => {
    if (await copyToClipboard(component.aiPrompt)) {
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  const previewWidthClass =
    device === 'mobile' ? 'max-w-[375px]' : device === 'tablet' ? 'max-w-[768px]' : 'w-full';

  return (
    <div className="subpage-container space-y-10">
      <div>
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={13} strokeWidth={1.7} />
          <span>Explore components</span>
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {category?.name ?? component.category}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {component.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {component.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
      </div>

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
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="empty-state-btn"
              aria-label="Toggle preview theme"
            >
              {previewTheme === 'dark' ? <Moon size={13} /> : <Sun size={13} />}
              <span>{previewTheme === 'dark' ? 'Dark preview' : 'Light preview'}</span>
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

        <div className="flex min-h-[340px] flex-1 items-center justify-center p-6">
          <div
            className={`mx-auto flex min-h-[260px] flex-col items-center justify-center rounded-md border p-8 text-center transition-all ${previewWidthClass} ${
              previewTheme === 'dark'
                ? 'border-white/10 bg-[#0b1320] text-[#dce6f4]'
                : 'border-[#dde3eb] bg-[#f8fafc] text-[#0d1726]'
            }`}
          >
            <p className="font-mono text-xs uppercase tracking-wider opacity-70">
              Preview surface ({device})
            </p>
            <p className="mt-2 max-w-md text-sm opacity-80">
              Interactive preview frame ready for {component.name}.
            </p>
          </div>
        </div>
      </section>

      {/* Source code & metadata */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
            {component.files.map((file, idx) => (
              <button
                key={file.fileName}
                type="button"
                onClick={() => setActiveFileIndex(idx)}
                className={`rounded px-3 py-1.5 font-mono text-xs transition-colors ${
                  activeFileIndex === idx
                    ? 'bg-[#083da9] text-white'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {file.fileName}
              </button>
            ))}
          </div>

          {activeFile && (
            <CodeBlock
              code={activeFile.code}
              language={activeFile.language}
              fileName={activeFile.fileName}
            />
          )}
        </div>

        <aside className="space-y-6 rounded-lg border border-border bg-background p-5 text-sm">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Author
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-medium text-foreground">{component.author.name}</span>
              {component.author.githubUrl && (
                <a
                  href={component.author.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  {component.author.handle} <ArrowUpRight size={12} />
                </a>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Requirements
            </p>
            <dl className="mt-2 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Flutter SDK</dt>
                <dd className="font-mono text-foreground">{component.flutterSdk}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Dart SDK</dt>
                <dd className="font-mono text-foreground">{component.dartSdk}</dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Platforms
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {component.platforms.map((platform) => (
                <span
                  key={platform}
                  className="rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {platform}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Dependencies
            </p>
            {component.dependencies.length > 0 ? (
              <ul className="mt-2 space-y-1.5 font-mono text-xs">
                {component.dependencies.map((dep) => (
                  <li key={dep.name} className="flex justify-between">
                    <span>{dep.name}</span>
                    <span className="text-muted-foreground">{dep.version}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">Flutter SDK only</p>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Installation
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {component.installNotes}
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
