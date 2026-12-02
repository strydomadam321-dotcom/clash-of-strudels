# Art brief for Codex: icons and backgrounds still to replace

Written 3 December 2026 after a full playthrough. Nothing here is generated or wired yet.

## Rules for every image

- Use built-in ImageGen. Match the painted village art (`assets/buildings.png`, `assets/resource-icons.png`, `assets/logo.png`): warm hand-painted 3D fantasy, light from the upper left. No text or letters in any image. No emojis.
- Icons: real transparency, one atlas per group, equal square cells, at least 10% clear padding, readable at 32px.
- Save under `assets/`, keep the exact prompts in a short markdown file, register new files in `villageLoadingAssets` (`js/loading.js`), keep the line icon as the fallback if an image fails.

## 1. Troop portraits (do first)

`assets/troop-portraits.png`, 3 cells: Warrior, Archer, Giant. They replace the swords, bow and shield line symbols in the army panel, training, expedition and deploy bar. Match the in-game combat sprites. `assets/ui-icons.png` holds older painted portraits that were set aside; use it as reference only.

## 2. Main buttons

`assets/button-icons.png`, 4 x 2 cells:

1. To battle: crossed swords.
2. Raid players: war horn over a red banner (must still read under the chains of `assets/raid-lock.png`).
3. Build: builder's hammer.
4. Collect all: open chest of coins and elixir.
5. Village: small castle.
6. Army: helmet.
7. Campaign: rolled map with a flag.
8. Village goals: sealed scroll with a ribbon.

## 3. Side panel and result icons

`assets/panel-icons.png`, 4 cells: Citizens (two villagers), Builders' lodge (hammer and saw), earned star (gold), empty star (dull stone).

## 4. Backgrounds (1920 x 1080, centre kept calm for the card on top)

1. `assets/bg-title.jpg`: loading and sign-in screens. The valley at dusk, castle far off, soft focus.
2. `assets/bg-guide.jpg`: guide picker and village naming. A warm hall or village square, empty in the middle.
3. `assets/bg-journey.jpg`: travel screen between village and camp. A painted parchment map with a road.
4. `assets/bg-victory.jpg` and `assets/bg-defeat.jpg`: behind the battle result card.

Keep each under about 400 KB.

## 5. The Giant Lodge's own picture (owner confirmed, 3 December 2026)

The Giant Lodge is already in the game and works. It is drawn with the Warrior Barracks picture plus a colour tint. Give it its own picture. This is not a new building: same name, 2x2 footprint, price and rules.

`assets/giant-lodge.png`, transparent, exactly 2 columns by 1 row: intact on the left, the same lodge about half damaged on the right. References: `assets/buildings.png`, `assets/growth-buildings.png`, and the Giant in `assets/combat`.

Prompt to start from:

> Production game sprite sheet matching the reference art style, not editing the references. Exactly 2 columns by 1 row on a true transparent canvas, no text, grid or frames. Camera locked 2:1 isometric, warm light from the upper left, hand-painted fantasy village building. A Giant Lodge: a squat, heavy hall of large rough stone blocks and thick dark timber beams, one oversized arched double door with iron bands, a steep weathered roof in warm earth tones (never blue), a stone bench or giant-sized barrel and a huge wooden club by the door, small tidy footing. Left: fully intact. Right: the exact same building about 50 percent damaged, cracked stone, missing roof tiles and broken beams, still standing and recognisable, with the same scale, footprint and ground anchor. Each building fits wholly inside its own half with wide empty gutters. No characters, no cast shadows, no background.

Wiring:

- Add the pair to `js/structure-art.js` (`gianthall`), and route `HALF_DAMAGE_ART.gianthall` in `js/half-damage.js` to it, the same way as the Archer Lodge.
- Remove the tint: `ROLE_FILTER` and the `gianthall` entry of `ART_ALIAS` in `js/world.js`, the two `gianthall` filters in `js/half-damage.js`, and `.role-gianthall` in `clash-ui.css`.
- Export `assets/giant-lodge-ui.png` from the intact half for the Build and building cards, and add both files to `villageLoadingAssets` in `js/loading.js`.
- Extend `development-tests/test-growth-art.mjs`, run every test, and check the lodge, its card and half damage on a muted test save.

## Leave as they are

Gold, elixir and gem icons, logo, avatar shields, raid chains, guide portraits, all other buildings and walls, and the small utility symbols (settings, zoom, recentre, help, close, plus, minus, tick, arrow, clock, volume).


Implementation checkpoint — 3 December 2026: completed and wired; see UI-ART.md. Owner changed troop portraits to object emblems (swords, bow, shield), not people. The earlier not-generated/not-wired statement is historical.
