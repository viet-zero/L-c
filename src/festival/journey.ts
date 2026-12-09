import type { Progress } from "./progress";
export const journeyReward = "Dấu Du Xuân";
export const journey = [
  { id: "market", title: "Gói bánh", done: (p: Progress) => p.treasures.includes("Bánh chưng lá dong") },
  { id: "letters", title: "Xin chữ", done: (p: Progress) => p.letters.length > 0 },
  { id: "fishing", title: "Câu lời chúc", done: (p: Progress) => Object.values(p.fish).some(count => count > 0) || Boolean(p.fishBlessing) },
  { id: "lantern", title: "Thả đèn", done: (p: Progress) => p.wishes.some(wish => wish.place === "Bến Hoa Đăng") },
];

