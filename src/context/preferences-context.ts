import { createContext, useContext } from 'react';
import type { AppPreferences } from '../core/preferences';

export interface PreferencesContextValue {
  preferences: AppPreferences;
  resolvedTheme: 'light' | 'dark';
  setPreference: <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => void;
  resetPreferences: () => void;
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider');
  return context;
}
