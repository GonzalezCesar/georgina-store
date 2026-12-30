'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { getSettings } from '@/lib/api';
import {
  DEFAULT_THEME,
  STORE_THEME_CACHE_KEY,
  normalizeThemeSettings,
  themeToCssVars,
} from '@/lib/theme';
import type { ThemeColors } from '@/lib/types';

export function StoreThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeColors>(DEFAULT_THEME);

  useEffect(() => {
    let cancelled = false;

    try {
      const cached = window.localStorage.getItem(STORE_THEME_CACHE_KEY);
      if (cached) {
        const parsed: unknown = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          setTheme(normalizeThemeSettings(parsed as Partial<ThemeColors>));
        }
      }
    } catch {
      // Ignore corrupted cache values and fall back to the default theme.
    }

    getSettings()
      .then((settings) => {
        if (cancelled) return;
        const next = normalizeThemeSettings(settings);
        setTheme(next);
        try {
          window.localStorage.setItem(STORE_THEME_CACHE_KEY, JSON.stringify(next));
        } catch {
          // Storage can be unavailable in private mode; the theme still applies.
        }
      })
      .catch(() => {
        // Keep the default/cached theme if the API is unreachable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className="store-theme flex min-h-screen flex-col"
      style={themeToCssVars(theme)}
    >
      {children}
    </div>
  );
}
