import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { lineFromCoins, readHexagram, verifyTestVectors } from "../src/festival/fortune/engine.ts";
import { festivalEligibility } from "../src/festival/festival-games/events.ts";
import { springFestival } from "../src/festival/festival-games/config.ts";
import { fishCatalog } from "../src/festival/fishing/catalog.ts";
import { commitFishCatch } from "../src/festival/fishing/inventory-adapter.ts";
import { initialFishingState, transitionFishing, canRetryFishing } from "../src/festival/fishing/model.ts";
import { skins, validateSkins, mapSkinManifest } from "../src/festival/world.ts";

test("all 64 line combinations and moving lines keep bottom-up bit order", () => {
  assert.ok(verifyTestVectors());
  for (let bits = 0; bits < 64; bits++) {
    const fixed = Array.from({ length: 6 }, (_, i) => bits & (1 << i) ? 7 : 8);
    const moving = fixed.map(value => value === 7 ? 9 : 6);
    assert.equal(readHexagram(fixed).primaryIndex, bits);
    assert.equal(readHexagram(fixed).changedIndex, bits);
    assert.equal(readHexagram(moving).changedIndex, 63 ^ bits);
  }
  assert.throws(() => lineFromCoins([2, 4, 3]));
  assert.throws(() => readHexagram([7]));
});
test("both skins expose all 14 runtime hit areas through the manifest", () => {
  assert.deepEqual(validateSkins(), []);
  for (const id of Object.keys(skins)) {
    assert.equal(skins[id].hotspots.length, 14);
    assert.deepEqual(mapSkinManifest(id).hotspots, skins[id].hotspots);
  }
});
test("fifteen distinct fish resolve to delivered atlas cells and catch retry is possible after a miss", async () => {
  assert.equal(new Set(fishCatalog.map(item => item.id)).size, 15);
  assert.equal(new Set(fishCatalog.map(item => item.atlasIndex)).size, 15);
  for (const fish of fishCatalog) assert.ok(existsSync("public" + fish.asset));
  const missed = transitionFishing(transitionFishing(initialFishingState, { type: "CAST" }), { type: "MISS" });
  assert.ok(canRetryFishing(missed));
  const receipts = new Set(); let count = 0;
  const inventory = { async addFish({ idempotencyKey }) {
    if (receipts.has(idempotencyKey)) return "already-added";
    receipts.add(idempotencyKey); count++; return "added";
  } };
  const input = { activityId: "session-1", attemptId: 1, fishId: "golden-carp" };
  await commitFishCatch(inventory, input); await commitFishCatch(inventory, input);
  assert.equal(count, 1);
});
test("festival eligibility observes inclusive start and exclusive end from the server clock", () => {
  assert.equal(festivalEligibility(springFestival, "2026-12-09T00:00:00Z"), "upcoming");
  assert.equal(festivalEligibility(springFestival, springFestival.start), "active");
  assert.equal(festivalEligibility(springFestival, springFestival.end), "ended");
  assert.throws(() => festivalEligibility(springFestival, "bad"), RangeError);
  assert.throws(() => festivalEligibility({ ...springFestival, timezone: "invalid" }, springFestival.start));
});
