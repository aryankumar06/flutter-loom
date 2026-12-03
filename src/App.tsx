import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ArrowRight, ArrowUpRight, Moon, MousePointer2, Star, Sun } from 'lucide-react';
import { BorderBeam } from 'border-beam';
import { SilkBlendBackdrop } from '@/components/SilkBlendBackdrop';
import { PhoneScrollHero } from '@/components/ui/phone-scroll-hero';
import { MobileFlutterScreen } from '@/components/MobileFlutterScreen';

const GITHUB_REPO_URL = 'https://github.com/aryankumar06/flutter-loom';
const HANDLE_PADDING = 5;
const HANDLE_SIZE = 42;
const DIVE_THRESHOLD = 0.84;

const AgentationOverlay = import.meta.env.DEV
  ? lazy(() => import('agentation').then((mod) => ({ default: mod.Agentation })))
  : null;

function App() {
  const [isLightMode, setIsLightMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasProgress, setHasProgress] = useState(false);
  const [isDiving, setIsDiving] = useState(false);
  const [sliderValue, setSliderValue] = useState(0);

  const swipeTrackRef = useRef<HTMLDivElement>(null);
  const swipeFillRef = useRef<HTMLDivElement>(null);
  const swipeHandleRef = useRef<HTMLButtonElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const trackMetricsRef = useRef({ left: 0, width: 352, travel: 300 });
  const rafRef = useRef<number | null>(null);
  const pendingProgressRef = useRef<number | null>(null);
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

  return (
    <div className={`site-shell ${isLightMode ? 'light-mode' : ''}`}>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Flutter Loom by Aryan Kumar">
          <span>Flutter Loom</span>
          <span className="wordmark-by">By ARYAN KUMAR</span>
        </a>
        <nav className="topnav" aria-label="Main navigation">
          <a href="#components">Components</a>
          <a href="#community">Community</a>
          <a href="#contributions">Contributions</a>
          <a href="#about">About</a>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-external"
          >
            GitHub <ArrowUpRight size={13} strokeWidth={1.7} />
          </a>
        </nav>
        <div className="header-actions">
          <button
            className={`theme-switch ${isLightMode ? 'is-light' : ''}`}
            type="button"
            aria-pressed={isLightMode}
            aria-label={isLightMode ? 'Switch to ocean theme' : 'Switch to light theme'}
            onClick={() => setIsLightMode((current) => !current)}
          >
            <span className="theme-switch-track">
              <span className="theme-switch-knob">
                {isLightMode ? (
                  <Sun size={12} strokeWidth={1.8} />
                ) : (
                  <Moon size={12} strokeWidth={1.8} />
                )}
              </span>
            </span>
            <span className="theme-switch-label">{isLightMode ? 'Light' : 'Ocean'}</span>
          </button>
          <BorderBeam
            size="sm"
            colorVariant="ocean"
            theme={isLightMode ? 'light' : 'dark'}
            strength={0.65}
            borderRadius={999}
            className="star-beam"
          >
            <a
              className="star-link"
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Star Flutter Loom on GitHub"
            >
              <Star size={12} strokeWidth={1.8} />
              <span>Star us</span>
            </a>
          </BorderBeam>
        </div>
      </header>

      <main id="top">
        <section className={`hero ${isDiving ? 'hero-is-diving' : ''}`}>
          <SilkBlendBackdrop isLightMode={isLightMode} />

          <div className="hero-content">
            <h1>
              Flutter UI,
              <span className="headline-emphasis">woven with precision.</span>
            </h1>
            <p className="hero-copy">
              Material 3 widget patterns and AI build prompts by Aryan Kumar. Open the repository on
              GitHub to browse the Dart source.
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
                  aria-label="Swipe right to scroll to components"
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

        <div id="components" ref={showcaseRef} className="bg-[var(--paper)]">
          <PhoneScrollHero
            className="h-[54rem] md:h-[68rem]"
            titleComponent={
              <>
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
                  Flutter Loom · Mobile Surface
                </p>
                <h2
                  className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-5xl"
                  style={{ fontFamily: "'Outfit', 'DM Sans', sans-serif" }}
                >
                  Material 3 screens,
                  <br />
                  <span className="mt-1 block text-4xl font-bold leading-none tracking-tight text-[#083da9] md:text-[5rem]">
                    in your pocket
                  </span>
                </h2>
              </>
            }
          >
            <MobileFlutterScreen />
          </PhoneScrollHero>
        </div>
      </main>

      {AgentationOverlay ? (
        <Suspense fallback={null}>
          <AgentationOverlay />
        </Suspense>
      ) : null}
    </div>
  );
}

export default App;
