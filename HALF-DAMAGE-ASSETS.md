# Half-health artwork and adaptive building cards

Generated with ImageGen on 30 November 2026. Sources remain in the Codex generated_images archive; originals were copied into assets. Runtime: js/half-damage.js, integrated by js/world.js. UI: js/main.js and the final structure-card rules in clash-ui.css.

## Asset manifest

| File | Layout | Frames |
| --- | --- | --- |
| assets/buildings-half-damaged.png | 4 columns × 2 rows | Town Hall, Gold Mine, Elixir Well, Barracks; Cannon, Archer Tower, Treasury, old wall reference |
| assets/homes-half-damaged.png | 2 columns × 1 row | Settlers’ Cottage; Builders’ Hut |
| assets/walls-half-damaged.png | 4 columns × 2 rows | Timber, stone, reinforced, barbed posts; matching four gateways |

The active Wall uses the wall-tier atlas, not the old reference wall in the core sheet. Role-home aliases preserve existing geometry and colours. All atlases have genuine alpha transparency. Integer cell bounds support odd image heights without sampling another row. Alpha trimming derives individual ground anchors; green ground paint uses prepareGroundTexture to feather into the world.

## Generation briefs

Core edit used assets/buildings.png as reference: preserve the exact 4×2 order, identities, isometric camera and matching warm painted fantasy materials; show moderate battle damage, cracked stone, chipped masonry, a few missing roof tiles and bent timbers. Each building remains standing and recognizable, not a ruin. No smoke/fire overlays or background. Keep cells isolated on transparency.

Homes edit used assets/settlement-buildings.png as reference: preserve Cottage left and Builders’ Hut right, same proportions, perspective, colours and ground footprint. Add moderate cracks, missing tiles and splintered beams without collapsing either structure. Transparent backdrop, separate cells.

Walls brief: new 4×2 sheet of isometric painted-fantasy damaged timber/stone/reinforced/barbed center posts, with corresponding open gateways below. Moderate cracks/chips/bent metal; coherent tier progression and warm village palette; gateway pairs with open passable gaps; generous separation; true transparency. Linked arms remain engine geometry so topology stays connected.

Archive filenames: core exec-bef64378-9764-4098-bb13-62ff847f14cd.png; homes exec-27c3697a-962a-4bf2-b713-d49364dfc807.png; walls exec-8b05d359-0a60-4d95-bf9f-99e34d8d5587.png, under C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e.

## Adding future structures

1. Generate intact and half-health images together, using the intact design as the damage reference. Match viewpoint, silhouette, proportions, footprint, anchors, scale and palette. Damage must read at game scale while remaining functional.
2. Add an explicit HALF_DAMAGE_ART mapping for every BUILDINGS type; add its atlas loader/frame if it has a new design. Sharing a frame is appropriate only when the healthy artwork shares that geometry too.
3. Choose its rubble material in destruction.js. Add a bespoke severe state if game rules require one; the Town Hall always retains its special 100-HP state.
4. Keep the finite half-health transition separate from gameplay HP; no repeat shake every hit and no fresh damage animation when loading a damaged save.
5. Run all tests and inspect intact → half-health → repair and half-health → collapse → fade in isolated port 5180. Never seed the owner’s save.



## Adaptive structure cards and half-health artwork — 30 November 2026

Owner requirement: finite structure-detail cards must expand/adapt to show all their controls without an internal scrollbar. The selected building panel now uses a wider two-row grid, a wrapping full-width action row, compact mobile layout and short-window sizing. Health/staffing stay above the controls. Repair/Move/Collect/Upgrade and Town Hall Bank are fully visible. Collect all hides while a structure card is open to prevent covering mobile actions; it returns on close. Tested at 1280×720, 1105×600 and 390×844 with actual well/Town Hall cards; scrollHeight equals clientHeight and no card scrollbars. This rule concerns finite information/action cards, not arbitrarily long lists.

Generated transparent atlases: assets/buildings-half-damaged.png (4×2 core buildings), assets/homes-half-damaged.png (2×1 cottage/hut), assets/walls-half-damaged.png (4×2 timber/stone/reinforced/barbed posts and corresponding gates). Every current BUILDINGS key has an explicit HALF_DAMAGE_ART mapping in js/half-damage.js. Archer/Giant role homes share the same Barracks geometry as their healthy artwork; the Giant colour treatment is retained and the Archer remains untinted. Half-health foundations use existing grass feathering. Wall links remain procedural and connected; the central post or gate receives generated damage art for its tier.

At positive HP ≤50% maximum, the renderer makes one 0.6-second smooth transition to the partially damaged image, with a short diminishing shake/dust burst. Repeated hits below half do not restart it. Loaded damaged buildings appear damaged immediately. Repair crossfades back to healthy art. Collapse continues from damaged artwork, avoiding a flash of a restored building. Town Hall's separate severe 100-HP broken sprite and permanent survival rule take precedence; other destroyed structures still use the finite rubble/fade system and keep their gameplay ruin/rebuild footprint.

Repair behaviour is unchanged economically: surviving, completed damaged buildings repair instantly to full HP, no builder, for ceil(missingHP / maximumHP × investedGold × 0.6), minimum one gold. Invested value includes construction, past upgrades, and a wall's fitted gate. Example: level-one Elixir Well costs 300 gold and has 600 HP; repairing 300/600 costs 90 gold. Insufficient funds fails without charging. Full-health Repair is now visible but disabled with “Repair · Full health”, rather than hidden. A ruined building shows Rebuild instead: 50% invested gold rounded up, a free builder and timed reconstruction, retaining its level/footprint. A 100-HP Town Hall survives and uses Repair. Construction uses its existing finish/timer controls. Player raids/online damage remain unimplemented, so normal local home buildings are usually healthy unless damaged through game logic/isolated QA.

Mandatory future asset contract: every new structure design must ship intact art AND a matching transparent half-health variant in the same perspective, proportions, ground anchor and palette, plus an appropriate destruction-material mapping. Register the new type in HALF_DAMAGE_ART; the coverage test fails when BUILDINGS gains an unmapped entry. A genuinely new geometry needs its own damaged asset, not an unrelated placeholder. Preserve the separate severe Town Hall sprite and finite loose-debris fade. See HALF-DAMAGE-ASSETS.md.

Validation: all 21 suites pass (test-game.mjs and every development-tests/test-*.mjs), including new test-half-damage.mjs for all-type coverage, exact half-health threshold, one-shot transition/repair, loaded-state stability, transparent atlas frame bounds, real 90-gold repair accounting, and visible full-health/ruin UI states. Live isolated 5180 QA confirmed half-health rendering with no console errors; actual Repair changed 300/600 →600/600 and 5,000→4,910 gold. Owner localhost:5173 save and the older completed 127.0.0.1:5173 QA save were untouched. Port-5180-only destruction-preview.html now also exposes Half-health scene, Repair scene and Prepare building-panel QA controls.


## Current coverage update — 1 December 2026

This supersedes older descriptions above of procedural wall links, open gateways and Archer Lodge sharing Barracks geometry.

| Current asset | Coverage |
| --- | --- |
| assets/growth-buildings.png | 2×2: intact Archer Lodge / upgraded Cottage, then matching half-health frames |
| assets/wall-{timber,stone,reinforced,barbed}.png | Each 4×7: rail/post/closed gate/alternate rail, four HP appearances and three crumble frames |
| assets/wall-gates-{timber,stone,reinforced,barbed}.png | Separate detailed seven-state closed gates with explicit gutter source rectangles in wall-gates-metadata.json |
| assets/archer-lodge-ui.png / cottage-level2-ui.png | Cropped DOM production exports from the genuine growth-buildings generated source |

StructureArt supplies both healthy and half-health unique Archer Lodge geometry, and level-2+ Cottage geometry with heightScale 1.18. HALF_DAMAGE_ART explicitly maps archerlodge to growth; HalfDamageVisuals asks StructureArt first, then retains a core Barracks fallback only if that new art is unavailable. Cottage level 1 still uses the homes atlas, while level 2 and preserved legacy higher levels use matching growth art. Ground blending handles the upload canvas source correctly. Giant Lodge still shares Barracks geometry; its unique healthy/damaged pair is pending.

Ordinary buildings retain their existing 0.6-second half-health transition. WallArt separately uses four HP rows and a 0.5-second row crossfade, followed on destruction by 0.25/0.30/0.35-second crumble frames, a 3.4-second final rubble fade and 0.022-second per-piece stagger. Gate art follows the same parent wall timeline. WallGateArt removes alpha below 190 on a runtime upload canvas; originals remain unmodified. True connector anchors/exact projection and height 1.25 are shared by gate paint and roof positioning.

Existing core/homes/ruin/severe Town Hall assets remain covered; the Town Hall's persistent severe 100-HP state is unchanged. Repairs, economy and rebuild rules above remain in force. Tower watchkeeper and Elixir bubbling/steam were not restored. See WALL-ART-PROMPTS.md, GROWTH-ART.md and ART-NEEDED.md for provenance and remaining work.

Automated session result is 37 passing suites, including test-half-damage, test-wall-art, test-wall-gate-art and test-growth-art. Root's full manual tutorial is still pending at this note; do not infer manual completion from automated coverage.



Latest 1 December update: Archer Fence now has successful generated full-wall and integrated corner sprite sets, including half-health and wall collapse frames. Procedural crossbow fallback removed. See ARCHER-FENCE-REPLACEMENT-ART.md; older fallback-needed notes are superseded.
