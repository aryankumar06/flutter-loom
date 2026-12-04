"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, Github, Menu, Moon, Sun, X } from 'lucide-react';
import { BorderBeam } from 'border-beam';
import { siteConfig } from '@/lib/config/site';
import { useTheme } from '@/components/providers/ThemeProvider';

export function SiteHeader() {
  const pathname = usePathname();
  const { isLightMode, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link
          className="wordmark"
          href="/"
          aria-label={`${siteConfig.name} by ${siteConfig.creator}`}
        >
          <span>{siteConfig.name}</span>
          <span className="wordmark-by">By ARYAN KUMAR</span>
        </Link>

        <nav className="topnav" aria-label="Main navigation">
          {siteConfig.navLinks.map((item) => {
            const isActive =
              !item.external &&
              (pathname === item.href ||
                (item.href.startsWith('/explore') && pathname === '/explore') ||
                (item.href === '/community' && pathname.startsWith('/community')) ||
                (item.href === '/docs' && pathname.startsWith('/docs')) ||
                (item.href === '/contribute' && pathname.startsWith('/contribute')));

            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-external"
                >
                  {item.label} <ArrowUpRight size={13} strokeWidth={1.7} />
                </a>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                className={isActive ? 'is-current-nav' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            className={`theme-switch ${isLightMode ? 'is-light' : ''}`}
            type="button"
            aria-pressed={isLightMode}
            aria-label={isLightMode ? 'Switch to ocean theme' : 'Switch to light theme'}
            onClick={toggleTheme}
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
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Star Flutter Loom on GitHub"
            >
              <Github size={12} strokeWidth={1.8} />
              <span>
                Star us <span className="hidden sm:inline">on GitHub</span>
              </span>
            </a>
          </BorderBeam>

          <button
            type="button"
            className="mobile-nav-trigger"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={18} strokeWidth={1.7} /> : <Menu size={18} strokeWidth={1.7} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer" aria-label="Mobile navigation">
          {siteConfig.navLinks.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={14} strokeWidth={1.7} />
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>
      )}
    </header>
  );
}
