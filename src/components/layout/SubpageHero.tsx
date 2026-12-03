"use client";

import type { ReactNode } from 'react';
import { SilkBlendBackdrop } from '@/components/SilkBlendBackdrop';
import { useTheme } from '@/components/providers/ThemeProvider';

interface SubpageHeroProps {
  kicker: string;
  title: string;
  emphasis: string;
  description: string;
  actions?: ReactNode;
}

export function SubpageHero({
  kicker,
  title,
  emphasis,
  description,
  actions,
}: SubpageHeroProps) {
  const { isLightMode } = useTheme();

  return (
    <section className="subpage-hero">
      <SilkBlendBackdrop isLightMode={isLightMode} />
      <div className="subpage-hero-inner">
        <p className="subpage-hero-kicker">{kicker}</p>
        <h1>
          {title}
          <span className="headline-emphasis">{emphasis}</span>
        </h1>
        <p className="subpage-hero-copy">{description}</p>
        {actions ? <div className="mt-6 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </section>
  );
}
