import type { SceneId, SceneSkinManifest } from "../contracts/loc";

export type Moment = "idle" | "draw" | "shake" | "cast" | "bite" | "caught" | "lit" | "wish";
type Scene = {
  art: string; theme: string; layout: "studio" | "water" | "hall" | "garden";
  nearby?: SceneId[]; sound: number;
};
export const scenes = {
  letters: { art: "letters", theme: "ink", layout: "studio", nearby: ["market", "fishing"], sound: 2 },
  market: { art: "market", theme: "jade", layout: "studio", nearby: ["letters", "lion"], sound: 2 },
  lion: { art: "lion", theme: "vermilion", layout: "hall", nearby: ["bau", "choi"], sound: 0 },
  lantern: { art: "lantern", theme: "lotus", layout: "water", nearby: ["fishing", "tree"], sound: 4 },
  tree: { art: "activity-tree-wish", theme: "lotus", layout: "garden", nearby: ["lantern", "letters"], sound: 4 },
  fishing: { art: "scene-fishing", theme: "jade", layout: "water", nearby: ["lantern", "lim"], sound: 3 },
  fortune: { art: "scene-fortune", theme: "ink", layout: "studio", nearby: ["letters", "incense"], sound: 2 },
  luck: { art: "scene-luck", theme: "vermilion", layout: "garden", nearby: ["market", "fortune"], sound: 3 },
  incense: { art: "scene-incense", theme: "lotus", layout: "hall", nearby: ["lantern", "fortune"], sound: 2 },
  bau: { art: "activity-bau-cua", theme: "vermilion", layout: "hall", nearby: ["lion", "choi"], sound: 1 },
  lim: { art: "activity-hoi-lim", theme: "jade", layout: "water", nearby: ["fishing", "choi"], sound: 4 },
  choi: { art: "activity-bai-choi", theme: "vermilion", layout: "hall", nearby: ["lion", "lim"], sound: 2 },
  pet: { art: "activity-be-mui", theme: "jade", layout: "garden", nearby: ["market", "treasure"], sound: 4 },
  treasure: { art: "activity-cong-lang", theme: "vermilion", layout: "garden", nearby: ["pet", "lion"], sound: 3 },
} satisfies Record<SceneId, Scene>;
export function sceneFor(id: SceneId): Scene {
  return scenes[id];
}
export function sceneSkinFor(id: SceneId, phase?: string): SceneSkinManifest {
  const scene = sceneFor(id);
  const defaultAsset = `/assets/${scene.art}.webp`;
  const nightPond = (id === "lantern" || id === "fishing") && phase === "night";
  const assets = [...new Set([nightPond ? "/assets/scene-pond-night.webp" : defaultAsset, defaultAsset, "/assets/lang-xuan-island.webp"])];
  const asset = assets[0];
  return {
    sceneId: id, themeId: scene.theme, assets,
    layers: [{ id: "painting", kind: "background", asset }, { id: "time", kind: "lighting" }, { id: "activity", kind: "effect" }],
  };
}
