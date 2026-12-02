# Open Archer and Giant Lodges — 3 December 2026

The owner requested open designs like the Warrior Barracks and Builders' Hut: raised training decks, clear role emblems and differentiated roofs/equipment. Final correction: **NO PEOPLE in either building**, matching the other structures. The first generated sheet with trainees was superseded, archived only, and never exported to live game assets.

## Production files and appearance

- assets/archer-lodge.png —1536×768, two768pxsquarecells: intact, half-health. Olive shingle roof, large bow-and-arrow gable emblem, open training bay, raised timber deck/steps/low railing, bow racks, quivers and straw target.
- assets/giant-lodge.png —1536×768, matching intact/half-health pair. Terracotta roof, thicker beams/stone, crossed wooden clubs and bronze boss on the gable, open training deck with log rack, weights, bracers and shield.
- assets/archer-lodge-ui.png and assets/giant-lodge-ui.png —512×512 transparent exports of the intact art.

The decks have equipment only: no people, body parts or figure silhouettes. Ordinary game villagers walking outside are unchanged. Half-health art remains standing with roof gaps, cracked footings and split rails. Both forms retain the same scale and ground anchor per role. No animation, troop count, staffing, capacity, health, price, building rule or save change was added.

## Runtime integration

LodgeArt in js/giant-lodge-art.js prepares either two-cell building pair; GiantLodgeArt remains its backwards-compatible default Giant wrapper. StructureArt owns both archer and giant instances and routes the new Archer artwork ahead of its old growth-sheet fallback. The Cottage/growth source sheet is unchanged. HALF_DAMAGE_ART names each matching role pair; the existing HalfDamageVisuals transition, repair and finite timber debris behavior remains. villageLoadingAssets waits for the new Archer image and prepared frames, just as it already waited for the Giant. Existing card CSS uses the updated UI filenames, so no edits to the user's main.js, index.html or clash-ui.css were needed.

## Exact initial prompt — superseded trainees

Tool: built-in ImageGen; transparent_background:true.
References in order (canonical project assets): buildings.png, settlement-buildings.png, growth-buildings.png, giant-lodge.png (the prior closed design at generation time).

```text
Create ONE new transparent PNG isometric BUILDING ART ATLAS for original village game Clash of Strudels:2columns x2rows,4 equal SQUARE cells, ideally1536x1536. References: first reference village building sheet (especially Warrior Barracks top right) and second Builders' Hut (right cell) define the OPEN-FRONT building design, dimensional painted fantasy materials and2:1isometric camera. Third reference existing Archer Lodge defines olive roof and role props; fourth reference Giant Lodge defines heavy materials only. REMAKE the closed houses as open military training lodges, not closed cottages. Each lodge must have a large wide open-front gable bay with NO DOORS and NO FRONT WALL, visible shaded INTERIOR TRAINING SPACE, attached RAISED WOODEN TRAINING DECK/LEDGE in front and right,2-3steps down to grass, low railing only around outer edge so we clearly see inside, like a finished Warrior Barracks/workshop. Architecture similar proportions to reference Barracks, single-storey. No blue roofs. Soft warm upper-left light, highly polished warm hand-painted3D fantasy game sprite, transparentoutsidegrassfootprint, not a scene.
TOP LEFT: healthy ARCHER LODGE. OLIVE GREEN shingle roof, slender honey-colored timbers on creamstone footings, prominent large BOW AND ARROW emblem mounted on front roof gable (like Warrior Barracks' crossed swords). Open bay shows bow rack, quivers and neatly arranged practice equipment. Training deck has one clear round straw archery target at right side and one correctly proportioned tiny auburn-haired adult female archer in purplehood/greenleather practising with woodenbow, facing the target. Fighter naturally scaled, about22percent of lodge totalheight, not a giant portrait, fully inside the trainingdeck, no standing onroof. Small purplepennant, barrelsarrows outside, warm lanterns.
TOP RIGHT: healthy GIANT LODGE. Same overall building family but thicker darkchestnut timbers, broad BURNT SIENNA TERRACOTTA roof, robust warmgraystone foundations. Prominent large crossed WOODEN TRAINING CLUBS emblem with small bronze SHIELD boss at gable (a readable role icon like barracks swords). Open front and wide taller bay, sturdy raised stone-and-wood trainingledge, visible big training log onrack, stoneweights and heavy bracers inside, spare shields outside. One small bald redbearded muscular adult giant in brownleather straps doing a static training pose lifting a modest wooden log on the deck. Giant about28percent lodgeheight, proportional to broad doorway and yard, not huge, no roofstanding. Small ochrebanner.
BOTTOM LEFT: SAME archer lodge at50percent health, same exact camera/footprint/scale/ground registration and matching deck, missing a few roofshingles, chippedbeam, crackedstone, scuffedtarget, remains standing and recognizable, no detached debris outside footprint, no smoke/fire. No active trainee in damaged version.
BOTTOM RIGHT: SAME giant lodge at50percent health with matching architecture/scale/anchors, crackedfootings, splitbeam, missingroofpatch, scuffedweights, remains standing, no active trainee, no fire/smoke. NO RUBBLE PILES.
Each cell building occupies central80percent with minimum10percent truly transparent margin ALL sides. All four have matching isometric groundplane and visualscale. One small feathered grass/moss diamond each, ground sitting flat, no thick floating slabs or outside castshadow. Do not copy Warrior Barracks wholesale; distinct roof silhouettes, obvious open bays, unique internal/external tools, role emblems and trainingdecks are essential. No words, letters, numbers, emojis, labels or gridlines. True transparent PNG.
```

Generated source: C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-78608ef9-406d-414c-9b45-b2791dad22f1.png. Archive-only superseded-with-people.png. Do not use as active art.

## Exact corrective prompt — selected no-people art

Tool: built-in ImageGen; transparent_background:true. Referenced the original generated sheet above, unmodified.

```text
Edit this exact2x2 isometric lodge atlas. ONLY REMOVE THE TWO PEOPLE from the TOP ROW. Remove the little female archer completely from the healthy green-roof lodge, including her bow held in hands; restore the empty wooden deck behind her. Keep the separate large roof bow/arrow emblem, bows hanging inside, quivers, strawtarget, lanterns and railings exactly. Remove the little redbearded giant completely from the healthy terracotta-roof lodge, including the small log held above his head; restore empty wooden deck behind him. Keep the separate big traininglog onitsrack inside the bay, weights, shield, bracers and roof clubs emblem. No human figure, bodypart, silhouette, person or creature anywhere in the entire sheet. These are unoccupied BUILDING sprites like the reference Barracks/workshop, not scenes with people. Preserve architecture, warm handpainted3Dstyle, upper-left lighting, olive and terracotta roofs, open-front bays, raised trainingdecks, every prop, bottom matching half-health variants, isometric camera and scale. Repack the FOUR whole buildings in exact2columns x2rows equal SQUARE cells, preferably2048x2048, with at least10percent CLEAR TRANSPARENT MARGIN on ALL4sides within EVERYcell. Critically NO building, flag or grass crossing cell boundaries; leave visible transparent horizontal/vertical gutters between all4 buildings. Do NOT enlarge to fill cells edge-to-edge. Give the exact same footing alignment and scale to intact/damaged pairs. True transparent alpha outside each grassfootprint. NO TEXT/letters/numbers/gridlines/background/castgroundshadow. Only remove people and improve spacing, everything else unchanged.
```

Selected source: C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-50aa725d-e2cf-4a78-9695-2e7ee6848c3d.png,1254×1254 RGBA. Its project archive copy is selected-no-people.png. Both Codex originals remain in place.

## Export and archive

Local archive: assets/source-archive/2026-12-03-open-lodges/ (existing Git-ignore policy). Contains both generated originals, previous card/Giant art copies, export.py, export-manifest.json, review-pairs.png and integration helpers.

Generated spacing was tight at the nominal grid boundaries, so export.py isolates the four actual connected building silhouettes at alpha≥128, preserving a two-pixel antialiased envelope and removing alpha below32. This prevents a neighboring flag or grass sliver leaking into another frame. Connected-object bounds and paint counts are recorded in export-manifest.json. Within each role pair one common proportional scale fits the maximum width/height into614×614; both are centered horizontally and grounded at y691 in their768pxcanvas. This supplies at least76px clear padding and no cell bleed. Healthy/damaged frame metrics are derived once from the healthy source and reused; destruction/repair cannot resize the footprint. Cards are512pxexports of those same intact cells, not separate generated geometry.

## Verification

All61 automated suites passed. New development-tests/test-open-lodges.mjs decodes the actual PNGs and checks transparent padding/paint coverage, prepares both pairs with the real loader, confirms actual StructureArt/World routing, identical healthy/damaged metrics and ground anchors, matching HalfDamageVisuals assets, loading registration and UI export dimensions. Existing growth, UI art, picking, damage, destruction, placement, game and server tests continue to pass.

Live muted127.0.0.1:5180 checked both healthy/half-health pairs through the save-free ui-art-preview.html buttons, the actual village beside Warrior Barracks and Builders' Hut, new build-card pictures, camera pan and successful Archer Lodge selection. No console errors. No full campaign replay was needed for this art-only change. Owner5173 origins/saves and server were untouched.

Three unrelated edits were present at start (clash-ui.css, index.html, js/main.js). Their hashes remained identical through this task; another session committed them independently as d06442e. This task does not stage or revert those edits. SHA256SUMS.txt and handoffs track only this task's changed/new files; secrets and save backups remain unread/excluded.
