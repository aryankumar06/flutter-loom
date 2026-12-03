"use client";

import { useEffect, useRef } from 'react';

type ColorStop = {
  pos: number;
  rgb: [number, number, number];
};

type SilkBlendBackdropProps = {
  isLightMode: boolean;
};

/**
 * Exact FUNDOP DIMENSION palette oriented from deep Ink/Midnight at the upper edge
 * down through Lapis into Halo (#F7F3FF) and the light page canvas.
 */
const OCEAN_STOPS: ColorStop[] = [
  { pos: 0.0, rgb: [0, 0, 0] }, // #000000 Ink
  { pos: 0.24, rgb: [2, 0, 111] }, // #02006F Midnight
  { pos: 0.6, rgb: [8, 61, 169] }, // #083DA9 Lapis
  { pos: 0.92, rgb: [247, 243, 255] }, // #F7F3FF Halo
  { pos: 1.0, rgb: [246, 247, 245] }, // --paper seamless exit
];

const LIGHT_STOPS: ColorStop[] = [
  { pos: 0.0, rgb: [232, 241, 250] },
  { pos: 0.42, rgb: [243, 247, 252] },
  { pos: 0.82, rgb: [247, 243, 255] },
  { pos: 1.0, rgb: [251, 252, 253] },
];

const SILK_PARAMS = {
  scale: 0.68,
  softness: 0.26,
  wave: 0.12,
  distortion: 0.28,
  soften: 0.8,
  vignette: 1.0,
  grain: 1.0,
  seed: 1,
} as const;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function sampleStops(stops: ColorStop[], t: number, softness: number): [number, number, number] {
  const clamped = clamp01(t);
  for (let i = 0; i < stops.length - 1; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    if (clamped >= start.pos && clamped <= end.pos) {
      const span = Math.max(0.0001, end.pos - start.pos);
      const local = (clamped - start.pos) / span;
      // Blend linear with cosine ease proportional to Silk Blend softness (26%)
      const eased = local * local * (3 - 2 * local);
      const blend = local * (1 - softness) + eased * softness;
      return [
        start.rgb[0] + (end.rgb[0] - start.rgb[0]) * blend,
        start.rgb[1] + (end.rgb[1] - start.rgb[1]) * blend,
        start.rgb[2] + (end.rgb[2] - start.rgb[2]) * blend,
      ];
    }
  }
  return stops[stops.length - 1].rgb;
}

function createPrng(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createGrainTile(seed: number): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const ctx = tile.getContext('2d');
  if (!ctx) return tile;

  const img = ctx.createImageData(tile.width, tile.height);
  const rand = createPrng(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = Math.floor(rand() * 255);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

/**
 * Renders the FUNDOP DIMENSION Silk Blend gradient on a static backing canvas:
 * oversized softened silk-wave color field, radial upper vignette, and fine seeded film grain.
 */
export function SilkBlendBackdrop({ isLightMode }: SilkBlendBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fieldW = 360;
    const fieldH = 260;
    const fieldCanvas = document.createElement('canvas');
    fieldCanvas.width = fieldW;
    fieldCanvas.height = fieldH;
    const fieldCtx = fieldCanvas.getContext('2d');
    if (!fieldCtx) return;

    const img = fieldCtx.createImageData(fieldW, fieldH);
    const stops = isLightMode ? LIGHT_STOPS : OCEAN_STOPS;
    const { scale, softness, wave, distortion, seed } = SILK_PARAMS;
    const freq = 1.4 + scale * 2.2;

    for (let y = 0; y < fieldH; y++) {
      const ny = y / (fieldH - 1);
      for (let x = 0; x < fieldW; x++) {
        const nx = x / (fieldW - 1);

        // Smooth Silk Blend wave & distortion contour, fading down before the bottom edge
        const edgeFade = 1 - smoothstep(0.76, 0.98, ny);
        const swellA = Math.sin(nx * freq * Math.PI + ny * 2.1 + seed * 0.9);
        const swellB = Math.cos(nx * freq * 1.65 * Math.PI - ny * 1.8 + seed * 1.7);
        const crossWarp = Math.sin((nx * 0.8 + ny * 1.1) * Math.PI * 2 + swellA * distortion * 2.6);
        const offset = (swellA * 0.5 + swellB * 0.32 + crossWarp * 0.18) * wave * 0.85 * edgeFade;

        const [r, g, b] = sampleStops(stops, ny + offset, softness * 2.4);
        const idx = (y * fieldW + x) * 4;
        img.data[idx] = r;
        img.data[idx + 1] = g;
        img.data[idx + 2] = b;
        img.data[idx + 3] = 255;
      }
    }
    fieldCtx.putImageData(img, 0, 0);

    const grainTile = createGrainTile(seed);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      ctx.save();
      ctx.scale(dpr, dpr);

      // Fill solid backdrop first so oversized soften blur never bleeds transparent edges
      ctx.fillStyle = isLightMode ? '#fbfcfd' : '#000000';
      ctx.fillRect(0, 0, width, height);

      // Oversized-layer soften blur (soften: 80)
      const blurPx = Math.round(Math.min(width, height) * 0.065 * SILK_PARAMS.soften);
      const pad = blurPx * 2.5;
      ctx.save();
      ctx.filter = `blur(${blurPx}px)`;
      ctx.drawImage(fieldCanvas, -pad, -pad, width + pad * 2, height + pad * 2);
      ctx.restore();

      // FUNDOP DIMENSION radial vignette across the full ocean layer
      if (!isLightMode) {
        const cx = width * 0.5;
        const cy = height * 0.42;
        const radius = Math.max(width, height) * 0.76;
        const vignette = ctx.createRadialGradient(cx, cy, radius * 0.45, cx, cy, radius);
        vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vignette.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
        ctx.save();
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Faint deterministic bitmap film grain overlay (grain: 100)
      const pattern = ctx.createPattern(grainTile, 'repeat');
      if (pattern) {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = isLightMode ? 0.04 : 0.08;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Smooth final Halo (#F7F3FF) -> --paper transition drawn last so no edge or seam appears
      const bottomSeal = ctx.createLinearGradient(0, height * 0.62, 0, height);
      if (isLightMode) {
        bottomSeal.addColorStop(0, 'rgba(251, 252, 253, 0)');
        bottomSeal.addColorStop(0.55, 'rgba(247, 243, 255, 0.52)');
        bottomSeal.addColorStop(0.85, 'rgba(251, 252, 253, 0.92)');
        bottomSeal.addColorStop(1, 'rgba(251, 252, 253, 1)');
      } else {
        bottomSeal.addColorStop(0, 'rgba(247, 243, 255, 0)');
        bottomSeal.addColorStop(0.45, 'rgba(247, 243, 255, 0.36)');
        bottomSeal.addColorStop(0.75, 'rgba(247, 243, 255, 0.82)');
        bottomSeal.addColorStop(0.94, 'rgba(246, 247, 245, 0.98)');
        bottomSeal.addColorStop(1, 'rgba(246, 247, 245, 1)');
      }
      ctx.fillStyle = bottomSeal;
      ctx.fillRect(0, height * 0.62, width, height * 0.38);

      ctx.restore();
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [isLightMode]);

  return <canvas ref={canvasRef} className="hero-silk-canvas" aria-hidden="true" />;
}
