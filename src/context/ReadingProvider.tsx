import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  MAX_PROFILES,
  createProfile,
  deleteProfile,
  loadLastPreset,
  loadProfiles,
  parseProfiles,
  renameProfile,
  saveLastPreset,
  saveProfiles,
  serializeProfiles,
  upsertProfile,
  type Profile,
} from '../core/profiles';
import { DEFAULT_PRESET, normalizePreset, type ReadingPreset } from '../core/typography';
import { storage } from '../lib/storage';
import { ReadingContext } from './reading-context';

export function ReadingProvider({ children }: { children: ReactNode }) {
  const [preset, setPreset] = useState<ReadingPreset>(() => loadLastPreset(storage));
  const [profiles, setProfiles] = useState<Profile[]>(() => loadProfiles(storage));
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);

  useEffect(() => {
    saveLastPreset(storage, preset);
  }, [preset]);

  useEffect(() => {
    saveProfiles(storage, profiles);
  }, [profiles]);

  const updatePreset = useCallback((patch: Partial<ReadingPreset>) => {
    setPreset((current) => normalizePreset({ ...current, ...patch }));
  }, []);

  const replacePreset = useCallback((next: ReadingPreset) => {
    setPreset(normalizePreset(next));
  }, []);

  const resetPreset = useCallback(() => {
    setPreset({ ...DEFAULT_PRESET });
    setActiveProfileId(null);
  }, []);

  const saveAsProfile = useCallback(
    (name: string) => {
      const profile = createProfile(name, preset);
      setProfiles((current) => upsertProfile(current, profile));
      setActiveProfileId(profile.id);
      return profile;
    },
    [preset],
  );

  const applyProfile = useCallback(
    (id: string) => {
      const profile = profiles.find((item) => item.id === id);
      if (!profile) return undefined;
      setPreset(profile.preset);
      setActiveProfileId(profile.id);
      return profile;
    },
    [profiles],
  );

  const rename = useCallback((id: string, name: string) => {
    setProfiles((current) => {
      const profile = current.find((item) => item.id === id);
      if (!profile) return current;
      return current.map((item) => (item.id === id ? renameProfile(item, name) : item));
    });
  }, []);

  const remove = useCallback(
    (id: string) => {
      setProfiles((current) => deleteProfile(current, id));
      if (activeProfileId === id) setActiveProfileId(null);
    },
    [activeProfileId],
  );

  const importProfiles = useCallback((json: string) => {
    const imported = parseProfiles(json);
    setProfiles((current) => {
      const merged = new Map(current.map((profile) => [profile.id, profile]));
      for (const profile of imported) merged.set(profile.id, profile);
      const next = [...merged.values()].slice(0, MAX_PROFILES);
      return next;
    });
    return imported.length;
  }, []);

  const exportProfiles = useCallback(() => serializeProfiles(profiles), [profiles]);

  const value = useMemo(
    () => ({
      preset,
      profiles,
      activeProfileId,
      updatePreset,
      replacePreset,
      resetPreset,
      saveAsProfile,
      applyProfile,
      renameProfile: rename,
      removeProfile: remove,
      importProfiles,
      exportProfiles,
    }),
    [
      preset,
      profiles,
      activeProfileId,
      updatePreset,
      replacePreset,
      resetPreset,
      saveAsProfile,
      applyProfile,
      rename,
      remove,
      importProfiles,
      exportProfiles,
    ],
  );

  return <ReadingContext.Provider value={value}>{children}</ReadingContext.Provider>;
}
