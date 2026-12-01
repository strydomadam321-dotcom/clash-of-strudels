Run from the game directory with Node.js:

node test-game.mjs
node development-tests/test-villager-collision.mjs
node development-tests/test-enemy-variety.mjs
node development-tests/test-combat-sprites.mjs
node development-tests/test-combat-navigation.mjs
node development-tests/test-combat-animation-stability.mjs
node development-tests/test-village-music.mjs
node development-tests/test-ui-flows.mjs
node development-tests/test-scene-audio.mjs
node development-tests/test-roads.mjs
node development-tests/test-village-naming.mjs
node development-tests/test-settlement.mjs
node development-tests/test-settlement-world.mjs
node development-tests/test-settlement-ui.mjs

These are deterministic simulation, sprite/pixel and UI-flow regression checks. Actual sprite art and every campaign were also inspected in a full browser playthrough; see QA-VALIDATION.md.

- test-military.mjs: role homes, per-role capacity, expedition planning/validation, exact troop departure, home defense, permanent casualties and first-slice save migration.

- test-walls.mjs: wall tiers/segments, persistent damage, repair, gates, ruins/rebuild, Town Hall floor and migration.

- test-civilians.mjs: enemy villagers, alarm/flight/shelter, incidental permanent deaths, pause, result data, citizen loss and recovery settlers.

- test-camps.mjs: camp ruins, rebuild, replay block, loot regrowth and payout scaling.

- test-wall-tools.mjs: wall drag path, queued foundations, connected runs and batch upgrades.

node development-tests/test-destruction.mjs

The destruction suite checks the real PNGs and finite cosmetic timelines. Manual isolated renderer fixture: http://127.0.0.1:5180/development-tests/destruction-preview.html (only active on port5180).

- test-demolish.mjs: destroying structures (no refund), collapse, tile freed, protections.

- test-border-wall.mjs: border wall purchase, gate, tiers, repair/rebuild, destroy and tutorial completion.

- test-raid-sim.mjs + raid-sim-core.mjs + raid-sim.html: village raid simulation against the border wall (QA only).

- test-camp-wall.mjs: enemy camp walls. test-tutorial-coach.mjs: no tutorial coaching branch may throw.
- test-training-skip.mjs: one gem and Skip all. test-objective-last-hit.mjs: the objective choice always appears.


## Isolated muted QA routes — 1 December 2026

Start the disposable QA server with PowerShell: $env:PORT='5180'; node server.cjs. Never seed or reset localhost:5173 or 127.0.0.1:5173 saves.

First open http://127.0.0.1:5180/README.md (a non-game page) when seeding through browser tools, or use http://127.0.0.1:5180/development-tests/muted-seed.html. Before any game page loads, the disposable save must have sound:false, music:false, ambience:false, volume:0. The muted-seed page is restricted to exactly 127.0.0.1:5180 and offers fresh tutorial, ordinary village, growth/hover, zero-Gem and wall-art seeds.

- /development-tests/wall-art-preview.html: wall tiers, damage/collapse and separate gate rendering.
- /development-tests/wall-physics-preview.html: collision/closed-gate behavior.
- /development-tests/selection-preview.html: defense ranges, roof badges and hover/selection.
- /development-tests/destruction-preview.html: ordinary damage, severe Town Hall, repair and rubble.
- /development-tests/raid-sim.html: isolated simulation view.

Run node test-game.mjs plus every development-tests/test-*.mjs. Current session reports 38 passing suites and a completed live 31-step tutorial, three-star first raid, return home and reload on the muted QA origin. New focused coverage includes wall art/gates, collision/navigation, defense range, badges/picking, selection stability, settings/Terminal, growth art and Town Hall population growth. See the 1 December handoff note in AGENTS.md/context.md/PHASE-1-HANDOFF.md.



Latest follow-up:45 suites pass. Fixed unupgradable homes, fifth-tier Archer Fence, immediate camera drag, stable menu updates and generated eight-frame chimney smoke. New QA fixtures: menu-stability-preview.html (real DOM/no saves) and fence-defense-preview.html (muted5180). Read the newest AGENTS.md/context.md section for balance, migration and remaining optional corner bitmap work.

Latest owner revision: prior five-pixel mouse dragging restored; WASD pans the camera (disabled in dialogs/text fields); Elixir Well uses static art only. Smoke assets are unused. All45 suites and live camera checks passed.
- test-home-prices-upgrade-lesson.mjs: 7,000 caravan, escalating home prices, upgrade lesson order and migration.
- test-auth-ui.mjs: placeholder sign in / sign up markup (landing vs post-practice gate).
