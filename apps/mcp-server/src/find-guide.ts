import type { GuideEntry } from './types';

export function findGuide(entries: GuideEntry[], id: string): GuideEntry {
  const entry = entries.find((candidate) => candidate.id === id);
  if (entry) return entry;
  const available = entries.slice(0, 10).map((candidate) => candidate.id);
  const hint = available.length > 0 ? ` Available guides: ${available.join(', ')}.` : ' No guides are loaded.';
  throw new Error(`unknown guide id "${id}". Call list_guides to see guide ids.${hint}`);
}
