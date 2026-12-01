# Growth building artwork — 1 December 2026

## Exact generation prompt

References: assets/buildings.png and assets/settlement-buildings.png. Built-in ImageGen, transparent_background=true.

Create production game sprite atlas matching these two REFERENCE IMAGE art styles, not editing references. Exactly 2 columns by 2 rows on true transparent canvas, four separate complete isometric buildings with wide transparent gutters and no text/grid/frames. Upper-left warm light, painted dimensional high-quality fantasy village building assets, camera locked2:1 isometric. LEFT COLUMN new ARCHER LODGE: visibly unique timber and cream stone archery school with deep moss-green/brown thatch/shingle roof (NEVER blue), tall peaked main hall and a small covered archery veranda, two round archery targets, bows/arrows sign, tidy planted foundation. Warm natural materials match existing warrior barracks but different silhouette and olive roof. RIGHT COLUMN upgraded TWO-STORY SETTLER COTTAGE: preserve original cottage's warm terracotta tiled roof, cream stone plaster, exposed timber, arched door, flower boxes and chimney, but add a visibly full upper floor with several windows and little projecting timber balcony. It is clearly two stories tall on same2x2diamond footprint, not wider. TOP ROW both fully INTACT. BOTTOM ROW exact corresponding structures about50percent damaged, matching scale, same ground contact anchor, cracked stone and missing roof tiles/timber, both still standing and recognizable. Pairwise healthy/damaged silhouettes remain registered, floor footprint identical. Every complete building must fit wholly within its own quarter canvas with generous empty gutters. Four independent sprites, no scene or characters or floating accessories, true transparent background. Refined hand-painted game asset edges. No cast shadows; modest flowers/grass only within tiny footing matching reference. No labels, white matte, checkerboard or background.

## Generated source and production exports

Built-in ImageGen supplied the source with transparent background requested. Original retained unchanged:

C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-3bc6fb15-4f77-4ef3-9cb5-ed1f5394347c.png

Canonical assets/growth-buildings.png: 1774×887 RGBA, 2×2 layout.

| Cell | Artwork |
| --- | --- |
| Top left | Intact unique Archer Lodge, warm olive/earth palette |
| Top right | Intact upgraded two-storey Settlers' Cottage |
| Bottom left | Matching half-health Archer Lodge |
| Bottom right | Matching half-health upgraded Cottage |

assets/archer-lodge-ui.png (492×425 RGBA) and assets/cottage-level2-ui.png (416×427 RGBA) are cropped production exports from this genuinely generated source for DOM cards. They are not replacement code drawings. Neither original was deleted.

## Integration

js/structure-art.js trims the four cells, clears negligible alpha below 32, and passes its upload canvas into ground blending. Archer Lodge uses the new geometry at all levels; Cottage uses it at level 2 and above, including preserved legacy higher levels, with heightScale 1.18. Lower-level Cottage / Builders' Hut keep settlement art. HalfDamageVisuals requests StructureArt's matching damaged frame before legacy fallback; every building type retains explicit HALF_DAMAGE_ART coverage.

Healthy/damaged geometry must agree in rendering, sprite bounds, picking and cards. Wall damage rows are separate from ordinary building half-health transitions. Future genuinely new structures need their own healthy/damaged pair plus rubble material.

test-growth-art.mjs covers source/cells, UI exports and routing. All 38 automated suites pass. Root completed the 31-step live tutorial, a three-star first raid, return home and reload with no console errors. Unique Giant Lodge geometry is still outstanding. Rejected tower/Elixir effects remain removed.

