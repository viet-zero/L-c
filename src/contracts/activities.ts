import type { ActivityDefinition, ActivityId, InputMode } from "./loc";

type ActivityClass = ActivityDefinition["rewardClass"];
type Reward = ActivityDefinition["rewardPolicy"];
function define(id: ActivityId, inputModes: readonly InputMode[], rewardClass: ActivityClass, rewardPolicy: Reward = "none"): ActivityDefinition {
  return { id, sceneId: id, version: 1, inputModes, rewardClass, rewardPolicy };
}

export const activityDefinitions = {
  letters: define("letters", ["tap", "keyboard"], "collection", "guest-collectible"),
  market: define("market", ["tap", "keyboard"], "skill", "skill-xu"),
  lion: define("lion", ["tap", "keyboard"], "skill", "skill-xu"),
  lantern: define("lantern", ["tap", "keyboard"], "collection", "guest-collectible"),
  tree: define("tree", ["tap", "keyboard"], "collection", "guest-collectible"),
  fishing: define("fishing", ["tap", "swipe", "keyboard"], "skill", "skill-xu"),
  fortune: define("fortune", ["tap", "shake", "keyboard"], "leisure", "guest-collectible"),
  luck: define("luck", ["tap", "shake", "keyboard"], "leisure"),
  incense: define("incense", ["tap", "hold", "keyboard"], "leisure"),
  bau: define("bau", ["tap", "keyboard"], "leisure"),
  lim: define("lim", ["tap", "keyboard"], "skill", "skill-xu"),
  choi: define("choi", ["tap", "keyboard"], "skill", "skill-xu"),
  pet: define("pet", ["tap", "keyboard"], "collection", "guest-collectible"),
  treasure: define("treasure", ["tap", "keyboard"], "quest", "skill-xu"),
} satisfies Record<ActivityId, ActivityDefinition>;
