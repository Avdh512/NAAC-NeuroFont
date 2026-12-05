import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  resolveTheme,
  savePreferences,
  type AppPreferences,
} from '../core/preferences';
import { storage } from '../lib/storage';
import { PreferencesContext } from './preferences-context';

function mediaMatches(query: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : false;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences(storage));
  const [prefersDark, setPrefersDark] = useState(() =>
    mediaMatches('(prefers-color-scheme: dark)'),
  );

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  const resolvedTheme = resolveTheme(preferences.theme, prefersDark);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = preferences.highContrast ? 'dark' : resolvedTheme;
    root.dataset.contrast = preferences.highContrast ? 'high' : 'normal';
    root.dataset.motion = preferences.reducedMotion ? 'reduced' : 'full';
    root.style.fontSize = `${Math.round(preferences.fontScale * 100)}%`;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
      meta.setAttribute(
        'content',
        preferences.highContrast ? '#000000' : resolvedTheme === 'dark' ? '#0B101A' : '#FAF8F3',
      );
    savePreferences(storage, preferences);
  }, [preferences, resolvedTheme]);

  const setPreference = useCallback(
    <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => {
      setPreferences((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const resetPreferences = useCallback(() => {
    setPreferences({ ...DEFAULT_PREFERENCES });
  }, []);

  const value = useMemo(
    () => ({ preferences, resolvedTheme, setPreference, resetPreferences }),
    [preferences, resolvedTheme, setPreference, resetPreferences],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
