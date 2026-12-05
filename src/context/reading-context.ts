import { createContext, useContext } from 'react';
import type { Profile } from '../core/profiles';
import type { ReadingPreset } from '../core/typography';

export interface ReadingContextValue {
  preset: ReadingPreset;
  profiles: Profile[];
  activeProfileId: string | null;
  updatePreset: (patch: Partial<ReadingPreset>) => void;
  replacePreset: (preset: ReadingPreset) => void;
  resetPreset: () => void;
  saveAsProfile: (name: string) => Profile;
  applyProfile: (id: string) => Profile | undefined;
  renameProfile: (id: string, name: string) => void;
  removeProfile: (id: string) => void;
  importProfiles: (json: string) => number;
  exportProfiles: () => string;
}

export const ReadingContext = createContext<ReadingContextValue | null>(null);

export function useReading(): ReadingContextValue {
  const context = useContext(ReadingContext);
  if (!context) throw new Error('useReading must be used inside ReadingProvider');
  return context;
}
