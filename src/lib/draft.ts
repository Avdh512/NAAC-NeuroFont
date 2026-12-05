import { storage } from './storage';

export const DRAFT_KEY = 'neurofont.draft.v1';

export function loadDraft(fallback: string): string {
  return storage.getItem(DRAFT_KEY) ?? fallback;
}

export function saveDraft(text: string): void {
  storage.setItem(DRAFT_KEY, text);
}
