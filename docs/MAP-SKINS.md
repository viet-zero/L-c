# Map skin contract

`locationRegistry` in `src/festival/world.ts` owns stable destination IDs and scene/activity links. A skin owns only art, normalized map geometry, and normalized hit areas; activity state stays in the location registry and progress store.

```ts
type MapSkin = {
  id: string;
  version: number;
  background: string;
  width: number;
  height: number;
  hotspots: Array<{
    locationId: string;
    x: number; // normalized left edge, 0..1
    y: number; // normalized top edge, 0..1
    w: number; // normalized width, at least 44 / rendered map width
    h: number; // normalized height, at least 44 / rendered map height
  }>;
  layers: { lanterns: Point[]; water: Point[]; occlusion: Occlusion[] };
  audio?: string;
};
```

The runtime examples are `skins.island` (`/assets/lang-xuan-island.webp`) and `skins.lakeside` (`/assets/lang-xuan.webp`). They use different artwork and hotspot layouts while sharing all 14 IDs. Both keep route/actor geometry and atmosphere layers with the skin. `validateSkins(assetPaths)` checks unknown, duplicate, missing and out-of-bounds hotspots and missing background assets.
