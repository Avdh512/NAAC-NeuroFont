import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  normalizePreferences,
  resolveTheme,
  savePreferences,
} from '../../src/core/preferences';
import type { StorageLike } from '../../src/core/profiles';

function memoryStorage(): StorageLike {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    removeItem: (key) => void values.delete(key),
  };
}

describe('preferences', () => {
  it('clamps font scale and rejects unknown themes', () => {
    expect(normalizePreferences({ theme: 'neon', fontScale: 4 }).theme).toBe('system');
    expect(normalizePreferences({ fontScale: 4 }).fontScale).toBe(1.3);
    expect(normalizePreferences({ fontScale: 0.1 }).fontScale).toBe(0.9);
    expect(normalizePreferences(null)).toEqual(DEFAULT_PREFERENCES);
  });

  it('round-trips through storage', () => {
    const storage = memoryStorage();
    expect(loadPreferences(storage)).toEqual(DEFAULT_PREFERENCES);
    savePreferences(storage, { ...DEFAULT_PREFERENCES, theme: 'dark', highContrast: true });
    expect(loadPreferences(storage).theme).toBe('dark');
    expect(loadPreferences(storage).highContrast).toBe(true);
  });

  it('survives corrupt storage', () => {
    const storage = memoryStorage();
    storage.setItem('neurofont.preferences.v1', '%%%');
    expect(loadPreferences(storage)).toEqual(DEFAULT_PREFERENCES);
  });

  it('resolves system theme', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
  });
});
