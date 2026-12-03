"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ArrowRight, ArrowUpRight, MousePointer2, Search } from 'lucide-react';
import { SilkBlendBackdrop } from '@/components/SilkBlendBackdrop';
import { PhoneScrollHero } from '@/components/ui/phone-scroll-hero';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { GalleryEmptyState } from '@/components/gallery/GalleryEmptyState';
import { ComponentCard } from '@/components/gallery/ComponentCard';
import { useTheme } from '@/components/providers/ThemeProvider';
import { componentCategories } from '@/lib/registry/categories';
import { getAllComponents, getFeaturedComponents } from '@/lib/registry';
import { siteConfig } from '@/lib/config/site';

const HANDLE_PADDING = 5;
const HANDLE_SIZE = 42;
const DIVE_THRESHOLD = 0.84;

export function HomeClient() {
  const router = useRouter();
  const { isLightMode } = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [hasProgress, setHasProgress] = useState(false);
  const [isDiving, setIsDiving] = useState(false);
  const [sliderValue, setSliderValue] = useState(0);
  const [quickSearch, setQuickSearch] = useState('');

  const swipeTrackRef = useRef<HTMLDivElement>(null);
  const swipeFillRef = useRef<HTMLDivElement>(null);
  const swipeHandleRef = useRef<HTMLButtonElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const trackMetricsRef = useRef({ left: 0, width: 352, travel: 300 });
  const rafRef = useRef<number | null>(null);
  const pendingProgressRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const allComponents = getAllComponents();
  const featuredComponents = getFeaturedComponents();

  const applySwipeVisual = useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    progressRef.current = clamped;
    const { travel } = trackMetricsRef.current;

    if (swipeHandleRef.current) {
      swipeHandleRef.current.style.transform = `translate3d(${clamped * travel}px, 0, 0)`;
      swipeHandleRef.current.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
    }
    if (swipeFillRef.current) {
      swipeFillRef.current.style.transform = `scaleX(${clamped})`;
    }
  }, []);

  const syncTrackMetrics = useCallback(() => {
    const track = swipeTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const width = rect.width || 352;
    const travel = Math.max(0, width - HANDLE_SIZE - HANDLE_PADDING * 2);
    trackMetricsRef.current = { left: rect.left, width, travel };
    applySwipeVisual(progressRef.current);
  }, [applySwipeVisual]);

  useEffect(() => {
    syncTrackMetrics();
    const track = swipeTrackRef.current;
    if (!track) return;

    const observer = new ResizeObserver(syncTrackMetrics);
    observer.observe(track);
    window.addEventListener('resize', syncTrackMetrics);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncTrackMetrics);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, [syncTrackMetrics]);

  const scheduleVisualUpdate = (nextProgress: number) => {
    pendingProgressRef.current = nextProgress;
    if (rafRef.current !== null) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (pendingProgressRef.current === null) return;
      const p = pendingProgressRef.current;
      applySwipeVisual(p);
      setHasProgress(p > 0.08);
    });
  };

  const triggerDive = () => {
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    applySwipeVisual(1);
    setSliderValue(100);
    setHasProgress(true);
    setIsDiving(true);
    if (navigator.vibrate) navigator.vibrate(12);

    showcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    resetTimerRef.current = window.setTimeout(() => {
      setIsDiving(false);
      setHasProgress(false);
      setSliderValue(0);
      applySwipeVisual(0);
    }, 1150);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (isDiving) return;
    syncTrackMetrics();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const { left, travel } = trackMetricsRef.current;
    const raw = (event.clientX - left - HANDLE_PADDING - HANDLE_SIZE / 2) / Math.max(1, travel);
    scheduleVisualUpdate(Math.max(0, Math.min(1, raw)));
  };

  const finishDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      if (pendingProgressRef.current !== null) {
        applySwipeVisual(pendingProgressRef.current);
        pendingProgressRef.current = null;
      }
    }

    if (progressRef.current >= DIVE_THRESHOLD) {
      triggerDive();
    } else {
      setHasProgress(false);
      setSliderValue(0);
      applySwipeVisual(0);
    }
  };

  const handleSwipeKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      triggerDive();
    }
  };

  const handleQuickSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = quickSearch.trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  return (
    <main id="top">
      {/* Preserved Hero Section with updated Phase 1 headline & subheadline */}
      <section className={`hero ${isDiving ? 'hero-is-diving' : ''}`}>
        <SilkBlendBackdrop isLightMode={isLightMode} />

        <div className="hero-content">
          <h1>
            Beautiful Flutter components.
            <span className="headline-emphasis">Built by developers.</span>
          </h1>
          <p className="hero-copy">
            Discover, explore, and build with open-source Flutter components. Customizable Dart code
            and agent prompts ready for your next project.
          </p>
          <div className="dive-wrap">
            <div
              className={`swipe-track ${isDragging ? 'is-dragging' : ''} ${
                hasProgress ? 'has-progress' : ''
              } ${isDiving ? 'is-complete' : ''}`}
              ref={swipeTrackRef}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={() => {
                setIsDragging(false);
                setHasProgress(false);
                setSliderValue(0);
                applySwipeVisual(0);
              }}
            >
              <div className="swipe-progress" ref={swipeFillRef} />
              <span className="swipe-label">
                {isDiving ? 'Opening components' : "Let's dive into the ocean"}
              </span>
              <button
                ref={swipeHandleRef}
                className="swipe-handle"
                type="button"
                role="slider"
                aria-label="Swipe right to scroll to mobile preview"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={sliderValue}
                onKeyDown={handleSwipeKeyDown}
                onPointerDown={handlePointerDown}
              >
                <ArrowRight size={17} strokeWidth={1.7} />
              </button>
            </div>
            <span className="swipe-hint">
              <MousePointer2 size={12} strokeWidth={1.7} /> Drag handle right to explore
            </span>
          </div>
        </div>
      </section>

      {/* Preserved PhoneScrollHero with the cropped mobile UI screen image inside */}
      <div id="components" ref={showcaseRef} className="bg-[var(--paper)]">
        <PhoneScrollHero
          className="h-[54rem] md:h-[68rem]"
          titleComponent={
            <>
              <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
                Flutter Loom · Mobile Surface
              </p>
              <h2 className="hero-outfit-sub mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
                Material 3 screens,
                <br />
                <span className="mt-1 block text-4xl font-bold leading-none tracking-tight text-[#083da9] md:text-[5rem]">
                  in your pocket
                </span>
              </h2>
            </>
          }
        >
          <img
            src="/images/mobile-ui-screen.jpg"
            alt="Flutter Loom mobile analytics interface preview"
            className="h-full w-full object-cover object-top"
          />
        </PhoneScrollHero>
      </div>

      {/* Discovery, Categories & Empty Registry Foundation */}
      <section className="home-foundation-band">
        <div className="home-foundation-inner space-y-16">
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                  Component Gallery
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  Explore the component registry
                </h2>
              </div>

              <form onSubmit={handleQuickSearch} className="flex w-full max-w-md gap-2">
                <label className="flex flex-1 items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm">
                  <Search size={15} className="text-muted-foreground" />
                  <span className="sr-only">Search Flutter components</span>
                  <input
                    type="search"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="Search components or categories..."
                    className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  />
                </label>
                <button type="submit" className="empty-state-primary shrink-0">
                  Explore
                </button>
              </form>
            </div>

            {allComponents.length === 0 ? (
              <GalleryEmptyState variant="empty-registry" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(featuredComponents.length > 0 ? featuredComponents : allComponents).map(
                  (component) => (
                    <ComponentCard key={component.slug} component={component} />
                  )
                )}
              </div>
            )}
          </div>

          <div id="categories" className="space-y-5 border-t border-border pt-12">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                  Categories
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  Organized by interaction and surface
                </h2>
              </div>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#083da9] hover:underline"
              >
                Open Explorer <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {componentCategories.map((category) => (
                <Link
                  key={category.id}
                  href={`/explore?category=${category.id}`}
                  className="rounded-lg border border-border bg-background p-4 transition-colors hover:border-[#083da9]/50"
                >
                  <div className="flex items-center gap-2 text-foreground">
                    <CategoryIcon name={category.iconName} size={15} />
                    <span className="text-sm font-medium">{category.name}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-lg border border-border bg-background p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                Open Source
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                Contribute the first Flutter components
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Review the metadata schema and submission guide to publish reusable Dart widgets via
                GitHub pull requests.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link href="/contribute" className="empty-state-primary">
                Contribution guide
              </Link>
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="empty-state-btn"
              >
                GitHub <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
