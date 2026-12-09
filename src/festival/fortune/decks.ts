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
  category?: "wealth" | "peace" | "study-career" | "romance" | "humor" | "zodiac" | "lots" | "general";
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
    category: "general",
  })),
};

const originalCards = [
  ["loc-01", "Lộc vun từ việc nhỏ", "Một việc được chăm chút hôm nay có thể thành nền tốt cho ngày mai.", "Chọn một đầu việc cụ thể và hoàn tất bước đầu tiên.", "wealth"],
  ["loc-02", "Tay trao tay nhận", "Niềm vui đủ đầy hơn khi cơ hội và thành quả được sẻ chia.", "Ghi lại một điều bạn làm tốt và một người đã góp sức.", "wealth"],
  ["an-01", "Hiên nhà yên gió", "Cho mình một nhịp nghỉ để nhìn lại điều đang cần được chăm sóc.", "Uống nước, thả lỏng vai và nghỉ vài phút.", "peace"],
  ["an-02", "Đèn khuya dịu sáng", "Một cuộc trò chuyện tử tế có thể làm buổi tối nhẹ hơn.", "Nhắn lời hỏi thăm chân thành tới người bạn tin cậy.", "peace"],
  ["hoc-01", "Mực mới khai trang", "Tiến bộ đến từ những lần quay lại học từng chút một.", "Chọn một mục tiêu học 20 phút và tắt thông báo.", "study-career"],
  ["hoc-02", "Bậc thềm vững bước", "Kế hoạch rõ ràng giúp việc lớn bớt rối.", "Viết ra ba bước nhỏ cho việc đang trì hoãn.", "study-career"],
  ["duyen-01", "Đào nở bên song", "Sự gần gũi lớn lên khi mỗi người được là chính mình.", "Bày tỏ một điều bạn trân trọng bằng lời cụ thể.", "romance"],
  ["duyen-02", "Chung đường thong thả", "Không cần vội gọi tên một mối quan hệ; lắng nghe cũng là một cách quan tâm.", "Hỏi một câu mở và dành thời gian nghe câu trả lời.", "romance"],
  ["cuoi-01", "Mèo giữ bánh chưng", "Kế hoạch kín kẽ đến mấy cũng nên chừa chỗ cho một miếng bánh.", "Đứng dậy duỗi người trước khi làm tiếp.", "humor"],
  ["cuoi-02", "Gió xuân quên mật khẩu", "Không phải chuyện gì cũng cần giải quyết trước khi ăn Tết.", "Gạch bỏ một việc nhỏ có thể để sang ngày mai.", "humor"],
  ["xam-01", "Gieo điều lành", "Đây là quẻ xăm sáng tác, dùng để gợi suy ngẫm chứ không trích sách cổ.", "Chọn một việc tử tế bạn có thể làm trong tuần này.", "lots"],
  ["xam-02", "Qua cầu ngắm xuân", "Đi chậm lại đôi khi giúp ta nhận ra thêm một lối đi.", "Xin một góc nhìn từ người bạn tin cậy.", "lots"],
  ["tuoi-01", "Linh vật khai xuân", "Con giáp là biểu tượng văn hóa; vài nét vui không nói lên tính cách của riêng bạn.", "Chọn một phẩm chất bạn muốn rèn trong năm mới.", "zodiac"],
  ["tuoi-02", "Mùa mới kết bạn", "Mỗi người có nhịp riêng, không cần so mình với ai khác.", "Đặt một mục tiêu nhỏ theo lịch của chính bạn.", "zodiac"],
] as const;

/** Original project readings across the requested entertainment themes. */
export const themedDeck: FortuneDeck = {
  id: "loc-vui-original",
  title: "Quẻ vui LỘC · nội dung sáng tác",
  status: "published",
  source: null,
  cards: originalCards.map(([id, name, interpretation, action, category]) => ({
    id, name, interpretation, action, category, status: "published",
  })),
};

export const fortuneCategories = [
  { id: "lots", title: "Xin xăm sáng tác", deckId: "loc-vui-original" },
  { id: "wealth", title: "Thần Tài vui", deckId: "loc-vui-original" },
  { id: "peace", title: "Bình an", deckId: "loc-vui-original" },
  { id: "study-career", title: "Học tập & công danh", deckId: "loc-vui-original" },
  { id: "romance", title: "Nhân duyên", deckId: "loc-vui-original" },
  { id: "humor", title: "Quẻ hài hước", deckId: "loc-vui-original" },
  { id: "zodiac", title: "Con giáp vui", deckId: "loc-vui-original" },
] as const;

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
    && themedDeck.cards.length === 14
    && new Set(deterministic).size === 3;
}
