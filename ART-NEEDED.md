# Current ImageGen art status — 1 December 2026

This replaces the historical procedural-wall/open-gate request. Canonical checkout: C:/Users/Astry/OneDrive/Desktop/emberfall. Every new structure geometry needs matching intact and half-health art; see HALF-DAMAGE-ASSETS.md.

## Completed: walls and closed gates

- assets/wall-timber.png, wall-stone.png, wall-reinforced.png, wall-barbed.png: four transparent 4×7 atlases. Columns: rail, post, closed gate, alternate rail. Rows: intact, 25/50/75% damage, three crumble frames.
- assets/wall-card.png: transparent 1024-square Build thumbnail.
- assets/wall-gates-{timber,stone,reinforced,barbed}.png: separate detailed seven-state closed gates. Read actual source rectangles/connector registration from wall-gates-metadata.json; raw generated row spacing varies. Runtime alpha below 190 is removed, connector-ground anchors/y shear yield exact 2:1 projection, real rail bridge strips close joins, and gate paint/roof uses height 1.25.
- js/wall-art.js / js/wall-gate-art.js handle village/camp painted walls, HP transitions and finite collapse/fade. Existing procedural load-failure fallback and unchanged wall economy/shared HP remain.
- WALL-ART-PROMPTS.md contains exact prompts, original archive paths, alpha measurements and production details. Original generated PNGs remain preserved.

## Completed: unique Archer Lodge and upgraded Cottage

assets/growth-buildings.png: transparent 2×2 sheet with intact warm olive Archer Lodge / two-storey Cottage above their matching half-health frames. StructureArt integrates the geometry; level-2+ Cottage heightScale is 1.18. archer-lodge-ui.png / cottage-level2-ui.png are cropped production exports from that genuine generated source. See GROWTH-ART.md.

## Still needed: unique Giant Lodge geometry

Giant Lodge still shares Barracks geometry and its existing color treatment. Generate unique oversized doors, heavy stone and beams, intact plus matching half-health art. Match the village's warm painted isometric camera/footprint, identical anchors and scale; damaged art must remain standing and recognizable. Register the pair in StructureArt/half-damage coverage and export matching UI art.

## Optional effects remain removed

Tower watchkeeper and Elixir Well bubbling/steam remain archived under save-backups/removed-atmosphere-update-2026-11-30/. Do not restore them unless the owner explicitly requests it.

## Validation

Current automated result: 37 suites passing. Root is still completing full manual tutorial QA; do not claim it finished. Only use a muted seeded 127.0.0.1:5180 save. Owner localhost:5173 and previous 127.0.0.1:5173 saves remain untouched. Regenerate checksums after final root QA and final edits.


Latest 1 December update: Archer Fence now has successful generated full-wall and integrated corner sprite sets, including half-health and wall collapse frames. Procedural crossbow fallback removed. See ARCHER-FENCE-REPLACEMENT-ART.md; older fallback-needed notes are superseded.


## Completed 3 December 2026 — Giant Lodge

The unique Giant Lodge is now generated and wired, including matching half-health geometry, fixed ground registration, UI card export, loading readiness and existing timber debris. This supersedes the older still-needed Giant Lodge section. See UI-ART.md for exact prompts and validation. Other buildings/walls and the removed atmosphere effects were preserved.


## Open lodge replacement — 3 December 2026

Archer and Giant Lodges now use open training bays/decks with role-specific equipment and matching half-health art. Both are empty of people per the owner. This supersedes the previous closed Giant Lodge and growth-sheet Archer appearance. See OPEN-LODGES-ART.md. Original growth/Cottage artwork remains preserved.
