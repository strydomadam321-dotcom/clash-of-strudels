# Painted paths and settlement routing

`assets/village-path.png` was generated with the built-in imagegen tool on 29 November 2026 and copied into this project. Original generated output retained separately. No stock texture or third-party road asset is used.

Final generation prompt:

> Game texture asset, top-down orthographic view (not perspective), seamless repeating warm sandy-beige medieval village footpath surface. Hand-painted polished fantasy strategy game texture, softly rounded little worn limestone pebbles embedded in compacted earth, majority soft earth, subtle fine grain and sparse tiny stones, muted natural oat/tan colors, even soft daylight without directional cast shadows, restrained contrast. Fill entire square with uniform path ground texture edge to edge, seamless tile all sides. No grass, no objects, no border, no text, no scene, no roads layout, just the tileable material. Detail must read at very small scale on an isometric meadow.

`js/roads.js` builds a deterministic shared network rooted at the Town Hall. Every non-wall structure has an entrance at its footprint boundary. The planner avoids occupied tiles including walls and construction sites, chooses reachable entrances, and joins existing trunks. Layout signatures invalidate cached roads when a building is placed or moved. A completely sealed yard cannot connect across solid obstructions; it keeps a short doorstep where possible. Roads require no resource or manual-placement action.

`World.drawRoads()` projects the material onto the isometric ground plane with world-anchored texture coordinates and combined strokes, avoiding camera swimming and dark junction overlaps. The same planner handles enemy settlements, including fractional footprint coordinates.

Validation: `node development-tests/test-roads.mjs` covers connections, obstacle/construction rerouting, moved buildings, deterministic shared trunks, fractional lots and sealed yards. Village texture and connections were also inspected in the live browser.
