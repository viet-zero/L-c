export type Wish = { id?: string; text: string; place: string; letter?: string; visibility?: "private" | "public"; createdAt?: string };
export type Progress = {
  coins: number; giftDate: string; visited: string[]; letters: string[];
  fortunes: string[]; fish: Record<string, number>; treasures: string[];
  wishes: Wish[]; earlierWishes: number; petName: string; petCare: number;
  fishBlessing: string;
  petOutfit: string; petItems: string[];
};
const key = "loc-progress-v2";
export const initial: Progress = {
  coins: 120, giftDate: "", visited: [], letters: [], fortunes: [],
  fish: {}, treasures: [], wishes: [], earlierWishes: 0, petName: "Bé Mùi", petCare: 0,
  fishBlessing: "", petOutfit: "áo xuân đỏ", petItems: [],
};
export function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return { ...initial, ...JSON.parse(raw) };
    const oldCoins = localStorage.getItem("loc-coins");
    return {
      ...initial,
      coins: oldCoins === null ? initial.coins : Math.max(0, Number(oldCoins) || 0),
      earlierWishes: Math.max(0, Number(localStorage.getItem("loc-wishes")) || 0),
    };
  } catch {
    return initial;
  }
}
export function writeProgress(value: Progress) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Keep current session playable. */ }
}
export function mergeOnlineProgress(local: Progress, remote: Partial<Progress>): Progress {
  const union = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])];
  const fish = { ...local.fish };
  for (const [id, count] of Object.entries(remote.fish ?? {})) fish[id] = Math.max(fish[id] ?? 0, count);
  const wishesByKey = new Map([...local.wishes, ...(remote.wishes ?? [])].map(wish => [`${wish.place}\u0000${wish.letter ?? ""}\u0000${wish.text}`, wish]));
  return {
    ...local,
    visited: union(local.visited, remote.visited), letters: union(local.letters, remote.letters),
    fortunes: union(local.fortunes, remote.fortunes), treasures: union(local.treasures, remote.treasures),
    fish, wishes: [...wishesByKey.values()],
    earlierWishes: Math.max(local.earlierWishes, remote.earlierWishes ?? 0),
    petCare: Math.max(local.petCare, remote.petCare ?? 0),
    petName: remote.petName || local.petName, fishBlessing: remote.fishBlessing || local.fishBlessing,
    petOutfit: remote.petOutfit || local.petOutfit, petItems: union(local.petItems, remote.petItems),
    coins: local.coins, giftDate: local.giftDate,
  };
}
export function vietnamDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short" }).format(date);
}
export function addUnique(items: string[], value: string) {
  return items.includes(value) ? items : [...items, value];
}
export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
