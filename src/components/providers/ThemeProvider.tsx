"use client";

import { createContext, lazy, Suspense, useContext, useEffect, useState, type ReactNode } from 'react';

interface ThemeContextValue {
  isLightMode: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  isLightMode: false,
  toggleTheme: () => {},
});

const STORAGE_KEY = 'flutter-loom-theme';

const AgentationOverlay =
  process.env.NODE_ENV === 'development'
    ? lazy(() => import('agentation').then((mod) => ({ default: mod.Agentation })))
    : null;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light') {
        setIsLightMode(true);
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, isLightMode ? 'light' : 'ocean');
    } catch {
      // Ignore storage access errors.
    }
  }, [isLightMode]);

  const toggleTheme = () => {
    setIsLightMode((current) => !current);
  };

  return (
    <ThemeContext.Provider value={{ isLightMode, toggleTheme }}>
      <div className={`site-shell ${isLightMode ? 'light-mode' : ''}`}>
        {children}
        {AgentationOverlay ? (
          <Suspense fallback={null}>
            <AgentationOverlay />
          </Suspense>
        ) : null}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
