export type WishVisibility = "private" | "public";
export type SavedWish = { id: string; text: string; place: string; visibility: WishVisibility; createdAt: string };
const privatePatterns = [
  /\b\d{9,12}\b/,
  /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/,
  /\b(?:địa chỉ|số nhà|mật khẩu|password|cccd|số điện thoại)\b/i,
];
export function createWish(input: Omit<SavedWish, "visibility"> & { makePublic?: boolean }): SavedWish | null {
  const text = input.text.trim();
  if (!text || text.length > 140) return null;
  const visibility = input.makePublic === true ? "public" : "private";
  if (visibility === "public" && privatePatterns.some(pattern => pattern.test(text))) return null;
  return { id: input.id, text, place: input.place, createdAt: input.createdAt, visibility };
}
export function deleteWish(wishes: readonly SavedWish[], id: string) { return wishes.filter(wish => wish.id !== id); }
export function publicWishes(wishes: readonly SavedWish[]) { return wishes.filter(wish => wish.visibility === "public"); }

