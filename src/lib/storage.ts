import type { StorageLike } from '../core/profiles';

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();
  getItem(key: string) {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
  removeItem(key: string) {
    this.values.delete(key);
  }
}

/**
 * localStorage can throw in private modes and embedded webviews. Fall back to
 * an in-memory store so the app still works (profiles just do not survive a
 * reload) instead of crashing on first paint.
 */
function resolveStorage(): StorageLike {
  try {
    const storage = window.localStorage;
    const probe = '__neurofont_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return new MemoryStorage();
  }
}

export const storage: StorageLike = resolveStorage();
