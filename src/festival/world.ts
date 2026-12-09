import { stops, type Stop } from "./content";
import type { MapSkinManifest } from "../contracts/loc";

export type Point = { x: number; y: number };
export type MapStop = { id: Stop["id"]; pin: Point; approach: Point; label?: string };
export type MapHotspot = { locationId: Stop["id"]; x: number; y: number; w: number; h: number };
export type Occlusion = { outline: Point[]; base: number };
export type MapSkin = {
  name: string; image: string; ratio: number; start: number;
  places: MapStop[]; hotspots: MapHotspot[]; paths: Point[]; links: [number, number][];
  actors: { sprite: "scholar" | "vendor" | "goat"; route: number[] }[];
  lanterns: Point[]; water: Point[]; occlusion: Occlusion[];
};
const p = (x: number, y: number): Point => ({ x, y });
const place = (id: Stop["id"], x: number, y: number, px: number, py: number, label?: string): MapStop =>
  ({ id, pin: p(x, y), approach: p(px, py), label });

export const skins = {
  island: {
    name: "Làng Xuân trên mây",
    image: "/assets/lang-xuan-island.webp",
    ratio: 1.5,
    start: 0,
    hotspots: [] as MapHotspot[],
    places: [
      place("letters", 15, 32, 17, 37, "Nhà Ông Đồ"),
      place("market", 77, 29, 72, 37, "Chợ Tết"),
      place("lion", 23, 61, 26, 58, "Sân Hội Xuân"),
      place("tree", 50, 38, 49, 51, "Cây điều ước"),
      place("fishing", 75, 51, 67, 48, "Hồ nguyện ước"),
      place("lantern", 82, 65, 76, 71, "Bến Hoa Đăng"),
      place("pet", 50, 73, 49, 81, "Vườn Bé Mùi"),
      place("fortune", 29, 23, 31, 32, "Thiên Cơ Các"),
      place("luck", 61, 24, 60, 29, "Miếu Thần Tài"),
      place("incense", 87, 41, 83, 37, "Miếu An Nhiên"),
      place("bau", 32, 65, 33, 69, "Chiếu Bầu Cua"),
      place("lim", 69, 59, 66, 61, "Bến Quan Họ"),
      place("choi", 39, 44, 39, 48, "Chòi Xuân"),
      place("treasure", 12, 48, 17, 48, "Cổng Làng"),
    ],
    paths: [
      p(34, 72), p(39, 60), p(41, 52), p(49, 51), p(60, 51), p(67, 48), p(69, 40),
      p(72, 37), p(83, 37), p(60, 29), p(55, 26), p(49, 24), p(42, 28), p(31, 32),
      p(17, 37), p(26, 39), p(33, 43), p(21, 45), p(19, 51), p(26, 58), p(63, 60),
      p(67, 65), p(76, 71), p(33, 76), p(38, 82), p(45, 84), p(49, 81),
    ],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [6, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [13, 15], [15, 16], [16, 2], [15, 17], [17, 18], [18, 19], [4, 20], [20, 21], [21, 22], [0, 23], [23, 24], [24, 25], [25, 26]],
    actors: [{ sprite: "scholar", route: [14, 13, 15, 16] }, { sprite: "vendor", route: [8, 7, 6, 9] }, { sprite: "goat", route: [25, 26] }],
    lanterns: [p(13.5, 17.3), p(22.6, 18.8), p(27.4, 17.5), p(32, 16.5), p(35, 15.8), p(63, 22), p(68, 24), p(79.8, 26.7), p(84.5, 26.7)],
    water: [p(87, 54), p(76, 62), p(82, 65), p(79, 45)],
    occlusion: [
      { base: 35.5, outline: [p(7.7, 26), p(12, 22), p(15.5, 21.8), p(17, 24), p(18, 31.7), p(15.5, 34.8), p(10, 35.8), p(7.8, 33)] },
      { base: 40.9, outline: [p(37.1, 36.2), p(39.5, 32.4), p(41.2, 28.9), p(45.3, 25.8), p(48.6, 24.8), p(52.4, 25.1), p(54.8, 26.5), p(57.7, 29.2), p(59.2, 32.8), p(62.8, 36.3), p(60, 40.5), p(56, 41.2), p(52.4, 39.5), p(50.2, 41), p(47.7, 38.7), p(42.8, 39.4)] },
      { base: 78.6, outline: [p(38.5, 69.4), p(41.5, 64.1), p(47.8, 60.1), p(54.5, 59.5), p(57, 66.9), p(54.8, 72), p(53.1, 76.3), p(49.5, 79.2), p(44, 78.9), p(41, 76.5)] },
    ],
  },
  lakeside: {
    name: "Làng Xuân ven hồ",
    image: "/assets/lang-xuan.webp",
    ratio: 1.5,
    start: 0,
    hotspots: [] as MapHotspot[],
      places: [
      place("letters", 24, 34, 24, 50, "Nhà Ông Đồ"),
      place("market", 78, 35, 76, 48, "Chợ Tết"),
      place("lion", 25, 68, 35, 73, "Sân Hội Xuân"),
      place("tree", 50, 45, 48, 64, "Cây điều ước"),
      place("fishing", 65, 76, 59, 70, "Hồ nguyện ước"),
      place("lantern", 81, 65, 80, 58, "Bến Hoa Đăng"),
      place("pet", 45, 74, 43, 70, "Vườn Bé Mùi"),
      place("fortune", 35, 29, 34, 44, "Thiên Cơ Các"),
      place("luck", 64, 34, 63, 50, "Miếu Thần Tài"),
      place("incense", 86, 47, 76, 48, "Miếu An Nhiên"),
      place("bau", 26, 56, 35, 62, "Chiếu Bầu Cua"),
      place("lim", 53, 40, 55, 49, "Bến Quan Họ"),
      place("choi", 34, 62, 37, 57, "Chòi Xuân"),
      place("treasure", 13, 55, 24, 50, "Cổng Làng"),
    ],
    paths: [p(43, 70), p(35, 73), p(37, 57), p(24, 50), p(34, 44), p(48, 64), p(61, 53), p(63, 50), p(76, 48), p(80, 58), p(66, 57), p(59, 70)],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 4], [2, 0], [0, 5], [5, 6], [6, 7], [7, 8], [8, 9], [10, 9], [10, 6], [5, 11]],
    actors: [{ sprite: "scholar", route: [3, 4, 2] }, { sprite: "vendor", route: [8, 7, 6] }, { sprite: "goat", route: [0, 5, 11] }],
    lanterns: [p(14, 28), p(20, 26), p(31, 29), p(74, 31), p(85, 34), p(94, 36)],
    water: [p(91, 84), p(76, 88), p(89, 72), p(69, 80)],
    occlusion: [
      { base: 58, outline: [p(41, 25), p(48, 23), p(56, 27), p(62, 36), p(58, 47), p(51, 49), p(51, 58), p(47, 58), p(46, 49), p(38, 45), p(35, 39)] },
    ],
  },
} satisfies Record<string, MapSkin>;
export type SkinId = keyof typeof skins;

/** Normalize the painted map's percentage coordinates at the public contract boundary. */
export function mapSkinManifest(id: SkinId): MapSkinManifest {
  const skin = skins[id];
  return {
    id, version: 1, background: skin.image, width: 1536, height: 1024, audio: null,
    hotspots: skin.places.map(({ id: locationId, pin }) => {
      const w = 0.09, h = 0.05;
      return { locationId, x: pin.x / 100 - w / 2, y: pin.y / 100 - h / 2, w, h };
    }),
    layers: [{ id: "painting", kind: "background", asset: skin.image }, { id: "depth", kind: "foreground" },
      { id: "time", kind: "lighting" }, { id: "weather", kind: "effect" }],
  };
}

// Normalized hit areas travel with each skin and stay aligned with its painted buildings.
for (const skin of Object.values(skins)) {
  skin.hotspots = skin.places.map(({ id, pin }) => ({ locationId: id, x: pin.x / 100 - 0.0225, y: pin.y / 100 - 0.0225, w: 0.045, h: 0.045 }));
}

export const locationRegistry = stops.map(stop => ({
  id: stop.id,
  title: stop.name,
  sceneId: stop.id,
  activityIds: [stop.id],
  enabled: true,
}));

export function validateSkins(assets: string[] = []) {
  const issues: string[] = [];
  const known = new Set(locationRegistry.map(location => location.id));
  for (const [skinId, skin] of Object.entries(skins)) {
    const seen = new Set<string>();
    for (const hotspot of skin.hotspots ?? []) {
      if (!known.has(hotspot.locationId)) issues.push(`${skinId}: unknown location ${hotspot.locationId}`);
      if (seen.has(hotspot.locationId)) issues.push(`${skinId}: duplicate hotspot ${hotspot.locationId}`);
      seen.add(hotspot.locationId);
      if (hotspot.x < 0 || hotspot.y < 0 || hotspot.w <= 0 || hotspot.h <= 0 || hotspot.x + hotspot.w > 1 || hotspot.y + hotspot.h > 1) {
        issues.push(`${skinId}: hotspot outside normalized bounds (${hotspot.locationId})`);
      }
    }
    for (const id of known) if (!seen.has(id)) issues.push(`${skinId}: missing hotspot ${id}`);
    if (assets.length && !assets.includes(skin.image.replace(/^\//, ""))) issues.push(`${skinId}: missing map asset ${skin.image}`);
  }
  return issues;
}

export const pointDistance = (a: Point, b: Point) => Math.hypot((a.x - b.x) * 1.5, a.y - b.y);

export function nearestPath(skin: MapSkin, target: Point) {
  return skin.paths.reduce((best, point, index) => pointDistance(point, target) < pointDistance(skin.paths[best], target) ? index : best, skin.start);
}

// The path graph follows the painted paths. This avoids cutting over a roof or through the pond.
export function walkRoute(skin: MapSkin, start: Point, end: Point) {
  const from = nearestPath(skin, start);
  const to = nearestPath(skin, end);
  const distances = skin.paths.map(() => Infinity);
  const previous = new Map<number, number>();
  const remaining = new Set(skin.paths.keys());
  distances[from] = 0;
  while (remaining.size) {
    const current = [...remaining].reduce((best, item) => distances[item] < distances[best] ? item : best);
    if (current === to || !Number.isFinite(distances[current])) break;
    remaining.delete(current);
    for (const [a, b] of skin.links) {
      const next = a === current ? b : b === current ? a : -1;
      if (!remaining.has(next)) continue;
      const candidate = distances[current] + pointDistance(skin.paths[current], skin.paths[next]);
      if (candidate < distances[next]) {
        distances[next] = candidate;
        previous.set(next, current);
      }
    }
  }
  if (!Number.isFinite(distances[to])) return [start];
  const points = [end, skin.paths[to]];
  let node = to;
  while (node !== from) {
    node = previous.get(node)!;
    points.push(skin.paths[node]);
  }
  return [start, ...points.reverse()].filter((point, index, route) => index === 0 || pointDistance(point, route[index - 1]) > 0.2);
}

export function alongPath(points: Point[], fraction: number) {
  const lengths = points.slice(1).map((point, index) => pointDistance(points[index], point));
  let remaining = fraction * lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] && lengths[i] > 0) {
      const t = remaining / lengths[i];
      const from = points[i], to = points[i + 1];
      return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
    }
    remaining -= lengths[i];
  }
  return points[points.length - 1];
}
