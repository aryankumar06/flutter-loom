"use client";

import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { copyToClipboard } from '@/lib/utils/clipboard';
import { cn } from '@/lib/utils';

export interface CopyCodeCommandOption {
  label: string;
  command: string;
}

export interface CopyCodeProps {
  command?: string;
  commands?: CopyCodeCommandOption[];
  title?: string;
  variant?: 'card' | 'pill';
  className?: string;
  onCopy?: (command: string) => void;
}

const DEFAULT_COMMAND = 'dart pub global activate flutter_loom_cli';

export function CopyCode({
  command = DEFAULT_COMMAND,
  commands,
  title,
  variant = 'card',
  className,
  onCopy,
}: CopyCodeProps) {
  const options =
    commands && commands.length > 0 ? commands : [{ label: 'CLI', command }];
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const safeIndex = activeIndex < options.length ? activeIndex : 0;
  const activeOption = options[safeIndex];

  const handleCopy = async () => {
    const ok = await copyToClipboard(activeOption.command);
    if (ok) {
      setCopied(true);
      onCopy?.(activeOption.command);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  if (variant === 'pill' && options.length === 1 && !title) {
    return (
      <div
        className={cn(
          'group inline-flex w-full items-center justify-between gap-2.5 rounded-full border border-border bg-background/95 py-1.5 pl-4 pr-1.5 shadow-sm transition-colors',
          className
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
          <Terminal size={13} strokeWidth={1.8} className="shrink-0 opacity-75" />
          <code className="whitespace-nowrap font-mono text-xs tracking-tight sm:text-[12.5px]">
            {activeOption.command}
          </code>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied command' : `Copy command: ${activeOption.command}`}
          className={cn(
            'relative inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-3 font-mono text-[11px] font-medium transition-all duration-200 active:scale-95',
            copied
              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-500'
              : 'border-border/80 bg-secondary/60 text-foreground hover:border-current/40'
          )}
        >
          <span className="relative flex h-3.5 w-3.5 items-center justify-center">
            <Copy
              size={12}
              strokeWidth={1.8}
              className={cn(
                'absolute transition-all duration-200',
                copied ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
              )}
            />
            <Check
              size={12}
              strokeWidth={2.2}
              className={cn(
                'absolute transition-all duration-200',
                copied ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
              )}
            />
          </span>
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-lg border border-border bg-background',
        className
      )}
    >
      {(title || options.length > 1) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3.5 py-2">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            <Terminal size={12} className="text-[#083da9]" />
            <span>{title ?? 'CLI Command'}</span>
          </div>

          {options.length > 1 && (
            <div className="flex flex-wrap items-center gap-1" role="tablist">
              {options.map((option, idx) => (
                <button
                  key={option.label}
                  type="button"
                  role="tab"
                  aria-selected={safeIndex === idx}
                  onClick={() => {
                    setActiveIndex(idx);
                    setCopied(false);
                  }}
                  className={cn(
                    'rounded px-2 py-0.5 font-mono text-[11px] transition-colors',
                    safeIndex === idx
                      ? 'bg-[#083da9] text-white'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto">
          {!(title || options.length > 1) && (
            <Terminal size={14} className="shrink-0 text-[#083da9]" />
          )}
          <span className="select-none font-mono text-xs text-muted-foreground">$</span>
          <code className="whitespace-nowrap font-mono text-xs text-foreground sm:text-[13px]">
            {activeOption.command}
          </code>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied command' : `Copy command: ${activeOption.command}`}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 active:scale-95',
            copied
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'border-border bg-secondary/40 text-foreground hover:border-[#083da9]/50 hover:text-[#083da9]'
          )}
        >
          {copied ? <Check size={12} strokeWidth={2} /> : <Copy size={12} strokeWidth={1.8} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
}

export default CopyCode;
