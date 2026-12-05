/**
 * Personal reading profiles.
 *
 * Profiles live in localStorage by default (no account, no server round-trip).
 * The same schema powers import/export and the optional REST API, so a profile
 * that validates in one place validates everywhere.
 */
import { z } from 'zod';
import { DEFAULT_PRESET, normalizePreset, type ReadingPreset } from './typography';

export const PRESET_STORAGE_KEY = 'neurofont.preset.v1';
export const PROFILES_STORAGE_KEY = 'neurofont.profiles.v1';
export const PROFILE_SCHEMA_VERSION = 1;
export const MAX_PROFILES = 50;
export const MAX_NAME_LENGTH = 60;

export const presetSchema = z.object({
  fontId: z.string().min(1).max(48),
  sizePx: z.number().finite().min(13).max(40),
  lineHeight: z.number().finite().min(1.2).max(2.6),
  letterSpacingEm: z.number().finite().min(-0.02).max(0.16),
  wordSpacingEm: z.number().finite().min(0).max(0.5),
  measureCh: z.number().finite().min(35).max(95),
  weight: z.union([z.literal(400), z.literal(500), z.literal(600), z.literal(700)]),
  inkColor: z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i),
  paperColor: z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i),
  tintColor: z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i),
});

export const profileSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().min(1).max(MAX_NAME_LENGTH),
  preset: presetSchema,
  createdAt: z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid ISO date'),
  updatedAt: z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid ISO date'),
});

export const profilesExportSchema = z.object({
  schemaVersion: z.literal(PROFILE_SCHEMA_VERSION),
  exportedAt: z.string(),
  profiles: z.array(profileSchema).max(MAX_PROFILES),
});

export type Profile = z.infer<typeof profileSchema>;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class ProfileImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProfileImportError';
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createProfile(name: string, preset: ReadingPreset = DEFAULT_PRESET): Profile {
  const cleanName = name.trim().slice(0, MAX_NAME_LENGTH) || 'Untitled profile';
  const timestamp = nowIso();
  return {
    id: newId(),
    name: cleanName,
    preset: normalizePreset(preset),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function renameProfile(profile: Profile, name: string): Profile {
  return {
    ...profile,
    name: name.trim().slice(0, MAX_NAME_LENGTH) || profile.name,
    updatedAt: nowIso(),
  };
}

export function upsertProfile(profiles: Profile[], profile: Profile): Profile[] {
  const index = profiles.findIndex((item) => item.id === profile.id);
  if (index === -1) {
    const next = [...profiles, profile];
    if (next.length > MAX_PROFILES) {
      throw new ProfileImportError(`You can keep at most ${MAX_PROFILES} profiles.`);
    }
    return next;
  }
  const next = [...profiles];
  next[index] = { ...profile, updatedAt: nowIso() };
  return next;
}

export function deleteProfile(profiles: Profile[], id: string): Profile[] {
  return profiles.filter((profile) => profile.id !== id);
}

/** Parse a stored value or an imported file. Accepts a bare array for old exports. */
export function parseProfiles(json: string): Profile[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new ProfileImportError('That file is not valid JSON.');
  }

  const candidate = Array.isArray(parsed)
    ? { schemaVersion: PROFILE_SCHEMA_VERSION, exportedAt: nowIso(), profiles: parsed }
    : parsed;

  const result = profilesExportSchema.safeParse(candidate);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join('.') || 'profiles';
    throw new ProfileImportError(
      `This does not look like a NeuroFont profile export (${path}: ${issue?.message ?? 'invalid'}).`,
    );
  }

  return result.data.profiles.map((profile) => ({
    ...profile,
    preset: normalizePreset(profile.preset),
  }));
}

export function serializeProfiles(profiles: Profile[]): string {
  return `${JSON.stringify(
    {
      schemaVersion: PROFILE_SCHEMA_VERSION,
      exportedAt: nowIso(),
      profiles,
    },
    null,
    2,
  )}\n`;
}

export function loadProfiles(storage: StorageLike): Profile[] {
  const raw = storage.getItem(PROFILES_STORAGE_KEY);
  if (!raw) return [];
  try {
    return parseProfiles(raw);
  } catch {
    return [];
  }
}

export function saveProfiles(storage: StorageLike, profiles: Profile[]): void {
  storage.setItem(PROFILES_STORAGE_KEY, serializeProfiles(profiles).trim());
}

export function loadLastPreset(storage: StorageLike): ReadingPreset {
  const raw = storage.getItem(PRESET_STORAGE_KEY);
  if (!raw) return DEFAULT_PRESET;
  try {
    return normalizePreset(JSON.parse(raw));
  } catch {
    return DEFAULT_PRESET;
  }
}

export function saveLastPreset(storage: StorageLike, preset: ReadingPreset): void {
  storage.setItem(PRESET_STORAGE_KEY, JSON.stringify(preset));
}
