import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Moon,
  MousePointer2,
  MoveRight,
  Search,
  Star,
  Sun,
} from 'lucide-react';
import { BorderBeam } from 'border-beam';
import { ComponentPreview } from './components/ComponentPreviews';
import { SilkBlendBackdrop } from './components/SilkBlendBackdrop';
import { components } from './data/components';

const GITHUB_REPO_URL = 'https://github.com/aryankumar06/flutter-loom';

const HANDLE_PADDING = 5;
const HANDLE_SIZE = 42;
const DIVE_THRESHOLD = 0.85;

function copyTextFallback(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let success = false;
  try {
    success = document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
  return success;
}

function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightMode, setIsLightMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [trackWidth, setTrackWidth] = useState(348);
  const [isDragging, setIsDragging] = useState(false);
  const [isDiving, setIsDiving] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [query, setQuery] = useState('');
  const swipeRef = useRef<HTMLDivElement>(null);
  const collectionRef = useRef<HTMLElement>(null);
  const diveTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const activeComponent = components[activeIndex];
  const filteredComponents = components.filter((component) => {
    const searchableText = [component.title, component.description, ...component.tags]
      .join(' ')
      .toLowerCase();
    return searchableText.includes(query.trim().toLowerCase());
  });

  useEffect(() => {
    const track = swipeRef.current;
    if (!track) return;

    const updateTrackWidth = () => {
      setTrackWidth(track.clientWidth || 348);
    };
    updateTrackWidth();

    const observer = new ResizeObserver(updateTrackWidth);
    observer.observe(track);
    return () => {
      observer.disconnect();
      if (diveTimerRef.current) window.clearTimeout(diveTimerRef.current);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const maxHandleTravel = Math.max(0, trackWidth - HANDLE_SIZE - HANDLE_PADDING * 2);

  const scrollToCollection = () => {
    collectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const triggerDive = () => {
    if (diveTimerRef.current) window.clearTimeout(diveTimerRef.current);
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);

    setProgress(1);
    setIsDiving(true);
    if (navigator.vibrate) navigator.vibrate(12);

    diveTimerRef.current = window.setTimeout(scrollToCollection, 440);
    resetTimerRef.current = window.setTimeout(() => {
      setIsDiving(false);
      setProgress(0);
    }, 1150);
  };

  const updateProgress = (clientX: number) => {
    const track = swipeRef.current;
    if (!track) return;
    const bounds = track.getBoundingClientRect();
    const travel = Math.max(1, bounds.width - HANDLE_SIZE - HANDLE_PADDING * 2);
    const nextProgress = (clientX - bounds.left - HANDLE_PADDING - HANDLE_SIZE / 2) / travel;
    setProgress(Math.max(0, Math.min(1, nextProgress)));
  };

  const completeDive = () => {
    if (progress < DIVE_THRESHOLD) {
      setProgress(0);
      return;
    }
    triggerDive();
  };

  const handleSwipeMove = (event: PointerEvent<HTMLDivElement>) => {
    if (isDragging) updateProgress(event.clientX);
  };

  const handleSwipeKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      triggerDive();
    }
  };

  const handleCopy = async () => {
    setCopyFailed(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(activeComponent.prompt);
      } else if (!copyTextFallback(activeComponent.prompt)) {
        throw new Error('Clipboard unavailable');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      if (copyTextFallback(activeComponent.prompt)) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
        return;
      }
      setCopyFailed(true);
      window.setTimeout(() => setCopyFailed(false), 3200);
    }
  };

  const selectComponent = (index: number) => {
    setActiveIndex(index);
    setShowCode(false);
    setCopied(false);
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    const normalizedQuery = value.trim().toLowerCase();
    if (!normalizedQuery) return;

    const firstMatch = components.findIndex((component) => {
      const searchableText = [component.title, component.description, ...component.tags]
        .join(' ')
        .toLowerCase();
      return searchableText.includes(normalizedQuery);
    });
    if (firstMatch >= 0) selectComponent(firstMatch);
  };

  return (
    <div className={`site-shell ${isLightMode ? 'light-mode' : ''}`}>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Flutter Loom home">
          Flutter Loom
        </a>
        <nav className="topnav" aria-label="Main navigation">
          <a href="#collection">Collection</a>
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
            <p className="hero-kicker">BY ARYAN KUMAR</p>
            <h1>
              Flutter UI,
              <span className="headline-emphasis">woven with precision.</span>
            </h1>
            <p className="hero-copy">
              Interactive Material 3 screens you can test directly in the browser. Inspect the Dart
              widget code or copy the prompt for your own Flutter app.
            </p>
            <div className="dive-wrap">
              <div
                className={`swipe-track ${isDragging ? 'is-dragging' : ''} ${
                  progress > 0.1 ? 'has-progress' : ''
                }`}
                ref={swipeRef}
                onPointerMove={handleSwipeMove}
                onPointerUp={() => {
                  if (!isDragging) return;
                  setIsDragging(false);
                  completeDive();
                }}
                onPointerCancel={() => {
                  setIsDragging(false);
                  setProgress(0);
                }}
              >
                <div className="swipe-progress" style={{ width: `${progress * 100}%` }} />
                <span className="swipe-label">
                  {isDiving ? 'Opening components' : "Let's dive into the ocean"}
                </span>
                <button
                  className="swipe-handle"
                  type="button"
                  role="slider"
                  aria-label="Swipe right to open the component list"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                  style={{ transform: `translateX(${progress * maxHandleTravel}px)` }}
                  onKeyDown={handleSwipeKeyDown}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setIsDragging(true);
                  }}
                >
                  <ArrowRight size={17} strokeWidth={1.7} />
                </button>
              </div>
              <span className="swipe-hint">
                <MousePointer2 size={12} strokeWidth={1.7} /> Drag handle right to scroll
              </span>
            </div>
          </div>

          <a className="hero-scroll-cue" href="#collection" aria-label="Scroll to collection">
            <ArrowDown size={15} strokeWidth={1.6} />
          </a>
        </section>

        <section className="collection-section" id="collection" ref={collectionRef}>
          <div className="section-intro">
            <div>
              <p className="section-kicker">Components</p>
              <h2>
                Test the screens,{' '}
                <span className="headline-emphasis-dark">copy the Dart code.</span>
              </h2>
            </div>
            <p className="section-intro-copy">
              Click controls inside any preview to check tab switching, range filters, and form
              validation. Click See code to read the Material 3 widget code.
            </p>
          </div>

          <div className="collection-toolbar">
            <label className="collection-search">
              <Search size={16} strokeWidth={1.6} />
              <span className="sr-only">Search screens</span>
              <input
                type="search"
                value={query}
                placeholder="Search screens"
                onChange={(event) => handleSearchChange(event.target.value)}
              />
            </label>
            <p className="search-summary">
              {filteredComponents.length.toString().padStart(2, '0')} /{' '}
              {components.length.toString().padStart(2, '0')} {query ? 'matches' : 'screens'}
            </p>
          </div>

          <div className="lab-layout">
            <aside className="component-index" aria-label="Component collection">
              <div className="index-heading">
                <span>Index</span>
                <span>
                  {filteredComponents.length.toString().padStart(2, '0')}{' '}
                  {query ? 'matches' : 'screens'}
                </span>
              </div>
              <div className="index-list">
                {filteredComponents.length > 0 ? (
                  filteredComponents.map((component) => {
                    const componentIndex = components.indexOf(component);
                    return (
                      <button
                        className={`index-item ${activeIndex === componentIndex ? 'is-active' : ''}`}
                        key={component.number}
                        type="button"
                        onClick={() => selectComponent(componentIndex)}
                      >
                        <span className="index-number">{component.number}</span>
                        <span className="index-title">{component.title}</span>
                        <ArrowRight className="index-arrow" size={16} strokeWidth={1.6} />
                      </button>
                    );
                  })
                ) : (
                  <div className="index-empty">
                    <p>No matching screens.</p>
                    <button type="button" onClick={() => setQuery('')}>
                      Clear search
                    </button>
                  </div>
                )}
              </div>
            </aside>

            <div className="showcase">
              <div className="showcase-heading">
                <div>
                  <p className="showcase-kicker">
                    {showCode ? 'Source' : 'Preview'} / {activeComponent.number}
                  </p>
                  <h3>{activeComponent.title}</h3>
                </div>
                <div className="showcase-controls">
                  <span className="preview-status">
                    {showCode ? activeComponent.fileName : 'Click controls inside preview'}
                  </span>
                  <button
                    className={`icon-button ${showCode ? 'is-active' : ''}`}
                    type="button"
                    aria-label={showCode ? 'View live preview' : 'Open Dart source code'}
                    onClick={() => setShowCode(!showCode)}
                  >
                    <Code2 size={17} strokeWidth={1.7} />
                  </button>
                </div>
              </div>

              <div className={`device-stage ${showCode ? 'showing-code' : ''}`}>
                {showCode ? (
                  <div className="code-view">
                    <div className="code-toolbar">
                      <span className="code-file">{activeComponent.fileName}</span>
                      <span className="code-lang">DART · MATERIAL 3</span>
                    </div>
                    <pre>
                      <code>{activeComponent.code}</code>
                    </pre>
                  </div>
                ) : (
                  <ComponentPreview kind={activeComponent.kind} />
                )}
              </div>

              <div className="showcase-bottom">
                <div className="component-description">
                  <p>{activeComponent.description}</p>
                  <p className="component-meta">{activeComponent.tags.join(' · ')}</p>
                </div>
                <div className="showcase-actions">
                  <button
                    className="text-action"
                    type="button"
                    onClick={() => setShowCode(!showCode)}
                  >
                    <Code2 size={16} strokeWidth={1.7} /> {showCode ? 'View preview' : 'See code'}
                  </button>
                  <button className="dark-action" type="button" onClick={handleCopy}>
                    {copied ? (
                      <Check size={16} strokeWidth={1.8} />
                    ) : (
                      <Copy size={16} strokeWidth={1.7} />
                    )}
                    {copied ? 'Prompt copied' : 'Copy prompt'}
                  </button>
                </div>
              </div>
              {copyFailed && (
                <p className="copy-error">
                  Couldn’t copy automatically. Try again from a secure browser window.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="closing-section" id="about">
          <div className="closing-line" />
          <div className="closing-content">
            <p className="section-kicker">About this project</p>
            <h2>
              Open-source Flutter UI{' '}
              <span className="headline-emphasis-dark">by Aryan Kumar.</span>
            </h2>
            <p>
              Every entry pairs a live browser preview with Material 3 Dart widget code and a build
              prompt. Read the full source or star the repository on GitHub.
            </p>
            <a href="#collection" className="back-link">
              Back to components <MoveRight size={17} strokeWidth={1.6} />
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>Flutter Loom</span>
        <span>Built by Aryan Kumar</span>
        <a href="#top">
          Back to top <ChevronDown size={14} strokeWidth={1.7} className="rotate-up" />
        </a>
      </footer>
    </div>
  );
}

export default App;
