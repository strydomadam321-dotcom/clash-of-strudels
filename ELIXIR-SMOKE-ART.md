# Elixir chimney smoke artwork — 1 December 2026

## Delivered source and layout

Built-in ImageGen, transparent_background=true. Selected original retained unchanged:

C:/Users/Astry/.codex/generated_images/01a22c41-0d7b-7983-945e-9e7cec8117d1/exec-bc6d4967-bfac-4969-ac59-bd95235cfcca.png

Canonical copy assets/elixir-chimney-smoke.png, 1774×887 RGBA. Eight authored sequential plumes in a4-column×2-row sheet. assets/elixir-chimney-smoke-metadata.json records every frame's source rectangle, cell/gutter, emission-tip anchor and original path. All material paint is isolated with at least86px cell gutters. Alpha range0..251:82,007 pixels have intentionally soft alpha9..239;4,573 are240+. Preserve those gradients.

The first generated attempt (exec-285a627c-6c55-4924-bbe9-5c7be8990224.png in the same archive) was rejected visually: oversized dense overlapping clouds touched cell edges. It was not copied into production. Selected second attempt uses small delicate curling plumes with fixed emission tips and transparent separation. No originals were deleted.

## Runtime

js/chimney-smoke.js exports ChimneySmoke and smokeFrameMix. Constructor loads the existing asset; draw(world,b,p,w) anchors the emission at x=p.x−.12*w,y=p.y−.71*w, matching the current Elixir Well chimney offset. Parent World controls when the working well calls this method. Ruins/dead buildings skip painting; missing/failed art returns false. No World/Game code is modified by this asset module.

A continuous3.8-second loop smoothly crossfades each adjacent pair including frame7→0, with deterministic per-building phase. All frames keep their source scale from the largest frame's height; they gently grow and disperse without the bottom emission tip moving. Target maximum height is min(.36*w,40*zoom*base/35), overall opacity0.4. Runtime only clears alpha≤2 and preserves all soft alpha3..255, never using the190 threshold from opaque character/wall assets. This is generated smoke imagery, not rendered circles, and introduces neither bubbling nor tower characters. Healthy/half-health wells use the same authored effect at the same chimney offset.

test-chimney-smoke.mjs passed actual PNG coverage, eight isolated frames, preserved soft alpha,3.8-second loop wrapping, shared anchor, restrained opacity, balanced context and ruined/missing-art handling.

## Exact first prompt — visually rejected

```text
Create a high-quality transparent animation sprite sheet of gentle hand-painted CHIMNEY STEAM for a cozy medieval fantasy village game. FOUR COLUMNS by TWO ROWS, EIGHT sequential frames in reading order, each isolated in an equal cell, wide2:1 canvas ideally2048x1024. Only smoke/steam, no chimney, pipe, building, props, people or text. Thin soft white and warm cream translucent wisps rise lazily then drift slightly RIGHT, dissolving naturally at the top. Each plume is airy delicate curved brushwork with feathery semi-transparent edges, not discrete circles, bubbles, cloud balls, rings or a heavy solid cloud. The small emission base is at the exact same coordinate in every cell, centered horizontally80% down each cell. Smoke stretches upward roughly60% cellheight and drifts right at most20% cellwidth; leave generous empty transparent margins. Frame1 slender fresh wisp, frame2 curls a little, frame3 lofts, frame4 stretches, frame5 disperses upper wisp as a new lower wisp emerges, frame6 airy drifting tendril, frame7 dissipating upper haze and new rising base, frame8 naturally approaches frame1 for seamless loop. Painterly soft dimensional game effect, warm upper-left light, restrained off-white/cream, intentionally translucent alpha throughout, a stationary tiny base and quiet natural motion. No ground or baked shadow, no backdrop, no checkerboard painted into image, no grid, no borders, no labels. True PNG alpha, NOT opaque white backgrounds. Eight clearly isolated animation frames, maintain real softly graduated transparency.
```

## Exact selected prompt

```text
Transparent game VFX sprite atlas, 4 columns x2 rows, 8 equal cells. Important composition: each cell is MOSTLY EMPTY; the entire smoke wisp occupies ONLY the middle THIRD of that cell's width and only HALF its height. Leave generous completely transparent gutters at EVERY cell edge. No painted pixels may touch any cell border. Draw eight SMALL, DELICATE, THIN hand-painted cream-white CHIMNEY STEAM WISPS, one per cell, smooth sequential gentle motion in reading order. Wisps are slender curling S-shaped ribbons of vapor, airy feathery fading edges and translucent soft brushwork. NOT dense clouds, NOT balls, NOT overlapping oval blobs; no huge billows. Steam has soft gradients of true alpha and the little emission tail sits centered horizontally at80% cellheight for every frame. Each plume grows up and slightly right, dissolving into just a thin tendril; frame8 blends back toward frame1. This is a restrained quiet fantasy village chimney effect, not a smoke explosion. All8 stay the exact same overall small scale and stationary bottom tip; only inner vapor shape curls slowly. Off-white warm ivory pigment, no dark outline, no colored fringes, no building/chimney/ground/particles/text/grid. Wide2:1 canvas preferably2048x1024. Genuine alpha background transparent everywhere outside each SMALL isolated wisp.
```

