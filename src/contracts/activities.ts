import type { ActivityDefinition, ActivityId, InputMode } from "./loc";

type Reward = ActivityDefinition["rewardPolicy"];
function define(id: ActivityId, inputModes: readonly InputMode[], rewardPolicy: Reward = "none"): ActivityDefinition {
  return { id, sceneId: id, version: 1, inputModes, rewardPolicy };
}

export const activityDefinitions = {
  letters: define("letters", ["tap", "keyboard"], "guest-collectible"),
  market: define("market", ["tap", "keyboard"], "guest-daily"),
  lion: define("lion", ["tap", "keyboard"], "guest-collectible"),
  lantern: define("lantern", ["tap", "keyboard"], "guest-collectible"),
  tree: define("tree", ["tap", "keyboard"], "guest-collectible"),
  fishing: define("fishing", ["tap", "swipe", "keyboard"], "guest-collectible"),
  fortune: define("fortune", ["tap", "shake", "keyboard"], "guest-collectible"),
  luck: define("luck", ["tap", "shake", "keyboard"]),
  incense: define("incense", ["tap", "hold", "keyboard"]),
  bau: define("bau", ["tap", "keyboard"]),
  lim: define("lim", ["tap", "keyboard"], "guest-collectible"),
  choi: define("choi", ["tap", "keyboard"], "guest-collectible"),
  pet: define("pet", ["tap", "keyboard"], "guest-collectible"),
  treasure: define("treasure", ["tap", "keyboard"], "guest-collectible"),
} satisfies Record<ActivityId, ActivityDefinition>;
