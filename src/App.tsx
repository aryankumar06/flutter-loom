import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Moon, Star, Sun } from 'lucide-react';
import { BorderBeam } from 'border-beam';
import { SilkBlendBackdrop } from '@/components/SilkBlendBackdrop';
import { ButtonColorful } from '@/components/ui/button-colorful';

const GITHUB_REPO_URL = 'https://github.com/aryankumar06/flutter-loom';

const AgentationOverlay = import.meta.env.DEV
  ? lazy(() => import('agentation').then((mod) => ({ default: mod.Agentation })))
  : null;

function App() {
  const [isLightMode, setIsLightMode] = useState(false);

  const openGitHub = () => {
    window.open(GITHUB_REPO_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={`site-shell ${isLightMode ? 'light-mode' : ''}`}>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Flutter Loom home">
          Flutter Loom
        </a>
        <nav className="topnav" aria-label="Main navigation">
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
        <section className="hero">
          <SilkBlendBackdrop isLightMode={isLightMode} />

          <div className="hero-content">
            <p className="hero-kicker">BY ARYAN KUMAR</p>
            <h1>
              Flutter UI,
              <span className="headline-emphasis">woven with precision.</span>
            </h1>
            <p className="hero-copy">
              Material 3 widget patterns and AI build prompts by Aryan Kumar. Open the repository on
              GitHub to browse the Dart source.
            </p>
            <div className="hero-cta-wrap">
              <ButtonColorful label="Explore Components" onClick={openGitHub} />
            </div>
          </div>
        </section>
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
