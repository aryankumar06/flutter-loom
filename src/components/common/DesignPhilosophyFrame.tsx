"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { RotateCcw } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';

interface BrandLogo {
  name: string;
  mark: ReactNode;
}

const TRUSTED_ORG_LOGOS: BrandLogo[] = [
  {
    name: 'OpenAI',
    mark: (
      <svg viewBox="0 0 112 24" className="h-[18px] w-auto" role="img" aria-label="OpenAI">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="11" cy="12" r="7.2" strokeDasharray="7 3" />
          <circle cx="11" cy="12" r="2.6" />
        </g>
        <text x="23" y="16" fill="currentColor" fontSize="13" fontWeight="600" letterSpacing="-0.03em">
          OpenAI
        </text>
      </svg>
    ),
  },
  {
    name: 'Claude',
    mark: (
      <svg viewBox="0 0 104 24" className="h-[18px] w-auto" role="img" aria-label="Claude">
        <g stroke="#d97757" strokeWidth="1.6" strokeLinecap="round">
          <line x1="11" y1="5" x2="11" y2="19" />
          <line x1="4" y1="12" x2="18" y2="12" />
          <line x1="6" y1="7" x2="16" y2="17" />
          <line x1="16" y1="7" x2="6" y2="17" />
        </g>
        <text x="23" y="16" fill="currentColor" fontSize="13" fontWeight="500" fontFamily="Georgia, serif">
          Claude
        </text>
      </svg>
    ),
  },
  {
    name: 'Replicate',
    mark: (
      <svg viewBox="0 0 114 24" className="h-[18px] w-auto" role="img" aria-label="Replicate">
        <path d="M5 6h11v2.2H7.2V18H5V6Zm4 4h7v2.2h-4.8V18H9v-8Zm4 4h3v4h-3v-4Z" fill="currentColor" />
        <text x="20" y="16" fill="currentColor" fontSize="12.5" fontWeight="500" letterSpacing="-0.02em">
          Replicate
        </text>
      </svg>
    ),
  },
  {
    name: 'CURSOR',
    mark: (
      <svg viewBox="0 0 92 24" className="h-[18px] w-auto" role="img" aria-label="Cursor">
        <text x="2" y="16" fill="currentColor" fontSize="12.5" fontWeight="700" letterSpacing="0.06em">
          CURSOR
        </text>
      </svg>
    ),
  },
  {
    name: 'Gemini',
    mark: (
      <svg viewBox="0 0 102 24" className="h-[18px] w-auto" role="img" aria-label="Gemini">
        <text x="2" y="16.5" fill="#4f7df3" fontSize="14" fontWeight="600" letterSpacing="-0.03em">
          Gemini
        </text>
        <path d="M62 4.5 63.3 7.7 66.5 9 63.3 10.3 62 13.5 60.7 10.3 57.5 9 60.7 7.7Z" fill="#4f7df3" />
      </svg>
    ),
  },
  {
    name: 'GitHub',
    mark: (
      <svg viewBox="0 0 90 24" className="h-[18px] w-auto" role="img" aria-label="GitHub">
        <text x="2" y="16.5" fill="currentColor" fontSize="14.5" fontWeight="700" letterSpacing="-0.04em">
          GitHub
        </text>
      </svg>
    ),
  },
  {
    name: 'Grok',
    mark: (
      <svg viewBox="0 0 88 24" className="h-[18px] w-auto" role="img" aria-label="Grok">
        <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="11" cy="12" r="6" />
          <line x1="6" y1="17" x2="17" y2="6" />
        </g>
        <text x="22" y="16" fill="currentColor" fontSize="13.5" fontWeight="600" letterSpacing="-0.02em">
          Grok
        </text>
      </svg>
    ),
  },
  {
    name: 'Google',
    mark: (
      <svg viewBox="0 0 92 24" className="h-[18px] w-auto" role="img" aria-label="Google">
        <text x="2" y="16.5" fontSize="14" fontWeight="600" letterSpacing="-0.02em">
          <tspan fill="#4285F4">G</tspan>
          <tspan fill="#EA4335">o</tspan>
          <tspan fill="#FBBC05">o</tspan>
          <tspan fill="#4285F4">g</tspan>
          <tspan fill="#34A853">l</tspan>
          <tspan fill="#EA4335">e</tspan>
        </text>
      </svg>
    ),
  },
  {
    name: 'Suno',
    mark: (
      <svg viewBox="0 0 86 24" className="h-[18px] w-auto" role="img" aria-label="Suno">
        <circle cx="9" cy="14.5" r="3.5" fill="currentColor" />
        <circle cx="14" cy="9.5" r="3.5" fill="currentColor" />
        <text x="22" y="16" fill="currentColor" fontSize="13.5" fontWeight="700" letterSpacing="-0.03em">
          Suno
        </text>
      </svg>
    ),
  },
  {
    name: 'Resend',
    mark: (
      <svg viewBox="0 0 94 24" className="h-[18px] w-auto" role="img" aria-label="Resend">
        <text x="2" y="16" fill="currentColor" fontSize="13.5" fontWeight="600" letterSpacing="-0.03em">
          Resend
        </text>
      </svg>
    ),
  },
  {
    name: 'YouTube',
    mark: (
      <svg viewBox="0 0 112 24" className="h-[18px] w-auto" role="img" aria-label="YouTube">
        <rect x="2" y="5" width="18" height="13" rx="3.5" fill="#FF0000" />
        <polygon points="9.5,8.5 14.5,11.5 9.5,14.5" fill="#FFFFFF" />
        <text x="24" y="16" fill="currentColor" fontSize="13.5" fontWeight="700" letterSpacing="-0.04em">
          YouTube
        </text>
      </svg>
    ),
  },
  {
    name: 'perplexity',
    mark: (
      <svg viewBox="0 0 114 24" className="h-[18px] w-auto" role="img" aria-label="Perplexity">
        <g stroke="#20808d" strokeWidth="1.4" fill="none">
          <rect x="5" y="6" width="10" height="11" />
          <line x1="10" y1="4" x2="10" y2="19" />
          <line x1="4" y1="11.5" x2="16" y2="11.5" />
        </g>
        <text x="20" y="15.5" fill="currentColor" fontSize="12" fontWeight="500" letterSpacing="-0.02em">
          perplexity
        </text>
      </svg>
    ),
  },
];

type ResizeDir = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e';

const MIN_FRAME_HEIGHT = 168;
const MAX_FRAME_HEIGHT = 440;
const KEYBOARD_STEP = 24;

export function DesignPhilosophyFrame() {
  const { isLightMode } = useTheme();
  const shellRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState<{ width: number | null; height: number | null }>({
    width: null,
    height: null,
  });
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(null);
  const [activeDir, setActiveDir] = useState<ResizeDir | null>(null);

  const dragStateRef = useRef<{
    dir: ResizeDir;
    pointerX: number;
    pointerY: number;
    startWidth: number;
    startHeight: number;
    minWidth: number;
    maxWidth: number;
  } | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const updateMeasurement = () => {
      const rect = frame.getBoundingClientRect();
      setMeasured({ width: Math.round(rect.width), height: Math.round(rect.height) });
    };

    updateMeasurement();
    const observer = new ResizeObserver(updateMeasurement);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const hasCustomSize = size.width !== null || size.height !== null;
  const isResizing = activeDir !== null;
  const effectiveWidth = size.width ?? measured?.width ?? 1240;
  const isCompact = effectiveWidth < 800;
  const isNarrow = effectiveWidth < 540;

  const resetSize = () => {
    setSize({ width: null, height: null });
    setActiveDir(null);
  };

  const beginResize = (dir: ResizeDir) => (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const frame = frameRef.current;
    const shell = shellRef.current;
    if (!frame || !shell) return;

    const frameRect = frame.getBoundingClientRect();
    const shellRect = shell.getBoundingClientRect();
    const maxWidth = Math.max(320, Math.floor(shellRect.width));
    const minWidth = Math.min(440, maxWidth);

    event.currentTarget.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      dir,
      pointerX: event.clientX,
      pointerY: event.clientY,
      startWidth: Math.round(frameRect.width),
      startHeight: Math.round(frameRect.height),
      minWidth,
      maxWidth,
    };
    setActiveDir(dir);
  };

  const handleResizeMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    const dx = event.clientX - drag.pointerX;
    const dy = event.clientY - drag.pointerY;
    const updatesHorizontal = drag.dir.includes('e') || drag.dir.includes('w');
    const updatesVertical = drag.dir.includes('n') || drag.dir.includes('s');

    setSize((prev) => {
      let nextWidth = prev.width;
      let nextHeight = prev.height;

      if (updatesHorizontal) {
        const deltaW = drag.dir.includes('e') ? dx * 2 : -dx * 2;
        nextWidth = Math.max(
          drag.minWidth,
          Math.min(drag.maxWidth, Math.round(drag.startWidth + deltaW))
        );
      }

      if (updatesVertical) {
        const deltaH = drag.dir.includes('s') ? dy : -dy;
        nextHeight = Math.max(
          MIN_FRAME_HEIGHT,
          Math.min(MAX_FRAME_HEIGHT, Math.round(drag.startHeight + deltaH))
        );
      }

      return { width: nextWidth, height: nextHeight };
    });
  };

  const finishResize = () => {
    dragStateRef.current = null;
    setActiveDir(null);
  };

  const handleCornerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      resetSize();
      return;
    }

    const frame = frameRef.current;
    const shell = shellRef.current;
    if (!frame || !shell) return;

    const maxWidth = Math.max(320, Math.floor(shell.getBoundingClientRect().width));
    const minWidth = Math.min(440, maxWidth);
    const currentWidth = Math.round(frame.getBoundingClientRect().width);
    const currentHeight = Math.round(frame.getBoundingClientRect().height);

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const sign = event.key === 'ArrowRight' ? 1 : -1;
      const nextWidth = Math.max(
        minWidth,
        Math.min(maxWidth, currentWidth + sign * KEYBOARD_STEP * 2)
      );
      setSize((prev) => ({ ...prev, width: nextWidth }));
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const sign = event.key === 'ArrowDown' ? 1 : -1;
      const nextHeight = Math.max(
        MIN_FRAME_HEIGHT,
        Math.min(MAX_FRAME_HEIGHT, currentHeight + sign * KEYBOARD_STEP)
      );
      setSize((prev) => ({ ...prev, height: nextHeight }));
    }
  };

  const cornerHandlers: {
    dir: 'nw' | 'ne' | 'sw' | 'se';
    className: string;
    label: string;
  }[] = [
    { dir: 'nw', className: 'philosophy-corner philosophy-corner-tl', label: 'Resize top-left corner' },
    { dir: 'ne', className: 'philosophy-corner philosophy-corner-tr', label: 'Resize top-right corner' },
    { dir: 'sw', className: 'philosophy-corner philosophy-corner-bl', label: 'Resize bottom-left corner' },
    { dir: 'se', className: 'philosophy-corner philosophy-corner-br', label: 'Resize bottom-right corner' },
  ];

  const edgeHandlers: { dir: 'n' | 's' | 'w' | 'e'; className: string }[] = [
    { dir: 'n', className: 'philosophy-edge philosophy-edge-n' },
    { dir: 's', className: 'philosophy-edge philosophy-edge-s' },
    { dir: 'w', className: 'philosophy-edge philosophy-edge-w' },
    { dir: 'e', className: 'philosophy-edge philosophy-edge-e' },
  ];

  return (
    <div className="philosophy-band" aria-label="Design philosophy and trusted organizations">
      <div className="philosophy-shell" ref={shellRef}>
        <div
          ref={frameRef}
          className={`philosophy-frame ${isResizing ? 'is-resizing' : ''} ${
            isCompact ? 'is-compact' : ''
          } ${isNarrow ? 'is-narrow' : ''}`}
          style={{
            width: size.width !== null ? `${size.width}px` : undefined,
            minHeight: size.height !== null ? `${size.height}px` : undefined,
            transition: isResizing
              ? 'none'
              : 'width 0.3s cubic-bezier(0.22, 1, 0.36, 1), min-height 0.3s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease, box-shadow 0.25s ease',
          }}
          role="region"
          aria-roledescription="Resizable design frame"
        >
          {edgeHandlers.map(({ dir, className }) => (
            <div
              key={dir}
              className={className}
              aria-hidden="true"
              onPointerDown={beginResize(dir)}
              onPointerMove={handleResizeMove}
              onPointerUp={finishResize}
              onPointerCancel={finishResize}
              onDoubleClick={resetSize}
            />
          ))}

          {cornerHandlers.map(({ dir, className, label }) => (
            <button
              key={dir}
              type="button"
              className={className}
              aria-label={`${label}. Use arrow keys to resize or Enter to reset.`}
              title="Drag corner to resize frame width & height · Double-click to reset"
              onPointerDown={beginResize(dir)}
              onPointerMove={handleResizeMove}
              onPointerUp={finishResize}
              onPointerCancel={finishResize}
              onDoubleClick={resetSize}
              onKeyDown={handleCornerKeyDown}
            />
          ))}

          <div className="philosophy-grid" aria-hidden="true" />

          <div className="philosophy-columns">
            <div className="philosophy-content">
              <p className="philosophy-kicker">I believe</p>
              <blockquote className="philosophy-quote">
                <strong className="font-semibold">“Design should be</strong>{' '}
                <span className="philosophy-light">easy to understand</span>{' '}
                <strong className="font-semibold">because</strong>{' '}
                <span className="philosophy-light">simple ideas</span>{' '}
                <strong className="font-semibold">are quicker to grasp...”</strong>
              </blockquote>
            </div>

            <div className="philosophy-orgs">
              <p className="philosophy-orgs-title">
                Trusted by organisations all over the world
              </p>
              <div className="philosophy-logos-grid" aria-label="Organizations">
                {TRUSTED_ORG_LOGOS.map((brand) => (
                  <div key={brand.name} className="philosophy-logo-item">
                    {brand.mark}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {(isResizing || hasCustomSize) && measured && (
            <div
              className={`philosophy-size-meta ${isLightMode ? 'is-light' : ''}`}
              aria-live="polite"
            >
              <span>
                {measured.width} × {measured.height}
              </span>
              {hasCustomSize && (
                <button
                  type="button"
                  onClick={resetSize}
                  className="philosophy-reset-link"
                  aria-label="Reset frame size"
                >
                  <RotateCcw size={10} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
