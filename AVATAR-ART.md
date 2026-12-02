# Clash of Strudels profile icon artwork

Created 2 December 2026 (Australia/Brisbane) with the built-in ImageGen tool. The owner's opening instruction requested one large generated image, then ten separate transparent exports; it superseded the pasted one-call-per-icon wording. One generation call succeeded; no retry or replacement prompt was used.

## Exact generation prompt

```text
Create ONE large transparent PNG sprite sheet of TEN original profile shield icons for Clash of Strudels. Layout EXACTLY 5 columns x 2 rows, ten equal square cells, ideally 2560x1024 pixels or larger same 5:2 ratio. No labels or grid lines. Each shield fully contained in its cell with transparent gutters, never touching neighbors. Reference image 1 assets/logo.png is the PRIMARY style and shield silhouette reference; images 2 buildings and 3 guide are supporting painted game-art references. Match glossy hand-painted fantasy game art, thick bevelled warm gold frame, dark slate stone interior, rich baked-pastry golds and reds, upper-left lighting. ALL TEN have exactly SAME front-facing shield silhouette, size, gold rim thickness and centered placement; no tilt, no perspective changes. Shield fills about 90-92% height in each square. Strong simple silhouette readable at 48px. Each emblem fills the inner stone, stays entirely inside rim. Emblems numbered by position only, NO drawn numbers: TOP ROW left to right: (1) strudel-crusted watchtower with a red pennant; (2) warrior helmet with pastry-braid crest; (3) archer bow with cinnamon-stick arrow; (4) giant fist gripping wooden rolling pin; (5) two crossed baker's peels above a small glowing brick oven. BOTTOM ROW left to right: (6) golden apple wearing small crown; (7) fierce boar head trophy; (8) purple elixir flask with a few rising bubbles; (9) gold coin pile around strudel slice; (10) friendly little green dragon curled around a strudel breathing tiny flame. One bold cohesive emblem per shield, carefully composed rather than cluttered. Identical gold frames and slate backing for all ten. Real transparent alpha outside every shield, no background scenery, no ground shadows, no text, letters, numbers, watermarks or copied game logos. Premium polished final game asset set.
```

Tool arguments: `transparent_background: true`. Reference paths, in order:

1. `C:/Users/Astry/OneDrive/Desktop/emberfall/assets/logo.png`
2. `C:/Users/Astry/OneDrive/Desktop/emberfall/assets/buildings.png`
3. `C:/Users/Astry/OneDrive/Desktop/emberfall/assets/guide-o-algo.png`

## Source and export

Generated original: `C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-ecb97fc8-1c5d-497d-af01-2989eb720734.png` (1983×793 RGBA). Unmodified project archive copy: `assets/source-archive/2026-12-02-avatars/generated-avatar-sheet.png`. Original left in place. That archive also contains `split.py`, `export-manifest.json`, `review-512.png` and `review-48.png`; it is ignored by the established Git policy.

Split left-to-right, top row then bottom row. Each equal cell was cropped to its shield alpha bounds. Retained the main connected shield and its antialiased edge, removing detached stray pixels outside it; no background was painted or substituted. Normalized every shield to424×471 pixels and placed at44,20 on a512×512 transparent RGBA canvas using Lanczos resampling. Common frame bounds preserve consistent centering, approximately92% canvas height. The source resolution is approximately345×382 per shield, upsampled for the requested512px exports. These are genuine PNG alpha cutouts, without a baked checkerboard.

| File | Emblem |
| --- | --- |
| assets/avatars/avatar-01.png | Strudel-crusted watchtower and red pennant |
| assets/avatars/avatar-02.png | Warrior helmet and pastry-braid crest |
| assets/avatars/avatar-03.png | Bow and cinnamon-stick arrow |
| assets/avatars/avatar-04.png | Giant fist holding wooden rolling pin |
| assets/avatars/avatar-05.png | Crossed baker's peels and glowing brick oven |
| assets/avatars/avatar-06.png | Golden apple and crown |
| assets/avatars/avatar-07.png | Fierce boar trophy |
| assets/avatars/avatar-08.png | Purple elixir flask and bubbles |
| assets/avatars/avatar-09.png | Coins around strudel slice |
| assets/avatars/avatar-10.png | Friendly dragon curled around strudel, breathing flame |

## Validation

Visually reviewed all ten together at512px and48px: matching frame proportions, materials, centering and lighting; distinct readable emblems; no letters, scenery or watermarks. The small varied internal embellishments remain inside the shield. Checked RGBA format, exact512px dimensions, alpha0 margins/corners, opaque interiors, common silhouette bounds and unique image hashes for all ten. Live existing Profile picker on muted disposable port5180 displayed the new icons, cycled1→10→1 and logged no console errors. All53 existing automated suites passed. No game code, saves or existing art changed. SHA256SUMS.txt tracks the final icons and this document.
