/**
 * Demo profile store for the REST API.
 *
 * This is intentionally a single-process, in-memory store: the browser is the
 * source of truth for personal profiles, and this endpoint exists so other
 * tools can validate and exchange presets without a database. It is capped,
 * rate-limited and documented as non-durable. Do not use it as multi-tenant
 * storage.
 */
import type { Profile } from '../src/core/profiles';

export class ProfileStore {
  private readonly profiles = new Map<string, Profile>();

  constructor(seed: Profile[] = []) {
    for (const profile of seed) this.profiles.set(profile.id, profile);
  }

  list(): Profile[] {
    return [...this.profiles.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  get(id: string): Profile | undefined {
    return this.profiles.get(id);
  }

  create(profile: Profile): Profile {
    this.profiles.set(profile.id, profile);
    return profile;
  }

  update(id: string, profile: Profile): Profile | undefined {
    if (!this.profiles.has(id)) return undefined;
    this.profiles.set(id, profile);
    return profile;
  }

  remove(id: string): boolean {
    return this.profiles.delete(id);
  }

  clear(): void {
    this.profiles.clear();
  }

  get size(): number {
    return this.profiles.size;
  }
}
