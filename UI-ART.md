# Interface artwork — 3 December 2026 (Australia/Brisbane)

Created with the built-in ImageGen tool. The owner changed the troop brief during work: use OBJECTS (swords, bow, shield), not people. `assets/troop-portraits.png` retains the requested filename but contains those three object emblems. Preliminary people art is archive-only and is never rendered. Existing resource icons, logo, avatar shields, raid chains, guide portraits, building/wall source art and utility symbols remain unchanged. The new Giant Lodge is the explicit building exception.

## Delivered assets

| File | Layout / use |
| --- | --- |
| troop-portraits.png | 1536×512; Warrior crossed swords, Archer bow/arrow, Giant shield |
| button-icons.png | 2048×1024; 4×2: battle, raid horn/banner, Build, Collect all, Village, Army, Campaign, goals |
| panel-icons.png | 2048×512; citizens, builders, earned gold star, empty stone star |
| giant-lodge.png | 1536×768; intact and matching half-health Giant Lodge |
| giant-lodge-ui.png | 512×512 intact card export from the same Giant Lodge source |
| bg-title.jpg | Loading and sign-in; dusk valley |
| bg-guide.jpg | Guide picker and naming; village square |
| bg-journey.jpg | Travel; parchment road map |
| bg-victory.jpg | Win result; golden meadow |
| bg-defeat.jpg | Loss result; misty meadow |

Every icon cell is512×512 with at least56px clear margin, exceeding the requested10%. PNGs preserve true alpha; alpha below32 is cleared as near-invisible generated matte. Each icon is cropped to its paint and proportionally fitted inside400×400. No new icons are drawn in code. All15 final glyphs were reviewed together at32px and128px. The raid horn's initial unwanted chains/padlock were removed by a targeted second ImageGen edit; the existing raid-lock.png remains untouched.

Backgrounds are exported as optimized progressive1920×1080 JPEGs: title355,970bytes; guide376,665; journey398,343; victory384,317; defeat376,081. The generator's PNG originals are preserved. JPEG quality is92/80/80/89/92 respectively. No new art contains letters or text.

## Runtime integration and failure behavior

`js/ui-art.js` registers optional interface atlas/background images. `villageLoadingAssets` includes those entries plus the World-owned Giant Lodge image/prepared flag. Icon markup always includes its original line SVG; CSS shows paint only after its corresponding image succeeds. A failed optional image finishes the loading gate and retains SVG/gradient fallback. Existing mandatory World images still fail closed with retry. Semantic button keys keep non-button flags, combat damage symbols, guide crest and utilities as their original line icons. Gold/elixir/gem rendering is untouched. The continuously rerendered To battle control uses the new battle key too.

`ui-art.css` selects backgrounds only after image readiness, preserving gradient fallback. Guide/naming use the square; loading/auth use the valley; journeys use the map; campaign and player-raid results use victory/defeat scenes, with the final result outcome overriding provisional scene data. Goals heading spacing was compacted so its new scroll icon does not wrap the heading/score. Result cards widen and use an adaptive stats grid to fit their larger painted stars without scrolling at1280×720 and390×844. The existing overlay animation and button behavior are preserved.

Giant Lodge: genuinely new massive stone/beam architecture, burnt-sienna roof, giant doors and fist banner. Source pair shares one union crop, scale and canvas registration; export fits in614×614 of each768pxcell. `GiantLodgeArt` gives both states identical frame metrics/ground anchors; StructureArt supplies world rendering, previews and picking; HalfDamageVisuals uses the matching damaged image. The old tint applies only to old fallback art. Existing health threshold,0.6s damage/repair transition and finite timber/masonry debris behavior remain. No economy, capacities, combat, saves, authentication or raid mechanics changed. `server.cjs` adds proper JPEG MIME types for the new backgrounds.

## Provenance and exact prompts

All prompts below are verbatim. Tool arguments used `transparent_background:true` for icons/buildings and `false` for backgrounds. Reference paths below were resolved against `C:/Users/Astry/OneDrive/Desktop/emberfall/` unless already absolute. Original selected outputs:

- troop-portraits.png: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-1e03b3a8-ed16-4b4a-b2f3-eabb052689b0.png`
- button-icons.png: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-0fdafc24-2120-49ef-bdcb-8d53c9d7a140.png`
- panel-icons.png: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-918fdb2d-afc4-4e7a-b2af-83831e3a419a.png`
- bg-title.jpg: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-d30f3ff4-8964-4656-946d-905b46078225.png`
- bg-guide.jpg: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-9ebaab7a-1c81-482e-b997-976ce5f71024.png`
- bg-journey.jpg: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-f5dbbe21-607b-481b-862c-f8812da9cb5a.png`
- bg-victory.jpg: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-befa1429-fa53-4705-9b83-49815dcfb58e.png`
- bg-defeat.jpg: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-1c50f57a-d860-4f61-9bc7-2ddecee88e41.png`
- giant-lodge.png: `C:\Users\Astry\.codex\generated_images\01a22248-0c56-7d82-a1e6-212f1a3fa23e\exec-0b2cb9d6-ab08-47a4-8e38-2969661ba205.png`

Preliminary people sheet: `C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-5ed54cda-4fa7-4a04-b89e-f4639086c9b4.png` (unused after owner correction). First button sheet: `.../exec-f370668f-a3f6-48ad-add8-db9d8ecd6657.png` (unwanted lock/chains, rejected). Both are copied into the local source archive.

### Prompt 1: troop-portraits.png — preliminary people, superseded

References: ["assets/combat/warrior.png","assets/combat/archer.png","assets/combat/giant.png","assets/ui-icons.png"].

```text
Create ONE transparent PNG troop portrait atlas,1536x512, exactly3 equal SQUARE cells in a single horizontal row, order Warrior, Archer, Giant. Original Clash of Strudels fantasy village game. Match the supplied combat-sprite characters exactly in identity, hair and costume; supporting old portrait sheet is style reference only. WARRIOR: young adult male, dark hair, polished steel helmet and blue plume, blue scarf, leather/steel shoulder armor. ARCHER: young adult woman, auburn braid, purple hood/cloak with gold hem, green leather tunic, hint of quiver and wooden bow. GIANT: bald powerful adult man with long reddish beard, massive brow, leather cross-body straps and bronze buckles. Each is a bold chest-up portrait facing slightly inward/toward viewer, friendly determined expression, clear face silhouette readable32px. Same head scale and baseline, same glossy warm hand-painted dimensional fantasy illustration, soft upper-left light, no shield frames or circles behind faces. Each entire bust fits INSIDE central80percent of its512pxsquare cell: minimum10percent completely transparent padding on ALL four sides, including bottom. True transparent background, no scenery, no badges, no letters/text/numbers, no shadows outside character, no cropped hair or shoulders, no copied characters from other games. Three equally sized beautifully finished portraits as a coherent set.
```

### Prompt 2: bg-title.jpg

References: ["assets/buildings.png"].

```text
Create ONE original painted fantasy game background,1920x1080 landscape16:9, for Clash of Strudels loading/sign-in. Warm hand-painted dimensional3D fantasy style matching reference village buildings, upper-left light. A peaceful forested river valley at DUSK, distant little warmstone castle with darkblue roofs and warmwindows on a far hillside toward the right third, evergreen silhouettes framing edges, soft atmospheric focus. Elegant amber dusk meets muted deepteal shadows. The CENTRAL55percent of image is calm lowcontrast softly hazy valley and sky, free of objects/characters, to sit behind an opaque login card. Foregrounddetail only nearlowercorners. No people, no text, no lettering, no logos, no interface, no frames, no recognizable other game's artwork. Finished professional game loading backdrop.
```

### Prompt 3: bg-guide.jpg

References: ["assets/buildings.png"].

```text
Create ONE original fantasy village game background,1920x1080 landscape16:9. Warm glossy hand-painted3D fantasy art matching reference architecture, upperleft soft lateafternoonlight. A welcoming medieval village square with timber-framed warmstone cottages, terracotta and olive roofs, lanterns and pottedflowers around OUTER EDGES. Central60percent is EMPTY calm softlyfocused warmflagstone plaza with lowcontrast, no central fountain, no tables, no people. Guide selection and naming cards cover the middle, so composition must frame those cards, not compete with them. Inviting cozy gold/chestnut palette, darkteal edgefoliage, restrained saturation incenter. No text, letters, signs, numbers, logos, UI or copied game assets.
```

### Prompt 4: button-icons.png

References: ["C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-f370668f-a3f6-48ad-add8-db9d8ecd6657.png"].

```text
Edit this4x2 transparent game icon atlas. Preserve all8 icons, EXACT same materials/camera/layout/order. CHANGE ONLY TOP ROW SECOND CELL, the warhorn on redbanner: REMOVE EVERY CHAIN AND THE PADLOCK completely. Behind the horn must be plain flowing red cloth with golden trim, no crossed lines, no lock, no metal chains. Horn remains brass. All other7 icons unchanged. No letters/text. True transparent background. Keep4equalcolumns2equalrows. Each object stays isolated inside its own square. No chains or locks anywhere except the chest's ordinary keyhole. Premium painted3D fantasy upperleftlight.
```

### Prompt 5: bg-journey.jpg

References: ["assets/buildings.png"].

```text
ONE original fantasy travel-screen background1920x1080 landscape16:9. A warmly painted aged parchment map laid flat, topdown, with small hand-painted miniature forest hills and a distant village/castle around the OUTER EDGES. A single winding warmochre road runs left to right through lowerthird. CENTRE50percent calm blank softlytextured parchment reserved for journey text and progresscard. Elegant softlylit upperleft, subdued gold ochre sage and chestnut colors matching a warm3D handpainted medieval villagebuilder. NO writing of any kind: no letters, words, numbers, maplabels, compassletters, logos, UI, frames or characters. Fine painterly illustrated texture, restrained lowcontrastcenter, polished background.
```

### Prompt 6: bg-victory.jpg

References: ["assets/buildings.png"].

```text
ONE original fantasy battle VICTORY background1920x1080 landscape16:9. Match warm3D handpainted medieval village art of reference with upper-left golden sunrise lighting. A peaceful conquered meadow at dawn, warm flags and a few shields decorating far LEFT/RIGHT edges, distant castle and soft forest, restrained golden motes atoutercorners. Center60percent calm softlyfocused open meadow and haze for an opaque battle results card. Triumphant hopeful mood, honeygold/sage with mutedtealshadows, no celebrants or people. No text, letters, numbers, logos, interface, frames, blood or copied game artwork. Crisp paintededgeenvironment with quietcenter.
```

### Prompt 7: bg-defeat.jpg

References: ["assets/buildings.png"].

```text
ONE original fantasy battle DEFEAT background1920x1080 landscape16:9. Same warm handpainted dimensional3D villagegame style as reference, softer overcast upper-left light. A quiet mistymeadow after an unsuccessful expedition, bent crimsonpennant and abandoned shield at farleftedge, small broken cartwheel at far rightedge, distant warmstone fort barelyseen in fog, no ruined town or bodies. Center60percent EMPTY calm lowcontrast grayteal mist and grass behind battle resultscard. Reflective determined mood, slate/olive/chestnut with small warm lanternaccentnearcorner. No people, text, letters, numbers, logos, interface, frames or gore.
```

### Prompt 8: giant-lodge.png

References: ["assets/buildings.png","assets/growth-buildings.png"].

```text
Create ONE transparent2x1 atlas, two equal SQUARE cells,1536x768, matching warm handpainted3D isometric villagebuilding art of reference. A UNIQUE GIANT LODGE, NOT Warrior Barracks: squat but tall oversized central arched double door, monumental warmgraystone blocks, massive darkchestnut timberbeams, broad BURNT SIENNA/terracotta roof with bronze ridgeends, small ochre clothbanner bearing only a simple FIST silhouette emblem, huge woodentraining log beside doorway. Chunky architectural scale forgiants, no blue roof, no people, no weapons crossingroof. Exact2:1 isometric groundplane, front and rightsidevisible, upper-leftlight. Leftcell intact, rightcell SAME EXACT building at HALFHEALTH: some crackedstone, missingroof shingles, splitbeam and chippeddoorframe, standing recognizable, NOT rubble, no fire or smoke. Identical camera, silhouette envelope, footprint, proportions and groundanchors in bothcells, no scaling difference. Both stand on same small feathered moss/grass diamond matching reference. Allpixels inside central80percent ofsquare, minimum10percent true transparentpadding allaround, no groundshadowoutsidefootprint, no textlettersnumbers/UI. Original fantasybuilding, finishedpremiumart.
```

## Validation and archive

`development-tests/test-ui-art.mjs` checks actual PNG alpha/padding and every cell, protected utilities/resources, retained SVG fallback and optional-load failure semantics, loading registry, all JPEG dimensions/budgets and actual Giant Lodge preparation with invariant damage anchors. All58 suites passed; affected art/UI/loader/auth/PvP suites also passed after final integration refinements.

Muted disposable127.0.0.1:5180 live checks: village controls and army mini emblems, Army training, expedition selection, travel, real deployment and retreat to the defeat result, guide picker, naming and sign-in backgrounds, live To battle image and compact goals. Save-free ui-art-preview.html checked all icon/fallback states, Giant Lodge healthy/half-health pair, title scene and victory result. Result body scrollHeight equals clientHeight at1280×720(359px) and390×844(441px); narrow goals heading client/scroll widths both145px. No console errors; viewport restored. This was focused UI/art QA, not a new complete tutorial/PvP playthrough. Owner saves and owner5173 server were not used; only QA5180 was restarted for JPEG MIME verification.

`assets/source-archive/2026-12-03-ui-art/` contains original selected PNGs, unused/rejected variants, owner correction screenshot, exact input/export manifests, reproducible Python packing scripts and32px/128px reviews. Existing source-archive Git-ignore policy remains; production assets, implementation, test/preview and this prompt file are committed. Never read or hash tools/.env.local or save backups. SHA256SUMS.txt is updated for changed/new deliverables.
