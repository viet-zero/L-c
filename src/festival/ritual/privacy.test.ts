import test from "node:test";
import assert from "node:assert/strict";
import { createWish, deleteWish, publicWishes } from "./wishes.ts";
import { petMoodAt, updatePet } from "./pet.ts";
import { initialRitualState, transitionRitual } from "./actions.ts";

const base = { id: "w1", text: "Mong năm mới bình an", place: "Chùa", createdAt: "2026-12-09T00:00:00Z" };
test("wishes are private by default, public only by opt-in, and deletable", () => {
  const privateWish = createWish(base)!;
  assert.equal(privateWish.visibility, "private");
  assert.equal(publicWishes([privateWish]).length, 0);
  const publicWish = createWish({ ...base, makePublic: true })!;
  assert.equal(publicWishes([publicWish]).length, 1);
  assert.equal(deleteWish([privateWish, publicWish], "w1").length, 0);
});

test("obvious sensitive details are rejected for public wishes", () => {
  assert.equal(createWish({ ...base, text: "email me at person@example.com", makePublic: true }), null);
  assert.equal(createWish({ ...base, text: "Số điện thoại của tôi", makePublic: true }), null);
});

test("pet stays happy after care and sleeps without any punishment state", () => {
  const cared = updatePet({ name: "Bé Mùi", careCount: 0, mood: "idle" }, { type: "FEED", at: 10_000 });
  assert.equal(cared.mood, "happy");
  assert.equal(petMoodAt(cared, 10_000 + 6 * 60 * 1000), "sleep");
  assert.equal(updatePet(cared, { type: "RESTORE" }).mood, "idle");
});

test("ritual hold can be cancelled and repeat taps do not duplicate offerings", () => {
  let state = transitionRitual(initialRitualState, { type: "HOLD_START" });
  state = transitionRitual(state, { type: "HOLD_CANCEL" });
  assert.equal(state.heldAction, undefined);
  state = transitionRitual(state, { type: "COMPLETE", action: "flower" });
  assert.equal(transitionRitual(state, { type: "COMPLETE", action: "flower" }).completed.length, 1);
});

