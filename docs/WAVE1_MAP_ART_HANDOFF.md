# Wave 1: map, scenes and art handoff

## Delivered

- Preserved both map skin IDs and the 14 existing location IDs. Adjusted pin coordinates for the two illustrations and set the hotspots from the same normalized map coordinates.
- Replaced repeated text markers with matching item atlas symbols. Map pins stay keyboard accessible and expose their full place names; selecting a pin opens its scene immediately, while dragging the path still moves the optional avatar.
- Kept the map proportional on narrow screens, fixed the resize observer to track map aspect ratio changes, and added loading, fallback and unavailable art status.
- Uses the generated NPC atlas for roaming map characters and existing NPC, fish, props and item atlases in scenes and activities. The hand-authored UI frame now decorates scene art.
- Uses the night pond image for both the fishing pond and lantern scene at night. Map lighting transitions over one minute; lanterns glow at night, and water, clouds, petals/fireflies, mist, and scene incense smoke are included. Existing manual phase, reduced-motion, audio and battery-saving controls remain available.
- Scene art remains demand-loaded and has a fallback sequence. Map skin changes do not change the guest save or location/activity IDs.

## Browser evidence

Real browser screenshots captured in Microsoft Edge at 320×740, 390×844, 768×1024 and 1440×1000 CSS pixels, plus the second skin and scene views. These are viewport checks, not physical phone testing.

- Before: [map at 390 px](evidence/map-before-390.png), [map at 1440 px](evidence/map-before-1440.png)
- After: [map at 320 px](evidence/map-after-320.png), [390 px](evidence/map-after-390.png), [768 px](evidence/map-after-768.png), [1440 px](evidence/map-after-1440.png), [lakeside skin at 390 px](evidence/map-after-lakeside-390.png), [Thần Tài scene](evidence/scene-after-luck-390.png), [night lantern scene](evidence/scene-after-pond-night-390.png)

## Verification

- `node --import ./tests/register.mjs --test tests/contracts.test.mjs tests/engines.test.mjs`: 9 passed. Includes both skins, all 14 hotspot IDs, normalized bounds, scene and activity registries, local-time phase boundaries, guest save compatibility, and fish atlas references.
- `node --test tests/wallet.test.mjs`: 1 local PGlite test passed (part of the current shared checkout).
- Browser smoke check confirmed 14 pins, no horizontal overflow at the four viewport sizes, no page errors during skin/scene switching, the pond night art selection, and the map image fallback.
- `npm run typecheck` currently reports errors in the concurrently edited `src/contracts/activity-rewards.ts`; those errors are outside this map/art change. A clean build of the wider in-progress integration has not been rerun after those edits.
- Screenshots use the development server and include its small Next.js badge.
