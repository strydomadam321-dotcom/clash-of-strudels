# Generated damage artwork and guide portraits

30 November 2026. Created with the built-in imagegen tool. All final assets are bundled in `C:/Users/Astry/OneDrive/Desktop/emberfall/assets/`; no runtime dependency on the Codex image-output directory or the owner's reference photos.

| Final asset | Purpose |
|---|---|
| `assets/townhall-broken.png` | Surviving damaged castle at 100 HP; 1254×1254 RGBA |
| `assets/ruins-atlas.png` | Four stone/timber/cannon/alchemy rubble variants in a 2×2 atlas; 1312×1199 RGBA |
| `assets/guide-o-algo.png` | O Algo, based on the owner's first person reference |
| `assets/guide-case-baker.png` | Case Baker, based on the owner's second person reference |

All four PNGs have true transparent backgrounds. The original `assets/buildings.png` and `assets/guides.png` remain unchanged. Old SVG guide placeholders are retained as historical assets but are no longer referenced by active guide CSS.

## Behavior and integration

The Archer Lodge reuses the original warm stone/terracotta Barracks artwork without its old blue hue filter, consistently in the village, build cards, selection cards and placement previews. Giant Lodge tint remains unchanged.

`js/destruction.js` manages cosmetic timelines separately from Game damage. A collapse takes 0.9 seconds: the original building shudders, sinks slightly and crossfades into generated damage art. Material-specific textured fragments scatter under gravity, bounce at most twice and settle. A finite soft dust burst fades. Ordinary rubble holds briefly, then fades out by approximately 3.4 seconds. Active effect records finish after 3.6 seconds; they do not restart every frame or loop falling stones forever. Duplicate destroy/HP notifications do not double the burst.

**Owner clarification:** the Town Hall itself remains visibly damaged at 100 HP; only its loose fragments/dust fade. Ordinary destroyed-building debris clears visually. Underlying destroyed building state and rebuild cost/footprint are preserved. Cleared own-village ruins remain selectable on their ground footprint, with a low rebuild warning instead of an invisible roof-sized hit box.

Town Hall and rubble art are trimmed against alpha and anchored to the actual building lot. Atlas slicing uses integer cell boundaries, including the odd 1199-pixel height. Repair, rebuilding and scene changes clear appropriate cosmetic effects. The battle freezes immediately at the objective; its choice modal waits 0.9 seconds so the collapse can be seen, with no extra damage or movement permitted during that interval.

## Final prompts

### Damaged Town Hall

Reference: original `assets/buildings.png`; top-left Town Hall is the identity/style source.

> Create ONE production game sprite: the severely damaged surviving version of the TOWN HALL in the TOP LEFT cell of the reference atlas. Reference is style and identity source only, do not return the atlas or other buildings. Isolate the same cream-stone castle with teal blue slate roofs, gold trim, red hanging banner, front stairs facing lower right. It is still standing and recognizable, with its main doorway and refuge intact, but one small side turret and roof sections have crumbled, deep cracks and missing masonry, broken teal slates and pale stones piled tightly around its foundation, torn red banner, chipped gold fittings. No flames, no smoke clouds, no drifting dust painted into the image. Matching original view, angle, warm lighting, materials and mobile fantasy strategy painterly 3D finish. Keep original castle proportions and original diamond grass/stone foundation footprint with grounded stairs. Entire isolated object contained in a square with 8% transparent margin all sides. Background MUST be truly transparent zero opacity outside the silhouette, no gray/white haze or backdrop, no ground plane extending beyond foundation. No words, no UI, no health bars. This survives at100HP, it is NOT flattened into rubble.

### Rubble atlas

> Production game sprite atlas, exactly FOUR separate LOW rubble piles in a 2x2 grid of equal square cells, transparent background, no text. Fantasy medieval village strategy game polished painted 3D isometric30-degree ground view, warm natural lighting, crisp detailed texture. TOP LEFT: pale limestone building ruin with broken orange terracotta shingles and shattered wooden beams, low fragments of foundation. TOP RIGHT: collapsed timber watchtower with broken dark wood beams, a few green roof slates, pale foundation stones, low broken posts. BOTTOM LEFT: ruined cannon/machinery platform: broken brass iron cannon barrel pieces, split wooden base, pale masonry stones, low scattered fragments. BOTTOM RIGHT: destroyed alchemy building: broken copper pipes, scattered purple glass shards and broken stone foundation. Each pile irregular and very low, same isometric angle and matching small diamond ground footprint, mostly rubble NOT standing buildings, slightly dark earth patches under each pile but NO floating ellipse, no rectangular grass tiles. Each pile completely isolated and fully contained in its own cell with 15% transparent padding to every cell edge. No vertical divisions or grid lines, no people, no smoke, no fire, no fog. True zero alpha outside all four silhouettes, not gray/white backdrop. Detailed rubble art for permanent building ruins and animated debris particles.

The prompt initially described persistent ruin artwork. The owner's subsequent clarification controls playback: ordinary rubble fades; permanent destruction remains in the simulation.

### O Algo

References: the owner's first attached person image for likeness; original `assets/guides.png` for rendering style only.

> Create one original fantasy strategy game guide portrait for O Algo. FIRST reference is the person whose likeness must remain recognizable: adult man with bald head, warm medium brown skin, very round face/full cheeks and neck, broad nose, small dark eyes, clean-shaven face and heavyset build. Keep his characteristic facial proportions and recognizable expression respectfully, do not slim him or replace him with a generic face. SECOND reference is ONLY the rendering style: polished hand-painted 3D medieval fantasy game character with rich fabric textures, warm lighting and expressive friendly personality, matching the explorer portrait. Show O Algo from waist up, in a cream/white linen tunic with a dark teal short vest and brass clasp, carrying a small rolled village map at his belt and a brass key ring, welcoming confident pose facing slightly right toward player. Keep the cream shirt and bald likeness from his photo, no modern slogan text. Full head, shoulders and waist visible with 8% transparent margin; isolated portrait cutout, true zero-alpha transparent background, no scenery, no UI panel, no words or name lettering. Same detail and finish as the second reference, not photorealistic and not flat cartoon.

### Case Baker

References: the owner's second attached person image for likeness; original `assets/guides.png` for rendering style only.

> Create ONE fantasy strategy game guide portrait for Case Baker. FIRST reference supplies the recognizable person: adult heavyset fair-skinned man, rounded face with rosy cheeks, blue eyes, curly reddish brown hair peeking from a gray hood, thick long ginger/red-brown beard and mustache, broad nose, thoughtful friendly expression. Preserve these facial features, hood, hair/beard color and full build faithfully and respectfully; not a generic dwarf and no pointed ears, no aging into an elderly man. SECOND reference supplies only the polished hand-painted 3D medieval fantasy game style, detailed textures, warm natural light and appealing character finish matching its human explorer. Waist-up three-quarter portrait facing slightly left, wearing a soft slate-gray medieval hood and gray tunic with a warm brown leather baker apron, flour-dusted sleeves and a modest cloth pouch; holding a small rustic loaf in one hand. Adapt his modern gray hoodie naturally into medieval cloth; omit headphones, screen overlays, modern room, chat, modern objects. Entire head, shoulders and waist contained with 8% transparent margin. True zero alpha transparent isolated cutout background, no panel, no words, no logos, no captions. Same style quality as second image, detailed painted game character, not a photo, not flat vector.

## Verification

`node development-tests/test-destruction.mjs` checks actual PNG alpha and atlas bounds, material selection, finite gravity/bounces, one collapse per event, complete fade/cleanup, repair and scene resets. All 20 current suites passed.

An isolated port-5180 scene was inspected before collapse, at approximately one second with detailed rubble, and after 3.6 seconds with rubble cleared and the damaged Town Hall still present. A real main-game test expedition then reached the paused objective, chose Continue, finished with 100% destruction and the small 75-gold/50-elixir reward, and returned home. The new portraits were inspected in the actual guide picker. A test-harness-only navigation-frame error was found and fixed by guarding a missing demo hall while its state changes to the raid fixture; no owner data was reset or overwritten.

Manual renderer fixture: `http://127.0.0.1:5180/development-tests/destruction-preview.html`. Controls are disabled outside port 5180. It intentionally writes only the isolated QA origin. Never use it as a production-game menu.
