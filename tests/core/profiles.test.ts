import { describe, expect, it } from 'vitest';
import {
  MAX_PROFILES,
  PRESET_STORAGE_KEY,
  ProfileImportError,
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
  type StorageLike,
} from '../../src/core/profiles';
import { DEFAULT_PRESET, normalizePreset } from '../../src/core/typography';

function memoryStorage(): StorageLike {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    removeItem: (key) => void values.delete(key),
  };
}

function profileNamed(name: string): Profile {
  return { ...createProfile(name), id: `id-${name}`, name };
}

describe('profile lifecycle', () => {
  it('creates, renames and deletes', () => {
    const profile = createProfile('  Evening  ', DEFAULT_PRESET);
    expect(profile.name).toBe('Evening');
    expect(profile.preset).toEqual(DEFAULT_PRESET);
    expect(profile.id.length).toBeGreaterThan(3);

    const renamed = renameProfile(profile, '  Night  ');
    expect(renamed.name).toBe('Night');
    expect(renamed.id).toBe(profile.id);

    expect(deleteProfile([profile], profile.id)).toEqual([]);
  });

  it('upserts by id', () => {
    const profile = createProfile('One');
    const updated = { ...profile, name: 'Two' };
    const list = upsertProfile([profile], updated);
    expect(list).toHaveLength(1);
    expect(list[0]!.name).toBe('Two');
  });

  it('enforces the profile cap on insert', () => {
    const full = Array.from({ length: MAX_PROFILES }, (_, index) => profileNamed(`p${index}`));
    expect(() => upsertProfile(full, createProfile('overflow'))).toThrow(ProfileImportError);
    expect(upsertProfile(full, { ...full[0]!, name: 'updated' })).toHaveLength(MAX_PROFILES);
  });
});

describe('serialisation', () => {
  it('round-trips a versioned envelope', () => {
    const profiles = [createProfile('Warm paper'), createProfile('Night')];
    const parsed = parseProfiles(serializeProfiles(profiles));
    expect(parsed).toHaveLength(2);
    expect(parsed[0]!.name).toBe('Warm paper');
    expect(parsed[0]!.preset).toEqual(profiles[0]!.preset);
  });

  it('accepts a bare array from an older export', () => {
    const profiles = [createProfile('Legacy')];
    const parsed = parseProfiles(JSON.stringify(profiles));
    expect(parsed).toHaveLength(1);
    expect(parsed[0]!.name).toBe('Legacy');
  });

  it('rejects broken JSON with a friendly error', () => {
    expect(() => parseProfiles('{')).toThrow(ProfileImportError);
    expect(() => parseProfiles('{')).toThrow(/not valid JSON/i);
  });

  it('rejects a wrong shape and points at the path', () => {
    expect(() => parseProfiles(JSON.stringify({ schemaVersion: 2, profiles: [] }))).toThrow(
      ProfileImportError,
    );
    const badPreset = {
      ...createProfile('Bad'),
      preset: { ...DEFAULT_PRESET, sizePx: 900 },
    };
    expect(() => parseProfiles(JSON.stringify([badPreset]))).toThrow(/preset\.sizePx/);
  });
});

describe('local storage adapter', () => {
  it('loads and saves profiles', () => {
    const storage = memoryStorage();
    expect(loadProfiles(storage)).toEqual([]);
    const profiles = [createProfile('Saved')];
    saveProfiles(storage, profiles);
    expect(loadProfiles(storage)).toHaveLength(1);
  });

  it('returns an empty list for corrupt storage', () => {
    const storage = memoryStorage();
    storage.setItem('neurofont.profiles.v1', '!!!');
    expect(loadProfiles(storage)).toEqual([]);
  });

  it('repairs invalid stored presets instead of crashing', () => {
    const storage = memoryStorage();
    storage.setItem(PRESET_STORAGE_KEY, JSON.stringify({ sizePx: 500, fontId: 'nope' }));
    const preset = loadLastPreset(storage);
    expect(preset.sizePx).toBe(40);
    expect(preset.fontId).toBe(DEFAULT_PRESET.fontId);

    saveLastPreset(storage, normalizePreset({ sizePx: 20 }));
    expect(loadLastPreset(storage).sizePx).toBe(20);
  });

  it('falls back to defaults on unreadable presets', () => {
    const storage = memoryStorage();
    storage.setItem(PRESET_STORAGE_KEY, '{oops');
    expect(loadLastPreset(storage)).toEqual(DEFAULT_PRESET);
  });
});
