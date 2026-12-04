"use client";

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
  light?: boolean;
  className?: string;
  onCopy?: (command: string) => void;
}

const DEFAULT_COMMAND = 'dart pub global activate flutter_loom_cli';

export function CopyCode({
  command = DEFAULT_COMMAND,
  commands,
  title,
  variant = 'card',
  light = false,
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
      <motion.button
        type="button"
        onClick={handleCopy}
        whileTap={{ scale: 0.985 }}
        aria-label={copied ? 'Copied command' : `Copy command: ${activeOption.command}`}
        className={cn(
          'group relative inline-flex max-w-full items-center gap-3 overflow-hidden rounded-full border px-4 py-2 text-left transition-all duration-300',
          light
            ? 'border-[#083da9]/20 bg-white/75 text-[#0d1726] hover:border-[#083da9]/40 hover:bg-white/95'
            : 'border-white/20 bg-white/[0.06] text-[#f7f3ff] backdrop-blur-md hover:border-white/35 hover:bg-white/[0.11]',
          copied &&
            (light
              ? 'border-emerald-600/35 bg-emerald-50/80'
              : 'border-emerald-300/40 bg-emerald-400/10'),
          className
        )}
      >
        <AnimatePresence>
          {copied && (
            <motion.span
              key="shimmer"
              initial={{ x: '-100%', opacity: 0.7 }}
              animate={{ x: '120%', opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-y-0 left-0 w-1/2 skew-x-[-20deg]',
                light
                  ? 'bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent'
                  : 'bg-gradient-to-r from-transparent via-white/20 to-transparent'
              )}
            />
          )}
        </AnimatePresence>

        <span
          className={cn(
            'select-none font-mono text-xs',
            light ? 'text-[#083da9]/60' : 'text-white/45'
          )}
        >
          $
        </span>

        <div className="grid min-w-0 items-center overflow-x-auto">
          {/* Reserve exact command width so switching to "Copied to clipboard" never snaps the pill width */}
          <span
            aria-hidden="true"
            className="invisible col-start-1 row-start-1 select-none whitespace-nowrap font-mono text-xs tracking-tight"
          >
            {activeOption.command}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="copied-text"
                initial={{ opacity: 0, y: 4, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -4, filter: 'blur(4px)' }}
                transition={{ duration: 0.18 }}
                className={cn(
                  'col-start-1 row-start-1 block text-center whitespace-nowrap font-mono text-xs font-medium tracking-tight',
                  light ? 'text-emerald-700' : 'text-emerald-200'
                )}
              >
                Copied to clipboard
              </motion.span>
            ) : (
              <motion.code
                key="cmd-text"
                initial={{ opacity: 0, y: 4, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -4, filter: 'blur(4px)' }}
                transition={{ duration: 0.18 }}
                className="col-start-1 row-start-1 block whitespace-nowrap font-mono text-xs tracking-tight"
              >
                {activeOption.command}
              </motion.code>
            )}
          </AnimatePresence>
        </div>

        <span
          className={cn(
            'ml-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors',
            light
              ? 'text-[#0d1726]/55 group-hover:text-[#083da9]'
              : 'text-white/60 group-hover:text-white',
            copied && (light ? 'text-emerald-600' : 'text-emerald-300')
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="check"
                initial={{ scale: 0.5, opacity: 0, rotate: -25 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="flex items-center justify-center"
              >
                <Check size={13} strokeWidth={2.2} />
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="flex items-center justify-center"
              >
                <Copy size={12} strokeWidth={1.8} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.button>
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

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={handleCopy}
          aria-label={copied ? 'Copied command' : `Copy command: ${activeOption.command}`}
          className={cn(
            'inline-flex min-w-[78px] shrink-0 items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors duration-200',
            copied
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'border-border bg-secondary/40 text-foreground hover:border-[#083da9]/50 hover:text-[#083da9]'
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="checked"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5"
              >
                <Check size={12} strokeWidth={2.1} />
                <span>Copied</span>
              </motion.span>
            ) : (
              <motion.span
                key="copy-idle"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5"
              >
                <Copy size={12} strokeWidth={1.8} />
                <span>Copy</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

export default CopyCode;
