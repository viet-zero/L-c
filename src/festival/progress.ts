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
export function vietnamDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short" }).format(date);
}
export function addUnique(items: string[], value: string) {
  return items.includes(value) ? items : [...items, value];
}
export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
