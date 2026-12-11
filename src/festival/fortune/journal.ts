const storageKey = "loc-fortune-journal-v1";
const keyFor = (ownerId?: string) => ownerId ? `${storageKey}:account:${ownerId}` : storageKey;
export type FortuneEntry = { id: string; title: string; category: string; detail: string; createdAt: string; favorite?: boolean };
export type FortuneJournal = { entries: FortuneEntry[]; favorites: string[] };
export const emptyJournal: FortuneJournal = { entries: [], favorites: [] };

export function readFortuneJournal(ownerId?: string): FortuneJournal {
  try {
    const raw = localStorage.getItem(keyFor(ownerId));
    if (!raw) return emptyJournal;
    const value = JSON.parse(raw) as Partial<FortuneJournal>;
    return {
      entries: Array.isArray(value.entries) ? value.entries.slice(0, 50) : [],
      favorites: Array.isArray(value.favorites) ? value.favorites.filter((id): id is string => typeof id === "string") : [],
    };
  } catch { return emptyJournal; }
}

export function writeFortuneJournal(value: FortuneJournal, ownerId?: string) {
  try { localStorage.setItem(keyFor(ownerId), JSON.stringify({ entries: value.entries.slice(0, 50), favorites: value.favorites })); }
  catch { /* The active draw remains visible when storage is unavailable. */ }
}

export function makeFortuneEntry(title: string, category: string, detail: string, now = new Date()): FortuneEntry {
  return { id: `${now.getTime()}-${Math.random().toString(36).slice(2, 9)}`, title, category, detail, createdAt: now.toISOString() };
}

export function toggleFavorite(journal: FortuneJournal, id: string): FortuneJournal {
  return { ...journal, favorites: journal.favorites.includes(id) ? journal.favorites.filter(item => item !== id) : [id, ...journal.favorites] };
}

/** Server rows win for shared IDs; local-only entries can still merge into the account. */
export function mergeFortuneJournals(server: FortuneJournal, local: FortuneJournal): FortuneJournal {
  const serverIds = new Set(server.entries.map(entry => entry.id));
  const entries = new Map(local.entries.map(entry => [entry.id, entry]));
  for (const entry of server.entries) entries.set(entry.id, entry);
  return {
    entries: [...entries.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50),
    favorites: [...new Set([
      ...server.entries.filter(entry => entry.favorite).map(entry => entry.id),
      ...local.favorites.filter(id => !serverIds.has(id)),
    ])],
  };
}
