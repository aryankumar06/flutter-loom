"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { GripHorizontal, RotateCcw } from 'lucide-react';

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

const MAX_DRAG_X = 120;
const MAX_DRAG_Y = 56;

export function DesignPhilosophyFrame() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [activeOrg, setActiveOrg] = useState<string | null>(null);
  const dragOriginRef = useRef({ pointerX: 0, pointerY: 0, startX: 0, startY: 0 });

  const hasMoved = offset.x !== 0 || offset.y !== 0;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button')) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: offset.x,
      startY: offset.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = event.clientX - dragOriginRef.current.pointerX;
    const dy = event.clientY - dragOriginRef.current.pointerY;
    const nextX = Math.max(-MAX_DRAG_X, Math.min(MAX_DRAG_X, Math.round(dragOriginRef.current.startX + dx)));
    const nextY = Math.max(-MAX_DRAG_Y, Math.min(MAX_DRAG_Y, Math.round(dragOriginRef.current.startY + dy)));
    setOffset({ x: nextX, y: nextY });
  };

  const finishDrag = () => {
    if (isDragging) {
      setIsDragging(false);
    }
  };

  const resetPosition = () => {
    setOffset({ x: 0, y: 0 });
    setActiveOrg(null);
  };

  return (
    <div className="philosophy-band" aria-label="Design philosophy and trusted organizations">
      <div className="philosophy-shell">
        <div
          className={`philosophy-frame ${isDragging ? 'is-dragging' : ''}`}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
            transition: isDragging
              ? 'none'
              : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onDoubleClick={resetPosition}
          role="region"
          aria-roledescription="Draggable design frame"
        >
          <span className="philosophy-corner philosophy-corner-tl" aria-hidden="true" />
          <span className="philosophy-corner philosophy-corner-tr" aria-hidden="true" />
          <span className="philosophy-corner philosophy-corner-bl" aria-hidden="true" />
          <span className="philosophy-corner philosophy-corner-br" aria-hidden="true" />

          <div className="philosophy-grid" aria-hidden="true" />

          <div className="philosophy-hud">
            <span className="inline-flex items-center gap-1.5">
              <GripHorizontal size={12} />
              <span>
                {isDragging
                  ? `x: ${offset.x}, y: ${offset.y}`
                  : activeOrg
                    ? activeOrg
                    : 'Drag frame'}
              </span>
            </span>
            {hasMoved && (
              <button
                type="button"
                onClick={resetPosition}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-[#083da9] transition-colors hover:bg-[#083da9]/10"
                aria-label="Reset frame position"
              >
                <RotateCcw size={10} />
                <span>Reset</span>
              </button>
            )}
          </div>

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
                  <button
                    key={brand.name}
                    type="button"
                    onMouseEnter={() => setActiveOrg(brand.name)}
                    onMouseLeave={() => setActiveOrg(null)}
                    onClick={() =>
                      setActiveOrg((current) => (current === brand.name ? null : brand.name))
                    }
                    className={`philosophy-logo-item ${
                      activeOrg === brand.name ? 'opacity-100 scale-[1.04]' : ''
                    }`}
                  >
                    {brand.mark}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
