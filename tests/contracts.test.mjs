import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { guestAuth, locationIds, unavailableWallet } from "../src/contracts/loc.ts";
import { activityDefinitions } from "../src/contracts/activities.ts";
import { locations, stops, fish } from "../src/festival/content.ts";
import { phaseAt } from "../src/festival/environment.ts";
import { readProgress, writeProgress, vietnamDay } from "../src/festival/progress.ts";
import { scenes, sceneSkinFor } from "../src/festival/scenes.ts";
import { mapSkinManifest } from "../src/festival/world.ts";

test("all 14 saved IDs link through location, scene and activity registries", () => {
  assert.equal(locationIds.length, 14);
  assert.deepEqual(locations.map(location => location.id), [...locationIds]);
  assert.deepEqual(Object.keys(scenes), [...locationIds]);
  assert.deepEqual(Object.keys(activityDefinitions), [...locationIds]);
  for (const location of locations) {
    assert.equal(location.enabled, true);
    assert.deepEqual(location.activityIds, [location.id]);
    assert.equal(sceneSkinFor(location.sceneId).sceneId, location.id);
    assert.equal(activityDefinitions[location.id].sceneId, location.sceneId);
    assert.ok(activityDefinitions[location.id].inputModes.includes("tap"));
    for (const path of sceneSkinFor(location.sceneId).assets) assert.ok(existsSync("public" + path), path);
  }
  assert.equal(stops.filter(stop => stop.npc).length, 6);
  assert.equal(fish.length, 15);
});

test("activity rewards distinguish skill, collection, quest and leisure; random play never grants transferable Xu", () => {
  const skill = locationIds.filter(id => activityDefinitions[id].rewardPolicy === "skill-xu");
  assert.deepEqual(skill, ["market","lion","fishing","lim","choi","treasure"]);
  assert.equal(locationIds.filter(id => activityDefinitions[id].rewardClass === "collection").length, 4);
  assert.equal(locationIds.filter(id => activityDefinitions[id].rewardClass === "leisure").length, 4);
  assert.equal(activityDefinitions.bau.rewardPolicy, "none");
  assert.equal(activityDefinitions.fortune.rewardPolicy, "guest-collectible");
});

test("each activity resolves to its own available scene artwork", () => {
  const art = locationIds.map(id => scenes[id].art);
  assert.equal(new Set(art).size, 14, "each of the 14 destinations has a distinct scene background");
  for (const name of art) assert.ok(existsSync(`public/assets/${name}.webp`), name);
});

test("each skin has valid normalized geometry and the same hotspot IDs", () => {
  const island = mapSkinManifest("island");
  const lakeside = mapSkinManifest("lakeside");
  assert.notEqual(island.background, lakeside.background);
  assert.deepEqual(island.hotspots.map(item => item.locationId), lakeside.hotspots.map(item => item.locationId));
  assert.notDeepEqual(island.hotspots, lakeside.hotspots);
  for (const skin of [island, lakeside]) {
    assert.ok(existsSync("public" + skin.background));
    assert.equal(new Set(skin.hotspots.map(item => item.locationId)).size, skin.hotspots.length);
    for (const { locationId, x, y, w, h } of skin.hotspots) {
      assert.ok(locationIds.includes(locationId));
      assert.ok(x >= 0 && w > 0 && x + w <= 1);
      assert.ok(y >= 0 && h > 0 && y + h <= 1);
    }
  }
});

test("environment boundary uses device time; guest envelope uses the Vietnam date", () => {
  const samples = [[299, "night"], [300, "morning"], [599, "morning"], [600, "day"],
    [959, "day"], [960, "sunset"], [1109, "sunset"], [1110, "night"], [1439, "night"]];
  for (const [minute, phase] of samples) assert.equal(phaseAt(minute), phase);
  assert.notEqual(vietnamDay(new Date("2026-12-09T16:59:59Z")), vietnamDay(new Date("2026-12-09T17:00:00Z")));
});

test("guest saves retain legacy coins, fish, wishes and new default fields", () => {
  const store = new Map([["loc-coins", "153"], ["loc-wishes", "2"]]);
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
  });
  try {
    const guest = readProgress();
    assert.equal(guest.coins, 153);
    assert.equal(guest.earlierWishes, 2);
    writeProgress({ ...guest, fish: { "Cá Chép Vàng": 1 }, wishes: [{ text: "An yên", place: "Bến Hoa Đăng" }] });
    assert.deepEqual(readProgress().fish, { "Cá Chép Vàng": 1 });
    assert.equal(readProgress().wishes[0].text, "An yên");
    assert.equal(readProgress().fishBlessing, "");
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  }
});

test("offline online-wallet adapter returns unavailable instead of a fake receipt", async () => {
  assert.equal(guestAuth.status, "guest");
  for (const result of await Promise.all([
    unavailableWallet.balance(),
    unavailableWallet.history(),
    unavailableWallet.transfer({ receiverId: "demo", amount: 100, idempotencyKey: crypto.randomUUID() }),
  ])) {
    assert.equal(result.ok, false);
    assert.equal(result.error.code, "UNAVAILABLE");
    assert.ok(result.error.requestId);
  }
});
