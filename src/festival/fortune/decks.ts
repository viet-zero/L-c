import { fortunes } from "../content";

export type FortuneDeck = {
  id: string;
  title: string;
  status: "published" | "draft";
  source: string | null;
  cards: readonly FortuneCard[];
};
export type FortuneCard = {
  id: string;
  name: string;
  text?: string;
  interpretation?: string;
  action?: string;
  source?: string;
  status: "published" | "draft";
};

// Existing poems are original project copy, not quotations from a traditional text.
export const creativeDeck: FortuneDeck = {
  id: "khai-xuan-original",
  title: "Quẻ Khai Xuân (sáng tác)",
  status: "published",
  source: null,
  cards: fortunes.map((card, index) => ({
    id: `khai-xuan-${index + 1}`,
    name: card.name,
    text: card.verse,
    interpretation: "Một lời gợi ý nhẹ nhàng để bạn tự suy ngẫm; không phải dự đoán.",
    action: card.action,
    status: "published",
  })),
};

// Structural I Ching output is usable for play; classical names and readings stay unpublished
// until an approved source and rights record are supplied.
export const iChingDeck: FortuneDeck = {
  id: "iching-64",
  title: "Kinh Dịch · bộ 64 quẻ",
  status: "draft",
  source: null,
  cards: Array.from({ length: 64 }, (_, index) => ({
    id: `hexagram-${String(index + 1).padStart(2, "0")}`,
    name: `Quẻ ${index + 1} (chờ duyệt nguồn)`,
    status: "draft",
  })),
};

// The 78-card Tarot edition is held back: there is no licensed deck asset/source in this repo.
export const tarotDeck: FortuneDeck = {
  id: "tarot-78",
  title: "Tarot · 78 lá (bản nháp)",
  status: "draft",
  source: null,
  cards: Array.from({ length: 78 }, (_, index) => ({
    id: `tarot-${String(index + 1).padStart(2, "0")}`,
    name: `Lá ${index + 1} (chờ dữ liệu và quyền sử dụng)`,
    status: "draft",
  })),
};

export const extensionDecks = [
  { id: "lenormand", title: "Lenormand", status: "draft" },
  { id: "rune", title: "Rune", status: "draft" },
  { id: "zodiac-fun", title: "Tử vi vui", status: "draft" },
] as const;

export function deckIsComplete(deck: FortuneDeck, expectedCount: number): boolean {
  return deck.cards.length === expectedCount
    && new Set(deck.cards.map(card => card.id)).size === expectedCount
    && deck.cards.every(card => card.status === deck.status);
}

/** Draws a small spread without replacement; caller supplies a random source for testability. */
export function drawWithoutReplacement<T>(items: readonly T[], count: number, random: () => number = Math.random): T[] {
  if (!Number.isInteger(count) || count < 0 || count > items.length) throw new Error("Số lá rút không hợp lệ.");
  const pool = [...items];
  const drawn: T[] = [];
  while (drawn.length < count) {
    const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
    drawn.push(pool.splice(index, 1)[0]!);
  }
  return drawn;
}

export function verifyDeckVectors(): boolean {
  const deterministic = drawWithoutReplacement(["a", "b", "c", "d"], 3, () => 0);
  return deckIsComplete(iChingDeck, 64)
    && deckIsComplete(tarotDeck, 78)
    && creativeDeck.cards.length > 0
    && new Set(deterministic).size === 3;
}
