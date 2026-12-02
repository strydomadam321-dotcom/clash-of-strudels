# Emberfall — first third implemented; next-AI handoff

## Damage artwork, fading debris and generated guides — 30 November 2026

Archer Lodge blue tint removed in both canvas and CSS; it now shares the village's warm stone/timber/terracotta palette. Original Barracks artwork and Giant Lodge tint are preserved. Generated assets: assets/townhall-broken.png, assets/ruins-atlas.png (four materials), assets/guide-o-algo.png and assets/guide-case-baker.png. The two guides use the owner's supplied likeness references and match the existing painted fantasy guide style; SVG placeholders are no longer active.

Owner clarification: Town Hall remains visibly damaged at100HP; only loose fragments/dust fade. Other destroyed structures collapse into generated rubble that settles and fades by3.4seconds. Destruction stays permanent in Game: own ruins retain their footprint/rebuild action, with ground-level selection/alert after visual rubble clears. New js/destruction.js owns a finite0.9second collapse, gravity/two-bounce textured fragments, soft dust, material variants and cleanup; no infinite falling stones or duplicate bursts. Damaged Town Hall uses a genuine replacement sprite rather than crack overlays on the intact castle. Battle pauses immediately and waits0.9seconds before the choice modal to reveal the collapse; no gameplay advances during that wait.

All20test suites passed, including development-tests/test-destruction.mjs. Port5180 renderer checks covered intact, settling rubble and fully cleared debris; a real main-game expedition reached the objective, continued, won100% and received only75gold50elixir. New portraits inspected in actual guide picker. Ownerlocalhost save untouched except normal game loading/ticking. Exact prompts, asset paths, implementation and QA details: DESTRUCTION-ASSETS.md. The preview harness is restricted to5180 and must never overwrite the owner's origin.


Prepared 29 November 2026, Australia/Brisbane; Phase 2A added the same day. **Read this status before the full approved design in context.md.** The owner requested implementation of approximately one third now, with the rest explicitly handed to another AI. This is a coherent foundation slice, not a claim that a mathematical third of every feature or all multiplayer work is finished.




## Phase 2A — military homes, expeditions and home defense (implemented 29 November 2026)

**Canonical folder decision (owner):** `C:/Users/Astry/OneDrive/Desktop/emberfall` is now the single canonical working copy for every AI and for the owner. The older Documents/Codex copy is stale and must not be edited. To run a second instance without disturbing one on 5173, use `PORT=5180 node server.cjs` (server.cjs now honours `PORT`). Browser checks used the disposable origin 127.0.0.1:5180.

**Owner decision recorded:** soldiers who die while defending stay dead, exactly like attackers. Nothing resurrects them. (Home defense is not yet simulated, because player raids do not exist yet; the rule is in force for the future.)

What now exists:

1. **Three role homes.** `barracks` is now the *Warrior Barracks* (type id kept for save compatibility), plus new `archerlodge` (Archer Lodge) and `gianthall` (Giant Lodge). Each needs one assigned civilian attendant, like other working buildings. Training a role requires that role's home to be complete, staffed and to have free space. Space per level: Warrior 12, Archer 8, Giant 6 (two Giants). `armyCapacity()` is now the sum of the three; the old flat 30 base is gone. API: `roleCapacity(role)`, `roleUsed(role)`, `roleHomeStatus(role)`, constants `TROOP_HOME`, `HOME_SPACE_PER_LEVEL`.
2. **Expedition preparation.** `planExpedition(taking)` validates exact counts (ready troops, expedition space, at least one soldier) and returns taking/staying/available, home-defense roster and warnings. `startBattle(index, taking)` takes only the chosen troops (`battle.available`, `battle.departed`, `battle.homeStaying`); without a selection the engine falls back to taking everything that fits, for old callers/tests. The UI always opens a *March on <camp>* modal with Available/Taking/Staying steppers, presets, space counters and warnings. Soldiers not deployed stay in `state.army` and return home.
3. **Home defense roster.** `homeDefense()` = ready troops minus those currently away. `defenseRoster(staying)` fills the cap in role order warrior, archer, giant; the overflow stands off duty. No actual defending combat exists yet; the roster is computed and displayed so the raid slice can use it.
4. **Tutorial and migration.** Tutorial is 32 steps (added Archer Lodge and Giant Lodge build + assign; expedition wording changed). New saves: settlementVersion 2, tutorialVersion 5. `migrateMilitary()` upgrades first-slice saves without touching resources, buildings, army or queue: unfinished tutorials at or past the old cannon step go back to the Archer Lodge lesson and auto-skip satisfied steps; finished tutorials stay finished; citizens are topped up to ten. Existing archers and giants are kept even without a lodge, but cannot train more until the lodge is built, and `settlementReady()` now needs both lodges before a new expedition.
5. **Balance changes forced by the above (provisional):** founding civilians 8 to 10 (and camp beds 10) so Builders' Hut x2 plus eight staffed buildings do not stall the tutorial; first caravan 4,500 to 5,000 gold (equal to the Town Hall level 1 wallet cap); costs Archer Lodge 650 gold / 12 s, Giant Lodge 800 gold / 14 s; expedition capacity 30 + 10 per Town Hall level above 1; home defense capacity 20 + 4 per Town Hall level above 1.
6. **Art is a placeholder.** Archer Lodge and Giant Lodge reuse the Barracks sprite with a CSS/canvas hue filter (`ART_ALIAS`, `ROLE_FILTER` in js/world.js, `.role-*` in clash-ui.css). Dedicated imagegen artwork, role-specific soldier emergence animation and expedition departure animation are still to do.

Verification: `test-game.mjs` (all five missions, three stars), new `development-tests/test-military.mjs`, updated `test-settlement.mjs` and `test-ui-flows.mjs`, and all other regression suites pass. Live browser (127.0.0.1:5180, disposable save): Army modal shows per-role space and attendants; March modal verified with steppers, warnings, an 8/4/1 army, choosing 5/3/1; the raid started with exactly 9 troops in reserve and the other 4 stayed in the village; returning home kept all 13 troops. A real click bug in the March button was found and fixed during this check. Not yet browser-tested: the full new tutorial from scratch for the two lodge lessons, and narrow-screen layout of the March modal (CSS has a 560px breakpoint but was not inspected).

Remaining from the second third: items 4 to 9 below (walls, persistent damage, Town Hall 100 HP objective and paused loot choice, civilian shelter/deaths, campaign adaptation), plus the military animations and real art above. Items 1 to 3 below are done except for visuals and the live defending combat.





## Guide and cottage changes (29 November 2026, owner request)

- Guides: "Elder Rowan" is now **O Algo** and "Strudel" is now **Case Baker** (display names, roles, descriptions and quotes in js/main.js). Internal ids stay `rowan` and `strudel`, so existing saves keep working. Tom Pearl is unchanged. O Algo uses a placeholder portrait, `assets/guide-placeholder.svg` (CSS override at the end of clash-ui.css); Case Baker also uses a placeholder portrait, `assets/guide-placeholder-case.svg` (warmer tint). "O Algo" is how the name was typed in the request, so confirm the spelling. The older "preserve the exact guide names" rule in this document is superseded by this change.
- Settlers' Cottage is back to its original 2x2 footprint (the 1x1 experiment was reverted).
- server.cjs now sends `image/svg+xml` for .svg files.
- Objective dialog has no close (X) button (it was ignored anyway). Music now plays only in the visible tab (js/audio.js: syncVillageMusic checks document.visibilityState and re-syncs on visibilitychange), so a second game tab on the village can no longer play village music over a battle in another tab. Within one tab the village track was already paused the moment combat music starts (checked in the browser at scout, deploy, combat and the objective pause).
- Build menu (#build-dock) scrolls sideways with a mouse wheel (vertical wheel turns into horizontal scroll) and with trackpad swipes; it no longer chains scrolling to the page (js/main.js wheel listener, overscroll-behavior in clash-ui.css).
- Wall tools: with Wall selected, press, drag to preview one straight line, release to place (Bloxburg style; world.js `wallLine`/`painting`, placement-preview.js `drawWallLine`, main.js `onPaintWalls`; Esc cancels). Wall foundations queue for builders (`state.jobQueue`, `b.queued`, gold paid up front, `startQueuedJobs`). Selecting a wall and pressing Upgrade opens a chooser: this segment, all connected, or a number (`connectedWalls`, `upgradeWalls`; segments go up one tier each, extras wait as `b.upgradeQueued`). New test `development-tests/test-wall-tools.mjs`. See AGENTS.md.
- Guide picker: choosing a guide now updates the open picker in place (js/main.js 
enderGuidePicker) instead of rebuilding it, which removed the flash from the entrance animation and portrait reload.
## Phase 2E — campaign camp memory and replay rules (implemented 29 November 2026)

Owner chose "option 3: reset on purpose, with loot that refills slowly". Numbers are provisional defaults.

1. **Camps remember.** `state.camps[index]={broken,drainedAt}` (default `{}`, `migrateCamps` adds it to older saves). `campState(index)` returns `{broken, loot, refillIn}`.
2. **Winning breaks the camp.** Any raid that reaches the Town Hall objective, whether you took the spoils or pressed on, marks the camp broken and drains its stores (`drainedAt=now`). A loss changes nothing.
3. **No accidental instant replay.** `startBattle` refuses a broken camp with a message pointing at the Frontier map. `resetCamp(index)` ("Rebuild camp" button) is free and instant, only works on a broken camp and not during a battle.
4. **Loot regrows.** Linear from 0 to 100 percent over `LOOT_REFILL_SECONDS` (7,200 s = 2 hours), whether or not the camp has been rebuilt. `battle.lootFraction` is snapshotted at raid start and scales the 75 percent cash-out, the forfeited amount shown in the choice, and the per-structure rewards. Result carries `lootFraction`. An immediate replay after rebuilding pays nothing, which removes loot farming.
5. **Not changed:** stars, completion and unlocking still use the best result; trophies are still granted on each win (they are not scaled by loot, an open balance question); each raid still generates a fresh camp layout and guards (the camp does not keep individual structure damage or villager deaths).
6. **UI.** The Frontier cards show the scaled loot, "Camp in ruins" or "Camp standing" with store percentage and time to refill, and a Rebuild camp button in place of the raid button for ruined camps. Help text no longer says "destroy the hall or half the village".

Tests: new `development-tests/test-camps.mjs` (fresh state, break on cash-out and on continue, blocked replay, rebuild-once, zero-loot replay pays nothing, linear regrowth at 50 percent and cap at 100, scaled payouts, loss leaves camp standing, independence, persistence, saves without camp data). `test-game.mjs` now rebuilds the camp where it re-raids mission 1. All other suites pass. Live browser (127.0.0.1:5180, disposable save): Frontier screen showed ruined and partially refilled camps correctly and the Rebuild camp click worked.

Open: whether trophies should scale or be one-time per camp; whether rebuilding should cost resources or time; whether the regrow time (2 h) suits the economy; per-structure and villager persistence across raids.

## Phase 2D — civilian shelter and permanent villager deaths (implemented 29 November 2026)

Scope: enemy-camp villagers in the five campaign raids, plus the player-side primitives (permanent citizen death and bounded recovery settlers). Your own villagers cannot be attacked yet because no raids target the player's village; their evacuation behaviour still has to be built with that slice. Numbers are provisional defaults.

1. **Enemy villagers.** Each camp has `4 + mission index` villagers (max 8), ids `civilian-N`, 30 HP, placed on valid combat ground, standing idle while scouting and during deployment. They use the existing six civilian sprites with an enemy-coloured ring.
2. **Alarm and flight.** The first deployed troop sets `battle.alarmAt` and emits `alarm`. Each villager reacts after its own delay of 0.8 to 7.2 s (far or busy workers are late), then runs to the Town Hall at 0.05 per second using the same obstacle-aware movement as fighters (`tickCivilians`). On reaching the hall (within 0.03) the villager is `sheltered`: hidden, safe for the rest of the raid, and never targetable. Nobody teleports (asserted).
3. **Exposure and deaths.** Soldiers never hunt villagers. Only a soldier with no guard nearby that has an unsheltered villager within 0.035 strikes it (incidental), through the normal strike path, so deaths are visible, permanent and counted. Dead villagers do not return (asserted). Simulated typical runs (12 warriors, 8 archers, 2 giants) shelter most villagers and lose 0 to 2; the numbers were not forced.
4. **Pause and continue.** Villagers freeze during the paused objective choice with everything else. If you continue, exposed villagers are still at risk and sheltered ones stay safe.
5. **Reporting.** HUD line "x / n villagers sheltered (· k lost)"; result screen gains a Villagers stat (safe / lost / outside); `battle.result.civilians = {total, sheltered, lost, exposed}`. Villager deaths currently have no reward or penalty effect.
6. **Player village primitives.** `killCitizen(id)` removes a citizen permanently, frees their job, bumps `stats.citizenDeaths` and emits `citizenDied`. Recovery rule: if citizens fall below `RECOVERY_FLOOR` (3), one refugee arrives every `RECOVERY_SECONDS` (180) up to the floor only, never above it, independent of housing; `state.recoveryProgress` persists. Normal cottage growth is unchanged and never restores the dead.
7. **Rendering.** `drawEnemyCivilian` in js/world.js (sprite, ring, flee marker, health bar when hurt, fade on death).

Tests: new `development-tests/test-civilians.mjs` (counts per mission, valid ground, staggered delays, no flight before the alarm, no early reaction, no step larger than 0.01, shelter location, sheltered immunity, no hunting of distant villagers, incidental kill and permanence, pause freeze, result data, citizen death, job release, recovery timing and floor, persistence). All other suites pass. Live browser (127.0.0.1:5180, disposable save): mission 3 showed "0 / 6 villagers sheltered", then "6 / 6" after the first deployment; this run all six reached shelter because only one warrior had been deployed. Not verified visually: individual villagers running (they are small at battle zoom) and a villager death animation.

Not done: evacuation and exposure of the player's own villagers (needs player raids), shelter capacity limits, civilians in a campaign camp surviving between raids (each raid still creates a fresh camp), civilian death effects on rewards or stars, dedicated fleeing/dying animation frames.

## Phase 2C — Town Hall 100 HP objective and the paused loot choice (implemented 29 November 2026)

This applies to the five campaign raids (the only combat that exists). Numbers below are provisional implementation defaults, except where marked as owner rules.

1. **Objective (owner rule).** The enemy Town Hall never dies. Damage clamps at 100 HP (`TOWN_HALL_FLOOR`). The first hit that reaches the floor sets `hall.broken`, creates `battle.objective`, sets `battle.paused`, adds collapse effects and emits `objective`. Troops ignore a broken hall as a target. Win now means the objective only; the old rules (hall destroyed, or 50 percent destroyed, wins) are gone.
2. **Full pause (owner rule).** While `battle.paused`, `tickBattle` returns immediately and `combatStrike` is ignored, so troops, guards, projectiles, towers, effects and the clock do not advance. Verified by a deep snapshot test over 30 simulated seconds and in the live browser (clock stayed at 101 s). Only cosmetic dust (render time) animates.
3. **One choice (owner rule).** `chooseObjective('leave'|'continue')`, once only. *Leave* ends the raid and pays 75 percent of the camp's lootable gold and elixir (`LOOT_SHARE`). *Continue* sets `forfeited`, resumes combat, and the main payout is gone for good (a later 'leave' is rejected, and retreating later does not restore it). Bank savings are never touched (asserted).
4. **Decisions I made (not owner rules):** continued destruction pays 2 percent of the camp's gold and elixir per destroyed structure (`STRUCTURE_REWARD`, the broken hall counts once), paid once per structure and only on the continue path, so the largest possible continue total is far below the cash-out. Destruction before the objective does not stack with the cash-out. Stars: 1 for the objective, +1 at 50 percent structures destroyed, +1 at 100 percent plus all guards defeated; no objective means 0 stars and a loss. Retreat (`endBattle`) is refused while the choice is pending. If the choice is abandoned (`closeBattle`/`finishBattle` while paused) the local default is *leave*, never silently *continue*. The local game has no timeout; a server must define a finite, disclosed one.
5. **Result data.** `battle.result` gains `objective`, `choice`, `cashedOut`, `forfeited`, `structures`, `survivors`, so objective success is recorded separately from troop losses.
6. **UI.** An undismissable modal (*The Town Hall is breaking*) shows the exact cash-out amounts, the exact forfeited amounts, the per-structure reward and structures already destroyed. It reopens from render if lost. Tutorial coach explains it (battle lesson). HUD, campaign and field-guide text now describe the new win rule; the result screen explains how the raid ended.
7. **Visuals.** `drawCrumbling` (js/world.js): cracks, rubble, falling stones and drifting dust on a broken hall in battle, and on the player's own Town Hall whenever its health is at or under 100. No new raster art.

Tests changed: `test-game.mjs` now checks the pause freeze, 100 HP clamp, exact 75 percent payout, once-only choice, forfeit rules, small continue rewards and three-star full clears for missions 2 to 5 (mission 1 uses the cash-out path); `test-combat-navigation.mjs` chooses *continue*. Live browser (127.0.0.1:5180, disposable save): real deployment, objective triggered, close button ignored, clock frozen, Press on resumed, victory at 100 percent paid 75 gold and 50 elixir with the main payout forfeited.

Not done: enemy-side civilians, shelter and deaths; campaign replay/reset semantics for a previously broken camp (each raid still regenerates a fresh camp); stars/trophy redesign beyond the rule above; a stronger breaking animation (the Town Hall art does not change shape); the take-spoils path in the browser was verified in the engine and by the modal text only, not clicked end to end; player-vs-player raids and the server timeout.

## Phase 2B — wall segments, persistent health, repair, ruins and gates (implemented 29 November 2026)

What now exists (all numbers are provisional implementation defaults, not owner decisions):

1. **Wall segments.** The build item is now just *Wall* (max 150). Every new segment is timber, level 1, with its own id, health, level, upgrade timer and cost. Tiers (`WALL_TIERS` in js/game.js): Timber 300 HP; Stone 700 HP (150 gold, 6 s); Reinforced 1,400 HP (400 gold, 10 s); Barbed 1,800 HP (900 gold, 15 s, `thorns:12` is data only, no combat effect yet). Upgrading one segment never changes its neighbours; each upgrade needs a free builder and fully heals the segment.
2. **Linked procedural rendering.** js/world.js `drawWallSegment` draws isometric prisms (no new raster art): posts plus links toward adjacent segments, mixed tiers join, reinforced tiers have iron bands, barbed tier has spikes and wire, damage adds cracks and a health bar, gates have two posts and a brass lintel. The placement ghost uses the same drawing.
3. **Gates.** `setGate(id,on)` costs 120 gold, reduces that segment's max health by 20 percent and removes it from the civilian blocking grid. Enemies are not yet routed around or through gates in combat.
4. **Persistent health.** `b.hp` is optional (missing = full). API: `maxHealth(b)`, `health(b)`, `damageBuilding(id, amount)`, `repairCost(b)`, `repair(id)`. Non-wall max health is base HP times 1 + 0.25 per level above 1. Repairs are instant, cost gold only (60 percent of invested value times the missing fraction) and need no builder. Damaged non-wall buildings show an amber or red alert plus a health bar; walls show a bar when damaged, hovered or selected.
5. **Ruins.** At 0 HP a non-Town-Hall building becomes a ruin (`b.ruined`): no production or training, staff released, any upgrade in progress is lost, footprint stays reserved (ruined wall segments are passable rubble), it does not count as a finished building (`!b.constructingUntil&&!b.ruined` replaced the old completeness test everywhere in game.js), and a destroyed Treasury stops adding storage capacity. `rebuild(id)` costs 50 percent of invested value, needs a free builder, takes the normal build time and keeps the level; rebuilt buildings do not count as new builds for stats/quests/tutorial.
6. **Town Hall floor.** `damageBuilding` on the Town Hall clamps at 100 HP (`TOWN_HALL_FLOOR`), never ruins it, and returns `objective:true` exactly once when it first reaches the floor. The paused 75 percent loot choice, crumbling art/animation and raid freeze are NOT built yet. The Town Hall can be repaired for gold.
7. **Migration.** settlementVersion 3 / tutorialVersion 6. Existing walls keep their positions and become timber or better (levels clamped 1 to 4); no HP fields are added. The wall tutorial text now describes segments, tiers and gates; no tutorial steps were added so existing tutorial indexes are unchanged.
8. **UI.** The selected-building panel shows tier name, health bar, Repair, Fit/Remove gate, Rebuild (for ruins) and a tier-specific Upgrade button. Hover labels show wall HP.

Not done in this slice: combat that actually damages the player's village (no player raids exist yet), breach-aware enemy pathing and wall/gate attacks, enemy camps with walls, cannoneer/archer emplacements with crew rules, a multi-select upgrade tool, dedicated wall icons in the build menu (the menu card still shows the old stone wall art), and teaching upgrades/gates in the tutorial.

Verification: new `development-tests/test-walls.mjs` (tiers, per-segment upgrades, persistence across reload, repair cost, gates, ruins, rebuild with builder rule, capacity loss, Town Hall floor, migration); all other suites and `test-game.mjs` pass. Live browser (127.0.0.1:5180, disposable save): linked mixed-tier wall run with a gate, ruined cottage alert, damaged Town Hall, selecting a damaged timber wall showed 120/300 HP, Repair cost 18 gold fixed it, and Upgrade to Stone started a 6 second timer, all via the real buttons. Not browser-tested: Rebuild button click, gate button click, narrow-screen panel.

## Tutorial and UI polish (29 November 2026, after Phase 2A)

- If gold is below a build lesson's cost, the tutorial highlights Collect all (or says to wait while the staffed mine produces) instead of the placement controls.
- Settlers' Cottage is now 1x1 (was 2x2); existing cottages keep their top-left cell. Sprite scales with footprint.
- Building hover labels and alert tooltips are queued and painted after everything else in World.draw, so no building, person or effect covers them.
- The "Your next step is here" coach label is removed (always hidden).
## Tutorial UI cleanup — 29 November 2026

Wall tutorial placement is free on any valid clear village tile. There is no recommended center wall tile or world-space spotlight while choosing its location. Construction still reserves the chosen footprint and highlights the actual job. Existing placed walls are not silently moved by this update.

Tutorial actions now occupy their own full-width row with generous padding, a 44–48px minimum target and separated progress. The guide portrait is hidden during assignment lessons so the working controls have room. Build-menu guide position is measured against the real dock rectangle rather than a fixed guessed offset; browser verification measured16px clearance. Redundant floating labels are hidden over build cards. Staffing guidance narrows or scrolls when necessary to avoid selected-building controls.

Narrow-screen selected-building panels now use one full-width column after their artwork is hidden, fixing descriptions being squeezed into the former65px art column. Verified at390×844: content width323px, no horizontal page overflow, guide and selected panel separate, Assign builder visible. Desktop builder action measured318×47.6px. Focused UI regressions and a wall-placement-guidance check passed. Owner save was preserved at25/27 with56gold435elixir and the13-troop army; no placement or progress change was performed on it. Temporary layout checks used a separate localhost. test save.

## Canonical project and running it

**Canonical folder (changed 29 November 2026): `C:/Users/Astry/OneDrive/Desktop/emberfall`.** The former Documents/Codex working source is stale; do not edit it.

Use Node.js: `npm start` or `node server.cjs`; visit `http://localhost:5173/`. The already running local server reads the working source. No build step or framework is required. Desktop launcher is `Start Emberfall.cmd`. The game has not been deployed to Render, and it has no accounts/database/server-authoritative multiplayer yet.

The current save key is **`emberfall-village-v3-settlement-v1`**, with state `version:3`, `settlementVersion:1`, `tutorialVersion:4`. On first use, load the new key; if absent, migrate the legacy `emberfall-village-v3` save without deleting it. Dedicated storage prevents an old open game tab from overwriting newly banked savings or worker data. New clients only consume matching settlement-schema storage events.

Owner origin is localhost. Disposable browser checks used localhost. and 127.0.0.1, which have separate saves. Never replace the owner's village with the completed QA save. Historical exports remain in save-backups/.

## Completed in this slice

1. **Population model:** eight founding civilians with stable IDs/names and explicit building assignments. Civilians remain distinct from the existing army roster. Completed cottages supply extra housing; a new civilian arrives every 120 seconds while capacity is available. Offline growth is capped and counts only eligible time after cottage construction completes.
2. **New buildings:** Settlers' Cottage and Builders' Hut, with original generated two-cell artwork, proper transparent edges, grounded world sprites, timed scaffolding and full-sized placement previews.
3. **Manual staffing:** Gold Mines, Elixir Wells, Treasury, Barracks, Cannon and Archer Tower have one civilian slot each. Staffed mine/well production and Barracks recruitment are enforced by the engine. Treasury staffing gates bulk collection; individual producer collection remains available so reassignment cannot trap resources. Defenses expose staffing/readiness, but player home raids themselves are not implemented yet.
4. **Builders:** the arrival crew supports the opening construction until the Builders' Hut is completed. The hut then needs assigned citizens; each assigned builder supports one active project. Releasing a builder is rejected if remaining capacity cannot support active construction/upgrade jobs. No gems are required for worker reassignment.
5. **Population/workplace UI:** citizen count under the profile; overview with housing, available workers, builders and workplace links; selected-building Assign/Release controls; vacancy/ready explanations; clickable red staffing alerts and amber full-producer alerts. Assigned civilians travel near workplaces, and builders travel toward active projects. This is not yet a physical delivery simulation or dedicated hammer sprite animation.
6. **Town Hall Bank:** Bank button on a completed Town Hall, separate wallet/protected gold display, positive whole-gold deposit/withdrawal inputs, capacity and wallet validation, persistent transfers and inline feedback. Deposits move money instead of duplicating it. Only gold is banked; elixir remains unprotected. Transfers are disallowed during an active campaign expedition. Current withdrawal is immediate and free, bounded by wallet capacity. There is no incoming online raid to lock yet.
7. **Unified Town Hall growth:** completing a Town Hall upgrade expands buildable land and bank capacity together. No separate land purchase. Preview shows the next land size and bank capacity. Placement, road bounds, civilian routing, terrain, camera centering and forest/boulder borders adapt. Campaign battlefield coordinates intentionally remain 16 tiles.
8. **Updated guided progression:** 27 tutorial steps teach cottages, hut construction, two builder assignments, each working building's worker, a 100-gold bank deposit, production/collection, and the existing first army/raid. Guide selection and naming remain first. Tutorial highlights/guards support staffing and bank controls.
9. **Legacy migration:** existing resources, buildings, guide, name, army and campaign results are retained. Existing working buildings receive staff once on migration. No free cottage/hut is inserted. An unfinished legacy tutorial backfills the new cottage/hut lessons and skips previously satisfied lessons. A completed legacy tutorial remains completed, but the player needs the new foundations before the settlement expedition gate is met.

## Implemented provisional balance

These are implementation defaults, not irrevocable owner decisions. Playtest before changing them.

| Item | Current value |
|---|---|
| Founding civilians / camp beds | 8 / 8 |
| First caravan | 4,500 gold; still no starting built structures or trained soldiers |
| Cottage | 200 gold, 8 seconds, 4 extra beds per level |
| Builders' Hut | 250 gold, 10 seconds, 2 slots at level 1 |
| Hut capacity | `2 + floor((level - 1) / 2)`; assigned citizens determine usable capacity |
| Normal arrival | Every 120 seconds while completed cottage housing has space |
| Bank capacity | `1,000 × Town Hall level²` gold |
| Village side length | `16 + 2 × (Town Hall level - 1)` tiles |
| Town Hall upgrade costs | 5,000 / 20,000 / 50,000 / 120,000 gold |
| Town Hall upgrade time | 60 seconds × current level |
| Base wallet capacity by Town Hall level | 5k / 20k / 50k / 120k / 250k, plus completed Treasury capacity |
| Bank tutorial transfer | 100 gold |
| Expedition caravan / starter army | 1,100 elixir; 8 warriors, 4 archers, 1 giant |

Generic non-Town-Hall upgrades still use the existing cost formula and level cap. Town Hall gates for other building levels and final difficulty balancing need additional work. Founders occupy temporary camp beds permanently in this slice; cottages add to that capacity. Do not mistakenly describe the cottage as replacing the eight founder beds.

## Files and engine APIs

- `js/game.js`: population/staffing/bank, new building definitions, tutorial, migration, growth bounds and upgrade economy. Public methods: `populationSummary()`, `staffSlots(building)`, `staffCount(id)`, `assignWorker(id)`, `unassignWorker(id)`, `buildingOperational(building)`, `builderCapacity()`, `builderLimit` getter, `townHallLevel()`, `villageSize()`, `bankCapacity()`, `bankDeposit(amount)`, `bankWithdraw(amount)`.
- `state.citizens`: array of `{id,name,job}`; `job` is a building ID or null. `bankGold` is separate from `gold`. `arrivalProgress` stores eligible arrival time. `legacyHousing` preserves legitimate migrated citizen capacity.
- `js/main.js`, `clash-ui.css`: new overview, staffing/bank controls, tutorial permissions and selected-panel layout. Do not reintroduce HTML injection through village or citizen names.
- `js/world.js`: new atlas frames, alerts, citizen count/assignment routes, expanded bounds/scenery. Visible civilians are capped at 24 for rendering; simulation population can exceed that count. Existing six sprite identities are reused with subtle variation.
- `js/placement-preview.js`: dynamic bounds and new real-art previews. `js/roads.js` already accepts the variable grid size.
- `assets/settlement-buildings.png`: left cottage/right hut, 1774×887 RGBA, truly transparent. Prompt and integration details are in SETTLEMENT-ASSETS.md.

## Verification actually performed

- Revised `test-game.mjs` drives the new tutorial by action, builds/staffs the settlement, exercises the bank step and trains the real starter army. It wins all five existing campaign missions with three stars in deterministic simulation. Existing combat outcome rules are deliberately unchanged in this slice.
- Existing regressions passed for civilian collision, enemy variety, combat sprite geometry, obstacle-aware combat navigation, animation cadence/archer alpha, village music, UI flows, scene audio, roads and village naming. UI-flow fixture now accounts for the staffed Barracks requirement.
- New `development-tests/test-settlement.mjs` verifies bootstrap, worker production/training gates, builder release protection, collection recovery, housing/arrivals, bank invalid inputs/conservation/persistence, Town Hall growth only on completion and migration preservation.
- New `development-tests/test-settlement-world.mjs` verifies actual PNG alpha/frames/contact, expanded routing/scenery, staffing/fullness alerts and population/job rendering sync.
- New `development-tests/test-settlement-ui.mjs` checks real-core staffing guards, bank-modal permissions and vacant/staffed selection markup.
- Live browser: disposable Willowbrook village built Town Hall, cottage and hut; assigned two builders; built an unstaffed mine; assigned a worker and saw production begin. The separate completed QA village deposited 300 gold, reloaded with savings intact, withdrew it back, and rejected an excessive deposit without changing balances. No browser errors reported.
- Owner browser migration retained **656 gold, 315 elixir, seven existing buildings and Tom Pearl**, and moved onboarding to the new cottage lesson. It did not replay the caravan or replace the village. No new full manual campaign playthrough was performed for this slice; the full campaign was rerun in simulation.

## Remaining second third: military, walls and the new raid rules

Implement this before competitive multiplayer depends on it:

1. Separate Warrior Barracks, Archer Lodge and Giant Lodge with role-specific soldier housing/training capacities and civilian attendants. The current one Barracks still trains all roles.
2. Expedition preparation: choose exact troop counts to take; rest remain home; show Taking/Staying/Available, capacity and warnings. Current campaign deployment still uses the old roster/reserve behavior.
3. Home defense roster/capacity and soldiers emerging from their role homes. The suggested 20-space limit and role weights were provisional. Resolve defending-soldier casualty permanence explicitly.
4. Replace current decorative Stone Wall object with linked individual Wall segments starting timber, per-segment health/upgrade timers, stone/reinforced/barbed tiers, gates and breach-aware combat. Add cannoneer/archer emplacements with proper crew rules.
5. Persistent structure current/max health, clear health UI, gold repair, ruins and rebuilding. Decide retained upgrade levels, costs/timers/builders and storage/housing consequences. Current own-village structures do not yet persist raid damage.
6. Town Hall victory: clamp at 100 HP, persistent crumbling appearance and breaking animation. Do not require destroying every other building or citizen.
7. Freeze raid simulation at that objective and offer **leave with 75% ordinary lootable gold/elixir, excluding bank**, or **continue and forfeit that main payout permanently**. Continued destruction yields only small per-structure rewards. Define reward funding/stacking, timeout/disconnect default and stars/trophies before shipping.
8. Enemy civilians, evacuation to Town Hall, delayed/distant exposed workers, shelter survivors and permanent civilian deaths outside. Citizens are not mandatory hunt targets. Recovery settlers prevent dead ends. No civilian death/refuge system exists in this slice.
9. Adapt all five campaign missions, including replay/repair/reset behavior, tutorial explanations and economy. Test loss/rebuild/retry, not only victory.

## Remaining final third: online hosting and multiplayer

1. Accounts and persistent server-owned village/structure/population/army/bank state; validated action API and authoritative simulation. The current browser save is editable and is not suitable as an online authority.
2. Deliberate local-save import policy, ownership checks, transactional spending/transfers/loot, restart recovery and schema migrations. Do not trust client-reported wins or bank balances.
3. Stage/deploy Node service and persistent Postgres on Render after preparing a concrete reviewable build. No Render services were created in this slice.
4. Unlock Multiplayer after winning all five campaign battles, with locked-button progress and unlock presentation.
5. Raid eligible player villages whether online or offline. Snapshot/reconcile structure edits, construction, population and defense rosters without overwriting unrelated progress. One active raid per defender.
6. Directional 24-hour same-attacker/same-defender restriction after committed attacks, including win/loss/retreat/disconnect; first troop commits, scouting alone does not. Final timestamp convention remains to be settled.
7. Six-hour defender shield starting when the raid ends; finite server handling for stalled objective choices; matchmaking/recovery protections.
8. Bank savings excluded from theft/destruction and protected by atomic raid/transfer accounting. Define incoming-raid banking restrictions; current campaign-only transfer lock is not an online implementation.
9. Defense logs/notifications and eventually replays, plus tests for concurrent changes, disconnects, duplicated requests, recovery and both online/offline defenders.

## Continue safely

Read the approved detailed design in context.md after this status. It records exact owner rules and open decisions. Do not implement automatic restoration, require full destruction for victory, add separate land purchases, or let continued destruction retain the large payout. Preserve the original art/audio and the no-emojis steel fantasy UI. Run relevant checks after changes and perform live user-flow verification, then refresh this handoff, context.md, checksums and Desktop snapshot.


## Adaptive structure cards and half-health artwork — 30 November 2026

Owner requirement: finite structure-detail cards must expand/adapt to show all their controls without an internal scrollbar. The selected building panel now uses a wider two-row grid, a wrapping full-width action row, compact mobile layout and short-window sizing. Health/staffing stay above the controls. Repair/Move/Collect/Upgrade and Town Hall Bank are fully visible. Collect all hides while a structure card is open to prevent covering mobile actions; it returns on close. Tested at 1280×720, 1105×600 and 390×844 with actual well/Town Hall cards; scrollHeight equals clientHeight and no card scrollbars. This rule concerns finite information/action cards, not arbitrarily long lists.

Generated transparent atlases: assets/buildings-half-damaged.png (4×2 core buildings), assets/homes-half-damaged.png (2×1 cottage/hut), assets/walls-half-damaged.png (4×2 timber/stone/reinforced/barbed posts and corresponding gates). Every current BUILDINGS key has an explicit HALF_DAMAGE_ART mapping in js/half-damage.js. Archer/Giant role homes share the same Barracks geometry as their healthy artwork; the Giant colour treatment is retained and the Archer remains untinted. Half-health foundations use existing grass feathering. Wall links remain procedural and connected; the central post or gate receives generated damage art for its tier.

At positive HP ≤50% maximum, the renderer makes one 0.6-second smooth transition to the partially damaged image, with a short diminishing shake/dust burst. Repeated hits below half do not restart it. Loaded damaged buildings appear damaged immediately. Repair crossfades back to healthy art. Collapse continues from damaged artwork, avoiding a flash of a restored building. Town Hall's separate severe 100-HP broken sprite and permanent survival rule take precedence; other destroyed structures still use the finite rubble/fade system and keep their gameplay ruin/rebuild footprint.

Repair behaviour is unchanged economically: surviving, completed damaged buildings repair instantly to full HP, no builder, for ceil(missingHP / maximumHP × investedGold × 0.6), minimum one gold. Invested value includes construction, past upgrades, and a wall's fitted gate. Example: level-one Elixir Well costs 300 gold and has 600 HP; repairing 300/600 costs 90 gold. Insufficient funds fails without charging. Full-health Repair is now visible but disabled with “Repair · Full health”, rather than hidden. A ruined building shows Rebuild instead: 50% invested gold rounded up, a free builder and timed reconstruction, retaining its level/footprint. A 100-HP Town Hall survives and uses Repair. Construction uses its existing finish/timer controls. Player raids/online damage remain unimplemented, so normal local home buildings are usually healthy unless damaged through game logic/isolated QA.

Mandatory future asset contract: every new structure design must ship intact art AND a matching transparent half-health variant in the same perspective, proportions, ground anchor and palette, plus an appropriate destruction-material mapping. Register the new type in HALF_DAMAGE_ART; the coverage test fails when BUILDINGS gains an unmapped entry. A genuinely new geometry needs its own damaged asset, not an unrelated placeholder. Preserve the separate severe Town Hall sprite and finite loose-debris fade. See HALF-DAMAGE-ASSETS.md.

Validation: all 21 suites pass (test-game.mjs and every development-tests/test-*.mjs), including new test-half-damage.mjs for all-type coverage, exact half-health threshold, one-shot transition/repair, loaded-state stability, transparent atlas frame bounds, real 90-gold repair accounting, and visible full-health/ruin UI states. Live isolated 5180 QA confirmed half-health rendering with no console errors; actual Repair changed 300/600 →600/600 and 5,000→4,910 gold. Owner localhost:5173 save and the older completed 127.0.0.1:5173 QA save were untouched. Port-5180-only destruction-preview.html now also exposes Half-health scene, Repair scene and Prepare building-panel QA controls.


## Tom Pearl retired — 30 November 2026

Owner removed Tom Pearl as a game character. The guide picker now offers only O Algo (rowan) and Case Baker (strudel), with a balanced two-column desktop layout and the existing single-column small-screen layout. Picker copy and chooseGuide validation now refer to two guides. Existing saves whose guide id is tom migrate to rowan on load without changing the village name, resources, buildings, tutorial or other progress. New tom selections are rejected. Active Tom portrait styling and his UI character definition were removed; historical source art and previous documentation remain archival. QA fixtures now select rowan; legacy migration fixtures deliberately retain tom to exercise compatibility. All 21 suites pass, including a regression for guide retirement, save preservation and remaining-guide selection. Browser QA on isolated port 5180 verified the actual two-guide picker; the owner save was not reset.


## Calm Elixir Well and staffed tower watchkeepers — 30 November 2026

The Elixir Well now has slow rising bubbles clipped inside both purple glass vessels, subtle liquid ripples and soft drifting steam with feathered edges. Cycles are deterministic and staggered per building, with a 6.5-second vapor rise and roughly 4-second bubbles; no flashing particles or new looping sound. Effects run only on operational wells (and living enemy wells), preserving construction/ruin behaviour. They remain cosmetic and never change production or resources. Existing painted structure artwork is retained.

Archer Towers now show a stationed archer using the existing cleaned combat sprite texture. Friendly towers require an assigned citizen and positive health; no watchkeeper appears during initial construction or on ruins. Assigned towers keep their watchkeeper during upgrades. Every living enemy Archer Tower has a guard, including scouting. Assignment/unassignment uses an interruptible 0.85-second smooth fade. The guard has subtle idle breathing, no ground ring/extra HP bar/walk cycle, is clipped under the roof and behind the front railing, and plays bow poses when the enemy tower attacks. Tower projectiles now carry sourceId so their visible start follows the elevated bow instead of ground level; combat range, damage, timing and staffing costs are unchanged. Existing attack guide-lines remain a separate targeting effect.

Implementation: new js/building-life.js, integrated into js/world.js; one additive sourceId field in js/game.js projectiles. New development-tests/test-building-life.mjs covers live/enemy staff rules, construction and upgrade states, full fade, interrupted fade without popping, stationary clipped sprite rendering and bounded bubble cycles. All 22 suites pass. Isolated port-5180 browser QA verified a staffed tower, removal/reassignment through the actual workforce controls, visible enemy guard in Thornwood scouting, live tower hits against a Giant and no console errors. Owner localhost:5173 save was untouched. destruction-preview.html gained Prepare enemy tower QA to seed only the disposable 5180 village with the second camp unlocked.


## Border-wall project, free deployment and generated life sprites — 30 November 2026

Owner changed Wall placement: the active Build-menu Wall now purchases one complete border, rather than painting single segments. Hover any legal village tile to preview the full closed ring; cursor proximity selects the gate's edge and position. Click inside the village to begin. The timber border costs 500 gold TOTAL, takes 12 seconds and occupies one builder/project. Its matching gate is decorative only: no opening interaction, combat effect or extra gate charge. Whole-border upgrades cost 1,500 gold to Stone, then 4,000 to Reinforced, then 9,000 to Barbed; existing wall-tier upgrade times (6/10/15s), four-tier HP, repair and rebuilding rules remain. The new border is one persistent `type:'wall'` model with `perimeter:{gate:{side,ratio}}`; it has one health pool, one upgrade and one repair/rebuild action. It cannot be moved or separately fitted with a gate. Buying a duplicate or purchasing without sufficient gold/free builder fails without charging.

The ring is generated at exact outer tile boundaries, not inside usable plots. It reserves no village floor tiles and does not block existing building placement or settlement roads. Town Hall land expansion automatically redraws the ring for the new village size and preserves the proportional gate location. Rendered parts are sorted alongside scenery/buildings and retain object identity for shared damage transitions, collapse and fading debris. Wall links remain procedural for exact topology, while generated intact/damaged posts and matching gateways use tier art. Picking a border section selects the single parent project. Existing individual walls in saves are retained; their old build/drag/batch APIs remain for legacy compatibility and tests, but are no longer the active Build-menu workflow. BUILDINGS.wall.cost/time remain the old 50-gold/4-second low-level segment values for that compatibility path; all active border UI, affordability, build time and accounting use BORDER_WALL_COSTS / BORDER_WALL_SECONDS. New module js/border-wall.js is the authoritative border pricing/geometry source. The latest owner request supersedes older notes requiring individual upgrades for newly built walls.

The tutorial's Wall lesson now explains the complete 500-gold border and decorative gate, previews the entire boundary without a fixed tile target, and advances after the 12-second project finishes. The first battle deployment no longer sets the old fixed `{x:1,y:7,size:2}` spotlight. Available selected troops can deploy anywhere legal in the blue outer grass, and any troop type is accepted. Game.deploy still enforces actual deployment bounds, collision and availability. The tutorial footer now says Deploy on blue ground when there is no deployment spotlight. Live isolated QA deployed an Archer first from the right-hand legal outer edge and verified combat began, with no forced ground box.

The Build dock now stays mounted while a 0.2-second opacity / 0.28-second translate-and-scale transition opens or closes it. Closed state is invisible and noninteractive; visibility delay allows the closing animation to finish. The Build button continues reflecting aria-expanded state. Reduced-motion users get an instant transition. The Wall build card shows 500 gold /12s and a generated timber thumbnail instead of the old stone-wall image.

ImageGen (built-in tool, not CLI) generated four new 1774×887 atlases: assets/tower-archer-frames.png (4×2: four idle / four nock-draw-aim-release poses); assets/well-steam-frames.png (eight gentle rising/dissolving steam frames); assets/well-bubble-frames.png (eight bubbling liquid/ripple frames); assets/walls-intact.png (four healthy material posts and four matching decorative gateways, paired with the already-generated walls-half-damaged.png). Source art was copied into the canonical Desktop assets folder without deleting originals from generated_images. Exact generation prompts and archive identifiers are in SPRITE-BORDER-UPDATE.md.

New js/life-sprites.js loads actual generated frames. Well liquid is clipped to both glass vessels and steam sits at the chimney; neighboring sprite frames crossfade into a calm loop, rather than jumping between unrelated images. Tower guards use the new planted-feet idle/shooting atlas, retain the 0.85-second assignment fade and railing/eave occlusion, and shoot only during tower attack windows. Archer matte cleanup reuses CombatSprites.prepare(sheet,rows=2); old combat sheets still default to four rows. Intact/damaged wall sheets remove low-alpha fringe at upload time; source files are preserved. Tower arrows wait 0.225 seconds visually for the release pose, then fly for 0.3 seconds from bow height. Damage/range/attack cadence/economy remain unchanged; the projectile delay is cosmetic only.

Validation: all 24 suites pass, including new test-border-wall.mjs and test-life-sprites.mjs. Coverage includes closed expanding rings/one gate, exact and atomic 500-gold purchase, builder use, tutorial completion, persistence and whole-border upgrade accounting, unreserved plots/roads, stable rendered-part identity, no first-deploy target, generated effect cell coverage/alpha, all eight cleaned archer poses and frame interpolation across loop wraparound. Live browser QA on disposable 127.0.0.1:5180 checked the actual Wall lesson, full preview, 5,000→4,500 gold and 12-second construction, tutorial advance, menu open/closed transition styles, legal alternative first deployment and new sprite effects in Thornwood combat with no console errors. Owner localhost:5173 and the old 127.0.0.1:5173 QA save were not reset. development-tests/destruction-preview.html has port-5180-only Prepare wall lesson QA / Prepare deployment lesson QA controls. No online PvP/server work was added by this update.


## Destroy structures (no selling) — 30 November 2026

Owner request: structures can be destroyed, never sold. Select a structure and press the red **Destroy** button (or **Clear ruins** on a ruin); a confirmation shows the gold invested that will be lost and any workers that are freed. **Nothing is refunded** and there is no sell action. Engine: `Game.destroyStructure(id)` and `DEMOLISH_MS` (3,500 ms) in js/game.js. The structure becomes a ruin with `demolishing:true` and `demolishAt`, collapses with the existing destruction visuals (event `destroyed`), then `completeTimers` removes it (event `demolished`) and the tile is free to build on again; this also runs after a reload or offline time. While collapsing it cannot be rebuilt, repaired, upgraded or staffed, its alert and info card are hidden, workers are released, its builder slot and any queued job are dropped, and in-progress construction/upgrade is cancelled without refund. Existing ruins (for example after a raid) clear immediately. **Rules:** the Town Hall can never be destroyed; destroying is refused during a raid. Destroying a starter building makes `settlementReady()` false until it is built again. UI: `showDestroyConfirm`, `structureActions`, `data-destroy`/`data-destroy-confirm` in js/main.js; `.danger` styles in clash-ui.css; `stats.destroyed` counts uses. New test: `development-tests/test-demolish.mjs` (no refund, collapse delay then tile freed, staff released, reload/offline removal, Town Hall and raid protection, cancelled work, ruin clearing, capacity effects). Browser QA on isolated port 5180: Destroy on a cannon showed the dialog, gold 2,000 and bank 300 unchanged, collapse then removal.

Known state left by Codex's rollback (not fixed here): `js/game.js` `connectedWalls` still calls undefined `isBorderWall`, which breaks the wall Upgrade chooser and `test-wall-tools.mjs`; `test-border-wall.mjs` and `test-life-sprites.mjs` still test removed features; unused `js/border-wall.js`, `js/building-life.js`, `js/life-sprites.js`, their art and `rollback-atmosphere.py` remain, and the Border-wall and Calm Elixir Well sections above describe features that were rolled back.

## Cleanup after Codex's rollback — 30 November 2026

Fixed the stray `isBorderWall` call in `Game.connectedWalls` (it crashed the wall Upgrade chooser and `test-wall-tools.mjs`). Archived, not deleted, everything left over from the rolled-back border-wall / Elixir Well steam / tower watchkeeper update into `save-backups/removed-atmosphere-update-2026-11-30/`: `js/border-wall.js`, `js/building-life.js`, `js/life-sprites.js`, `test-border-wall.mjs`, `test-building-life.mjs`, `test-life-sprites.mjs`, `SPRITE-BORDER-UPDATE.md`, `rollback-atmosphere.py`, and the four generated images (`tower-archer-frames.png`, `well-steam-frames.png`, `well-bubble-frames.png`, `walls-intact.png`, under `assets/` in that folder). Nothing in the running game imported them. The earlier sections titled "Calm Elixir Well and staffed tower watchkeepers" and "Border-wall project, free deployment and generated life sprites" describe features that are **no longer in the game**; the live behaviour is: walls are placed as straight dragged lines (Bloxburg style), upgraded per segment/all connected/a number, first-battle deployment keeps the original guided spot, and wells/towers have no extra animation. Restore from the backup folder if the owner wants those features back. The suite count is now 21 development tests plus `test-game.mjs`, all passing; live check on isolated port 5180: wall Upgrade chooser opened, "All connected" charged 900 gold, started 2 and queued 4, all six reached Stone, no console errors.

## Image generation tool (Cloudflare FLUX) — 30 November 2026

`tools/generate-image.mjs` generates images through Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`). Usage: `node tools/generate-image.mjs "prompt" output-name [steps 1-8] [model]`; results go to `tools/output/` (JPEG, no transparency). Credentials are read from the environment variables `CF_ACCOUNT_ID` / `CF_API_TOKEN` or from `tools/.env.local` (owner-created, free Cloudflare account; never print, copy into notes, or add it to backups or checksums; the folder syncs with OneDrive). First test (`tools/output/test-timber-wall.jpg`) worked but the result is a cartoon-outlined style that does not match the painted game art, so treat FLUX schnell output as concept art or texture source, not final sprites. Higgsfield's connector in Claude only reads (balance, models, history); it has no generate tool.

## Border wall (Wall build item) — 30 November 2026

Owner request, implemented again on top of the cleaned-up code (Codex's earlier version is archived in `save-backups/removed-atmosphere-update-2026-11-30/`; this one reuses its pricing and gate rules but is a fresh, simpler build with no new raster art). Choosing **Wall** in the Build menu and hovering any village tile previews a wall along the whole village border with a matching gate; clicking buys it. **One purchase = one building** (`type:'wall'`, `perimeter:{gate:{side,ratio}}`, placed at x:-1,y:-1 so it never occupies floor tiles): **500 gold, 12 s, one builder**, one health pool (`BORDER_HEALTH_FACTOR` 10 x the tier HP: 3,000 / 7,000 / 14,000 / 18,000), one upgrade, one repair and one rebuild. Whole-border upgrades cost **1,500 / 4,000 / 9,000** gold (`BORDER_WALL_COSTS`) with the existing 6/10/15 s times. The gate is **decorative only** (no opening, combat or cost) and sits on the edge nearest the cursor (`borderGate`), kept off the corners; it keeps its proportional place when Town Hall upgrades grow the village (`gateIndex`), and the ring is redrawn automatically from `villageSize()`. Only one border can exist; Wall in the menu then selects it instead. It cannot be moved or fitted with a per-segment gate, and **Destroy** removes it so a new one can be bought. Repair is 60% and rebuild 50% of invested gold (500+1,500+4,000+9,000 at most). **Tutorial:** the Wall lesson is now "Wall in your village" and completes when the border finishes.

Rendering: `drawBorder`/`wallStyle` in js/world.js draw posts and rails exactly on the edge (far edges behind buildings, near edges in front) with tier materials, a taller gate frame with a brass lintel, a build/upgrade progress bar and a health bar; `hit()` selects the border anywhere along its length; the hover preview is `drawBorderPreview` in js/placement-preview.js. Engine: `buildBorderWall(x,y)`, `isBorderWall`, `borderGate`, `gateIndex`, `BORDER_WALL_COSTS/SECONDS` exported from js/game.js. The dragged-line placement was removed from the Build menu; the older individual-segment APIs (`build('wall')`, queued foundations, `upgradeWalls`, the all-connected/number chooser) remain for walls already in saves and for `test-wall-tools.mjs`. The build card still uses the old stone-wall thumbnail. New test `development-tests/test-border-wall.mjs`; `test-game.mjs` now completes the tutorial wall step with `buildBorderWall`. Live checks on port 5180: preview ring and label, click built it for 500 gold in 12 s with the gate visible, the card opened (Timber Wall, 3,000 HP, no Move), Upgrade charged 1,500 and reached Stone, and the tutorial lesson advanced after completion. Not done: real border artwork (procedural only), a tutorial or UI cue for upgrading, gate behaviour.

## Border wall depth and grounding + audio rule — 30 November 2026

**Audio rule (owner request, applies to every future test session): mute first.** The in-app test browser plays through the owner's speakers. Seed every disposable QA save with `settings:{sound:false,music:false,ambience:false,volume:0}` and write it from a non-game page on the test origin (for example `http://127.0.0.1:5180/README.md`) BEFORE the first game page load; never click an unmuted game. Only un-mute on purpose when testing audio, and keep it brief.

Border wall fixes: the ring used to be drawn as two big layers (all far edges first, all near edges last), so it sat over trees that should be in front of it, and it had no contact with the ground. It is now many short pieces (`borderPieces`, `drawBorderPiece` in js/world.js: one rail plus its end post) that each sort by depth with trees and buildings, so trees in front hide the wall and trees behind do not. Every piece has a contact shadow on the ground, a stone footing under each post, grass tufts at its base, and plank seams (timber) or stone courses (other tiers) on the long face; `drawBorderHud` draws the build/upgrade progress and health bar and `drawBorderAll` draws the hover preview. This is still procedural drawing, not painted art; real border art needs an image generator that can make transparent, isometric, matching sprites (Higgsfield's Claude connector cannot generate, and Cloudflare FLUX gives opaque cartoon-style JPEGs), so ask the owner or Codex for it when available. All 23 test suites pass; checked live on port 5180 with a muted save.

## Village raid simulation (QA tool) — 30 November 2026

Owner asked to see how the border wall lasts against 10 giants and 20 archers. Player-village raids are not implemented, so `development-tests/raid-sim-core.mjs` applies the real troop stats (`TROOPS`: giant 650 HP / 48 dmg, archer 100 HP / 26 dmg, ranges and speeds scaled from the 0..1 battlefield to the 16-tile village, 0.85 s attack cadence) and the real `damageBuilding` rules to a sample village. `development-tests/raid-sim.html` (port 5180 only, silent: it has no audio object) shows it live on the real renderer with simple vector attackers; `development-tests/test-raid-sim.mjs` runs it headless for every wall tier and asserts event order, determinism and that stronger tiers last longer. `server.cjs` now also serves `.mjs` with a JavaScript MIME type (restart a running server to pick it up). The ring also gained visible damage: cracks below 85% health, and rail pieces collapse into rubble below 60% (`drawBorderPiece`).

Results (10 giants + 20 archers, all attacking the same side, no defenders able to reach them): Timber wall (3,000 HP) first hit 1.1 s, half 2.7 s, **breached 4.2 s**, Town Hall broken 15.4 s; Stone (7,000) breached 7.6 s, hall 18.8 s; Reinforced (14,000) breached 13.6 s, hall 24.7 s; Barbed (18,000) breached 17.0 s, hall 28.1 s. Defenses made no difference: the cannon and archer tower (ranges 3.5 and 4.8 tiles) cannot reach attackers standing outside the wall. Because the border is ONE health pool, every hit anywhere drains the same pool and the whole ring becomes rubble at the same instant; the army deals about 1,180 damage per second, so even the top tier lasts under 20 seconds. Design options (not done): per-section health so a breach is local, higher or tier-scaled pool, defenses with range over the wall, gate as a weak point, wall reflect damage (the `thorns` field is data only). All numbers are simplified QA values (no collisions, all attackers on one side).

## Border wall HP raised (stays one object) — 30 November 2026

Owner decision after the raid simulation: the border stays ONE object with one health pool; it just needs far more HP. `BORDER_HEALTH_FACTOR` is gone; `BORDER_WALL_HP = [24000, 60000, 120000, 160000]` (Timber / Stone / Reinforced / Barbed) in js/game.js replaces the old 3,000 / 7,000 / 14,000 / 18,000 (this supersedes those numbers in the sections above). Prices, times and repair/rebuild percentages are unchanged, so repairing damage now costs more gold in absolute terms for the same percentage. New simulation results against 10 giants + 20 archers (about 1,180 damage per second, one side, no defenders in range): wall breached at **22 s** (Timber), **53 s** (Stone), **104 s** (Reinforced), **138 s** (Barbed); Town Hall broken about 11 s after each breach. With the sample cannon and tower enabled the raid loses 1 to 3 attackers on the higher tiers. `test-border-wall.mjs` and `test-raid-sim.mjs` were updated.

## Playthrough fixes, enemy camp walls and the art list — 30 November 2026

**Muted playthrough of the whole tutorial (fresh save, guide pick to first raid) found and fixed:**
1. **Game-freezing bug (mine):** the out-of-gold coach text had `fmtplaceCost(type)` instead of `fmt(placeCost(type))`, which threw inside `tutorialInfo` and killed the render/game loop whenever a build lesson started while the player was short of gold. Fixed, and guarded by the new `development-tests/test-tutorial-coach.mjs` (evaluates `tutorialInfo` for every lesson in 372 states and fails on any exception; verified it catches the bug when reintroduced).
2. **Suggested tiles:** `nextOpenTile` now stays two tiles inside the village and out from under the HUD panels and the tall guide card (`hudBlocked`), so the highlighted spot is never hidden or in the forest at the edge (the old fixed lodge tiles landed under the tutorial card and right-hand panels).
3. **Assign lessons:** the coach now counts the lodge that still needs staff, not just the first building of that type.
4. **Guide portrait:** the small portrait in the tutorial card and naming screen was a tiny full-body figure in a tall box; it now fills the box and crops to the character (`background-size:cover`).
5. Wording: "training in the Barracks" now says "their lodges".

**Enemy camp walls (new):** each campaign camp now has one wall around its core (`battle.wall`: one object, one health pool, `rect` x .19 to .81, y .18 to .74 in battle coordinates), HP `2400 x power x (1 + 0.4 x mission index)` (2,400 / 4,200 / 6,912 / 10,560 / 15,600), tier by mission (timber to barbed look). It is NOT in `battle.buildings`, so destruction percentage, structure rewards and stars ignore it (`result.wallBroken` records it). It blocks only attackers (`wallBlocks`, set while the friendly-unit loop runs via `wallBlocking`), so guards and villagers pass freely. Melee troops whose target is inside the ring attack the wall first (`breachTarget`); archers shoot over it when the target is within range and otherwise attack it; once the wall is dead nothing blocks. Strikes land on the real wall but hit text and projectiles show at the struck point (proxy target with `wallRef`). A few templates moved inward (cannon at y .25, second tower at x .28) and villager spots too so the whole camp is inside the ring; the deployment edge stays outside it. Drawing: `campWallPieces` / `drawCampWallPiece` / `drawCampWallHud` in js/world.js (depth-sorted pieces with the same ground shadows, footings and damage cracks/collapse as the village border, decorative closed gate on the south side). With 12 warriors, 8 archers and 2 giants the wall falls at about 3.5 / 6 / 10 / 17 / 31 seconds (missions 1 to 5). New test `development-tests/test-camp-wall.mjs`; `test-combat-navigation.mjs` disables the wall to test pure movement. `js/game.js` was normalised to LF line endings (it had mixed CRLF/LF).

**Art Codex needs to make:** see `ART-NEEDED.md` (border wall sheets for four tiers, build card, unique Archer Lodge and Giant Lodge with half-health versions, optional restoration of archived effects).

## Deploy anywhere outside the fence, 1 gem Skip all, fixed river gate, objective always shown — 30 November 2026

- **Deployment (owner request):** troops can be placed anywhere on the battlefield outside the enemy camp fence. `Game.deploymentValid` now refuses only the area inside the camp wall rect plus `DEPLOY_PAD` (.02) plus the troop radius, anything outside .025..975 (minus radius) and blocked ground. The old four muster lanes, the "YOUR DEPLOYMENT ZONE" label and the tutorial's fixed spotlight box (`worldTarget {x:1,y:7,size:2}`) are gone; the first-deploy coach and the deploy card say to click anywhere in the blue area outside the fence (red = not allowed). New `drawDeployZones` in js/world.js draws a pulsing blue place zone outside the fence, a red hatched no-place zone inside it with a dashed red edge, and a bright blue outer edge; it shows only while troops remain in reserve. `test-camp-wall.mjs` asserts allowed and refused points on every side.
- **Gate:** the border wall gate is always in the middle of the north (river-facing) edge (`borderGate` ignores the cursor; saves are normalised on load).
- **Gems/tutorial:** new villages start with 1 gem; the tutorial holds training until the player presses **Skip all** (flat 1 gem, `rushTraining`, `SKIP_ALL_COST`, `state.skipUsed`) next to the Training queue header. Saves stuck at the training lesson with 0 gems get 1 gem. Test: `test-training-skip.mjs`.
- **Objective choice:** the raid can no longer finish by itself while the Town Hall choice is pending (including when the hall is the last thing to fall); "Press on" is disabled once `campCleared()`. Test: `test-objective-last-hit.mjs`.
- Live check on port 5180 with a muted seeded save: zones visible, no label or box, archer deployed on the left blue band, battle started. All suites pass.


## Session summary for Codex and the NEXT TASK: proper wall images — 30 November 2026

**What Claude did in this session (after Codex's rollback), in order:** fixed the stray `isBorderWall` crash and archived the rolled-back atmosphere files; added Destroy (no selling); added the border wall (one object, 500 gold, 12 s, upgrades 1,500/4,000/9,000, HP 24,000 to 160,000, decorative gate fixed at the middle of the north/river edge); depth-sorted the wall pieces with trees and gave them ground contact; built a raid simulation (10 giants + 20 archers); added walls to enemy camps (one object per camp, blocks attackers only, breach logic); playthrough fixes (a game-freezing `fmtplaceCost` typo, suggested tiles hidden under the HUD, assign-step wording, guide portrait crop); 1 starting gem and a forced 1-gem **Skip all** in the tutorial; the Town Hall choice can no longer be skipped by a last-hit win; and deployment anywhere outside the fence with clear blue/red zones (see the previous section). Every change has a test; run `test-game.mjs` and each `development-tests/test-*.mjs`.

**The walls are still drawn procedurally** (`drawBorderPiece` and `drawCampWallPiece` in `js/world.js`). The owner wants them replaced with proper painted art. **Codex: this is your next task.**

1. Read `ART-NEEDED.md` section 1 first: it specifies four tier sheets (`assets/border-timber.png`, `border-stone.png`, `border-reinforced.png`, `border-barbed.png`), each a 4x2 transparent atlas (pristine rail, post, gate, second rail on top; matching ~50%-damaged cells below), plus `assets/border-card.png` for the Build-menu card. Use `assets/walls-half-damaged.png` and `assets/buildings.png` as the style reference. Locked 2:1 isometric, light from upper left, same ground anchor in every cell, no baked shadows or ground (the game draws the contact shadow). Also add a rubble cell or reuse `assets/ruins-atlas.png`.
2. Generate with the built-in ImageGen (transparent background ON), save into `assets/`, and keep the exact prompts in a short markdown file next to the art. Do not use `tools/generate-image.mjs` (opaque cartoon JPEGs).
3. Wire the art in: tile the RAIL along each edge, POST at junctions and corners, GATE at `borderGate`/`gateIndex` (always the middle of the north edge; decorative, no behaviour); mirror for the other axis; swap to the damaged cells below 50% health and to rubble when ruined (reuse `js/destruction.js`). Keep depth sorting per piece so trees in front still hide the wall, and keep the contact shadow. Use the same art for the enemy camp wall (`campWallPieces`) with the tier by mission. Fall back to the procedural drawing if an image fails to load.
4. Update the Wall build card thumbnail, register the new wall art in `HALF_DAMAGE_ART`, extend `development-tests/test-half-damage.mjs`, and add a test that every tier sheet loads and has non-empty cells.
5. Do not change wall prices, HP, times or rules, and do not reset the owner's save (`localhost:5173`). Test on `PORT=5180 node server.cjs` with a MUTED seeded save (sound, music and ambience off before the first page load). Afterwards add a dated note to `AGENTS.md`, `PHASE-1-HANDOFF.md` and `context.md`, update `ART-NEEDED.md` and regenerate `SHA256SUMS.txt`.
6. After the walls, the next art items in `ART-NEEDED.md` are the unique Archer Lodge and Giant Lodge (with half-health versions).


## Painted walls, combat geometry, picking, village growth and UI — 1 December 2026

This section supersedes older “next task” instructions describing procedural-only walls, open gates, reused Archer Lodge geometry, or a one-storey Cottage at every level. Work remains in the canonical C:/Users/Astry/OneDrive/Desktop/emberfall folder.

**Wall and gate art.** Built-in ImageGen produced four transparent 4×7 atlases: assets/wall-timber.png, wall-stone.png, wall-reinforced.png and wall-barbed.png. Columns are rail, post, closed two-tile gate and alternate rail. Rows are intact, 25/50/75% damage and three crumble frames. The 1024-square wall-card.png is the Build thumbnail. Separate higher-resolution assets/wall-gates-{timber,stone,reinforced,barbed}.png now supply the gates: one column of seven matching states per tier, explicit source rectangles/opaque bounds/connector registration in wall-gates-metadata.json because generated vertical spacing varies. Do not slice those gate sheets into equal sevenths. Exact wall/gate prompts and original archive paths are in WALL-ART-PROMPTS.md. All originals remain archived. WallGateArt clears alpha below 190 on a runtime canvas; nearly transparent colored fringe in the raw originals has maximum alpha 2. Connector-ground anchors and y shear produce an exact 2:1 projected rail baseline with vertical posts. Gates are always closed; real rail bridge strips close the end joins, and gate height is 1.25 times the normal paint height so gate posts stand above neighboring wall posts. Painting and the badge roof calculation use the same taller height.

Wall HP rows crossfade for 0.5 seconds without restarting on repeated damage within a row. Collapse uses three frames for 0.25, 0.30 and 0.35 seconds, followed by the final rubble fading over 3.4 seconds; pieces stagger by 0.022 seconds. Loaded ruins do not replay a collapse. Repair transitions back from damaged art. Gates share their parent wall's HP and timeline. One existing destroy SFX comes from the destruction event, not each painted piece; volume zero and disabled sound stay silent. Village and camp geometry/depth ordering, procedural load-failure fallback, shared border HP, prices and build/upgrade times remain as previously specified.

**Wall physics and defense ranges.** Analytic swept movement and recovery account for each troop radius, including a fast Giant, crowd pressure, closed gates, and already-overlapping starting positions. A dead wall opens the camp. Melee reach and line of sight cannot damage targets through a live wall; ranged projectiles can cross the wall when their actual range permits. Existing guard/civilian wall exemptions remain intentional; unrelated movement is unchanged. An independent geometry oracle checks 5,986 overlapping body positions; removing radius protection deliberately makes the test fail, and the original code is restored. Crowd tests check 7,500 body positions and include maximum two-second Giant movement steps. Selected Cannon and Archer Tower range overlays are drawn on the ground below buildings and do not intercept pointer input. The real combat data is Cannon .22 and Tower .30 in normalized battle coordinates: multiplying by 16 gives 3.52 and 4.8 village tiles. Display range follows the actual combat value at each level; no invented Cannon minimum range is shown.

**Alerts and picking.** BuildingVisualLayers supplies the actual healthy, half-damaged, severe Town Hall and ruin visual bounds/layers. Alert badges are centered over the footprint center using the actual visible roof, a consistent gap and gentle bob. Deterministic packing separates neighbors and resource badges; hover labels remain the final drawn overlay. Picking caches alpha from the actual draw textures and matches draw-depth order, including ties, rather than testing only oversized sprite rectangles. Transparent corners do not steal the Mine/Town Hall hit. Real footprint diamonds provide fallback; a faded ruin never retains its old invisible roof. Border walls remain selectable around the full perimeter, but visible interior structures take priority. Alerts and DOM controls precede world objects. Battle units use their authored current pose, scale and facing; hover, selection and battle inspection share picking, while legal deployment remains available. Animation state is not advanced again merely to hit-test a sprite.

**UI polish.** The zero-Gem resource meter uses a fixed 100-reference scale rather than incorrectly looking full. Settings typography and other overly heavy labels are lighter. Export was removed from the user-facing Settings; the Terminal affordance is intentionally inert. Countdown button DOM remains stable while its text changes, preserving an in-progress press. Live QA also found Army temporarily re-locking during the post-training review: it now remains unlocked from the training lesson onward. Training queue timer text updates in place, preserving Skip all and its header until queue membership changes; test-training-ui-stability.mjs checks 120 renders. Native context menus are blocked throughout the app and canvas. Tree sway amplitude rose from .008 to .012. These changes do not restore the rejected Elixir bubbling/steam or tower-watchkeeper update.

**Unique growth artwork.** assets/growth-buildings.png is a genuinely generated transparent 2×2 sheet: intact olive/warm Archer Lodge and upgraded two-storey Cottage on the top row, matching half-health structures underneath. StructureArt supplies these to world rendering and half-damage transitions. The Cottage receives heightScale 1.18; ground blending now accepts an already prepared canvas source. DOM cards use cropped production PNG exports assets/archer-lodge-ui.png and assets/cottage-level2-ui.png from that same generated source, avoiding atlas bleed. See GROWTH-ART.md for provenance and the explicitly labeled reconstruction brief; the original generated sheet was not deleted or painted over. A unique Giant Lodge geometry is still pending.

**Population and growth.** Newly built Cottages cap at level 2, while legacy saves with higher levels are preserved rather than downgraded. Each completed Town Hall upgrade adds exactly two real citizens and two housing beds, once per completed upgrade, including normal completion, gem rush and reload paths. Housing capacity still applies. Walker creation reflects real citizens instead of truncating the population display to 24 people. Existing population assignment/production rules remain in force.

**Validation and handoff status.** The final automated run reports 38 passing suites: test-game.mjs and every development-tests/test-*.mjs, including new wall art/gates, collision/navigation, defense range, badges, picking, selection stability, settings/Terminal, growth artwork and Town Hall growth coverage. Root completed the entire 31-step live tutorial on the muted disposable origin: Case Baker selection and village naming, empty start, all twelve foundations with real build timers, every staffing lesson, earned gold/elixir collection, a 100-gold bank deposit, shortage recovery, unrestricted whole-border placement, eight Warriors/four Archers/one Giant queued and the one-gem Skip all. The first raid breached the closed wall, killed the guards, paused at the Town Hall objective, continued to a three-star 100% clear for 75 gold and 50 elixir (main payout forfeited), returned home, completed lesson 31 and persisted across reload with no console errors. Four undeployed Archers returned home. Separate live checks verified all gate tiers and joins, range selection, roof badges, the Mine beside the Hall, two-storey Cottage/max level, Town Hall completion adding two citizens/beds, zero gems, inert Terminal typing/Escape and blocked right-click. The owner save was never used for QA. Isolated live checks use only 127.0.0.1:5180 with sound, music and ambience disabled and volume zero before loading game UI. See README.md/development-tests/README.md and the muted-seed, wall-art-preview, wall-physics-preview, selection-preview and destruction-preview fixtures. Owner saves on localhost:5173 and 127.0.0.1:5173 remain untouched. PvP/server-authoritative online raiding is still not implemented. SHA256SUMS.txt is regenerated after final QA; credentials in tools/.env.local remain excluded and unread.



## 1 December 2026 follow-up - latest fixed-home, fence, camera and menu rules

This overrides earlier Cottage level-two and military per-level-capacity rules. Cottages and all three military homes cannot be upgraded; the Upgrade action is absent and core APIs reject upgrades. Each Cottage supplies four beds. Each staffed military home supplies 12 Warrior spaces, 8 Archer spaces or 6 Giant spaces (two Giants); two homes per role remains the limit. Ready and queued soldiers consume capacity. Legacy high-level buildings, art, people and armies are retained, but levels no longer expand capacity. Existing over-capacity armies cannot recruit further. Previously paid pending home upgrades are cancelled/refunded exactly once before offline completion or gem rush. Town Hall upgrades still add two actual settlers and two beds.

Camera dragging starts after two pixels and directly follows pointer movement. Pointermove does no sprite-alpha picking; hover is coalesced into the render frame. Returning a drag to its origin leaves no offset. Right-click suppression remains.

Archer Fence is the fifth/final wall tier after Barbed. Border costs: 500/1500/4000/9000/22000 gold; border HP: 24000/60000/120000/160000/200000. Legacy segment tier-five HP2400, upgrade2200 gold, time25 seconds. Exactly four depth-sorted dimensional corner crossbows sit on matching barbed rails/gates. Each fires10 damage every1.5 seconds within2.88 tiles against an outside hostile attacker. Four ground-plane range rings reflect real reach. Arrows originate at weapon height; recoil, construction growth, half-health cracks, shared HP, collapse and finite debris fade follow the wall. The final campaign camp uses tier five. Legacy individual wall segments do not each spawn four turrets.

Barbed and Archer Fence deal12 HP/second when an outside hostile fighter's body is within about0.54 tile of a physical wall band. Damage uses six-HP quanta. Civilians, friendly units and units inside are exempt; distant archers avoid contact damage. All defenses stop when paused/dead and never fire catch-up bursts. Hosted PvP is still pending.

Army recruitment/completion now patch the existing dialog rather than remounting it. Shared keyed DOM reconciliation preserves cards, controls, surviving queue rows, headers, focus and input values across live updates. Settings, Bank, citizens/workplaces and building panels share this path. Skip all stays mounted, disabled when empty. Tutorial training completion no longer automatically dismisses Army; close it to continue. Actual changes between distinct modal types retain their entrance animation.

Elixir chimney smoke now uses genuinely generated transparent eight-frame assets/elixir-chimney-smoke.png and js/chimney-smoke.js. Adjacent frames crossfade across a3.8-second loop including7-to0, fixed at the chimney mouth, subtle opacity, soft alpha preserved. Old Elixir expanding circle/ellipse puffs are removed. Completed living Wells smoke continuously, including unstaffed Wells; construction and ruins do not. Rejected bubbling and tower-person overlays remain removed. ELIXIR-SMOKE-ART.md records prompts/provenance. Three corner-crossbow ImageGen attempts were rejected by the service; ARCHER-FENCE-ART.md records them. Corner weapons currently use the working dimensional mechanical renderer, not a generated PNG; no missing sprite URL is fetched. An inspected generated corner bitmap is optional future work.

Validation: all45 suites pass (test-game.mjs and every development-tests/test-*.mjs). New focused coverage: fixed-home migration/refunds/caps, wall defenses, camera input, corner draw/range/damage states, keyed reconciliation and real smoke PNG alpha/anchors/loop. Muted127.0.0.1:5180 browser QA passed120 Army refresh cycles,120 Settings updates,120 Bank updates, final troop completion and distinct modal transitions. Real Army recruit/completion retained dialog/buttons/focus with no console errors. Live fence QA showed four corner shots, contact damage and destroyed wall HP0; smoke inspected in the village. Earlier full31-step tutorial and first three-star raid remain the previous validation baseline; not rerun in full this turn. Owner saves on localhost:5173 and127.0.0.1:5173 were untouched.

Next agent: canonical project is C:/Users/Astry/OneDrive/Desktop/emberfall. QA fixtures menu-stability-preview.html (real DOM/no saves) and fence-defense-preview.html (muted5180 only). Keep tools/.env.local unread/excluded from checksums. Do not restore home upgrades, old circle smoke, bubbling or tower people. Preserve the functional corner renderer until any future generated replacement has passed inspection.


## 1 December 2026 - owner camera and smoke revision (latest)

Restored the earlier pointermove dragging implementation exactly from the pre-change World backup: five-pixel drag threshold, direct pan and pointer-event hover picking. Removed the frame-coalesced refreshHover path. Added continuous WASD camera movement in village and battles at420 screen pixels/second, normalized diagonals. W looks up, A left, S down, D right. Keyboard panning pauses during pointer dragging, ignores modified shortcuts and text entry, is disabled while dialogs are open, and clears held keys on blur/visibility changes.

Removed ChimneySmoke import, loading and draw calls from World. Elixir Wells use their original static building artwork, including its painted chimney detail; neither animated sprite smoke nor old circle puffs are active. Generated smoke assets/module/provenance remain archived but unused; do not reconnect without an owner request. All other previous mechanics/UI work is retained.

Validation: all45 test suites passed; camera test now checks restored dragging plus WASD direction/speed/diagonal/release and input/modal/blur guards. Live muted5180 check verified keyboard movement, click-drag panning and static Well art. Owner saves untouched.


## 1 December 2026 - generated Archer Fence replacement (latest art decision)

Owner explicitly rejected the procedural crossbow. The mechanical drawing fallback is removed from js/wall-corner-art.js. Two successful built-in ImageGen outputs now ship: assets/wall-corner-crossbows.png (1774x887, eight complete masonry-plus-crossbow sprites, four firing poses plus matching half-health poses) and assets/wall-archer.png (1060x1484, 28 new wall/post/closed-gate sprites across seven damage/collapse stages). Complete corner sprites replace the four corner pillars rather than stacking above old pillars. Footing anchors and one shared animation scale keep the masonry stationary. Existing damage, paused combat, shared HP, projectile range, barbs and finite collapse/fade remain. Tier five now uses its own wall and gate artwork; tiers one through four remain unchanged. Smoke stays static and the restored drag/WASD controls remain unchanged.

The new atlas has unequal generated cell widths and row spacing. Explicit measured rectangles in js/wall-archer-frames.js/assets/wall-archer-metadata.json avoid clipping and gate bleed. Solid structure rendering clears alpha below190 to remove generated matte, while preserving original PNGs unchanged. All28 wall cells and8 actual corner cells are tested. See ARCHER-FENCE-REPLACEMENT-ART.md for both exact prompts and original generated paths. Older notes describing rejected generation and a procedural fallback are historical and superseded.

Live muted5180 QA inspected new rails/gate, four integrated corners, real firing/contact damage, half-health and destruction fading to empty ground, with no browser errors. Owner saves were not opened/reset.


### Archer Fence continuity correction - latest owner steering

The first generated-wall integration looked like individually stacked panels. Corrected the engine: crop only decorative rail end caps through source rectangles, measure the actual painted footing slope for each damage frame, and shear the rail onto the exact isometric tile baseline. Rails now join directly as a continuous masonry band. Tall structural posts appear every four tiles rather than every tile; complete crossbow corners and matching gate remain. Existing lower tiers are unchanged. Original generated PNGs remain intact. Metadata now records railJoin, groundSlope and groundY for each rail cell. Regression coverage verifies actual production transforms and sparse post counts. Live village/camp inspection confirmed continuous joins and no console errors.


## 1 December 2026 - producer badges (latest)

Gold Mine and Elixir Well resource icons now appear only when that producer's local output storage reaches BUILDINGS[type].capacity times its level (700 gold or600 elixir per level). Normal partial/empty storage has no overhead badge. Full storage no longer creates a Storage full exclamation. Missing staff, damage and ruins retain warning alerts; a real warning takes priority over a full-resource icon so badges do not stack. Queued/constructing/upgrading producers do not advertise resource collection. The shared badge layout still supplies picking, roof alignment and collision packing.

Focused tests cover both resources at levels1-3, partial/full/empty, damage and staffing priority. Muted5180 live selection-preview controls verified normal0icons/0alerts, full2icons/0alerts, missing staff0icons/2alerts, with no browser errors. Owner saves untouched. The selection QA fixture provides Normal production/Full producers/Missing workers buttons with visible counts.

Validation after final badge revision: all45 suites pass. The obsolete Storage full warning assertion was updated and its settlement-world suite rerun successfully alongside badge and picking regressions; the other44 suites passed in the complete run.


# Afternoon session handoff - 1 December 2026, approximately 4 pm to this update (AEST)

This is the consolidated account requested by the owner, covering the afternoon work and the corrections made during it. The start time is the owner's approximate 4 pm reference, not an independently recorded exact start. Read this section before older chronological notes: it states the final implementation and explicitly identifies work that was undone. Canonical project remains `C:/Users/Astry/OneDrive/Desktop/emberfall`; the Documents/Codex checkout is stale. This handoff is saved locally in that Desktop project, which is under the owner's OneDrive directory. No Render or other external publishing/upload was performed this afternoon.

## Final state at handoff

- Cottages and all role-specific military homes are unupgradable, with fixed capacity.
- Mouse dragging uses the previous five-pixel implementation. WASD also pans the camera.
- Elixir Wells use their original static artwork. No animated smoke, old circle puffs or bubbling overlay is connected to World.
- Army and other live menus update existing DOM nodes; recruiting/completion do not restart the dialog animation.
- Archer Fence is the final fifth wall tier: barbed contact defense plus exactly four automatic corner crossbows.
- Archer Fence uses new generated full masonry/crossbow corner sprites and its own wall/gate damage atlas. The rejected procedural crossbow renderer is removed.
- Straight rails now join continuously; tall support posts are spaced every four tiles instead of every tile.
- Healthy, staffed producers show a gold/elixir badge only when their own output storage is full. Problems show an exclamation; normal production shows neither.
- All 45 automated suites have passed, with the obsolete full-storage-warning assertion corrected and its affected suite rerun. Targeted real-browser checks were performed on muted disposable port 5180.

## 1. Fixed housing and military capacity

The owner removed the Cottage upgrade feature and requested that every military role home also have a firm capacity. `js/game.js` treats Cottage, Warrior Barracks, Archer Lodge and Giant Lodge as fixed homes, with maximum level one for future upgrade operations. `js/main.js` omits their Upgrade button rather than offering a misleading disabled upgrade. APIs reject attempted upgrades as well, so hiding a button is not the only enforcement.

Each Cottage provides four housing beds. Each staffed Warrior Barracks provides twelve Warrior spaces; an Archer Lodge provides eight Archer spaces; a Giant Lodge provides six Giant spaces, equivalent to two Giants because each Giant occupies three spaces. Two homes per role remains the construction limit, giving up to 24 Warriors, 16 Archers and four Giants once all corresponding homes are built and staffed. Ready soldiers and soldiers already in the training queue count against the limit.

Migration preserves existing buildings, legacy levels/appearance, citizens, soldiers and assigned jobs. An old high-level home does not continue multiplying capacity. An existing army above the new capacity is retained, but recruitment is blocked until space is available. Already-paid unfinished home upgrades are cancelled/refunded once, before offline timer completion or gem rush can finish them; repeated migration does not refund again or charge gems. Existing legacy two-storey Cottage art is retained where already present; it is not an upgrade option for new Cottages. Tutorial and population/workplace wording now refer to building another four-bed Cottage. The prior Town Hall behavior adding two real settlers and two housing beds per completed upgrade remains.

## 2. Camera changes, including the reversal

The first attempt reduced the drag threshold to two pixels, removed hit-testing from pointermove and refreshed hover in the render frame. The owner subsequently asked to undo that camera work. Those changes are not the current camera behavior.

The earlier pointermove implementation was restored from the pre-change World source backup: movement beyond five pixels begins a drag, direct pan tracks the pointer, and hover picking occurs in pointermove. The frame-coalesced `refreshHover` path was removed. Existing right-click/context-menu blocking remains.

WASD was added independently: W looks upward, A left, S down and D right, moving the rendered world opposite the viewing direction. Movement is frame-time based at 420 screen pixels per second, with diagonal normalization so two keys do not move faster. Releasing a key stops that direction. Keyboard motion is suppressed during pointer dragging and wall painting. It does not consume Ctrl/Meta/Alt shortcuts or typing in input, textarea, select or editable text controls. It is disabled while a modal dialog/guide is open. Blur and visibility changes clear held keys so switching tabs cannot leave the camera moving. This applies to village and combat views. `development-tests/test-camera-input.mjs` now tests the restored dragging behavior and WASD rather than enforcing the rejected two-pixel change.

## 3. Menu flashing and stable updates

Recruit clicks previously rebuilt the Army modal through `training()` and restarted its entrance animation. Queue membership changes also replaced controls, and some Settings/Bank/population updates replaced whole subtrees. A keyed DOM reconciliation path in `js/main.js` now patches the existing nodes when the menu identity is unchanged.

The Army dialog, roster cards, recruit buttons, queue header, Skip all button and unchanged queued rows keep their identities through recruitment, timer updates and completion. Skip all remains mounted and becomes disabled when the queue is empty. Focus stays on the clicked control. Tutorial troop completion no longer automatically dismisses Army; the player can close it to continue the review. Settings updates retain range controls and their values; Bank updates retain the amount field and typed value/focus; live citizen/workplace and building panels use the same stable patch approach. Switching to a genuinely different modal still mounts its own dialog and plays its normal entrance animation.

The real-browser fixture `development-tests/menu-stability-preview.html` executes the production rendering functions on actual DOM without loading or writing a village save. It passed 120 Army recruit/queue/completion cycles, the last troop completing, 120 Settings updates, 120 Bank updates and distinct modal transitions. A real Army recruitment and completion was also checked in the disposable game, retaining the panel and focused recruit button. Node regressions are in `test-ui-node-reconciliation.mjs`, with existing training/selection/UI-flow tests retained.

## 4. Barbs and final Archer Fence tier

Barbed and Archer Fence contact damage is twelve HP per second, applied in six-HP quanta to avoid huge numbers of tiny damage events. It applies when an outside hostile fighter's body is within about 0.54 tile of a physical wall band, accounting for troop radius. Friendly troops, civilians and units already inside the border are exempt. An archer standing far enough away is not hit by contact thorns. The system works in the existing local/campaign combat; it does not imply hosted PvP has been implemented.

The fifth tier after Barbed is Archer Fence. Whole-border costs by tier are 500, 1,500, 4,000, 9,000 and 22,000 gold. Whole-border maximum HP is 24,000, 60,000, 120,000, 160,000 and 200,000. The legacy individually placed fifth-tier segment has 2,400 HP, a 2,200-gold upgrade and a 25-second timer. The final campaign camp now uses the fifth tier.

Exactly four perimeter-corner devices fire automatically at nearby outside hostile attackers: ten damage per shot, 1.5-second cooldown, 2.88-tile range. Selected fences display four ground-plane range rings. Corner devices sort by scene depth with trees, rails and buildings. Shot metadata drives recoil/firing poses, and arrows originate at elevated weapon height. Wall construction, shared health, half-health appearance, collapse and finite debris fading apply to corners too. Paused combat and dead walls stop firing/contact damage; accumulated time does not produce a burst of missed shots when resuming. Legacy single wall segments do not each spawn four turrets.

Relevant code: `js/game.js`, `js/defense-range.js`, `js/world.js`, `js/wall-art.js` and `js/wall-corner-art.js`. Focused mechanics/world regressions cover the four corners, hostile-only contact rules, damage/range/cooldown, pause/death, draw layers and range geometry.

## 5. Image generation history and final wall integration

Three early built-in ImageGen requests for a crossbow mechanism were rejected by the service. A code-drawn mechanical fallback was initially used. The owner explicitly rejected its appearance; do not restore that fallback. Later fresh ImageGen requests succeeded and produced two actual transparent raster sets:

1. `assets/wall-corner-crossbows.png`, 1774 by 887: eight complete ground-to-cap stone corner sprites with the mounted wooden crossbow built into the masonry. Top row contains four firing poses; bottom row the matching half-health versions.
2. `assets/wall-archer.png`, 1060 by 1484: 28 new wall rail, linking post, closed gate and alternate rail cells, over seven intact/damage/collapse/rubble stages.

`js/wall-corner-art.js` now loads the real PNG and has no procedural crossbow drawing routine. The complete corner sprite replaces the older corner pillar rather than stacking above it. Footing anchors use the stone base and firing poses share one scale. The fifth tier loads its own wall atlas and closed gate, while tiers one through four retain their existing artwork. Matching half-health and destruction coverage was preserved.

The first integration of the new wall atlas still looked like separate stacked images; the owner supplied a screenshot and rejected that result. The final correction crops decorative rail end caps through source rectangles, measures the painted footing slope for each rail frame and applies an isometric shear to align that footing with the exact tile edge. This makes adjacent rails a continuous masonry band. Tall linking posts appear every four tiles instead of every tile. Corner towers and the matching gate remain. Cell widths and vertical spacing are measured explicitly because the generator did not produce perfectly equal cells. `js/wall-archer-frames.js` and `assets/wall-archer-metadata.json` record the final rectangles, railJoin flag, groundSlope and groundY.

Original PNGs are preserved unchanged. The canvas loader clears alpha below 190 for these solid structure sprites to discard the generator's edge matte; this is not a rule for soft smoke or other translucent effects. `ARCHER-FENCE-REPLACEMENT-ART.md` contains both exact successful prompts and original generated paths. `ARCHER-FENCE-ART.md` retains the rejected attempt history, which is superseded by the successful replacement. Live village and camp checks inspected joins, gates, all four integrated corners, firing, half-health transition, destruction and empty ground after debris faded, with no console errors.

## 6. Smoke generated, then disabled at the owner's request

Two smoke sheets were generated. The first was visually rejected because its clouds were dense and touched neighboring cells. The second supplied eight isolated transparent wisps with soft alpha, a fixed chimney anchor and a 3.8-second adjacent-frame crossfade. It was temporarily wired into World, replacing the old expanding circle/ellipse smoke on Elixir Wells. This implementation and its initial validation are historical, not the final owner choice.

The owner later requested static artwork only. World no longer imports, constructs, loads or calls `ChimneySmoke`. The Well uses the original static building picture, including its painted chimney detail. Neither sprite smoke nor the old circle puffs is active for the Elixir Well. The smoke PNG, metadata, module, focused test and exact prompt notes remain for archival purposes, unused. Do not re-enable them without a new owner request. No rejected bubbling effect or tower-person overlay was restored.

## 7. Full-output badges and warning priority

Previously any stored output caused a resource badge and full output also caused a Storage full exclamation. The owner clarified the intended rule. `js/building-badges.js` now shows a resource badge only when a Gold Mine or Elixir Well reaches its own local capacity: BUILDINGS[type].capacity multiplied by its level, i.e. 700 gold or 600 elixir per level. This is local output storage, not the player's wallet/bank balance.

Healthy, staffed, partially filled or empty producers show no overhead badge. Full healthy/staffed producers show their matching gold/elixir icon, without a full-storage exclamation. Missing workers, damage and ruins still show warning exclamations. A genuine problem takes priority over the resource icon, so a full unstaffed producer shows one warning instead of stacked warning/resource badges. Queued, constructing or upgrading producers do not advertise resource collection. Existing roof alignment, badge packing and picking continue through the shared layout.

Tests cover both resources at levels one through three, partial/full/empty output, construction and warning priority. The older settlement-world test expecting a Storage full warning was updated to expect no warning. The live selection fixture now has Normal production, Full producers and Missing workers buttons with visible counts; it showed 0 resource badges/0 alerts, 2 resource badges/0 alerts and 0 resource badges/2 alerts respectively.

## 8. Image organization requested at this handoff

Active images remain in their production locations under `assets`, alongside all existing character, combat, environment, building and UI art. Nothing is referenced only from the Codex generated-image directory. A complete afternoon source archive was added at:

`assets/source-archive/2026-12-01-afternoon/`

Its `generated/` folder contains four unaltered images: the successful corner set, successful full wall set, selected-but-now-disabled smoke sheet and rejected first smoke attempt. Its `references/` folder contains four owner screenshots covering the fence/capacity request, rejected procedural crossbow, disconnected wall panels and resource-badge request. References and rejected/disabled art are archive-only, never runtime sprites. `README.md` explains every image's role; `manifest.json` records original path, status, byte size and SHA-256. All eight copies were verified byte-for-byte against their sources. Original generated files were left in place. No cloud-upload or synchronization completion is claimed; these are saved in the local OneDrive-backed project folder.

## 9. Validation, server and next-agent boundaries

Owner server remains `http://localhost:5173`, serving the canonical Desktop project; updated assets/modules were checked over HTTP with 200 responses. Static source/asset edits require a page refresh, not a Node rebuild. QA used only `http://127.0.0.1:5180`, seeded with sound/music/ambience disabled and volume zero before opening game UI. Owner saves on localhost:5173 and 127.0.0.1:5173 were not opened, reset or overwritten.

The final 45-suite validation covers `test-game.mjs` and every `development-tests/test-*.mjs`. The complete final badge run initially found only the obsolete full-storage-warning assertion; after correcting that assertion, its settlement-world suite passed, along with badge and picking reruns. The other 44 suites had passed in the full run. New/extended tests include fixed-home refunds/caps, fence defenses/world geometry, camera input/WASD, menu reconciliation, actual generated corner PNGs, continuous rail transforms/support spacing and resource badge conditions. The full 31-step tutorial and first three-star raid belong to earlier validation, not a newly repeated full playthrough this afternoon. Be accurate about that distinction.

No gameplay edits are part of the final image-archive/documentation operation. Checksums are regenerated after archiving/docs. Never read or hash `tools/.env.local`; credentials remain excluded. Existing save-backup hashes are retained without reading saved game data. Hosted multiplayer/Render, authoritative online raids and player-village raid persistence remain future work. Preserve the latest owner decisions above instead of following superseded implementation notes.


## 1 December 2026 - Wall build-card limit correction

Changed BUILDINGS.wall.max from150 (the obsolete individual-segment count) to1. The build card now displays1/1 for the single perimeter wall and disables another Wall build once present. Existing border construction already rejects a second perimeter. No existing walls or save data are removed; prices, tiers and shared HP are unchanged.

Live QA confirmed the disabled Wall card reads1/1. All45 suites pass:42 passed in the full run and the three affected legacy-wall suites passed after fixture updates. Those compatibility tests temporarily emulate historical segment capacity only inside a restored test helper; production max remains1, with a new assertion rejecting a second Wall build.


## 1 December 2026 - asset-ready entry/loading screen

Added an Emberfall loading cover before the first game paint, replacing the visible placeholder buildings, trees and people while images arrive. index.html starts with body.booting, a full-screen opaque loading section and critical inline CSS hiding #app/#modal-root before main.js executes. loading.css supplies the dark steel/gold crest, responsive wordmark, restrained landscape background, real progress bar and fade; no new raster art was required. This cover runs on page entry/reload, including a fresh guide-selection start and an existing village, without adding a save flag or resetting progress.

js/loading.js collects actual World-owned image references and checks both downloaded images and prepared render-frame flags. It includes base/settlement/environment/path/resource atlases, growth art, Archer Fence corners, all five wall sheets, four gate sheets, villagers and idle poses, combat roles, half-damage art, broken Hall and rubble. It also preloads UI icons, both guide portraits, wall card and growth-card PNGs, and waits for document fonts. Progress reflects completed entries rather than a fake timer. After all entries are ready, two render frames plus an explicit World.draw prepare the underlying scene before revealing it and fading away the cover. Guide/naming controls or the canvas receive focus afterward. No old smoke animation is enabled.

Main simulation timers/music ticking wait behind bootReady so village time does not advance invisibly during entry; the boot gate also blocks WASD. The Game constructor's existing offline-save processing is unchanged. Image failure or a45-second timeout leaves the cover visible with a clear Try again/reload action, rather than silently revealing fallback shapes. Module-network-load failure also exposes retry. Register any future World asset/preparation flag in villageLoadingAssets so new art cannot escape the readiness gate.

Validation: new development-tests/test-loading.mjs covers image-vs-prepared readiness, fonts, real progress, asset failures, timeout, registry coverage, initial CSS cover and paused simulation. Muted5180 live checks exercised fresh tutorial entry through ready guide selection and existing-village entry to fully drawn buildings/people, with no browser errors. Owner saves were not used. Files: index.html, loading.css, js/loading.js, js/main.js, js/world.js and the new focused regression.

Final loading-screen validation: all46 automated suites passed, including the new loader regression and all existing gameplay/UI tests.


## 1 December 2026 - caravan 6,000 gold and guide card no longer moves

- The founders' caravan (`supplies` kind `village`) now gives 6,000 gold instead of 5,000 (`js/game.js` claim, tutorial step text and coach text in `js/main.js`). Other numbers (500-gold border wall, 5,000 Town Hall upgrade) are unchanged.
- The tutorial guide card used to drop to the bottom of the screen (`.coaching-modal .tutorial-card{bottom:...}` in `clash-ui.css` and `polish.css`) whenever a menu opened, covering the To battle button. Those bottom overrides were removed, so the card keeps its normal position above the dock/To battle button with menus open (widths for narrow screens kept). Not browser-checked after the change; all suites pass.


## 1 December 2026 - loot wording, 7,000 caravan, upgrade lesson, home prices, lost-raid guide

- "Take the spoils" is now "Take the loot" everywhere the player sees it (objective modal, coach text, messages). Internal names such as `objectiveSpoils` are unchanged.
- Founders' caravan gives **7,000 gold**. Because the level-1 wallet cap was 5,000 (it would have silently clipped the gift and later erased gold on the next gain), the Town Hall level-1 wallet capacity is now **10,000** (`capacity()` in js/game.js); other levels unchanged. Tests updated.
- **New tutorial lesson "Upgrade your Gold Mine"** (action `upgrade`, index right after the Wall lesson and before the army caravan/Training lessons). Coach: highlights the mine, then Collect all if gold is short, then the Upgrade button, then a wait while the builder works. Completes when a Gold Mine reaches level 2. `tutorialVersion` is now 7; `migrateTutorialUpgrade` shifts saves that are at or past that point by one so nobody repeats or skips a lesson. Town Hall upgrades no longer call `progress('upgrade')` (that would have advanced the new lesson); `completeTimers` calls `reconcileTutorial()` after any upgrade. `test-game.mjs` plays the lesson.
- **Collect all stays visible** like the Build button: removed the two CSS rules that hid it when the Build menu or a selected-building panel was open (clash-ui.css).
- **Escalating military home prices:** `HOME_COSTS` in js/game.js and `Game.buildCost(type)`: Warrior Barracks 600 then 6,000, Archer Lodge 650 then 6,500, Giant Lodge 800 then 9,000 (not a flat 10x). Price depends on how many of that type exist; beyond the table it keeps growing x1.4. `build()` charges `buildCost`, buildings store `paid` and `investedValue` (repair/rebuild/destroy loss) uses it; the Build card and tutorial affordability use `game.buildCost`. The two-per-type cap is unchanged. Tutorial builds are the first of each type, so their prices are unchanged.
- **Lost tutorial raid:** `finishBattle` sets `state.tutorialLost` when the player loses while the tutorial is at the battle lesson (cleared on a win). The guide card on the left then explains that soldiers are limited by home space and walks them through Open Build, then the next home (the first affordable of Barracks/Lodge/Giant Lodge, with its higher price); tutorial click gating is relaxed for building and staffing those homes in this state.
- New test `development-tests/test-home-prices-upgrade-lesson.mjs`. Live (muted, port 5180): the lesson highlighted the mine, Upgrade charged 400, the lesson advanced to the army caravan on completion, Collect all stayed visible with the building panel open, and the lost-raid guide highlighted Build with the 6,000-gold text. All suites pass.


## 1 December 2026 - all five gates rebuilt to match their walls

Owner rejected the timber gate's fit and asked for all gates to match. Built-in ImageGen successfully generated five separate transparent724x2172 sheets with matching materials, caps and door designs: assets/wall-gates-timber-v2.png, wall-gates-stone-v2.png, wall-gates-reinforced-v2.png, wall-gates-barbed-v2.png and wall-gates-archer-v2.png. Each has seven intact/damage/collapse/rubble states (35 total), including closed functional half-health art. Original PNGs remain unchanged and are copied into the project source archive; previous gates are historical and no longer loaded by the active gate manifest. Exact prompts/source paths are in GATES-V2-ART.md.

Gate framing now crops decorative side wings so actual neighboring wall rails provide the joins. The manifest uses ground pixels beneath the two main piers, not floating connector stubs. Pier height is fitted against the matching wall-post artwork (1.08 times its height metric), replacing the arbitrary1.25 stretch. A1.5-tile illustrated gate core plus matching real-rail joins fills the unchanged two-tile blocked gate span, avoiding squashed wide doors. Projection shear preserves the exact2:1 baseline, even during construction. One source scale is shared across damage states. Archer Fence now uses a dedicated fifth gate through the same renderer as tiers1-4. Costs, HP, collision and closed-gate mechanics are unchanged.

Runtime: js/wall-gate-art.js and js/wall-art.js. New explicit frame/footing registry: js/gate-art-v2-frames.js and assets/wall-gates-v2-metadata.json. Entry loading automatically waits for all five gate sheets. The wall-art QA fixture adds Archer Fence, gate-detail zoom and four side controls, with a visible gate-sprite-readiness status. Owner server5173 stayed running; the stopped QA5180 server was restarted hidden for tests. No owner save was used.

Live muted5180 review inspected all five material tiers at gate-detail zoom, fitted post heights/rail joins, a half-health gate transition and an enemy-camp gate, with no browser errors. The gate suite covers all35 actualPNG states, transparency cleanup, measured pier registration, exact baseline at construction heights, fixed damage scale and calculated wall-relative height. Current collision and prior continuous-wall tests remain. The five source images and owner screenshot were added to the existing archive, bringing its image manifest to14 images.

Final gate-replacement validation: all47 automated suites passed (test-game.mjs plus every development-tests/test-*.mjs). GATES-V2-ART.md preserves the exact built-in ImageGen prompts and active saved image paths.


## 1 December 2026 - gate overlap and floating correction (latest alignment)

Owner spotted the gate piers overlapping rails and appearing above the ground. Removed the extra clipped connector sprites whenever a dedicated gate is ready; the generated piers already cover those endpoints, and the extra beams ran through them. Enemy-camp rail rendering also skips the ordinary post at each gate endpoint instead of stacking a second post beside/inside the gate pier. Procedural/failure fallback retains its joins.

Corrected all35 gate-frame anchors from the lowest/front-most foot pixels to the center of the isometric footing. Frame metadata records footDepth; ground.left/right/anchorY subtract that depth so the sprite sits on the same centerline as the wall. Original generated PNGs are unchanged. Also calibrated the original four tiers' rail footing slopes from their actual alpha pixels and sheared them onto the same2:1 ground baseline. Archer Fence keeps its existing measured rail calibration. This fixes the residual mismatch between accurately projected gates and previously uncorrected rail sprites; materials, costs, collision and wall limits are unchanged.

Updated js/wall-art.js, js/gate-art-v2-frames.js and assets/wall-gates-v2-metadata.json. test-wall-gate-art.mjs now verifies no extra village/camp connectors, no duplicate camp post and actual-pixel footing-center offsets for all five tiers, alongside existing damage/scale/projection tests. Live muted5180 inspection checked timber/stone village seams and an enemy gate without browser errors. Owner saves untouched. Earlier notes describing short real-rail join overlays are superseded: ready gate sprites no longer draw those connector overlays.

Final alignment validation: all47 automated suites pass; source images preserved, no owner-save changes. The new owner alignment screenshot is archived; image archive now contains15 images.


## Timestamp checkpoint - 1 December 2026, 7:17:50 pm AEST (Australia/Brisbane; UTC+10)

The owner requested a refreshed handoff timestamp. The afternoon session began at approximately4 pm per the owner; this checkpoint is7:17:50 pm Brisbane time. Latest completed work: generated replacement gates for all five tiers, corrected footing-center anchors and rail projection, removed overlapping connector beams and duplicate enemy gate posts. All47 automated suites passed; village and enemy-camp alignment were live checked on muted5180. Fifteen source/reference images are archived. AGENTS.md contains the detailed chronology and later corrections; the newest decisions supersede earlier notes. This timestamp update changes documentation/checksums only, not gameplay or saved progress.


## 1 December 2026 - build limits by Town Hall level and exponential prices

Build-menu x/x now comes from `Game.buildLimit(type)` (table `BUILD_LIMITS` in js/game.js, indexed by Town Hall level 1-5) instead of the static `BUILDINGS.max`, and `build()` enforces the same number. Limits (TH1..5): cottage 3/4/5/6/8, builder hut 1/1/2/2/3, gold mine 2/3/4/4/5, elixir well 2/3/3/4/5, treasury 1/1/2/2/3, barracks/lodge/giant lodge stay at 2 (fixed-home rule), cannon 2/3/3/4/5, archer tower 1/2/2/3/4, wall 1. Existing buildings above a limit stay. Prices (`buildCost`): first copy keeps the base price, each further copy multiplies it (`COST_GROWTH`: cottage x1.7, gold mine and well x2, treasury x2.2, builder hut x3), military homes keep the HOME_COSTS table, cannon and archer tower stay flat. Tutorial builds are all the first copy so they are unchanged; the lost-raid guide uses `buildLimit`. Tests: new test-build-limits.mjs; test-game.mjs and test-border-wall.mjs fixtures now use `buildCost`. All suites pass. Not browser-checked.


## 1 December 2026 - map buttons, upgrade production stop, gem goals, plainer text

Map zoom/help buttons no longer move when Build opens (removed the `.build-menu-open .world-controls` rules). Gold Mines and Elixir Wells now produce nothing while upgrading (`produce()`), as they already did while under construction. Gem goals: "First light" 5 gems, "Keeper of the valley" 15 gems. Flowery UI text was replaced with plain wording (profile line, naming/guide screens, loading hint, settings blurbs, several tutorial titles, building and camp descriptions, page title). All suites pass; none of this was browser-checked. Next planned: owner playthrough, then multiplayer raids.


## 1 December 2026 - gem at the training lesson, close-menu coaching, no hover hints, pop-in/pop-out animations

- New villages start with 0 gems. The guide gives exactly 1 gem when the tutorial reaches "Raise your first army" (`state.trainGem`, set once in `reconcileTutorial`), so it cannot be spent earlier. Tests updated (test-game.mjs, test-training-skip.mjs).
- Battle lesson: if a menu is open the guide first highlights its X (or the Build button / building panel X) and says Escape also closes menus, then highlights To battle. Closing controls are allowed during that step.
- Removed the native hover tooltips on Build cards (`title` attribute).
- Animations: dialogs now fade/scale out (`closeRoot()` adds `.closing`, clears after 210 ms; used by `closeModal` and the destroy / wall-upgrade / objective closes). Panels toggled via `hidden` (building panel, guide card, side rails, bottom bar, top HUD, Build button, journey overlay, phase banner) use `fxHidden()`, which plays `fx-out` before hiding and `fx-in` when shown. Toasts fade out. CSS at the end of polish.css; reduced-motion users get instant changes. Direct instant clears remain only when switching between dialogs and for cross-tab save sync. Live muted 5180 check: Army dialog got `.closing` then was removed, no console errors. Not checked: every individual panel visually, and the guide card gem step end to end.


## 1 December 2026 - Escape closes menus during the tutorial too

The keydown handler returned early for Escape whenever `tutorial()` was active, so Escape did nothing for the whole tutorial. It now only ignores Escape on the guide picker and the unnamed village-name screen; otherwise it closes the open dialog, or cancels placement/moving, closes the Build menu and deselects. Verified live (muted 5180) for Army, Settings, Build menu and placement, in and out of the tutorial. All suites pass.


## 1 December 2026 - Build menu pop-in / pop-out

The Build dock is now always mounted (`display:flex!important`, end of polish.css) and animates with opacity, translate and scale when `build-menu-open` toggles (0.22 to 0.28 s in, 0.2 to 0.22 s out; closed state is `visibility:hidden` so it is not clickable or focusable; reduced motion is instant). Verified live on muted 5180: hidden, then fully visible, then hidden again with Escape. No console errors; all suites pass.


## 1 December 2026 - rebrand to Clash of Strudels, placeholder sign in / sign up

- **Rebrand:** the game is now "Clash of Strudels" everywhere the player sees it (title, loading screen, launcher check, server log, first campaign name "The Strudel Frontier", package name). Intentionally unchanged so no save is lost: the save keys (`emberfall-village-v3-settlement-v1`, legacy `emberfall-village-v3`), the legacy `name==='Emberfall'` placeholder check in js/game.js, the folder name, `Start Emberfall.cmd`, and old documentation (older sections still say Emberfall).
- **Account screens (placeholders, no server):** new `js/auth-ui.js` (markup) and `auth.css`; wiring in js/main.js (`showAuth`, `authGateDue`, delegated handlers on `#modal-root`, 1.5 s gate check). Two uses of the same card: (1) **landing** on first visit (no guide chosen, no `state.accountChoice`): Sign in / Create account tabs, Google, Neon AI, and "Continue as guest" (stores `state.accountChoice='guest'`, then the guide picker); (2) **gate** after the tutorial is finished and every campaign camp is cleared (`state.completed[0..4]`), when `state.account` is unset: same card without guest. The gate has a temporary "Continue offline for now" link (session only, returns on reload) because accounts are not live; remove it when real sign-in lands. Submit and the provider buttons only show "Online accounts are not live yet"; passwords are never read, stored or sent. The auth modal cannot be closed with Escape. Existing saves with a chosen guide skip the landing. New test test-auth-ui.mjs; all suites pass. Live muted 5180: landing, tab switch, provider notice, guest to guide picker, gate on a fully cleared save, offline link.
- **Next (needs backend):** real Google sign-in, Neon AI sign-in (see the question list for the Neon AI session), session cookies, saving the guest village to the account, server-side raid logic.


## 1 December 2026 - account server, Google / Neon AI sign-in, Render deploy files

- **Server (new, no framework):** `server/oidc.cjs` (OpenID Connect client: authorization code + PKCE, state, nonce, RS256/ES256 ID-token verification against the provider JWKS), `server/store.cjs` (memory store for dev/tests, Postgres store for production: tables `cos_users`, `cos_sessions`, `cos_oauth_states`, `cos_villages`, created on startup), `server/api.cjs` (routes `/healthz`, `/api/config`, `/auth/{google,neon}/{start,callback}`, `/api/me`, `/api/logout`, `/api/village` GET/PUT), `server/config.cjs` (reads env vars). `server.cjs` mounts it. Sessions are an HttpOnly SameSite=Lax (Secure on https) cookie `cos_sid` holding a random token; only its SHA-256 is stored. State-changing calls require a matching `Origin` header and JSON. Auth routes are rate limited. Each provider is its own account (no merging by email). Usernames are stripped of markup; avatars must be https.
- **Production mode (`NODE_ENV=production`):** binds 0.0.0.0 and serves only index.html, root css, `js/*.js` and `assets/` (not `assets/source-archive`). Notes, tests, backups, tools, dotfiles and server code return 404. Verified. The owner's already-running localhost:5173 server is the OLD process: restart it to get the account routes locally.
- **Env vars:** `PUBLIC_URL`, `DATABASE_URL`, `NEON_CLIENT_SECRET` (+ optional `NEON_CLIENT_ID` default clash-of-strudels, `NEON_ISSUER` default https://freestudyresources.org), `GOOGLE_CLIENT_ID/SECRET`. A provider with no variables is greyed out in the UI. Secrets must only ever be typed into Render's Environment tab.
- **Client:** the password form and tabs were removed (the game never collects passwords; Neon AI and Google handle credentials). `js/auth-ui.js` is two provider buttons plus guest (landing) or the temporary offline link (gate). `js/main.js`: `refreshAccount` (/api/me + /api/config), `syncVillage` (first sign-in uploads the local village; if both sides have one a "Which village do you want to keep?" dialog appears; linked villages autosave every 45 s and when the tab hides, with conflict detection), profile shows who is signed in with a Sign out button. The gate now appears only when `/api/me` says signed out. Saves carry `accountId` and `syncedAt`.
- **Not authoritative yet:** the server stores whatever passes basic validation (version 3, sane numbers, size limits). Raid results and loot are NOT validated server side; that is the multiplayer work.
- **Tests:** `development-tests/test-server-auth.mjs` runs the full flow against a fake OpenID provider (PKCE, replayed/forged state, wrong nonce/audience/issuer/key/expiry, disabled accounts, village conflicts, CSRF, rate limit); `test-auth-ui.mjs` updated. All suites pass. Live muted 5180 with a fake provider: sign-in, first upload, conflict dialog, keep-device, sign-out. NOT tested: the Postgres store (no database available here), Google (no keys), and the real Neon AI provider (its deploy was pending).
- **Deploy files:** `.gitignore`, `render.yaml`, `DEPLOY-RENDER.md`, `package.json` now depends on `pg`. Local git repository created with one commit (nothing pushed; no remote configured).


## 1 December 2026 - pushed to GitHub

Public repo https://github.com/strydomadam321-dotcom/clash-of-strudels (branch main). Excluded from the repo by .gitignore: music-options/ and battle-music-options/ (third-party candidate tracks and licence evidence), save-backups/, assets/source-archive/, tools/.env.local, tools/output/, node_modules/. The in-game soundtrack in assets/audio stays (CC0, see assets/audio/README.md). Next: deploy per DEPLOY-RENDER.md.


## 2 December 2026 - account menu, camp guards, deploy line, music

- Settings: "A fresh beginning / Reset progress" is gone, as is the "Progress saved on this device" footer. Signed-in players get **Log out** (saves to the account, ends the session, wipes this device, returns to the first sign-in screen; refused during a raid or while the village is not yet saved to the account). Guests get **Log in**, which links the current village to the account (if that account already has a village, the keep-which dialog appears).
- Village music moved to assets/audio/town-theme-rpg.mp3 (music-options/ is not served online).
- Battle button always reads "To battle". Greyed Train buttons stay clickable and explain the shortage.
- Camp no-place zone edge sits on the wall; corner pennants are inside it. Camp guards stay behind a standing wall and melee guards hit attackers pressed against it. This makes the final camp harder: test-game and test-combat-navigation start that fence half-broken.
- Owner rule: commit and push every finished change without asking.


## 2 December 2026 - new logo as the tab icon

Owner supplied the game logo (strudel castle shield). Master: assets/logo.png (transparent). Tab icons: assets/favicon-64.png, logo-512.png, logo-180.png (home screen), linked in index.html. The loading and sign-in crests still use the old SVG crest.


## 2 December 2026 - logo on loading and sign-in, profile icons (art pending)

Loading and sign-in screens use assets/logo-180.png. state.avatar (1..10, random per village, synced with the account) is chosen in the Profile menu with arrows. Art goes in assets/avatars/avatar-01.png..avatar-10.png (prompt: AVATAR-ART-PROMPT.md); until files exist the old crest shows. Pending owner confirmation: wiping all game accounts and guest villages (not done).


## 2 December 2026 - one-time wipe and terminal commands (owner request)

- Wipe, confirmed by the owner including their own village: server/store.cjs deletes the cos_ account, session, village and sign-in tables once (marker table cos_meta, key wipe-2026-12-02; Neon AI tables untouched); wipeOldWorld() drops any browser save without epoch 1 at game start. This replaces the pending item above.
- Settings > Terminal runs lines on Enter: `$sudo give gold|elixir <amount>` (k, m, b; up to 1e9, may exceed wallet capacity, never trimmed afterwards) and `$sudo skip-tutorial` (builds and staffs the starter village, starter army, at least 2,000 gold / 600 elixir). Available to every player by owner choice; revisit before multiplayer raids.


## 2 December 2026 — ten generated profile shields

Built-in ImageGen produced one transparent sheet per the owner's single-sheet instruction. Exported assets/avatars/avatar-01.png through avatar-10.png in the requested order. Each512×512 RGBA icon has transparent margins, a matching gold/slate shield, common424×471 bounds and upper-left lighting. AVATAR-ART.md saves the exact prompt, references, emblem order and export details. The unmodified sheet, reproducible splitter, manifest and512px/48px review sheets are locally archived in assets/source-archive/2026-12-02-avatars/ (Git-ignored by existing policy).

All ten were reviewed side by side at512px and48px. Actual Profile picker on muted disposable127.0.0.1:5180 cycled1→10→1 with no console errors. All53 automated suites passed; image dimensions, alpha margins/interiors and uniqueness were checked. No game code, owner saves or other art changed. SHA256SUMS.txt includes the final icons and updated documentation. Only these assets/docs/checksums are staged for commit/push; secrets and saves remain excluded. Push outcome is reported separately in the task response.


## 2 December 2026 - chosen icon on the top-left badge

renderBadge() in js/main.js puts the selected profile icon on the top-left village badge (plain shield until art loads); updates when cycling in the Profile menu.


## 2 December 2026 - support link and more terminal commands

- Settings, bottom right: Support row with Go to Neon AI (https://freestudyresources.org/, new tab) for support and bug tickets.
- Terminal: `$sudo give|remove gold|elixir|gems <amount>`; remove stops at zero.


## 2 December 2026 - no text highlighting

polish.css: game text cannot be selected and images cannot be dragged out; inputs and textareas (terminal, village name, bank amount) still select normally.


## 2 December 2026 - pop-up sign-in

Google and Neon AI sign-in open a 500x680 pop-up (/auth/<provider>/start?popup=1, cos_popup cookie, ends on auth-done.html which tells the game over BroadcastChannel 'cos-signin'); the game page stays put. If the browser blocks pop-ups it falls back to a full-page redirect. auth-done.html is on the production allowlist. Google stays disabled until GOOGLE_CLIENT_ID/SECRET are set on Render.


## 2 December 2026 - player raids (multiplayer) and village goals

Owner decisions: sudo commands stay public; mine/well contents are stolen when that building is destroyed; match similar Town Hall level; 30 second warning with a pop-up for an online defender, offline villages are defended by staffed cannons, archer towers and the army at home; tutorial shows the village goals; Upgrade Town Hall goal pays 10 gems.

Where: js/pvp.js (shared engine, PVP numbers, replay, settlement), js/pvp-ui.js (screens), server/raids.cjs (/api/pvp/status|find|start|begin|actions|finish|cancel|seen), cos_raids table, development-tests/test-pvp.mjs and test-pvp-server.mjs.

How it works: unlock = account + five campaign wins + starter buildings. The defender is copied after the 30 s warning. Raids run in fixed 50 ms steps with a seeded generator; the server replays the recorded inputs and only its result changes villages (state.raidSeq rejects older saves; saves are refused while the saver's own attack runs). 6 h shield, 24 h same-attacker wait, one live raid per defender and per attacker; abandoned raids resolve after 8 minutes (absent attacker takes the loot, never continues).

Claude's own choices, change freely: Town Hall within 1 level; defenders must have reached the end of the tutorial; battle clock 180 s; player walls fight with 25 percent of their health; a broken Town Hall starts a raid with at least 400 HP; surviving attackers return home; a cancelled warning blocks that pair for 10 minutes; attacker gains up to 20 trophies, defender loses none.

Known: not tested on the live Postgres database with two real accounts; browser and server could differ slightly on non-Chromium browsers (the server's result wins).


## 2 December 2026 - $sudo unlock-raids

Terminal command (owner request, for testing): skips the tutorial if needed and marks all five practice raids won, so player raids open (an account is still required).


## 2 December 2026 - raid button with chains and lock

- 'Raid players' sits beside To battle, same size (stacked above it under 761px); the button was removed from the Campaign window.
- Locked until all five practice raids are won: chains and padlock overlay, click shows 'Complete the practice raids first (n of 5)'. After the fifth win the chains break once (state.raidUnlockSeen).
- Art pending: assets/raid-lock.png, 4x2 sprite sheet (prompt: RAID-LOCK-ART-PROMPT.md). Until it exists, CSS chains and an SVG padlock are shown.


## 2 December 2026 - drawn chains and lock removed (replaces the fallback above)

Owner asked for image art only. The CSS chains and SVG padlock are gone; without assets/raid-lock.png the locked button is only dimmed and the one-time break animation waits for the art. RAID-LOCK-ART-PROMPT.md now asks Codex to work from the owner's attached button screenshot.


## 2 December 2026 — generated raid lock and break sprites

Added assets/raid-lock.png:2048×1024 transparent4×2 atlas, eight512pxcells, painted iron X-chains and gold/iron padlock progressing through jolt, snap, open/fall and fading fragments. Built-in ImageGen first pass was refined after screenshot-fit review; all cells use one common registration. The132×94 screenshot button excluding shadow matches340×242 within0.05%. Frame1 was checked over the reference; all eight cells reviewed side by side at512px and200px. Export asserts real alpha, unique frames,12pxclear borders and final fading.

All55 automated suites passed. Live muted disposable5180 verified locked art and4/5hint, then the existing terminal unlock command advanced playback and cleared the overlay without console errors. This was an art/trigger check, not a final-battle replay. No game code, owner saves or other art changed. RAID-LOCK-ART.md contains both exact prompts and export/validation details. Sources, reference, exporter, reviews and GIF are locally archived under assets/source-archive/2026-12-02-raid-lock/ (existing Git-ignore policy). Updated SHA256SUMS.txt; only atlas/docs/checksums are staged for main. Secrets remain excluded. Commit/push outcome is reported in the task response.


## 2 December 2026 - raid list, live defence view, troop spacing, shields and timers

- Raid players opens a list: villages ready to raid, and unavailable ones with the reason and a live countdown (6 h shield; 24 h wait for the same attacker; 10 min after a cancelled warning). /api/pvp/list replaces the single-opponent picker (find stays server-side).
- The defender's warning counts down every second; when the battle starts they watch it in the battle view (/api/pvp/watch; attacker reports inputs and step every 0.7 s; watchRaid in js/pvp.js). They can leave and re-open it from the banner.
- Shield chip under "Your village" with time left. Ruins keep a red footprint (wall: red outline) until rebuilt.
- All battles: troops cannot be placed on or pile onto each other; the deploy preview works across the whole raid field. Defenders assign themselves in proportion to attacker size (Giant counts 3) and re-share when a new threat lands. Player-raid defenders start posted across the village.
- Tests: development-tests/test-troop-spacing.mjs, extended test-pvp-server.mjs. The new Postgres queries (recentRaids, raidProgress) have not run against a real database here.


## 2 December 2026 - raid waits cleared once

- Owner request: every raid shield and wait (6 h shield, 24 h same-attacker, 10 min cancel) was cleared once at server start (cos_meta key clear-waits-2026-12-02). Finished raids are marked data.waitsCleared and stay in the defence log; later raids set waits as before.
- To clear again, add a new marker key in server/store.cjs.


## 2 December 2026 - raid logs button

- The village list no longer shows the raid log inline. A green Raid logs button sits above Refresh list (same size) and opens the past raids, with Back to villages.
- Reported: extra cottages not adding beds. Not reproduced (10/14 to 10/18 on screen, a settler arrived after two minutes; 22 beds with three cottages in the engine, kept after reload). No code change.
- The tutorial assigns exactly 10 citizens (2 builders and 8 workplaces), the same as the founders.


## 2 December 2026 - raid badge instead of the battle card

- Player raids (attacker and watching defender) no longer show the middle battle card (guards, villagers, status). The village badge takes its place with a red dot and Raid active; the attacker sees the rival name, the defender Your village. Practice raids keep the card.
- Rival village names are cut to the naming screen characters in buildRaid, because a saved name could otherwise reach the battle screens as markup.


## 2 December 2026 - only projectiles cross walls; player walls at full strength

- Owner rule, replaces the earlier melee-guards-reach-across rule: while a wall stands no melee blow crosses it, for either side, in practice and player raids. Melee guards wait just inside opposite their target (holdAtWall); archers, cannons, towers and fence crossbows still shoot over. Barbed contact damage is unchanged.
- PVP.wallScale removed: a player wall fights with its current health out of its full maximum.
- Measured with 20 defenders: timber (24,000) falls only to a strong army with Giants; Stone (60,000) and above were not breached even by 24 warriors, 16 archers and 4 giants. Owner told; numbers not changed.
- Raid shields and waits cleared once more (cos_meta key clear-waits-2026-12-02-b). New test: development-tests/test-wall-no-melee.mjs.


## 2 December 2026 - Giants break walls in player raids

- Owner approved. GIANT_WALL_BOOST=35 in js/game.js: in player raids only, a Giant's blow on a wall does 35 times its damage (1,680). Warriors, archers, practice camps and damage to anything else are unchanged. Raid confirm screen and Giant description say so.
- Simulated with 20 defenders. 24w16a4g: Timber 3 s, Stone 7 s, Reinforced 14 s, Barbed 19 s, Archer Fence 30 s. 14w10a2g: Timber 6 s, Stone 14 s, Reinforced 29 s, Barbed holds. 8w4a1g: Timber 12 s, Stone holds. Number is Claude's choice (lowest tested value where every tier can fall); change freely.


## 2 December 2026 - Giant boost measured against fortified villages (correction)

- The break times above used only one cannon and one tower. With 5 cannons and 4 towers (level 5) in corners and on edges, the 24/16/4 army breaks Timber 5 s, Stone 11 s, Reinforced 19 s, but NOT Barbed (24% left) or Archer Fence (39% left), so 'every tier can fall' is wrong for a well defended village. 14/10/2 no longer breaks Reinforced.
- Same village, 24/16/4: x50 breaks Barbed 18 s (raid still lost), Fence holds 15%; x70 breaks Barbed 14 s and Fence 17 s (Fence raid still lost). Owner decided on 2 December to keep 35.
- Method: nine landing plans, whole army at once, best plan counted.


## 2 December 2026 - village badge and raid button colours

- The village's top badge now turns red and says Raid active while someone is attacking you (30 s warning until the raid ends); it was fixed 'Peaceful' text before. Checked live with a fake sign-in rival: warning, live view, back in the village, green again afterwards.
- 'Raid players' is red so it is not mistaken for the gold 'To battle' button.


## 2 December 2026 - test1 account removal and Destroy text

- Owner confirmed permanent removal of the test account (Google sign-in, village test1). One-time server step in server/store.cjs (cos_meta key remove-test1-2026-12-02), only on a single exact match; sessions, village and raid records cascade.
- Destroy button text is white (was salmon).


## 3 December 2026 - guests keep playing; raid button chained until signed in

- The popup after the fifth practice win now offers Google, Neon AI or Continue as guest (the temporary offline link is gone). The guest choice is saved (state.gateGuest), so it does not return.
- Raid players stays chained until all five practice raids are won AND the player is signed in. Notes: Locked, Sign in first, Other villages. Click: 'Complete the practice raids first (n of 5)', or 'Sign in to raid players' with a Sign in / Sign up button.
- 'took the spoils' on the result screen now says 'took the loot'.
- UI-ART-PROMPT.md lists the icons and backgrounds for Codex. Nothing generated or wired.
- Full playthrough on a muted local server with a stand-in sign-in: tutorial, five camps, guest popup, reload, sign-in, chain break, village list, one player raid. Resources and gems were topped up with the terminal commands.
- Seen, not changed: camp 5 could not be won with the starter army (needs more homes or a Town Hall upgrade); during 'Assign a giant keeper' the highlighted tile overlapped the Warrior Barracks under the top badge; the expedition default takes Giants and Warriors but no Archers.


## 3 December 2026 — painted UI icons, backgrounds and Giant Lodge

Completed the UI art brief with built-in ImageGen. Owner's correction supersedes people portraits: assets/troop-portraits.png contains crossed swords, bow/arrow and shield OBJECTS across army mini cards, training, expedition and deploy UI. Added button-icons.png (eight main actions), panel-icons.png (citizens, builders, gold/stone stars), five1920×1080 JPEG backgrounds under400KB each, plus unique giant-lodge.png intact/half-health pair and giant-lodge-ui.png. Existing resource art, logo, avatars, raid-lock atlas, guide portraits, other building/wall art and utility symbols were preserved. The horn's unwanted generated chains were removed by a targeted ImageGen edit; no duplicate lock overlay.

UI_ART_FILES/interfaceArtAssets in js/ui-art.js feeds villageLoadingAssets; optional image failures finish loading and retain the original line SVG/gradient. Only explicit main-button keys switch to painted art; ordinary combat/faction/utility symbols remain lines. ui-art.css wires backgrounds for loading/auth, guide/naming, journey and victory/defeat, compacts goals heading and adapts result stats/cards to fit without scrolling at1280×720 and390×844. GiantLodgeArt/StructureArt provide a shared registered footprint for healthy/damaged/picking/placement, matching half-health art and existing damage/repair/debris rules. Old Giant tint remains fallback-only. Server adds JPEG MIME types. No gameplay/economy/account/raid mechanics or owner saves changed.

All58 automated suites passed; final affected art/UI/loader/auth/PvP checks passed again. Live muted5180 reviewed village/army buttons, training, expedition, travel, real deployment/retreat/defeat, guide/naming/auth, final To battle glyph and narrow goals. Save-free development-tests/ui-art-preview.html reviewed all icons, SVG fallback, Giant Lodge pair, title and victory; result bodies had no internal overflow at both test sizes, and viewport was restored. No console errors. Focused art QA only, not a new complete tutorial/PvP playthrough. Owner5173 process/origins untouched; QA5180 restarted for JPEG handling.

Exact successful and superseded prompts, source paths, export dimensions/budgets, implementation and QA are in UI-ART.md. All originals, rejected people/chain variants, owner screenshot, reproducible exporters/manifests and32px/128px reviews are locally archived in assets/source-archive/2026-12-03-ui-art/ (existing Git-ignore policy). SHA256SUMS.txt covers new/changed production assets, code, tests/preview and docs; secrets and save backups remain unread/excluded. Finished work is committed/pushed to main per the standing owner rule; actual push result is reported in the task response.


## 3 December 2026 - playthrough bug fixes

- A goal reward that does not fit in storage is no longer lost: the claim is refused with a message and can be claimed later. Collect all now says when storage is full instead of "filling up".
- Left-panel goal progress bars draw at full width; the Timber Wall card shows the timber wall picture; wall hover labels use thousands separators and the right name; two campaign and help sentences corrected.
- Phones (760px and under): the profile badge shows again with Settings beside it (it was under the Citizens card); bottom tabs no longer overlap To battle or Build; Raid players steps aside while the Build menu or a building card is open; Collect all stays visible and moves under the resources then.
- Checked on a progressed muted QA save, not a fresh tutorial replay. New test: development-tests/test-storage-full.mjs.
- Open questions for the owner (not changed): practice camps consume every deployed troop although the Town Hall pop-up says survivors return; shield timer and Raid active badge are hidden on phones; higher wall tiers' card picture is still stone; full military homes still show a price for a third.


## 3 December 2026 - practice survivors, loss advice, raid lock on camps, Defence spelling

- Owner decision: soldiers still standing come home from practice camps (win, loss, retreat or time out). Only the fallen are gone. Replaces the older "deployed troops are consumed" behaviour and wording.
- After a lost practice raid with at least one soldier placed, the guide shows an advice pop-up naming the army homes still buyable. It highlights and locks nothing. During the tutorial the existing guide card covers this; scouting and leaving no longer counts there.
- Practice camps cannot be entered while another player's raid warning or raid is running (client check, pvpUI.underAttack).
- User-facing spelling is "defence"; code identifiers keep "defense".
- Not changed: a page reload during a practice raid still loses the soldiers already placed; attacking another player is not blocked while under raid.
- New test: development-tests/test-practice-survivors.mjs.


## 3 December 2026 - reload during a practice raid, no raiding while raided, Help and guide screen

- Soldiers still standing in a practice raid are recorded in state.afield on save and march home on load, so a page reload no longer loses them; fallen soldiers stay gone.
- A village with a raid coming or running cannot start a player raid (server error under_attack, plus a client message).
- Help now covers the village wall and raiding other players. Changing guide has its own heading instead of the first-time welcome.
- Not changed: reloading while the Town Hall choice is pending still drops that win (the camp stays standing).


## 3 December 2026 - no small text on the To battle, Raid players and Build buttons

- Owner request: the three big buttons show only their icon and name, centred. The Raid players note (Locked / Sign in first / Other villages) is gone; the chains and the click pop-up still explain the locked state.


## 3 December 2026 — open training lodges, no people

Owner replaced the closed Archer/Giant designs with open training lodges like the Warrior Barracks/Builders' Hut. Final clarification: NO PEOPLE inside either sprite. Generated new empty open-front bays and raised decks, with distinct olive Archer roof/bow emblem/targets/quivers and terracotta Giant roof/clubs emblem/log rack/weights/shield. Both have matching half-health artwork and updated UI cards. Active files: archer-lodge.png (new pair), giant-lodge.png (replacement pair), archer-lodge-ui.png and giant-lodge-ui.png. The initial trainee sheet is superseded and archive-only.

LodgeArt shares paired-image preparation; StructureArt routes the new Archer pair before its old fallback, HalfDamageVisuals uses matching art, and loading waits for Archer/Giant preparation. Identical per-role healthy/damaged metrics preserve footprint/picking and existing repair/debris transitions. No gameplay, troops, staffing, capacities, prices or saves changed. Existing growth/Cottage, Barracks, Builders' Hut and other art remain unchanged.

All61 automated suites pass, including new test-open-lodges.mjs for actual image padding/coverage, loader preparation, World routing/anchors, damage art, loading and cards. Muted disposable5180 reviewed both intact/damaged pairs, actual village beside the Barracks/Hut, build cards and Archer Lodge selection, with no console errors. No full campaign replay; owner origins/save/server untouched. Pre-existing main.js/index.html/clash-ui.css edits were left byte-identical and were committed independently by another session.

OPEN-LODGES-ART.md preserves exact initial/corrective ImageGen prompts, source paths, export method and validation. Originals, prior art, superseded people sheet, exporter/manifest and review are locally archived under assets/source-archive/2026-12-03-open-lodges/ (existing Git-ignore policy). SHA256SUMS.txt updates only this task's deliverables. Commit/push outcome is reported in the task response; secrets/save backups remain unread and excluded.


## 3 December 2026 - code review fixes: crashes, raid safety, account villages, art caching

- Server: a malformed web address no longer stops it. server/village.cjs now checks saved villages (known buildings, whole-number levels, no markup in any text). Raid code skips malformed stored villages, drops a raid it cannot replay, and settles each village only once (raidsSettled).
- Raids: soldiers away attacking are not copied as home defenders; loot is limited to what the defender still has when the raid ends; "Call it off" can no longer be overtaken by the countdown; a browser applies a raid result only on top of the copy it was made from, otherwise it loads the account copy.
- Villages (owner decision): a signed-in village belongs to the account, a guest village to the device. A linked device takes the account copy when they differ; a guest signing in to an account that already has a village is still asked which to keep. Only one tab plays (js/play-lock.js); a tab or device that lost the village shows a cover and saves nothing.
- Mines and settlers count time spent in a background tab (up to one hour). A win is kept if the page closes on the Town Hall loot choice (state.pendingWin).
- Tutorial: suggested build spots compare building pictures, so a new lodge no longer lands over the Warrior Barracks or under the village badge. The hidden Build menu no longer counts as covering the ground.
- Art caching: files are served with an ETag and no-cache, so the browser keeps them and downloads only changed files.
- New test: development-tests/test-village-checks.mjs. All 62 suites pass. Muted local QA (port 5182, stand-in sign-in): lodge placement and keeper highlight, two tabs, sign-in upload, change on another device, repeat-visit caching.
- Not checked: the new village checks against real stored villages (the database refuses outside connections). Owner chose to leave: full military homes still show a price; higher wall tiers' card shows stone.
- Not fixed: a save that fails to load is replaced by a new village; sign-in is not bound to the browser that started it; one error in the game loop freezes the game; only sign-in is rate limited.


## 3 December 2026 - the four remaining review risks, and two found afterwards

- A saved village that will not open is never replaced: a copy is kept (SAVE_KEY + '-unreadable'), nothing saves, and the player chooses Try again or Start a new village. A signed-in player gets the account copy back automatically. The old-world wipe no longer deletes unreadable text.
- An error in one frame no longer stops drawing or the game timers; one message is shown.
- Sign-in must finish in the browser that started it (cos_state_<provider> cookie). On the live site a sign-in begun on another address moves to the public address first.
- Requests are limited per minute: 1500 per address on /api, and per player for saving, the raid list, starting and cancelling raids. Normal play stays well under.
- The browser starts from the account version it last synced, so a failed account check at start-up cannot make the next save look like another device. A save whose reply was lost is recognised as this device's own (cos-sent).
- A dropped database connection is logged instead of stopping the server.
- All 62 suites pass. Every one of about 44,000 villages saved during those tests passes the server's village check. Muted local QA: damaged save screen, sign-in, lost reply, injected drawing fault. The database change has not been tried against a real database.
- This replaces the "Not fixed" line in the previous section.
