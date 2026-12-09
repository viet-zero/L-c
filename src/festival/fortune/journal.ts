const storageKey = "loc-fortune-journal-v1";
export type FortuneEntry = { id: string; title: string; category: string; detail: string; createdAt: string };
export type FortuneJournal = { entries: FortuneEntry[]; favorites: string[] };
export const emptyJournal: FortuneJournal = { entries: [], favorites: [] };

export function readFortuneJournal(): FortuneJournal {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return emptyJournal;
    const value = JSON.parse(raw) as Partial<FortuneJournal>;
    return {
      entries: Array.isArray(value.entries) ? value.entries.slice(0, 50) : [],
      favorites: Array.isArray(value.favorites) ? value.favorites.filter((id): id is string => typeof id === "string") : [],
    };
  } catch { return emptyJournal; }
}

export function writeFortuneJournal(value: FortuneJournal) {
  try { localStorage.setItem(storageKey, JSON.stringify({ entries: value.entries.slice(0, 50), favorites: value.favorites })); }
  catch { /* The active draw remains visible when storage is unavailable. */ }
}

export function makeFortuneEntry(title: string, category: string, detail: string, now = new Date()): FortuneEntry {
  return { id: `${now.getTime()}-${Math.random().toString(36).slice(2, 9)}`, title, category, detail, createdAt: now.toISOString() };
}

export function toggleFavorite(journal: FortuneJournal, id: string): FortuneJournal {
  return { ...journal, favorites: journal.favorites.includes(id) ? journal.favorites.filter(item => item !== id) : [id, ...journal.favorites] };
}
