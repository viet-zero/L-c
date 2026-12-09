import test from "node:test";
import assert from "node:assert/strict";
import { initialFishingState, transitionFishing } from "./model.ts";

const fish = { id: "golden-carp", itemId: "golden-carp", message: "Lời chúc" };
function catchFlow() {
  let state = initialFishingState;
  for (const event of [{ type: "CAST" }, { type: "CAST_COMPLETE" }, { type: "BITE" }, { type: "REEL" }, { type: "CAUGHT", fish }] as const)
    state = transitionFishing(state, event);
  return state;
}

test("fishing follows the cast, wait, bite, reel and result transitions", () => {
  const result = catchFlow();
  assert.equal(result.phase, "result");
  assert.deepEqual(result.result, fish);
});

test("cancel invalidates late timer events and permits a retry", () => {
  let state = transitionFishing(initialFishingState, { type: "CAST" });
  state = transitionFishing(state, { type: "CANCEL" });
  state = transitionFishing(state, { type: "BITE" });
  assert.equal(state.phase, "idle");
  state = transitionFishing(state, { type: "CAST" });
  assert.equal(state.phase, "cast");
  assert.equal(state.attemptId, 2);
});

test("reward commit is idempotent and duplicate catch cannot replace result", () => {
  let state = catchFlow();
  state = transitionFishing(state, { type: "COMMIT_REWARD" });
  const committed = state;
  assert.equal(transitionFishing(state, { type: "COMMIT_REWARD" }), committed);
  assert.equal(transitionFishing(state, { type: "CAUGHT", fish: { ...fish, id: "other" } }), committed);
});

