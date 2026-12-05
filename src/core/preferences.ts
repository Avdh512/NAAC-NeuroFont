/**
 * App-level preferences (theme, motion, global text scaling) — separate from
 * the per-reading preset in typography.ts.
 */
import type { StorageLike } from './profiles';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppPreferences {
  theme: ThemeMode;
  /** Root font scale for the whole interface, 0.9–1.3. */
  fontScale: number;
  reducedMotion: boolean;
  highContrast: boolean;
}

export const PREFERENCES_STORAGE_KEY = 'neurofont.preferences.v1';

export const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'system',
  fontScale: 1,
  reducedMotion: false,
  highContrast: false,
};

export function normalizePreferences(input: unknown): AppPreferences {
  if (!input || typeof input !== 'object') return { ...DEFAULT_PREFERENCES };
  const raw = input as Partial<Record<keyof AppPreferences, unknown>>;
  const theme =
    raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system' ? raw.theme : 'system';
  const fontScaleValue = typeof raw.fontScale === 'number' ? raw.fontScale : 1;
  return {
    theme,
    fontScale: Math.min(1.3, Math.max(0.9, Math.round(fontScaleValue * 100) / 100)),
    reducedMotion: raw.reducedMotion === true,
    highContrast: raw.highContrast === true,
  };
}

export function loadPreferences(storage: StorageLike): AppPreferences {
  const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
  if (!raw) return { ...DEFAULT_PREFERENCES };
  try {
    return normalizePreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(storage: StorageLike, preferences: AppPreferences): void {
  storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
}

/** Resolve 'system' against the media query. Pure enough to unit test. */
export function resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark' {
  if (mode === 'system') return prefersDark ? 'dark' : 'light';
  return mode;
}
