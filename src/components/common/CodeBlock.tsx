"use client";

import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { copyToClipboard } from '@/lib/utils/clipboard';
import { useTheme } from '@/components/providers/ThemeProvider';

interface CodeBlockProps {
  code: string;
  language?: 'dart' | 'yaml' | 'bash' | 'json';
  fileName?: string;
  theme?: 'dark' | 'light';
  initialLines?: number;
  onCopy?: () => void;
}

type ShikiHighlighter = {
  codeToHtml: (code: string, options: { lang: string; theme: string }) => string;
};

let highlighterPromise: Promise<ShikiHighlighter> | null = null;

function getShikiHighlighter(): Promise<ShikiHighlighter> {
  if (!highlighterPromise) {
    highlighterPromise = Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
      import('shiki/langs/dart.mjs'),
      import('shiki/langs/yaml.mjs'),
      import('shiki/langs/json.mjs'),
      import('shiki/langs/bash.mjs'),
      import('shiki/themes/github-dark.mjs'),
      import('shiki/themes/github-light.mjs'),
    ]).then(([core, engine, dart, yaml, json, bash, dark, light]) =>
      core.createHighlighterCore({
        themes: [dark.default, light.default],
        langs: [dart.default, yaml.default, json.default, bash.default],
        engine: engine.createJavaScriptRegexEngine(),
      })
    );
  }
  return highlighterPromise;
}

export function CodeBlock({
  code,
  language = 'dart',
  fileName,
  theme,
  initialLines = 30,
  onCopy,
}: CodeBlockProps) {
  const { isLightMode } = useTheme();
  const resolvedTheme = theme ?? (isLightMode ? 'light' : 'dark');
  const [highlightedHtml, setHighlightedHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const lines = useMemo(() => code.split(/\r?\n/), [code]);
  const isCollapsible = lines.length > initialLines;
  const displayedCode = useMemo(() => {
    if (!isCollapsible || expanded) return code;
    return lines.slice(0, initialLines).join('\n');
  }, [code, expanded, initialLines, isCollapsible, lines]);

  useEffect(() => {
    setExpanded(false);
  }, [code, fileName]);

  useEffect(() => {
    let active = true;

    getShikiHighlighter()
      .then((highlighter) => {
        if (!active) return;
        const html = highlighter.codeToHtml(displayedCode, {
          lang: language,
          theme: resolvedTheme === 'light' ? 'github-light' : 'github-dark',
        });
        setHighlightedHtml(html);
      })
      .catch(() => {
        // Fallback to plain <pre><code> if highlighting fails.
      });

    return () => {
      active = false;
    };
  }, [displayedCode, language, resolvedTheme]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      onCopy?.();
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const isLight = resolvedTheme === 'light';

  return (
    <div
      className={`overflow-hidden rounded-lg border ${
        isLight
          ? 'border-[#d8dee6] bg-[#fafbfd] text-[#0d1726]'
          : 'border-white/10 bg-[#0b1320] text-[#dce6f4]'
      }`}
    >
      <div
        className={`flex items-center justify-between border-b px-4 py-2.5 font-mono text-[11px] ${
          isLight ? 'border-[#e3e8ef] text-[#5c6b7a]' : 'border-white/10 text-[#8899ae]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span>{fileName ?? language}</span>
          <span className="uppercase opacity-65">{language}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] transition-colors ${
            isLight
              ? 'hover:bg-[#e9eef4] hover:text-[#0d1726]'
              : 'hover:bg-white/10 hover:text-white'
          }`}
        >
          {copied ? <Check size={12} strokeWidth={2} /> : <Copy size={12} strokeWidth={1.7} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {highlightedHtml ? (
        <div
          className="shiki-container overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed">
          <code>{displayedCode}</code>
        </pre>
      )}

      {isCollapsible && (
        <div
          className={`flex items-center justify-between border-t px-4 py-2 font-mono text-[11px] ${
            isLight
              ? 'border-[#e3e8ef] bg-[#f3f6fa] text-[#4b5a6a]'
              : 'border-white/10 bg-[#080f1a] text-[#8899ae]'
          }`}
        >
          <span>
            {expanded
              ? `Showing all ${lines.length} lines`
              : `Showing ${initialLines} of ${lines.length} lines`}
          </span>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              isLight
                ? 'border-[#d3dae4] bg-white text-[#0d1726] hover:bg-[#e9eef4]'
                : 'border-white/15 bg-white/5 text-[#dce6f4] hover:bg-white/10 hover:text-white'
            }`}
          >
            {expanded ? (
              <>
                <ChevronUp size={12} strokeWidth={2} />
                <span>Show less</span>
              </>
            ) : (
              <>
                <ChevronDown size={12} strokeWidth={2} />
                <span>Show more ({lines.length - initialLines} more lines)</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
