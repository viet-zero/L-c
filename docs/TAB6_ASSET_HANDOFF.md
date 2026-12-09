# Tab 6 — Art, audio, UI handoff

Date: 2026-12-09

## Delivered

- `public/assets/asset-manifest.json` lists current files and planned assets with id, path, type, bytes, source, license, and status.
- `public/assets/scene-pond-night.webp` is a newly generated 1536 × 1024 night pond illustration, WebP, 291,244 bytes. Prompt: “Polished 2D miniature diorama background of a peaceful Vietnamese village pond at night during Tết; lotus leaves, curved stone bridge, red-tile pavilion, lanterns and plum blossoms; open water for overlays; readable at 390px; no UI, text, characters, or watermark.” Source: OpenAI image generation in this task. Review applicable service terms before commercial release.
- `public/assets/npc-atlas.webp` is a transparent 4 × 2 atlas with six Vietnamese chibi NPCs plus two Bé Mùi poses (332,118 bytes).
- `public/assets/fish-atlas.webp` is a transparent 5 × 3 atlas with fifteen fish (482,600 bytes).
- `public/assets/props-atlas.webp` is a transparent 4 × 4 atlas with sixteen Tết village props (616,454 bytes).
- `public/assets/items-atlas.webp` is a transparent 6 × 5 atlas with thirty inventory icons (774,210 bytes).
- `public/assets/ui-frame.svg` is an 1,819-byte hand-authored vector frame asset.
- Atlas prompts: “Eight-cell 4 × 2 transparent atlas: scholar with brush, market vendor, lantern bearer, đàn bầu musician, temple gardener, village guide, and two Bé Mùi goat poses”; “Fifteen Vietnamese freshwater fish in a 5 × 3 transparent atlas: koi, goldfish, carp, catfish, silver carp, red-tail carp, black carp, grass carp, loach, gourami, climbing perch, snakehead, moon koi, lotus koi, golden baby fish”; “Sixteen Vietnamese Tết props in a 4 × 4 transparent atlas: lantern, mai branch, đào branch, bánh chưng, brush and inkstone, drum, lion head, tea set, gold ingot, incense burner, paper fan, lotus lantern boat, flower basket, gift envelope, festival pennant, jade wind chime”; “Thirty inventory icons in a 6 × 5 transparent atlas: bánh chưng, gift envelope, gold and jade coins, brush, inkstone, red and lotus lanterns, wish ribbon, fan, mai and đào blossoms, cup, teapot, drum, lion head, lucky knot, pendant, koi, goldfish, rice bowl, flower basket, incense, burner, map scroll, treasure box, pennant, wish leaf, vase, goat badge”. All require clean separate cells, no text or watermark, red/gold/paper/jade palette, and readability at 40–48px.

## Inventory and status

- Two map skins exist (1,273,400 bytes combined). Their visual quality is suitable for review, but the repository has no creator or license record. Both are marked placeholder until cleared.
- Eight distinct scene backgrounds are already used by the scene registry. The new ninth scene illustration is ready for review but is not connected to a scene.
- Four older character files (player, scholar, vendor, goat) have no recorded origin/license and remain placeholders. The new atlas supplies six NPC designs and two Bé Mùi poses, marked generated-review pending final art and license review.
- The new atlases supply fifteen fish, sixteen reusable props, and thirty item icons. They are delivery files only; they are not sliced or connected to inventory, fishing, or scene rendering.
- Three background tracks remain to be composed or licensed. `src/festival/audio.ts` synthesizes short tones and is not a music library.
- Existing map and scene paintings are flattened images. Water, lighting, and particles have separate CSS/runtime overlays, but dedicated foreground/background art layers and reusable props are not available.
- The current UI already has mobile layout rules, `viewport-fit=cover`, safe-area padding on scenes, reduced-motion styling, and night color treatment. No game logic or shared CSS was changed in this task.

## Measured sizes

- Map skins: 1,273,400 bytes (1.21 MiB), under the proposed 2 MB target.
- Eight currently registered scene backgrounds: 906,644 bytes (0.86 MiB). Including the new unconnected night illustration: 1,197,888 bytes (1.14 MiB), under the proposed 2 MB target.
- All 23 files currently in `public/assets`: 4,744,806 bytes (4.52 MiB), including the manifest and new art. The map skins total 1,273,400 bytes (1.21 MiB); the nine background images total 1,197,888 bytes (1.14 MiB). Both groups are below the proposed 2 MB targets.
- The new night WebP was resized to 1536 × 1024 and encoded at quality 84. Atlas WebPs were downscaled only where the source exceeded 1536 pixels and encoded at quality 88 with alpha quality 100. Existing assets were not resized or overwritten.

## Review still required

- Confirm creator/license evidence for existing assets before marking them production.
- Connect the new night background through the approved scene skin configuration.
- Compose/license three background tracks, then test actual loading and the generated atlas assets in their eventual consumers.
- A live 390 × 844 browser viewport was inspected. The village map image is cropped by the portrait viewport, leaving some edge hotspot labels clipped; the separate pond scene fits the mobile width.
- The “Đêm hội” setting was selected and the fishing scene was opened. The existing scene background darkens correctly. The newly generated pond night art is not yet connected to the scene.
- Slow-network behavior was not verified because this browser session exposes no bandwidth throttle. The current scene uses a blank tinted field behind its image while it loads, but no explicit loading indicator is present.
- The temporary viewport override was reset after inspection. No real-device iPhone/Android check was performed.
