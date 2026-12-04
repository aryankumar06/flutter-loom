"use client";

import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ArrowRight, MousePointer2 } from 'lucide-react';
import { SilkBlendBackdrop } from '@/components/SilkBlendBackdrop';
import { DesignPhilosophyFrame } from '@/components/common/DesignPhilosophyFrame';
import { CopyCode } from '@/components/ui/copy-code-button';
import { useTheme } from '@/components/providers/ThemeProvider';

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

  const swipeTrackRef = useRef<HTMLDivElement>(null);
  const swipeFillRef = useRef<HTMLDivElement>(null);
  const swipeHandleRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef(0);
  const trackMetricsRef = useRef({ left: 0, width: 352, travel: 300 });
  const rafRef = useRef<number | null>(null);
  const pendingProgressRef = useRef<number | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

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
      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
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
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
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

    navTimerRef.current = window.setTimeout(() => {
      router.push('/explore');
    }, 260);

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

  return (
    <main id="top">
      <section className={`hero ${isDiving ? 'hero-is-diving' : ''}`}>
        <SilkBlendBackdrop isLightMode={isLightMode} />

        <div className="hero-content">
          <div className="mb-4 flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center rounded-full border border-gray-300/90 bg-white py-0.5 pl-1 pr-2.5 text-[11px] text-[#0d1726] shadow-sm">
              <div className="flex items-center">
                <img
                  className="h-[22px] w-[22px] rounded-full border-[1.5px] border-white object-cover"
                  src="https://cdn.21st.dev/assets/mirror/b9/b99202059df46f381f29b4cdfd053e23e6c1f7df2e35439557ede29093194cd7.jpg"
                  alt="userImage1"
                />
                <img
                  className="-ml-1.5 h-[22px] w-[22px] rounded-full border-[1.5px] border-white object-cover"
                  src="https://cdn.21st.dev/assets/mirror/2b/2b8473b7e84d17c8afbcf48c76952205410f895cad557bf6fc34fe4ff27a647f.jpg"
                  alt="userImage2"
                />
                <img
                  className="-ml-1.5 h-[22px] w-[22px] rounded-full border-[1.5px] border-white object-cover"
                  src="https://cdn.21st.dev/assets/mirror/1c/1c277571419c3aad2cbd02e10455778570c18b5aa613eab13596d63412b54d1e.jpg"
                  alt="userImage3"
                />
              </div>
              <p className="mb-0 ml-1.5 font-medium text-[#0d1726]">
                Trusted by 10,000+ people
              </p>
            </div>
          </div>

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
                aria-label="Swipe right to open components page"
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

          <div className="mx-auto mt-5 max-w-[420px] text-left">
            <CopyCode
              variant="pill"
              command="dart pub global activate flutter_loom_cli"
              className={
                isLightMode
                  ? 'border-[#083da9]/20 bg-white/95 text-[#0d1726] shadow-sm'
                  : 'border-white/20 bg-[#070d19]/75 text-white backdrop-blur-md [&_button]:border-white/20 [&_button]:bg-white/10 [&_button]:text-white [&_code]:text-white'
              }
            />
          </div>
        </div>

        <DesignPhilosophyFrame />
      </section>
    </main>
  );
}
