import type { FishId } from "./catalog";

/** Fishing can add collection items, but has no wallet mutation surface. */
export type FishInventoryAdapter = {
  addFish(input: { fishId: FishId; idempotencyKey: string }): Promise<"added" | "already-added">;
  /** A backend gift contract; callers must use a server verified recipient. */
  sendFish(input: { fishId: FishId; recipientId: string; idempotencyKey: string }): Promise<"sent" | "already-sent">;
};
export function fishRewardKey(activityId: string, attemptId: number, fishId: FishId) {
  return `${activityId}:catch:${attemptId}:${fishId}`;
}
export async function commitFishCatch(inventory: FishInventoryAdapter, input: { activityId: string; attemptId: number; fishId: FishId }) {
  return inventory.addFish({ fishId: input.fishId, idempotencyKey: fishRewardKey(input.activityId, input.attemptId, input.fishId) });
}

export async function giftFish(inventory: FishInventoryAdapter, input: { fishId: FishId; recipientId: string; idempotencyKey: string }) {
  if (!input.recipientId.trim() || !input.idempotencyKey.trim()) throw new Error("Recipient and idempotency key are required.");
  return inventory.sendFish(input);
}

