# Wave 2 — art, UI and mobile verification

## Art direction and references

The two user-supplied images informed the festival palette and pond atmosphere. The compact village map stays a compact village map; this wave does not add walkable open-world terrain. Existing 14 stable location IDs and both map skins remain unchanged.

All fourteen activity IDs now have a distinct background in `src/festival/scenes.ts`. The lantern/night pond art and four highlighted scenes (Long Ngư Hồ, Miếu Thần Tài, Thiên Cơ Các, Miếu An Nhiên) retain their individual illustrations. Five reused backgrounds were replaced with original scene art; the wish-tree scene now also has its own background. New generated scenes are 1440 pixels wide, converted to WebP quality 81, between 170 KB and 357 KB, and load only when a scene opens. Names and dimensions are kept with the asset manifest.

| Activity | Background |
| --- | --- |
| Xin chữ đầu xuân | `letters.webp` |
| Gói bánh chưng | `market.webp` |
| Gõ trống múa lân | `lion.webp` |
| Thả hoa đăng | `lantern.webp`; time switches to `scene-pond-night.webp` at night |
| Treo điều ước | `activity-tree-wish.webp` |
| Câu nguyện ước | `scene-fishing.webp`; time switches to `scene-pond-night.webp` at night |
| Rút quẻ Khai Xuân | `scene-fortune.webp` |
| Lắc cây tài lộc | `scene-luck.webp` |
| Thắp hương tượng trưng | `scene-incense.webp` |
| Chơi bầu cua | `activity-bau-cua.webp` |
| Nối lời ngày hội | `activity-hoi-lim.webp` |
| Ghép thẻ Bài Chòi | `activity-bai-choi.webp` |
| Chăm Bé Mùi | `activity-be-mui.webp` plus the Bé Mùi sprite |
| Tìm bảo vật | `activity-cong-lang.webp` |

Scene overlays now select matching generated item/fish sprites for the activity. The lì xì, drum and wish result use project sprites. Bầu Cua no longer uses platform emoji: its six faces are drawn as small accessible vector illustrations with text labels. The 15 fish, NPC sheet, prop sheet and 30 item icons remain the project atlases.

### Generated-scene prompt set

All six scene backgrounds used Images 1 and 2 from the user attachments as art references, with a shared brief: original horizontal Vietnamese Tết storybook illustration, hand-painted chibi details, warm vermilion/apricot/jade/cream palette, no interface/text/logo/watermark, and clear negative space for controls.

- `activity-bau-cua.webp`: intimate plum-blossom game garden, circular low table with six covered dice cups, lanterns and festival booth.
- `activity-hoi-lim.webp`: Bắc Ninh quan họ pavilion, calm river landing, blossoms, lanterns and hills; clear central dialogue space.
- `activity-bai-choi.webp`: central Vietnamese Bài Chòi clearing encircled by bamboo watchtowers, drum stand and flags; open stage.
- `activity-be-mui.webp`: cozy fenced goat garden, shed, feeding basket, spring flowers and clear foreground for the existing goat sprite.
- `activity-cong-lang.webp`: old village gate and spring lane, baskets, lantern hook and subtle keepsake clue placements.
- `activity-tree-wish.webp`: large peach tree with wish ribbons, quiet pond edge and open foreground for controls.

Files are original generation outputs converted to optimized WebP. The six new manifest records identify OpenAI image generation and mark license review as required before commercial release. Existing map and scene placeholders whose authorship/license were not recorded remain flagged in `asset-manifest.json`; those records are not presented as cleared.

## Browser evidence

The screenshots below were captured from the production build in Microsoft Edge by playing each activity to its result at a 390×844 CSS viewport. They include the rendered scene and gameplay UI (full page), not mockups.

| Activity | Screenshot |
| --- | --- |
| Chợ Tết · Gói bánh | [market](evidence/wave2-activities/activity-market-390.png) |
| Nhà Ông Đồ · Xin chữ | [letters](evidence/wave2-activities/activity-letters-390.png) |
| Long Ngư Hồ · Câu cá | [fishing](evidence/wave2-activities/activity-fishing-390.png) |
| Bến Hoa Đăng · Thả đèn | [lantern](evidence/wave2-activities/activity-lantern-390.png) |
| Sân Hội Xuân · Múa lân | [lion](evidence/wave2-activities/activity-lion-390.png) |
| Cây Đào · Điều ước | [tree](evidence/wave2-activities/activity-tree-390.png) |
| Thiên Cơ Các · Rút quẻ | [fortune](evidence/wave2-activities/activity-fortune-390.png) |
| Miếu Thần Tài | [luck](evidence/wave2-activities/activity-luck-390.png) |
| Miếu An Nhiên · Nghi thức | [incense](evidence/wave2-activities/activity-incense-390.png) |
| Chiếu Bầu Cua | [bầu cua](evidence/wave2-activities/activity-bau-390.png) |
| Bến Quan Họ · Hội Lim | [quan họ](evidence/wave2-activities/activity-lim-390.png) |
| Chòi Xuân · Bài Chòi | [bài chòi](evidence/wave2-activities/activity-choi-390.png) |
| Vườn Bé Mùi | [pet](evidence/wave2-activities/activity-pet-390.png) |
| Cổng Làng · Bảo vật | [treasure](evidence/wave2-activities/activity-treasure-390.png) |

Map screenshots were captured at [320](evidence/wave2-activities/map-320.png), [390](evidence/wave2-activities/map-390.png), [768](evidence/wave2-activities/map-768.png) and [1440](evidence/wave2-activities/map-1440.png) pixels wide. A 320-pixel scene, [delayed art load](evidence/wave2-activities/slow-load-tree-390.png), [failed-art fallback](evidence/wave2-activities/asset-fallback-390.png), and [night pond](evidence/wave2-activities/pond-night-390.png) captures document the additional paths.

## UX and performance changes

- The scene return bar stays visible while scrolling long activity controls and respects safe-area top/bottom insets. Map and activity controls keep minimum touch sizes; the 14 map hotspot IDs and normalized geometry are covered by the existing map tests.
- Map and scene use the same phase state. Existing dawn/day/sunset/night lighting, manual phase selector, reduced-motion, and battery-saving controls remain active across scene navigation.
- Scene art shows a loading status, then falls back to the village skin if the preferred art fails; gameplay controls remain usable. Scenes are mounted on demand. The service worker now pre-caches only the two map skins and PWA icons; other `/assets/` are cached after they are first requested, avoiding a large all-scenes install download. Auth and transaction endpoints remain network-only.
- The existing experience preserves progress through skin changes and browser reload. Gameplay uses a compact fixed set of activities and does not require walking.

## Verification

`npm run typecheck`, `npm test`, and `npm run build` pass. `npm run test:e2e` uses the production build and Microsoft Edge; it plays all 14 activities, confirms one screenshot exists per activity, checks map width 320/390/768/1440, checks scene layouts at 320/390/768/1440 and 844×390 landscape, changes map skin, reloads progress, verifies offline play, delays a scene image to inspect loading, and aborts one scene image to check the fallback.

These are browser viewport checks, not tests on physical iPhone/Android devices. Safe-area CSS is exercised with the runtime `env()` values; actual hardware keyboards, sensors and orientation behavior still warrant physical-device review.
