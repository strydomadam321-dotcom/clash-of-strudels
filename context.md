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





---



# Approved complete redesign specification (remaining rules still apply)



The implementation status above takes precedence over implementation-status claims in the earlier planning draft below. The design rules themselves remain approved.



# Emberfall — authoritative next-game design and implementation handoff



Updated 29 November 2026, Australia/Brisbane, after the owner's population, permanent-damage, Town Hall victory and multiplayer planning discussion.



**Latest clarification: Town Hall Bank and unified upgrades.** Player-deposited gold is held in a separate, capacity-limited Town Hall bank and survives raids permanently. Ordinary stolen gold stays lost. Town Hall upgrades increase bank capacity **and expand the border**; there is no separate land purchase. See sections 10 and 16. These rules supersede earlier separate-expansion and unspecified automatic-reserve proposals.



**Read this entire design section before changing the game. This is the newest product direction.** The implementation/reference material following it describes the existing playable local version, its assets and its historical decisions. Where that material conflicts with this section, the rules here take precedence for future development. A plan recorded here is not a claim that the corresponding feature already exists.



The owner explicitly requested this documentation update before any other work. Do not treat saving this plan as authorization to claim a deployment, migrate saves, reset villages, or implement the whole design within this documentation task. The next implementation task should use this handoff and preserve the existing game and owner save.



## 1. Product identity and the intended new game



Emberfall is an original fantasy village-building and raiding game. Its next version should combine a populated working settlement, meaningful construction and staffing choices, role-specific armies, connected individually upgradeable walls, persistent raid damage, and eventually asynchronous player-versus-player raids hosted online. The five campaign battles teach the game and act as the gate to multiplayer.



The village should feel physically alive: citizens have homes and workplaces, builders travel to real timed jobs, soldiers emerge from the building for their role to defend, expeditions visibly leave, walls connect, gates admit friendly people, roads reroute around foundations, buildings show their condition, and warnings explain exactly what is missing. Presentation should keep the polished dark steel/stone fantasy HUD and original generated artwork already developed.



The owner's difficulty preference is explicit: expansion, upgrades and progression must not be cheap, effortless or instantly completed. Challenge should still leave recoverable choices, understandable requirements and a way out of failure. Do not make a player permanently unable to progress because all workers died or all spendable gold was looted.



## 2. Decision status: what is fixed, proposed and unresolved



Use these meanings throughout this document:



- **Agreed direction:** directly requested by the owner or accepted in the planning conversation. Implement this behavior unless the owner changes it.

- **Provisional balance:** a suggested number or progression used to make planning concrete. It needs economy/playtesting before being treated as final.

- **Open detail:** no final decision was made. Resolve explicitly during implementation planning; do not silently invent a rule and report it as agreed.



Major agreed direction: Render hosting as the intended online destination; multiplayer unlock after all five campaign battles; raids against online or offline villages; a 24-hour attacker-to-defender cooldown; a six-hour defender shield; role-specific military buildings; expedition troop selection and soldiers remaining for home defense; civilian housing/jobs; manually assigned staff; Builders' Hut; Town Hall upgrade-driven border expansion and a separate capacity-limited protected gold bank; replacing the old wall structure with linked individual wall segments; timber-first per-segment upgrades; permanent destroyed buildings and dead citizens; repairable persistent structure damage; Town Hall at 100 HP as the decisive objective; a fully paused post-objective choice between a 75% loot cash-out or continued destruction with no main payout.



The owner subsequently specified a player-managed Town Hall bank for protected gold, replacing the unspecified automatic reserve, and clarified that border expansion comes from Town Hall upgrades rather than separate purchases. Bank capacities, Town Hall upgrade costs and per-level land dimensions remain provisional/open. Preserve the other accepted recommendations below without presenting their suggested numeric examples as finalized balance.



## 3. Existing implementation versus planned implementation



### Already implemented in the local game



The current game is a static browser JavaScript/canvas game with a local Node server and localStorage saves. Existing working systems include guide selection, village naming, an empty-start tutorial, real construction/upgrade timers, resource production and collection, troop training, Army roster UI, five campaign missions, mixed enemy factions, two-way combat, obstacle-aware combat movement, six distinct animated civilian appearances, generated troop/enemy animation sheets, anchored foundations, generated resource icons, generated painted paths and road routing, scene-specific music, effects, exportable saves and focused regression checks.



The exact local implementation has eleven regression suites listed later in this document. Historical full campaign browser QA was performed before this planning discussion. No new population/online/raid-destruction feature should be described as tested solely because the old tests pass.



### Not implemented merely by this plan



There is not yet an online account system, authoritative multiplayer backend, online village database, Render multiplayer deployment, civilian job simulation, civilian death/refuge model, role-specific troop housing system, custom expedition allocation, persistent player-raid damage/ruins/repairs, segmented wall tiers, six-hour shields, per-player attack cooldowns, land purchase system, or post-Town-Hall reward-choice system matching this design. Existing versions of related systems need replacement or extension; they are not equivalent to the planned rules.



## 4. First arrival, tutorial and campaign progression



Preserve the order already requested and implemented: choose **Elder Rowan**, **Tom Pearl**, or **Strudel**; then choose a village name; then begin building. Keep the exact guide names. New settlements start from an empty clearing with no prebuilt settlement or pre-trained army. Tutorial supplies and the initial population must support the first construction without contradicting this empty-start rule.



The new tutorial must be redesigned around the new dependencies rather than merely adding explanatory paragraphs to the old seventeen steps. Use short chapters and concrete actions, with the existing designed target highlights anchored to the actual control/building each frame. Prevent unrelated actions only where needed to teach the current lesson. Teach both what to click and the resulting state.



Recommended chapter sequence:



1. **Arrival:** guide, village name, clearing, starting supplies and the initial settlers.

2. **Home and builders:** establish Town Hall, initial housing and Builders' Hut; assign builders; see a real job and completion animation.

3. **Working economy:** build Gold Mine, Elixir Well and Treasury; assign citizens to each; distinguish production, stored/available resources, collection and staff availability.

4. **Military homes:** build the Warrior Barracks, Archer Lodge and Giant Lodge (working names); assign their civilian staff; recruit each role and show where those soldiers live.

5. **Defense:** place separate timber wall segments, see automatic joins, upgrade a single segment, explain gates, building health and repairs.

6. **Expedition:** choose how many of each troop type depart, show who remains home, explain capacity, preview the defending force, animate departure and enter the first campaign raid.

7. **Raid resolution:** teach Town Hall targeting, the 100 HP objective, paused reward decision, evacuation/shelter, persistent damage and rebuilding.

8. **Growth:** teach cottages/population capacity, reassignment, the village overview and Town Hall upgrade/border preview and Bank panel. The first actual Town Hall upgrade/expansion happens when it is economically attainable. Teach banking deposits and protected-versus-ordinary gold explicitly.

9. **Frontier:** complete all five campaign battles; unlock multiplayer with a clear celebration and explanation of shields/cooldowns.



The owner wants all role buildings, staffing and border expansion taught. The exact chapter/step count and the position of later unlocks are not fixed. Do not force players to wait through an unaffordable expansion before the opening can proceed. Show requirements first, then guide the first upgrade when progression supports it.



### Bootstrap dependency that must be solved



A Builders' Hut needs builders assigned, but somebody must construct the first hut. The initial Town Hall/hut/cottage chain needs an explicit bootstrap mechanism, such as an arrival construction crew or a narrowly scoped first-foundation exception. This was not decided. Choose and document a coherent solution before implementation; do not introduce a circular dependency or silently start with the completed buildings the owner said to build.



Starting citizen count, starting housing accommodation and caravan timing also remain to be balanced. Citizens may arrive with the guide without making the starting village prebuilt.



## 5. Civilian population, housing and growth



Civilian citizens and trained soldiers are separate populations. Cottages provide beds/housing capacity. New civilians arrive over time when housing and settlement progression permit, rather than spawning unlimited people instantly. Town Hall levels unlock additional cottage capacity or better cottage upgrades. A growing settlement should visibly gain people and activity.



Citizen growth requirements should be clearly displayed: available beds, arrival progress/time and any required settlement supplies. Exact arrival timing, supply costs and population caps are open balance details. Avoid adding a new food resource without planning it; “supplies” is not yet a committed food economy.



Citizens need explicit states, for example: available, assigned to workplace, traveling, working, idle/resting, evacuating, sheltered and dead. Jobs should map to visible people and locations. The current six civilian sprite identities provide a base for presentation, not an agreed six-citizen population cap. Larger populations need visual variety and sensible rendering costs.



The overview should show a compact breakdown such as “12 citizens · 8 assigned · 4 available,” alongside housing and job shortages. Clicking an available worker/empty staff slot should make reassignment clear. Assigning a citizen to a barracks makes them a worker/instructor/attendant; it does not instantly convert that civilian into a trained soldier.



Permanent civilian deaths reduce population and free their job assignments. Survivors return from shelter after the raid. Replacement citizens arrive through normal growth/recovery rules. Individual civilians do not resurrect merely because the raid ended.



## 6. Manual staffing and functional buildings



The owner wants people manually assigned to buildings for those buildings to work. Staffing must be meaningful, easy to inspect and explicitly taught.



| Building | Intended staffed function | Important behavior |

|---|---|---|

| Gold Mine | Produce gold | Unstaffed production stops; show missing staff clearly. |

| Elixir Well | Produce elixir | Same staffing visibility and assignment workflow. |

| Treasury | Manage collection/resource transfers | Staffing affects its services; existing stored resources must not become inaccessible through a worker reassignment dead end. |

| Builders' Hut | Provide assigned builders for active construction/upgrade work | Initial allocation supports up to two civilian builders; each active job needs a builder. |

| Warrior Barracks | Train and house warriors | Civilian staffing and trained warrior roster are separate concepts. |

| Archer Lodge | Train and house archers | Separate role building, not a tab pretending to be a separate building. |

| Giant Lodge | Train and house giants | Larger troop space/cost should reflect its role. |

| Other working defenses/services | Assigned operators where appropriate | Exact cannon/tower crew requirements need defining; do not exempt them accidentally from the owner's “anything to work” direction. |



Not every structure needs a person standing on it: wall segments are passive infrastructure, and cottages provide housing. Define the difference between working buildings and passive structures in the UI. The Town Hall's administrative/expansion role and any staffing requirement need a bootstrap-safe rule.



Workers can be reassigned freely without a gem charge. Prevent removal of the last necessary builder while a job depends on that builder, or provide an explicit pause/reassign flow. Never silently lose paid construction progress. Damaged/destroyed workplaces should release or visibly displace surviving staff; dead workers leave vacancies.



Exact required staff counts, staff scaling by level, productivity bonuses and whether a partly staffed building works at reduced output remain open. Make these consistent rather than choosing arbitrary behavior separately in each building renderer.



## 7. Builders' Hut, construction and upgrades



Add a distinct Builders' Hut. Initially **up to two citizens can be allocated as builders**. Two actually assigned available builders support two simultaneous jobs. Capacity is not the same as staffing: an empty two-slot hut supplies zero active builders.



Upgrade the hut to expand capacity appropriately. Three then four slots was a planning example, not a final cap or cost table. Higher capacity should require Town Hall progression, substantial resources and real upgrade time.



Construction and upgrades remain timed, visibly staged and grounded. Builders should travel/work/stop with correct animations; scaffolding, hammer sounds, progress and completion must reflect real state. A worker shortage should visibly explain whether a queued job waits or pauses. Cancellation/refund rules and assigning multiple builders to one job were not settled; do not assume them.



Rebuilding ruins and repairing damaged structures are separate actions from upgrading. Define which consume builder slots, their timings and whether they can queue. These details remain open; the UI must not blur “repair,” “rebuild” and “upgrade.”



## 8. Role-specific soldiers, expeditions and home defense



Build a military home for each role during the tutorial. Working names are Warrior Barracks, Archer Lodge and Giant Lodge. Each role's building has its own soldier capacity, civilian staffing and training rules. Exact names/art/capacities can be refined while preserving distinct buildings and clear roles.



Before a campaign expedition or multiplayer raid, the player explicitly chooses the number of warriors, archers and giants to take. Display available, taking and staying home side by side. Enforce the expedition's troop-space limit and role availability. Soldiers left home are actual available defenders, not a decorative count.



Show an explicit warning when an expedition leaves little or no home defense. Include the home-defense roster/capacity in preparation. Animate the selected expedition leaving the village, and update military buildings/rosters so departed troops are unavailable immediately. Do not duplicate troops across simultaneous battles or allow deployed troops to defend home.



When attacked, eligible soldiers remaining home emerge from the appropriate buildings and defend automatically. They need readable deployment/rally behavior, pathfinding around lots, friendly gate use, attack animations and health indicators. Troops should not materialize endlessly, overlap or walk through walls.



Home defense needs a fair cap: large enough to matter, limited enough that stockpiling cannot make a village invulnerable. A starting example was **20 troop space**, with warriors/archers costing one and giants five, increasing with Town Hall levels. Those numbers are **provisional**. Players should select a defensive roster from available home troops before an attack. A soldier cannot count twice against capacities.



Attacking soldiers killed during a raid are lost and need retraining. Surviving expedition soldiers return when the attacker leaves. Defending soldier permanence was discussed but not explicitly finalized after the owner rejected automatic civilian/building recovery; do not quietly assume automatic military resurrection. Decide the exact defending-soldier casualty/recovery rule before online combat is implemented and show it in the preparation/help UI.



## 9. Walls, gates and new defenses



Remove/replace the current single decorative wall structure. The build menu has one item named **Wall**, and every newly placed segment starts as timber. Adjacent segments visibly connect, including corners and mixed-level joins. Every segment has its own identity, health, level, upgrade cost and upgrade timer.



Upgrading one segment must not upgrade an entire connected run. Suggested progression: **Timber → Stone → Reinforced → Barbed**. Stronger/weaker walls must look different at game zoom. Barbed upgrades should be visibly barbed and impose a defined melee consequence. Exact tier names, stats, damage/reflection/slow effects and costs remain balance work.



A future multi-select tool may issue individual upgrade jobs, but it must retain per-segment costs/state and obey construction limits. It is not a global wall-level button.



Walls are real destructible combat obstructions. Attackers must be able to breach them. Units choose between an accessible opening and breaking an appropriate wall segment; a weak section should be a meaningful route. Giants can specialize in breaching, archers can shoot over walls according to explicit range/line-of-sight rules, and siege roles can be later additions. These behaviors require testing, not just painted wall art.



Gates allow friendly villagers and defenders through their own enclosure while blocking hostile movement. Enemy gates can be attacked. Connectivity/pathfinding must understand friendly and hostile traversability separately. Ensure there is no undefeatable fully enclosed target, and do not reject a valid enclosed defensive layout merely because an attacker needs to break in.



The owner requested a cannoneer on top and more defenses. A **Cannoneer Tower/reinforced platform** is the recommended first implementation: slow strong shots, potentially effective against groups, with a clear crew requirement and mounting/build cost. An **Archer Emplacement** provides faster attacks on individual targets. Exact attachment mechanics—dedicated tower versus mounting on a reinforced wall—are open; do not claim arbitrary wall-mounted units are already designed.



## 10. Town Hall upgrades expand the border



### Agreed unified progression — latest owner clarification



**Town Hall upgrades are the border-expansion system. There is no separate land-expansion purchase, independent expansion tier or additional land fee.** The Town Hall is the main settlement progression building: upgrading it expands the buildable village border and increases protected bank capacity, alongside any other explicitly designed Town Hall unlocks.



Show the next Town Hall level, its gold/resource cost, upgrade duration, requirements, the exact new land/border preview, and bank-capacity increase in the same upgrade panel. The enlarged area becomes available when that Town Hall upgrade completes, not on opening the preview or merely paying to start construction. Do not grant land twice after reloads or charge a second expansion payment.



Land growth should occur in meaningful predefined level-linked increments, with matching scenery/camera changes. Starting dimensions, dimensions at each level, growth direction and maximum size remain open balance/design details. Do not assume every level adds an identical strip or invent a precise growth table without documenting it. The player must see exactly what the next level unlocks before committing.



Town Hall upgrades should be substantial progression investments with meaningful requirements and real construction time. The earlier 5,000 → 20,000 → 50,000 → 120,000 numbers were provisional **separate land-purchase examples** and are now superseded as expansion prices. They are not a second price list to implement. The owner's preference for an early meaningful cost around 5,000 and significantly higher later costs can inform future Town Hall upgrade balancing, but no final Town Hall cost schedule has been agreed.



Upgrade completion must update land ownership/buildability, placement bounds, road planning, civilian and combat navigation bounds where relevant, camera limits, border presentation and database/save state coherently. Existing structures remain in place, and banked money remains intact as capacity increases. Do not expand merely the painted terrain while keeping the old grid blocked.



The tutorial teaches the **Town Hall upgrade action** as the way to gain space and expand the bank. It may preview the future border first and guide the first actual upgrade when the economy makes it attainable. Do not teach or leave a stale separate “Buy land”/“Purchase expansion” control.



The existing fixed 16×16 code has hardcoded coordinate/grid assumptions. Refactor these coherently for per-village Town Hall-level bounds before enabling growth. Offline/online village snapshots must store or reliably derive the correct upgraded territory.



## 11. Roads and village movement



Keep the new generated painted path texture and deterministic road network. Roads automatically connect building entrances, share trunks and reroute when new foundations or moved structures occupy an old route. Construction sites reserve footprints immediately. Wall/gate/expanded-land behavior needs extending alongside these systems.



Roads remain decorative initially; their being blocked must not silently stop production. Physical resource deliveries/jobs along roads were suggested as a later feature and should not be smuggled in as an undocumented economy dependency. Civilian workplace travel still needs collision-aware movement regardless of road decoration.



Retain the existing animation quality requirements: planted ground contact, proper idle poses, stable walk cadence, varied appearances, mutual avoidance and correct facing. Soldiers and civilians must not flip sprites every millisecond or pass through structures. Buildings and preview artwork must stay grounded, with their grass bases blending into surrounding terrain.



## 12. Multiplayer access, matchmaking and hosted architecture



Multiplayer unlocks after winning all five initial campaign battles. A visible locked button should show progress, for example “Complete the campaign · 3/5.” Preserve the five-mission learning sequence and improve it for the new wall/staffing/raid rules.



Players may raid eligible villages whether their owners are online or offline. This is asynchronous village raiding; real-time direct control by the defender was not requested. At commitment, create a consistent defender snapshot containing layout, structure levels/health, eligible home defenders and civilian positions/states. The defender can continue playing, but their edits must not mutate an already running raid in inconsistent ways.



Because damage/casualties now persist, snapshot application requires an explicit transaction/concurrency design. Never overwrite a defender's new construction or duplicate/refund resources by blindly replacing their whole village with an old snapshot. Decide whether attacked structures are temporarily edit-locked, how new work is reconciled, how returning expeditions affect the defense roster, and how staff deaths propagate. These are open implementation details, not permission to lose player progress.



Recommended hosted shape: a Node web service for frontend/API and authoritative simulation, plus a persistent Postgres database for accounts, villages, structures, population, troops, inventories, raids, cooldowns and shields. Render is the intended host. Actual deployment, service selection, costs, domain, account/login method and database schema have not been performed or finalized.



The browser must not decide its own loot, damage, deaths, timers, unlocks or cooldowns. Clients send intended actions; the server validates ownership, resources, ranges/capacity and progression. Record raid inputs/events/results sufficiently to audit outcomes; replays/defense logs are recommended next-stage UX. Do not trust editable localStorage balances as authoritative multiplayer currency.



Existing local saves need a deliberate import/migration policy. Preserve the owner's exported/local save. Decide what can enter an online economy and how imported resources/progression are validated. No silent reset or automatic competitive import was agreed.



Matchmaking should present readable defender identity, relevant strength, available loot and shield/eligibility. Exact strength brackets, search behavior, trophies, revenge flow and seasonal ranking were not decided. “Raid anyone” means eligible player villages across online/offline status, subject to agreed shield/cooldown/concurrency protections—not bypassing them.



## 13. Attack commitment, 24-hour restriction and six-hour shield



Once the first troop is deployed, the attack is committed. Scouting alone should not trigger the 24-hour rule. After a committed raid against a defender, that attacker cannot raid the same defender again for **24 hours**, regardless of win, loss, retreat or disconnect. The timer is directional per attacker/defender pair, not a global limit on attacking other eligible villages.



At raid end, the defender receives a **six-hour shield** against new player attacks. Only one player raid can actively target a village at a time. The shield begins when the current raid ends, so the currently attacking player cannot keep a victim exposed indefinitely by leaving the choice dialog open.



The exact cooldown timestamp convention (24 hours from commitment versus end) needs finalization; the current design ties the restriction to commitment and records the committed raid, with the duration shown clearly. A finite server deadline must resolve stalled/disconnected raids and paused choices. Do not permit disconnecting to avoid troop losses, restore forfeited loot or bypass the cooldown.



Rules for breaking one's shield by attacking others, partial raids with zero damage, tutorial-specific shields, scheduled maintenance and multiple accounts were not specified. Do not invent these as user requirements. Campaign enemies do not need player-protection shields unless specifically designed; raid outcome/damage rules still apply to campaign combat.



## 14. Decisive objective: Town Hall at 100 HP



The newest victory rule supersedes the earlier “destroy every building” proposal and the old destruction-percentage victory condition. **Reducing the enemy Town Hall to 100 HP wins the raid objective.** Destroying every other structure is optional. Civilians are not a mandatory hunt/clearance objective.



Damage must clamp the Town Hall at 100 HP on the decisive hit, even if a projectile would otherwise reduce it below zero. It remains a surviving structure, stops receiving further raid damage at that floor and plays a clear crumbling/breaking sequence: falling masonry, dust, cracks, broken roof/walls and a persistent heavily damaged state. It must not vanish, flatten into an ordinary destroyed ruin or be silently treated as full health after victory.



All modes should use the same Town Hall objective and persistent structural/civilian consequences where applicable. Campaign mission storage/replay/reset semantics must be explicitly adapted, because campaign enemies are currently regenerated per mission. Whether a previously damaged campaign camp repairs over time or replay creates a restored encounter is an open detail. Do not accidentally make every replay an instant 100-HP win.



When the objective triggers, stop resolving additional combat damage and open the choice below. Simultaneous attack events need ordering so the objective and loot choice cannot trigger twice. Troops already dead remain dead; pause must not resurrect, heal or move anyone.



## 15. Fully paused post-objective reward decision



At 100 Town Hall HP, **combat pauses completely** while the attacker makes one explicit choice. Pause troop movement, attacks, projectiles, defense fire and civilian casualty simulation in that raid. Cosmetic dust/crumbling can continue if it does not advance gameplay. Other players' unrelated villages and the whole server do not freeze.



Show two clearly different options and the exact gold/elixir consequences before confirmation:



| Choice | Required behavior |

|---|---|

| **Take the spoils and leave** | End the raid immediately and award 75% of the defender's available/lootable gold and elixir excluding banked gold. Surviving expedition troops return. |

| **Continue the assault** | Permanently forfeit that main 75% payout, resume the remaining troops/defenders, and allow further destruction. The attacker leaves with only the small rewards attributable to destroyed structures; no delayed 75% payout. |



The continue option is intentionally a choice to do more permanent damage at the expense of the main reward. It is not “stay and collect the same big payout later.” Remaining soldiers can fight until withdrawn or defeated. Once continuation is chosen, later leaving or losing all troops must not restore the main reward or offer the choice a second time.



Small destruction rewards must be insignificant compared with the main loot award. Award them once per destroyed structure, not per hit/repair cycle. Exact percentages/fixed amounts, structure values and whether pre-objective destruction rewards stack with the immediate cash-out were not finalized. Show reward accounting transparently and decide this before balancing.



Although the objective has already been won, continuation may end with every attacking soldier dead. Record objective success and troop casualties separately; do not ambiguously turn the completed Town Hall objective into a loss or return dead troops. Exact trophy/star outcomes for continuation versus withdrawal need redesign; the old three-star/full-clear rewards are not automatically correct for this new system.



Timeout/disconnect default at the paused decision is open. It must be finite, server-enforced, clearly disclosed and resistant to abuse. Do not silently choose continued destruction for an absent player.



## 16. Town Hall bank, loot and resource accounting



### Agreed bank behavior — latest owner clarification



The Town Hall has a clearly labeled **Bank** button. Players can deposit a fair, limited amount of money into a protected Town Hall bank balance. This balance is separate from the ordinary spendable gold balance. Depositing moves existing gold into the bank; it does not create gold or duplicate the amount in both balances.



**Banked gold persists and cannot be stolen or destroyed by a raid.** The Town Hall survives at its 100-HP floor, and its bank remains intact even if the rest of the village is destroyed. Gold stolen from the ordinary lootable balance is actually gone; do not automatically refund it or restore it from a snapshot after the raid. “There forever” means durable, raid-protected savings, not a temporary shield or an automatic post-raid refund. Do not assume the owner requested an irreversible deposit that can never be withdrawn.



The bank has a finite capacity so protecting money is a meaningful choice rather than storing unlimited wealth. Capacity grows as the Town Hall is upgraded. Exact starting capacity and per-level capacity increments have not been fixed; balance them against rebuilding needs, normal income, raid rewards and Town Hall upgrade costs. Show the current stored amount and capacity clearly, for example “Bank: [stored] / [capacity].” Do not present any example number as final balance.



The Bank panel should distinguish ordinary wallet, protected savings, free bank space and the proposed deposit amount. Explain explicitly that banked money is safe from raids and that ordinary resources remain exposed. Validate deposit amounts, reject insufficient-wallet/over-capacity requests without losing money, and persist each transfer atomically. Deposits must not award XP, production income or other duplicate rewards.



The owner referred to money/gold. **Protected gold is agreed; whether the bank also accepts elixir remains open.** Do not silently protect elixir, gems or every currency. The main raid reward still concerns ordinary lootable gold and elixir, not gems.



Withdrawal availability, limits/timing/fees, whether building purchases may spend directly from the bank, and banking restrictions during an incoming raid are open implementation details. A banked balance cannot simultaneously count as spendable wallet gold and protected savings. Decide and disclose these rules before implementation. Preserve basic recovery access to the Bank button when the Town Hall is damaged; no automatic loss of savings through Town Hall damage or upgrade is allowed.



### Relationship to the earlier reserve proposal



This explicit, player-managed Town Hall bank **replaces the earlier unspecified automatic protected-reserve/wallet idea as the agreed savings mechanism**. Do not add a second hidden reserve or silently move gold into protection without a player deposit. Any emergency recovery allowance remains a separately defined anti-soft-lock mechanism, not a refund of stolen money or an unlimited bank deposit.



### Loot calculation and settlement



The main cash-out reward is **75% of the defender's ordinary available/lootable gold and elixir**. Exclude the Town Hall bank from the gold loot base completely. The bank is not a structure-destruction reward source, and continued assault never opens it for theft. Display the exact main payout and its permanent forfeiture on choosing continued destruction.



The main payout and corresponding defender deduction settle once, atomically, on the authoritative server. Stolen ordinary funds remain deducted. Bank transfers and raid commitment/loot reservation must be ordered consistently so the same gold cannot be spent, banked and stolen multiple times. Decide whether banking is frozen during an active incoming raid or how reserved loot is isolated; do not allow a stale snapshot to overwrite legitimate bank transfers or let the defender retroactively bank gold already awarded to an attacker.



Open economy details remain: whether collectible/uncollected producer storage counts as lootable; capacity limits on earned rewards; resources earned during a raid; destruction-reward funding; exact withdrawal rules; and protected elixir support. Keep small destruction rewards insignificant compared with the main loot award and grant them once per destroyed structure.



Continued destruction plus permanent building loss creates a deliberate griefing risk. Preserve the owner's requested option alongside the six-hour shield, one-active-raid rule, fair matchup limits, protected bank and recoverable rebuilding. Do not quietly remove permanent consequences in the name of balance.



## 17. Persistent damage, gold repairs and destroyed structures



Every structure has clear current/max health. Display health when selected and during combat; damaged buildings should have visible health/condition indicators outside combat. Avoid permanently filling the whole village with overlapping full-health bars. Exact always-visible behavior can be refined for readability while making damage easy to find.



Surviving damaged structures retain their damage after the raid. Offer **Repair with gold**, with health to restore, exact cost and any time/builder requirements shown before action. Destroyed buildings stay destroyed as ruins until rebuilt; surviving buildings do not require a complete rebuild. The Town Hall remains standing at 100 HP and can be repaired.



Destruction is permanent loss of the active structure, not automatic end-of-raid recovery. Ruins should preserve enough identity to show what was lost and offer rebuilding clearly. Exact rebuild cost relative to original cost, retained upgrade level, ruin footprint reservation, removal/refund behavior and rebuild duration are unresolved. Do not assume free full-level restoration or total upgrade loss without a decision.



Damaged building functionality should be explicit. Decide thresholds for reduced production/disabled defense, whether repairs restore operation gradually, and how destroyed capacity affects stored resources and housed troops. In particular, destroying Treasury/housing/barracks must not accidentally duplicate inventory or erase survivors without a documented rule.



The Town Hall's essential recovery functions remain available despite severe damage. Otherwise a 100-HP victory could prevent the defender from ever repairing or rebuilding. Heavy visible damage and limited optional services are compatible with basic recovery access.



## 18. Civilian evacuation, shelter and permanent deaths



Campaign and player villages contain ordinary citizens distinct from soldiers. On a raid alarm, civilians flee toward Town Hall refuge. Those reaching shelter survive; those killed outside are permanently lost. The Town Hall cannot be destroyed below its 100-HP floor, so shelter occupants survive the decisive event and subsequent optional destruction.



Citizens should usually survive and should not be the main target. The owner nevertheless wants meaningful losses rather than every civilian automatically reaching shelter. Use differences in starting locations, work commitments/reaction delays and travel distances so a fair number remain exposed and run during combat. The owner described some staying outside/running on purpose; the proposed believable presentation is delayed/distant workers rather than visibly suicidal behavior. Exact AI timing and casualty tuning need playtesting.



Do not guarantee a fixed number of deaths regardless of battle events, and do not teleport citizens out merely to force casualties. Civilians need health, valid paths, obstruction handling and a clear sheltered/dead state. Soldiers prioritize Town Hall/military targets/buildings; chasing every citizen is not necessary to win. Incidental exposure and combat rules must still make the agreed losses possible.



Evacuation persists correctly through the post-objective pause. On continued assault, unsheltered survivors remain at risk while sheltered citizens stay protected. At raid end, survivors leave shelter and jobs can resume where workplaces remain. Dead citizens are removed from staffing/population and do not recover automatically.



If no civilians remain, a small recovery group/new settlers must eventually arrive so play can continue. Exact count, conditions and delay are open; make it a bounded recovery mechanism rather than a profitable way to farm free population.



## 19. Building alerts, health readability and village overview



Add a small readable alert marker above affected buildings. **Red !** means something has stopped the building working or needs urgent attention; **amber** can mark temporary/advisory issues such as full storage. Use designed game artwork/vector treatment consistent with the HUD, not emoji UI.



Clicking an alert opens a specific explanation and direct action: “No workers assigned → Assign workers,” “Damaged → Repair,” “Housing full → Upgrade cottage,” or “No builder available → View builders.” Do not show an unexplained red symbol or require hunting through unrelated menus.



Define alert priority when several conditions apply, and avoid stacked badges obscuring roofs/resource bubbles/health. Selection panels should list all problems even if only the most important marker appears above the structure. Dismissed informational messages should not conceal unresolved functional blockers.



Add a compact village overview for population, available/assigned workers, housing, production, builder jobs, damaged/ruined structures and home defenders. Clicking an item takes the player to the relevant building/control. It should make recovery and staffing easy to understand as the settlement grows.



Retain previous UI requirements: no thick unreadable text, centered control icons/labels, clean steel fantasy panels, world-anchored tutorial highlights, legible modals on small screens, real Army navigation, and explicit scouting/deployment/combat/results/home transitions.



## 20. Audio, art and animation continuity



Preserve Town Theme RPG for village-only music and The Final Battle for live combat. Keep mutually exclusive playback and master/music controls. The reward-choice pause needs an intentional music/SFX treatment; no combat attack sounds should continue from frozen gameplay. Do not assume pausing gameplay must stop every cinematic crumbling sound.



Use imagegen for appropriate new raster artwork: cottages, Builders' Hut, distinct military homes, wall tiers/joins/gates, ruins, damaged Town Hall stages and any additional character states. Match the established isometric scale, warm fantasy palette and ground anchors. Generated assets need actual integration and animation states, not a pile of unused static images.



Build and damage animations must reflect simulation state. Clear examples: builders actively work, role soldiers exit their military homes, civilians run to refuge, walls break at the breached segment, Town Hall visibly crumbles at objective capture, repairs restore its condition, and departing troops leave in the expedition animation.



Existing generated path/resource/character/building art, original music/licence records, prompts and backups remain part of the handoff. Keep current vector control icons where the owner explicitly preferred them over painted menu icons.



## 21. Implementation order and migration boundaries



Recommended order, reflecting the dependencies discussed:



1. Preserve the current playable version/save and design the new state schema and bootstrap.

2. Population/housing, assignment UI, Builders' Hut and construction staffing.

3. Role-specific military homes, training capacity, expedition selection and home-defense roster.

4. New tutorial chapters, alert/overview UI and Town Hall upgrade-driven expansion and bank.

5. Replace old wall object with segments/gates/tiers; add breach-aware combat and crewed defenses.

6. Persistent health, repairs, ruins, civilian evacuation/deaths, Town Hall 100-HP objective and paused loot decision across campaign combat.

7. Balance the five missions and progression; migration and full playthrough checks.

8. Accounts, server persistence and authoritative simulation; stage on Render.

9. Player raids, snapshot reconciliation, settlement transactions, shields/cooldowns, defense logs and eventually replays.



This is sequencing guidance, not a reason to deploy an untrusted client-controlled economy first or to bolt a staffing tutorial onto a broken core dependency. Some steps will overlap. Do not rewrite everything blindly; reuse working renderer, audio, animation, input and navigation code while adapting hardcoded assumptions.



The current board, tutorial array, one-barracks model, single wall definition, local resource writes, campaign result rules and local-only storage are known migration points. The preserved implementation sections below provide file references and tests to start from.



## 22. Acceptance checks for the new version



Before declaring the planned version complete, verify at least these user-visible scenarios:



- A fresh player chooses a guide/name, starts empty and reaches a functioning staffed village without circular dependencies or unexplained free completed buildings.

- Required buildings cannot produce/train without staff; assignment and warnings tell the truth; reassignment cannot soft-lock recovery.

- The Builders' Hut supports two assigned initial builders and respects upgraded capacity/active jobs.

- All three role homes are built and taught; training and soldier housing capacities are enforced.

- Expedition selection removes exactly the chosen troops from home defense; remaining defenders emerge correctly in a raid.

- Citizens and soldiers have distinct counts; death, shelter, reassignment and arrival do not duplicate people.

- Separate timber wall segments link visually; one upgrade changes one segment; mixed tiers connect; enemies can breach; friendlies can use gates.

- Every completed Town Hall upgrade adds its previewed land and bank capacity once, updates rendering/placement/roads/navigation bounds, and requires no separate land purchase. Deposits move gold from wallet to bank exactly once; banked savings survive raids, while stolen ordinary gold remains lost.

- Damaged structures retain health, show repair costs, and repair for gold; destroyed buildings leave persistent rebuildable ruins.

- A Town Hall hit clamps at 100 HP, plays the collapse state and triggers exactly one paused choice without requiring all buildings/civilians destroyed.

- No simulation action advances during the choice; taking loot ends immediately; continuation forfeits main loot permanently and only grants small destruction rewards.

- Sheltered citizens survive; killed exposed citizens remain dead; sufficient recovery is possible after catastrophic loss.

- Player eligibility respects five campaign wins, shields, directional cooldowns and one active raid at a time.

- Disconnects, retries, duplicate requests, overlapping resource collection and defender layout changes cannot duplicate rewards or erase unrelated progress.

- Campaign revisits/reset semantics do not start with an already defeated Town Hall by accident.

- UI works at desktop and narrow widths, health/alerts are readable, no orphan/stale labels remain, animations stay grounded and scene audio is correct.

- A full new tutorial/campaign playthrough and representative multiplayer win/loss/continue/disconnect/recovery tests are performed; old regression suites alone are insufficient.



## 23. Superseded ideas: do not accidentally bring these back



| Earlier idea or current behavior | New direction |

|---|---|

| Separate border expansion purchases | Town Hall upgrades themselves enlarge the buildable border; no independent expansion fee. |

| Unspecified automatic protected resource reserve | Explicit player-deposited Town Hall gold bank with level-linked capacity; bank savings cannot be raided. |

| Automatic full building recovery after raids | Persistent damage; destroyed buildings remain ruined until rebuilt. |

| All civilian casualties recover after a cooldown | Killed citizens are permanently lost; only shelter survivors return. |

| Destroy every last thing/all guards to win | Town Hall at 100 HP completes the decisive objective; further destruction is optional. |

| 50% destruction/Town Hall destroyed as current campaign win conditions | Redesign around 100-HP surviving Town Hall and explicit outcome choice. |

| Attacker can clear everything and still collect the normal large payout | Continuing forfeits the main 75% payout permanently. |

| One Barracks handles every soldier role | Separate military homes for Warrior, Archer and Giant. |

| Decorative bundled wall building | Individually placed, linked, individually upgradeable destructible wall segments. |

| Implicit builder count with no staffed hut | Explicit Builders' Hut and assigned civilian builders. |

| Purely local editable saves sufficient for multiplayer | Server-owned persistent state and validated actions before competitive online play. |

| Unlimited player attacks while defender rebuilds | Six-hour defender shield and 24-hour per-attacker/per-defender restriction. |



## 24. Open decisions to resolve without losing the agreed direction



These are the genuine remaining choices, not reasons to restart the whole product discussion: initial settlement bootstrap; initial civilian count/housing; worker slots and productivity by building level; operator rules for defenses/Town Hall; arrival/recovery timings; military/home/expedition capacities; permanent defending-soldier losses; detailed wall stats and mounting mechanics; Town Hall-level land sizes and unified upgrade costs; repair/rebuild prices/times/builders and retained levels; storage loss/capacity behavior; bank capacity/deposit/withdrawal accounting and whether elixir is supported; destruction reward source/amount/stacking; precise civilian targeting/exposure tuning; post-victory timeout and trophy/star rules; campaign replay persistence; online account/save-import policy; snapshot reconciliation/edit locking; matchmaking constraints; and exact cooldown timestamp convention.



Preserve the owner's last concrete rules while resolving them. If a default is chosen for implementation, record it as a new implementation decision with its rationale and verification rather than attributing an unstated number to the owner.



---



# Existing local implementation and historical reference



**Everything below remains valuable technical/history context. It describes the playable build before the redesign above unless explicitly stated otherwise. Earlier recovery, campaign victory, troop/builder or wall rules below are historical/current-code behavior and are superseded for future development by this design.**







# Emberfall — complete development and continuation context



Prepared 29 November 2026, Australia/Brisbane. This is a handoff for the owner and a future coding assistant. It describes the actual local game, the decisions made during this chat, the remaining product limits, the generated art, music options, file layout, and verification. Read this before making changes. Later sections embed the project documents and exact generation prompts so this document remains useful on its own.



## What the owner requested



The owner wanted a complete polished local browser village strategy game in the general base-building/raiding genre of Clash of Clans, including a tutorial, real construction times, animated people, audio, original imagegen art, and a localhost server. This is an original game called Emberfall, not an official Clash of Clans product. The owner repeatedly requested meaningful subagent delegation and built-in image generation where useful, and preferred autonomous completion over stopping for routine permission questions.



The conversation evolved through these concrete changes:



1. Build a playable local village game with original buildings, economy, training, raids, and a tutorial.

2. Replace the original cream/white UI with a cohesive dark steel-and-stone game HUD. The owner explicitly disliked a generic white web-app interface, emoji controls, and unclear battle transitions.

3. Require a guide choice on first join: Elder Rowan, Tom Pearl, or Strudel. Preserve these exact names. Each has separate original portrait art and distinct personality copy.

4. New campaigns must begin with absolutely no buildings, troops, gold, elixir, or gems. The tutorial explicitly teaches the first supply caravan and every foundation rather than presenting a finished base.

5. Build every essential structure before the first battle. Construction and upgrades take real time, have scaffolding and progress, and use the builder limit. No instant functional building placement.

6. Explain production versus collected resources, then train the required balanced first army before deploying.

7. Make travel to the enemy camp explicit. Scouting and deployment preparation pause combat; the first deployment starts the timer and fighting. Blue is the player's army, red is the enemy.

8. Enemy defenders must patrol and fight back. Friendly troops must retaliate, defenders must take damage and die, and full clearance must include the guards.

9. Fix floating buildings by using their actual atlas foundation contact anchors; remove decorative bobbing and detached shadow effects.

10. Tutorial highlights must stick directly to their target every render frame, without easing after the camera. Remove the label “Watch your village grow.” Replace generic yellow outlines with designed steel corner brackets, blue light, and brass fittings.

11. The owner tried painted troop/menu icons, then explicitly asked to restore the old vector icons. Keep the established vector control set, corrected crossed swords, and centered gear/close/map buttons. Only the gold/elixir/gems resource-meter icons were subsequently requested as custom imagegen art.

12. Replace crude canvas villagers with generated multi-pose sprites, not whole static figures gliding around. Use distance-driven limb cycles, front/back views, mirrored left directions, planted ground anchors, and subtle idle breathing.

13. Add six distinct civilian identities, one of each, instead of multiple copies of three people. Provide dedicated standing poses so a villager does not rest with one foot raised.

14. Villagers must navigate around buildings and one another. Soft repulsion alone was insufficient. Use predictive detours, yielding, swept body collision, and non-overlap checks.

15. Illustrated resource icons, a useful Army button, generated walking/attacking troops and enemies, full-size deployment previews, varied enemy factions, five village music choices, and a full Desktop/emberfall archive were delivered.

16. The owner then reported rapid slow-patrol pose switching, Giants crossing buildings, and an archer aura. Correct these with movement/animation state fixes, actual combat routing and matte cleanup; audit with subagents and run a full browser playthrough. The owner selected Town Theme RPG for village-only playback and requested five separate battle-song options.



## Running and preserving the game



The project is plain browser JavaScript with ES modules, HTML, CSS, canvas 2D rendering, WebAudio, and localStorage. There is no bundler, framework, npm dependency tree, cloud backend, authentication, multiplayer service, or build step. Node.js is the only runtime needed for the local HTTP server. Do not open index.html through file://, because ES modules and asset loading should run over HTTP.



Run `npm start` or `node server.cjs` from the game directory, then visit http://localhost:5173/. The server binds to 127.0.0.1. It is intentionally local. Port 5173 may already be used by the Codex-started copy; the desktop launcher can reuse a running Emberfall instance. Stop the old instance before trying to serve a different edited checkout on the same port. Do not kill unrelated Node processes.



The working source during this chat was `C:\Users\Astry\Documents\Codex\2026-11-28\make-me-a-full-clash-of\outputs\emberfall`. The final requested handoff is a complete copy in `C:\Users\Astry\OneDrive\Desktop\emberfall` (the Windows Desktop known-folder location on this machine). The Desktop copy is an independent snapshot; future edits should clearly choose one directory as canonical. Do not edit two copies and assume they synchronize.



The playable local save is stored in the browser under `emberfall-village-v3`. Localhost and 127.0.0.1 are different origins and therefore different saves. Tests in the browser used 127.0.0.1 so the owner's localhost village was not reset. A desktop file copy does not itself capture browser storage. Settings has an Export village save action which downloads JSON. Keep any exported save separately and import only with a validated restoration path. Never reset the owner's live progress merely to test a tutorial. There is no account-based backup.



Older v1/v2 saves were deliberately left under their own keys. The v3 game reads its v3 save only. That allowed the empty-start tutorial to be implemented without destroying an old village. Offline resource production is capped at one hour. Saves include resources, buildings, queue, army, guide, tutorial step, supplies claimed, quest claims, campaign completion, statistics, audio settings, and raid-visit metadata added for appearance rotation. Live battles are transient rather than network sessions.



## File map and responsibilities



- `index.html`: stable DOM shell, HUD controls, modal root, tutorial container, canvas. Existing IDs are integration contracts.

- `styles.css`: original structural styles and responsive foundations.

- `polish.css`: original polished components and tutorial spotlight styles. The old positional transitions were removed.

- `campaign.css`: tutorial/campaign/travel/scout additions.

- `clash-ui.css`: final visual override loaded LAST. Dark steel panels, beveled buttons, corner HUD, drawer, matching modals, final icon alignment, custom focus frame, painted resource-meter icons. Order matters.

- `js/game.js`: all core simulation/state rules, building/troop definitions, campaign data, tutorial stages, save/load, production, construction, training, battle phases, combat, rewards, defender roster metadata.

- `js/main.js`: UI glue, tutorial action guards, guide selection, view rendering, Army overview, campaign selection, settings, save export, travel overlays, live combat feed, input bindings, periodic simulation tick.

- `js/world.js`: isometric coordinates, terrain, environment/building atlas preparation, depth sorting, grounded sprites, camera/pointer handling, villager navigation, particles, combat scene and preview integration.

- `js/characters.js`: six civilian sprite sheets plus idle atlas. Prepares frame bounds, removes residual texture matte, anchors to torso and feet, selects walk/idle and front/back/mirror frames.

- `js/combat-sprites.js`: generated troop/enemy animation sheets, walk/attack states, facing, hit/death rendering, team rings and health indicators, full-size deployment preview.

- `js/placement-preview.js`: tile-accurate building preview, per-cell occupied status, designed corner fittings, footprint dimensions, construction guidance.

- `js/icons.js`: original vector control icons. Preserve these; do not globally swap them back to portraits. Crossed swords and the symmetrical cog were repaired after explicit owner feedback.

- `js/audio.js`: procedural sound effects and woodland ambience, plus the selected Town Theme RPG HTMLAudio village loop, scene gating, mute and volume controls.

- `assets/`: all project-bound original generated raster art. No runtime asset should remain only in the Codex generated_images directory.

- `music-options/`: original five unmodified CC0 village MP3s, an audition/reference page, credits, hashes and licence evidence. Option3 Town Theme RPG is now the active village-only soundtrack.

- `battle-music-options/`: five distinct CC0 battle tracks in MP3/OGG formats, an audition page, credits, metadata, hashes and licence evidence. The Final Battle by skrjablin is selected and wired for live combat.

- `test-game.mjs`: meaningful engine regression suite.

- `development-tests/`: copied standalone focused collision, enemy-variety and sprite-render checks where included in the final archive. Test scripts may need their relative paths adjusted if moved again.

- `README.md`, `UI-RESEARCH.md`, `CHARACTER-ASSETS.md`, `COMBAT-ASSETS.md`, `ICON-ASSETS.md`: operation, source references, exact art prompts, and asset provenance. Their content is embedded later in this context where available.



## Core gameplay and economy



Eight building types are essential: Town Hall (3×3), Gold Mine (2×2), Elixir Well (2×2), Treasury (2×2), Barracks (2×2), Cannon (2×2), Archer Tower (2×2), and Stone Wall (1×1). The underlying village is a 16×16 build grid. Invalid footprints, out-of-bounds placement, occupied lots, and moving a structure onto another lot must be rejected before spending resources.



Base gold costs/build times are Town Hall 1200/20s; Gold Mine 250/8s; Elixir Well 300/8s; Treasury 500/10s; Barracks 600/12s; Cannon 450/10s; Archer Tower 650/12s; Stone Wall 50/4s. These sum to 4000 gold for one of each. Gold Mine produces seven gold per second; Elixir Well produces five elixir per second. Production accumulates in each completed producer and must be collected. Construction reserves its footprint but does not produce or function before completion. Two builders may work concurrently. Upgrades are timed, and gem-based rush completion exists. Capacity and army capacity depend on completed structures/upgrades.



Troops: Warrior costs60 elixir, trains3s, HP180, damage32, occupies1 army space; Archer costs80, trains4s, HP100, damage26, occupies1; Giant costs180, trains7s, HP650, damage48, occupies3. The Giant is slow and targets defenses preferentially. Archers have ranged attacks. The first required army is8 Warriors,4 Archers,1 Giant:1100 elixir and15 capacity spaces. Queued training must finish before the tutorial counts the army ready.



The Army navigation button now opens a real overview/training modal during free play rather than merely changing the hidden build drawer. It shows ready troops, queued troops, capacity and recruitment requirements. Missing or unfinished Barracks should be explained with disabled training controls. Earlier forced tutorial steps may deliberately lock Army, with a visible disabled state/explanation. Do not silently intercept an apparently active Army button again.



Quests cover collected resources, built structures, trained troops, first victory, upgrades, and five victories. Rewards can be claimed once. Village XP and levels exist. There are no paid purchases or real transactions.



## Tutorial: strict empty-to-battle progression



The tutorial is action-gated, not just a slideshow. The guide is chosen before play. The seventeen stages are:



0. Empty-clearing introduction; press Start my village.

1. Explicitly claim the one-time founders' caravan of4000 gold.

2. Place and finish Town Hall.

3. Place and finish Gold Mine.

4. Produce and actually collect at least70 gold.

5. Place and finish Elixir Well.

6. Produce and actually collect at least30 elixir.

7. Place and finish Treasury.

8. Place and finish Barracks.

9. Place and finish Cannon.

10. Place and finish Archer Tower.

11. Place and finish Stone Wall.

12. Explicitly claim the one-time expedition supplies of1100 elixir.

13. Pay for, queue and finish8 Warriors,4 Archers,1 Giant.

14. Review the completed-settlement checklist.

15. Scout and win the first enemy outpost.

16. Finish the tutorial and enter free play.



Useful game APIs include claimSupplies(kind), missingStarterBuildings(), settlementReady(), starterArmyReady(), beginDeployment(), deploy(), endBattle(), and save(). Read current source signatures before calling them from a new test.



`world.inputGuard` protects map actions. A document-level capture guard protects tutorial UI actions. Highlight geometry is updated after each world-render frame through `world.onFrame`, not only on the0.2s UI refresh. `.coach-spotlight` must have `transition:none` for left/top/width/height. The custom frame uses steel corner fittings, blue light and brass rivets; it should remain fixed around the target while panning/zooming. `#app{isolation:auto}` is intentional for spotlight/modal stacking. The old “Watch your village grow” caption must remain removed.



## Battle flow and combat rules



The village and enemy camp are different scenes. Journey overlays explicitly show departure and return. Scouting displays the enemy faction, structures and guards. No battle countdown or attacks should happen in scout mode. Begin deployment opens troop cards. The first valid troop placement transitions to live combat and starts the timer. Reserve troops remain in the village; deployed troops are consumed. A live feed reports source, target and damage with explicit friendly/enemy naming.



Enemy defense structures fire; enemy guards patrol before engagement, then chase and attack friendly troops. Friendly troops can attack and kill guards. A normal victory can be earned by destroying the enemy hall or enough structures; full three-star clearance requires guards and structures to be cleared. Destruction percent measures structures, so guard count is shown separately. No-reserve/no-surviving-troop defeat is handled. Test all five missions when altering damage or targeting.



The five campaign missions remain progressively harder: Goblin Outpost, Thornwood Camp, Ironridge Fort, Crimson Keep, The Ashen Citadel. Defender mechanical roles remain `goblin` and `slinger` for compatibility with combat stats. Appearance is a separate field: `goblin`, `bandit`, `skeleton`, `orc`. A displayName is carried on each unit. `battle.enemy.faction`/`factionTitle` drive human-readable UI. Mission0 stays the Goblin Clan for the tutorial. Later missions mix and rotate appearances, so repeat raids are not all identical goblin camps. Do not infer appearance or displayed faction from the mechanical defender.type alone.



Combat art has seven sheets: warrior, archer, giant, goblin, bandit, skeleton, orc. Each is a4×4 atlas: front walk row, back walk row, front attack row, back attack row; four sequential poses per row. Left-facing views mirror right-facing art. The renderer tracks motion and attack state and applies hit/death effects. This remains a 2D canvas game using dimensional painted sprites, not skeletal 3D models. Be honest about that when describing capabilities.



Troop deployment preview should be the actual full-sized character, anchored at the cursor with a readable team/validity ring and instruction. Avoid reducing the preview to a tiny stick figure or a little translucent head. The Giant should visibly be larger. No deployment preview should imply placement is allowed during scouting or with an exhausted reserve. Placement validity and the click rules must agree.



## Civilian movement and standing poses



Six unique citizens roam the village: mason, forager, artisan, farmer, weaver, courier. Spawn one of each (spriteVariant0..5), rather than several identical copies. Each has a sixteen-frame4×4 walk atlas with eight poses in each of two diagonal directions. The `idle.png` sheet is6 columns×2 rows of separate planted-foot standing poses; front row and back row correspond to the same six identities. Left directions mirror them.



Walking phase is driven by distance actually travelled, not by a fixed timer while stationary. Resting and yielding must select standing art. Torso-based horizontal anchors and ground baselines prevent arm swing or frame crop changes from making the entire person jump. Shared scale across a character's moving frames prevents size pumping. Idle breathing is subtle. Do not reintroduce bobbing of the entire figure as the main walk animation.



Navigation uses A* around building lots, acceleration/braking, purposeful destinations and pauses, body clearance from walls, predictive right-side detours and ID-based yielding. Hard swept-circle checks enforce a0.22-tile radius (minimum pair spacing about0.442 including a small margin). Corrective overlap repair exists for legacy/coincident starts. A newly placed foundation can require nearest-free relocation of a trapped citizen; normal movement should not teleport. Facing has hysteresis to avoid turn flicker. Renderers should use actual `u.moving` so a blocked/yielding person is not shown walking in place.



Focused tests demonstrated head-on passing, six-way intersection crossing, two-minute normal roaming, and repair of an initially coincident crowd. Tests check minimum spacing, finite coordinates, maximum step, all units reaching intended goals where applicable, and continued travel. Keep them meaningful; simple repulsion alone previously passed casual screenshots but did not satisfy the owner.



## Grounding, placement and UI alignment lessons



The building atlas is not a simple1024 grid: the earlier source was1774×887, so cell sizes can be fractional. Derive frame cells from natural dimensions. Tiny alpha contamination from neighboring cells must not expand sprite bounds. The renderer measures connected components and locates the wide lower foundation diamond for a fixed contact anchor. `spriteMetrics()` is shared by rendering, hit tests, UI highlight bounds, preview and construction clipping. Do not anchor to the bottom of the entire PNG if the actual ground diamond sits higher.



Buildings no longer pulse or bob. The placed building, ghost preview, foundation, scaffold and shadow must share the same world lot. `placement-preview.js` snaps exactly to the target grid rather than interpolating behind the cursor. It shows occupied per-cell markers, a full building, corner brackets, tile dimensions and construction-time guidance. Selecting a building closes the drawer to expose the world.



Several small control icons were visibly off-center due to inherited general button padding, even while their SVG was internally centered. Close/map/settings buttons now explicitly use zero padding, grid centering, block SVG display and controlled dimensions. Verify the rendered button and glyph bounds, not just the SVG coordinates. The old gear path was malformed; it was replaced with a symmetrical cog. The owner strongly disliked repeated unverified claims about centering, so inspect actual screenshots before reporting visual fixes.



Canvas battle labels measure BOTH title and subtitle using their actual font/weight, then choose max width plus padding. The prior version measured the title only, so the subtitle looked clipped/off-center. Preserve explicit central text alignment and equal vertical row spacing.



## Music choices and licensing



The owner originally requested five “uncopyrighted” village songs and has now explicitly selected Town Theme RPG by cynicmusic. It is wired as an HTMLAudio loop in `js/audio.js`, after a user gesture and behind existing sound/music/volume settings. It pauses immediately on leaving for battle and stays paused in scouting, deployment, combat, results and the journey home; it resumes only after the village is restored. The old procedural note soundtrack is no longer layered underneath it. Procedural effects and optional birds remain.



A separate set of five CC0 battle choices is now downloaded: Battle Theme (Wolfgang_), The Final Battle (skrjablin), Hope (MintoDog), War Theme v2 (Spring Spring), and Eye of the Storm (Indieteur). The owner subsequently selected The Final Battle by skrjablin. It is wired to live combat only; do not ask them to choose again. Both folders retain unchanged audio, creator credits, primary-source licence evidence, durations and SHA256 hashes. The audition pages pause other tracks when a new one begins. The local HTTP server supplies content lengths and byte ranges so metadata and seeking work.



The candidates are The Bard's Tale (RandomMind), The Old Tower Inn (RandomMind), Town Theme RPG (cynicmusic), Homestead (troubadour), and The Field Of Dreams (pauliuw). Their intended moods span cozy village, tavern, folk adventure and gentle fantasy field ambience. CC0 does not require attribution, but credit information is retained as good provenance. No commercial music streaming account or copyrighted soundtrack was downloaded.



## Verification and future work discipline



Run `node --check` on changed ES modules and `node test-game.mjs` for engine changes. The standalone focused tests in development-tests cover civilian motion/collision, enemy variation, and sprite render paths. Sprite mock tests check finite geometry, balanced canvas save/restore, all appearances/directions/states, and full-sized valid/invalid previews. Browser verification is still necessary because mock tests do not evaluate actual art quality or clipping.



Use the isolated127.0.0.1 origin for destructive QA, not the owner's localhost save. Verify desktop copied-file counts/hashes and all asset paths after export. Avoid recursive deletion or moving computed paths; the desktop archive is a requested deliverable and should not be wiped. Preserve original generated assets even if some are no longer actively used (for example the earlier painted UI portrait atlas), and document their active/legacy status.



Known product limits: this is local single player, not an online Clash clone; campaign content is five scenarios rather than endless procedurally authored maps; generated sprite poses can have small painterly differences between frames; enemy faction variety changes roster appearance and labels while sharing two core mechanical defender roles; civilian hard body collision remains a separate crowd system, while combat now has explicit live-building navigation; localStorage is per-browser/per-origin; Town Theme RPG is the active village soundtrack and The Final Battle is the active live-combat soundtrack; no account backup, matchmaking, clans, server economy, or licensed third-party Clash assets are included. Do not describe these as implemented systems.



## Suggested continuation after the owner selects battle music



Keep the selected Town Theme RPG village loop and The Final Battle combat loop. Scene playback must remain mutually exclusive, respecting mute/volume and browser user-gesture rules. Never play the village track during scouting or combat, and do not replace the useful procedural effects. Further content can include more campaign map layouts, additional defender mechanics, more authored attack/idle poses, and actual combat crowd steering. Keep new work grounded in a specific owner request rather than silently broadening the scope.



## Latest defect audit and correction details



Slow scouting patrols previously changed walk/rest states and facing on tiny displacement or a rapidly toggled intent flag. The combat renderer now filters movement with speed/idle hysteresis, retains stable facing, and paces authored walking poses with a bounded frame clock. Combat attacks remain driven by their separate strike animation timing. Stationary fighters use the planted ready pose rather than freezing a lifted-foot walk frame.



The archer source had more than23,000 near-white matte pixels with nearly opaque alpha that survived generic texture cleanup. The correction removes only border-connected pale matte in that sheet, preserving enclosed character paint, bows and opaque material highlights. A copied real-image RGBA fixture and metadata support a repeatable pixel-level regression test; do not discard them if running the animation-stability suite.



Combatants now plan paths around expanded live-building footprints, follow cached waypoints, use swept collision checks, and measure melee range from a structure’s perimeter. This matters for Giants pursuing cannons behind another building. Dead structures become passable rubble. Scout guards receive valid ground positions, stable patrol destinations and actual idle pauses. Off-map deployment is rejected rather than clamped to a misleading edge location, and deployment previews share the engine’s ground-validity rules.



The independent UI audit found and corrected tutorial Settings controls being silently blocked; inability to collect replacement elixir after a tutorial defeat; and an Army expedition action that failed to unlock when training finished while the modal stayed open. The tutorial still protects unrelated actions. Focused tests exercise actual extracted UI functions with a small DOM harness, not a duplicated implementation.



The final fresh browser playthrough is complete: guide choice, all seventeen tutorial stages, every timed foundation, earned resource collection, complete army training, all five campaign victories at100% destruction and three stars each, and all six village quest claims. Additional UI checks covered simultaneous construction, timed upgrades, earned-gem shortcuts, save export/reload, off-map rejection, Army readiness, village-only soundtrack transitions, and a390px mobile roster. No direct state edits or free test resources were used. See QA-VALIDATION.md and the exported qa-complete-playthrough save for evidence. The owner's localhost save remains separate from the127.0.0.1 QA save and was preserved.



## Embedded project reference material



The following sections are verbatim current project documents followed by a machine-generated file manifest. They intentionally repeat some information to provide a complete, portable continuation packet.





## Selected combat soundtrack and expanded effects



The Final Battle (skrjablin, CC0) starts on the first troop deployment, loops during active combat, and stops/reset at the result screen. It stays off during scouting/deployment preparation. Town Theme RPG resumes only after returning home, preserving its position. Master volume and music/sound mute affect both tracks, including volume changes mid-battle. Important effects briefly duck the music. New effect categories include panels, closes, training starts, upgrade starts, bow release, melee impact, stone impact, fallen fighters, battle horn, homecoming and defeat. Effects are synthesized locally with per-kind cooldowns. A new ninth regression suite checks both tracks,24 effect types,616 finite synthesis parameters and cooldowns. Browser inspection verified village→scout→combat→result→home track states and both media files loaded without errors.



## Village finish and audible battle music — 29 November 2026



Collection bubbles above producers now share the painted HUD resource icons in steel frames. js/ground-blend.js selectively tones and feathers lower green turf pixels; source building art, frame anchors, stonework and flowers remain intact. Tiny deterministic grass tufts and inset contact shadows soften the surrounding join. Main headings and action labels use Nunito Sans with restrained weights and no heavy text stroke.



The Final Battle is enabled for live combat using assets/audio/final-battle-game.mp3, a normalized derivative of the preserved CC0 original. Combat music mix is 0.46 with lighter 0.8 effect ducking; village mix remains 0.38. Browser verification confirmed increasing playback time, exclusive scene playback and clean return to Town Theme RPG at home. Both existing localhost game tabs were reloaded to remove stale JavaScript. All nine regression suites passed. See assets/audio/README.md for credits and normalization details.



## Paths, village naming and focused UI audit — 29 November 2026



Generated a new painted sandy path material with built-in imagegen, saved at assets/village-path.png. Full prompt and implementation details are in PATH-ASSETS.md. New pure js/roads.js plans a shared Town Hall network with boundary entrance stubs, obstacle avoidance, immediate construction-site reservations and layout-signature invalidation on placement/moves. Solid enclosed yards cannot connect through walls; short independent doorstep stubs remain where possible. World renderer projects texture in the ground plane. Paths are automatic decorations and do not change resource production or civilian destination logic.



New players must choose a village name after their guide and before starting the tutorial. 2–24 characters, Unicode letters/numbers, spaces, apostrophes and hyphens; trimmed/normalized, validated and escaped. Existing saves retain Ashwood Village and can rename in Settings. Names appear in profile, journey, battle army banner and victories. Village heading changed to Nunito600; navigation icon/label stacks are vertically centered. Focused audit fixed active modal nav state, stale Barracks readiness help and hardcoded goblin wording in other factions.



Live browser checked fresh Strudel selection -> required naming screen -> blank error -> Willowbrook -> reload preserved name and guide at tutorial1. Main owner save stayed at tutorial12 with Tom, resources unchanged. Live village roads and centered navigation inspected; no browser errors. All eleven regression suites passed, including test-roads and test-village-naming. No repeat full manual campaign playthrough was necessary for this focused update.



Suggested next major feature (not implemented): village jobs and deliveries. Assign villagers to mines/workshops and let workers carry resources along the roads, with visible work/return/idle states. This would give the settlement and new paths a clearer gameplay purpose.



## Final verification record

- Engine regression passed: empty tutorial progression, economy, timers, combat and all five missions.
- Enemy variation passed: all four appearances, mixed missions, replay rotation and persisted visits.
- Sprite rendering passed: all seven sheets, sixteen frames, walk/attack/ready/death, facing and full-size previews.
- Civilian collision passed: head-on, six-way intersection, two-minute roaming, overlap recovery; crowded spacing exceeded0.44 tiles.
- Browser Army navigation opened a live roster/training screen.
- Fresh browser playthrough completed all five campaigns at100% destruction/three stars and all six quest claims; no runtime errors. See QA-VALIDATION.md and the exported completed QA save.
- Full-sized Giant deployment preview inspected.
- All five new battle tracks played with finite correct durations and no media errors; all paused afterwards. Town Theme RPG is wired and tested as the village-only soundtrack.
- Server sends content lengths and byte ranges for audio metadata and seeking.
- Owner localhost save exported through Settings to save-backups/localhost-village-2026-11-29.json, distinct from QA.
- Toasts capped at three; battle hover shows one nearest unit label.



---

# Embedded document: README.md

# Current update — settlement foundations (first third)

















The first redesign slice is implemented: citizens, cottages, assigned workers/builders, a Builders' Hut, protected Town Hall gold bank, and Town Hall upgrades expanding land and bank space together. The tutorial now has 27 steps. Existing villages migrate without losing buildings/resources; older unfinished tutorials backfill the new foundations.

















Read PHASE-1-HANDOFF.md and the top of context.md for exact implementation status, provisional balance and the next two slices. Current save key: emberfall-village-v3-settlement-v1, importing the old v3 key once without deleting it. Do not interpret the historical feature notes below as a claim that the new multiplayer/permanent-damage combat rules are implemented.

















# Emberfall















































































































































An original, single-player fantasy village strategy game, inspired by the base-building and raiding genre. Runs locally with no installation or build dependencies beyond Node.js.















































































































































## Play















































































































































From this directory, run `npm start` and open http://localhost:5173.















































































































































The server binds only to this computer. Stop it with Ctrl+C in its terminal.















































































































































## Included















































































































































New campaigns start in an empty clearing: zero buildings, troops, gold, elixir, and gems. Choose a guide, claim the explicitly introduced founders’ caravan, build all eight essential building types, learn resource production and collection, then pay for and train the full first army. The game preserves older saves under their original keys and uses a separate v3 campaign save.















































































































































- A seventeen-stage, action-gated tutorial with spotlight highlights and your choice of Elder Rowan, Tom Pearl, or Strudel.















































































































































- Eight building types, placement validation, moving, five upgrade levels, and real timed construction, two concurrent builders, animated scaffolds, timed upgrades, and gem-based completion shortcuts.















































































































































- Gold and elixir production, resource storage, automatic saves and up to one hour of offline production.















































































































































- Warriors, archers, giants, a training queue, and army capacity upgrades.















































































































































- Five campaign outposts with animated travel, paused scouting, explicit deployment preparation, live combat, and animated return home. Blue troops belong to your Ashwood army; red buildings, banners, footprints and health bars belong to the named enemy faction. Combat and the timer begin only on the first troop deployment. Enemy Raiders and Slingers patrol, chase and fight your troops, while your troops retaliate. Three-star clearance requires defeating every guard as well as destroying the buildings. A live combat feed identifies who hits whom.















































































































































- Six village quests with one-time rewards, experience, and village levels.















































































































































- Isometric terrain, original generated building art and advisor portrait, six unique sprite-animated villagers with dedicated standing poses and hard body collision, layered combat particles, smooth map zoom, matching SVG icons, and a procedural soundscape with optional music and woodland ambience.















































































































































## Controls















































































































































Click buildings to inspect, collect, move, or upgrade. Choose a building from the dock, inspect the actual building preview, and click an empty footprint to start construction. The building becomes functional when its scaffold animation finishes. Drag to pan, scroll to zoom, and press Escape to cancel or close a panel during free play. The initial tutorial requires the highlighted actions before opening the full village. In battle, select a troop and click the outer grass beyond the enemy base to deploy it. Deployed troops are consumed; troops kept in reserve remain in the village. Campaign rewards unlock the next outpost.















































































































































Progress is saved in this browser's localStorage. Settings includes a deliberate reset confirmation. This is a local single-player game; there are no accounts, multiplayer servers, in-app purchases, or online clans.















































































































































## Checks















































































































































`node test-game.mjs` checks production, collisions, the exact empty-to-complete seventeen-step tutorial, one-time caravan supplies, all eight construction lessons, earned gold/elixir thresholds, full army recruitment, battle readiness gating, paused scouting, first-deployment combat timing, save isolation, training, upgrades, rewards, and all five campaign missions.















































































































































## Original image assets















































































































































Created with the built-in imagegen tool. Final project assets are `assets/buildings.png`, `assets/advisor.png`, `assets/guides.png`, and `assets/environment.png`.















































































































































Building atlas prompt: A premium stylized fantasy strategy game transparent sprite sheet, four columns by two rows. Isometric 3D miniatures with consistent upper-left warm lighting and generous transparent margins. Top row: teal-roof medieval town hall, gold mine with timber supports and gold cart, violet elixir distillery with glass tanks and copper pipes, orange-roof military barracks. Bottom row: iron cannon on stone base, green-roof archer watchtower, gold-domed resource vault, stone defensive wall corner. Chunky readable silhouettes, detailed stone/wood/metal, small emerald grass diamond ground patches, no text, UI, grid, or watermark.















































































































































Advisor prompt: Friendly elderly female forest ranger and village architect, silver white braided hair, kind face, green eyes, green hood, teal leather medieval tunic with gold leaf clasp, holding a rolled map and gesturing with a welcoming confident smile. Waist-up premium stylized 3D fantasy portrait, painterly detailed finish, soft warm lighting, isolated on transparent background, no text, frame, or watermark.















































































































































Guide atlas prompt (built-in imagegen): Two isolated waist-up fantasy guide portraits in equal columns on a transparent sheet. Tom Pearl is a charismatic young male explorer with dark tousled hair, teal medieval coat, leather map harness, compass, and carpenter’s hammer. Strudel is a cheerful elderly gnome inventor with curled ginger moustache, brass goggles, russet apron, tools, pastry pocket, and a rolled blueprint. Consistent premium hand-painted stylized 3D characters with warm upper-left light, expressive eyes, and tactile teal, cream, and amber materials. No text or watermark.















































































































































Environment atlas prompt (built-in imagegen): Three isolated isometric fantasy miniatures in equal columns on a transparent sheet: layered fir tree, broad sage-green oak, and mossy slate boulders with ferns and wildflowers. Hand-painted stylized 3D game rendering, warm upper-left light, detailed bark and leaves, matching the building artwork. No ground square, text, grid, border, or watermark.















































































































































## HUD redesign reference















































































































































See [UI-RESEARCH.md](UI-RESEARCH.md) for the official Supercell interface references used for the corner-based Build/Battle layout. Resources sit at the top-right; Build opens a compact drawer; Battle is the bottom-left action. Building sprites use measured contact anchors from their alpha bounds to align the foundation, terrain and shadow.















































































































































## Latest additions















































































































































Army opens a live roster/training overview, with requirements, queued troops and capacity. Troops and enemies use generated walk/attack sprite sheets; deployment previews use actual full character size. Later campaigns mix and rotate goblin, human bandit, skeleton and orc appearances with named factions. Resource-meter icons use original painted gold, elixir and gemstone art; other controls retain the original vector set.















































































































































Settings includes Export village save. An exported copy of the owner's current localhost village is in save-backups/. The desktop archive includes Start Emberfall.cmd (requires Node.js), context.md and development-tests/.















































































































































Town Theme RPG by cynicmusic (CC0) is selected and wired as the looping village soundtrack. It starts after a user gesture, respects sound/music/volume controls, pauses when leaving for battle, and resumes only after returning to the village. The original five village choices remain in music-options/ for reference. Five separate CC0 battle candidates are in battle-music-options/; open http://localhost:5173/battle-music-options/listen.html to audition. The Final Battle by skrjablin (CC0) is selected for live combat. Both tracks are mutually exclusive; scouting and results stay quiet. Sources, licences and hashes are included in both folders.















































































































































## Combat movement and animation corrections















































































































































Combatants route around live building footprints with path waypoints and swept collision checks; Giants approach their preferred defenses around intervening buildings and attack from the target perimeter. Destroyed structures become passable. Scout patrols use fixed destinations and pauses. Sprite motion uses actual movement, speed/idle hysteresis, stable facing, and a bounded walk-frame clock; attack animation has its own timing. Border-connected pale matte is removed from the archer sheet without erasing the painted character.















































































































































The focused regression suites are listed in development-tests/README.md, including a real archer pixel fixture, patrol animation checks, combat navigation, UI locks and village-only music.















































































































































Audio effects now distinguish bow shots, melee hits, stones, cannon fire, falls, training, upgrades, panel actions, battle horns, victory/defeat and returning home. Combat effects have cooldowns; louder cues briefly duck the music. Run development-tests/test-scene-audio.mjs for music transitions and synthesis checks.





















































Building collection bubbles now use the same painted resource art as the HUD. Building turf edges blend into the meadow, and main headings/actions have lighter typography. The Final Battle is enabled during live combat with a normalized MP3 playback copy and clearer volume; Town Theme RPG plays only in the village. Original soundtrack downloads and licence records are preserved.



































## Paths and village names

















Painted paths automatically attach to buildings and reroute around new foundations and moved structures. New players name their village after guide selection; existing villages can rename in Settings. Bottom navigation has centered icon/text stacks and the village title uses lighter typography. See PATH-ASSETS.md for the generated texture prompt and routing behavior.























Tutorial UI cleanup: place the tutorial wall on any clear tile; guide cards sit above the actual build menu, action buttons have a full-width row, and staffing/mobile selection panels no longer squeeze their controls. See PHASE-1-HANDOFF.md and QA-VALIDATION.md for verification.




---

# Embedded document: UI-RESEARCH.md

# Interface reference

The redesign follows Supercell's published layout guidance: Battle at the bottom-left, Build at the bottom-right, resources and protection grouped at the top-right, and profile access at the top-left. The build menu opens over a live village and dismisses when the player selects the map.

Sources reviewed:

- [Supercell: We've revamped the Clash of Clans User Interface](https://supercell.com/en/games/clashofclans/blog/news/weve-revamped-the-clash-of-clans-user-interface/)
- [Official home village HUD image](https://clashofclans.inbox.supercell.com/lqe2co20rkhw/5isEdww9TZYgClyfbnrLdv/cb486532b84c6030adf7d23399e87cea/New_HUD.PNG)
- [Official Battle button image](https://clashofclans.inbox.supercell.com/lqe2co20rkhw/5EncozsZEJCDdBBKDM6LPK/9a18e38a3f0485ce8ca205e6caa5ccd1/Battle_Button_COC.png)
- [Official Build button image](https://clashofclans.inbox.supercell.com/lqe2co20rkhw/1okuBXqEbMXKYsVmroqYBq/97444b22c418dd452f71e30e552a0c0c/BUILD_BUTTON_COC.png)

Emberfall uses this hierarchy with its own name, original fantasy artwork, SVG icons, and game controls. The visual treatment uses bold outlined lettering, dark stone panels, beveled action buttons, colorful resource meters, and a compact building drawer.


---

# Embedded document: CHARACTER-ASSETS.md

# Villager animation assets


## Expanded villagers and standing poses

The village now contains six unique citizens, with no repeated walking variants: mason, forager, artisan, farmer, weaver, courier. `assets/characters/idle.png` contains dedicated front/back standing poses, selected whenever actual movement stops. The new walk sheets are `farmer.png`, `weaver.png`, `courier.png` in the same directory. Generated with the built-in imagegen tool.

### farmer

Production animation sprite sheet, FOUR columns FOUR rows equal cells, 16 full-body poses. Transparent alpha-zero background. a portly middle-aged male farmer, straw hat, thick brown moustache, red checked shirt, olive trousers, suspenders and brown boots. Polished painted 3D-style fantasy village game art, chunky charming proportions, elevated isometric camera30degrees, same character scale and outfit every cell. Rows1+2: eight sequential heel-to-toe walking poses facing DOWN RIGHT, row-major order, alternating leg steps and opposite arm swings, subtle torso counter-rotation. Rows3+4: same eight-phase walking cycle facing UP RIGHT, backvisible. All body parts contained within each cell, ample transparent padding, same foot baseline85% down each cell, centered torso. No text, no borders, no scenery, no ground plane or bakedshadow, no white matte. Sequential true leg/arm animation, not repeated identical pose.

### weaver

Production animation sprite sheet, FOUR columns FOUR rows equal cells, 16 full-body poses. Transparent alpha-zero background. a young dark-skinned female weaver, black curly hair in a high bun, turquoise blouse, saffron long skirt above leather boots, woven belt. Polished painted 3D-style fantasy village game art, chunky charming proportions, elevated isometric camera30degrees, same character scale and outfit every cell. Rows1+2: eight sequential heel-to-toe walking poses facing DOWN RIGHT, row-major order, alternating leg steps and opposite arm swings, subtle torso counter-rotation. Rows3+4: same eight-phase walking cycle facing UP RIGHT, backvisible. All body parts contained within each cell, ample transparent padding, same foot baseline85% down each cell, centered torso. No text, no borders, no scenery, no ground plane or bakedshadow, no white matte. Sequential true leg/arm animation, not repeated identical pose.

### courier

Production animation sprite sheet, FOUR columns FOUR rows equal cells, 16 full-body poses. Transparent alpha-zero background. a slim young male courier with freckles, short sandy hair under a burgundy cap, burgundy short jacket, blue trousers, leather boots and small satchel. Polished painted 3D-style fantasy village game art, chunky charming proportions, elevated isometric camera30degrees, same character scale and outfit every cell. Rows1+2: eight sequential heel-to-toe walking poses facing DOWN RIGHT, row-major order, alternating leg steps and opposite arm swings, subtle torso counter-rotation. Rows3+4: same eight-phase walking cycle facing UP RIGHT, backvisible. All body parts contained within each cell, ample transparent padding, same foot baseline85% down each cell, centered torso. No text, no borders, no scenery, no ground plane or bakedshadow, no white matte. Sequential true leg/arm animation, not repeated identical pose.

### villagerIdle

Game idle pose atlas. EXACTLY SIX columns and TWO rows, twelve full body cutouts, transparent alpha-zero background. Every character STANDING AT REST with BOTH feet planted side by side, straight weight-bearing legs, relaxed arms down, NO walking, NO raised knees or heels. Polished painted 3D-style fantasy village strategy game, charming chunky proportions, elevated30degree isometric orthographic view. Row1 face down-right front visible. Row2 same six characters face up-right back visible. Columns identities left to right: (1) sturdy warm brown skinned male mason, short black beard, rolled ivory sleeves, teal vest, leather belt, brown trousers and boots; (2) auburn braided female forager, green hood down, plum tunic, tan apron, brown boots; (3) elderly white-haired male artisan with white moustache, mustard shirt, navy waistcoat, dark brown trousers, leatherboots; (4) portly male farmer with strawhat, brown moustache, red checked shirt, olive trousers, suspenders, brownboots; (5) young darkskinned female weaver with blackcurlyhair highbun, turquoise blouse, saffron anklelength skirt above leatherboots, wovenbelt; (6) slim freckled male courier, sandyhair under burgundycap, burgundyjacket, bluetrousers, leatherboots, smallsatchel. Identical proportions scale camera andlight acrossallcells. Feetat85percentheight each cell, entirepersoncontained with15percentpadding. No words, gridlines, scenery, groundshadows or background matte. Purpose is neutral idle/rest sprites matching walking characters.


Created with the built-in imagegen tool. Files: `assets/characters/mason.png`, `forager.png`, `artisan.png`. Each sheet has 16 poses: eight front-diagonal walk frames and eight back-diagonal frames. Left directions mirror the right cycles. Walking frames are driven by distance travelled, with shared scale and torso/ground anchors. These are animated 2D sprites rendered in the isometric world.

## Generation prompts

### mason

Use case: stylized-concept. Production game animation sprite sheet. Exactly FOUR COLUMNS and FOUR ROWS equal rectangular cells, 16 full-body frames, transparent background. Character: a sturdy male village mason with warm brown skin, short black beard, rolled ivory sleeves, teal work vest, brown leather belt and work boots, empty hands. Original high quality painted 3D fantasy village strategy game art, charming slightly chunky proportions, detailed clothing, expressive face, realistic articulated knees, elbows, heel-to-toe steps. Isometric elevated camera 30 degrees. Consistent orthographic scale and lighting, no perspective change. Each cell contains SAME character entirely visible with 15% transparent padding; foot contact baseline exactly 85% down each cell, character horizontally centered. NO ground shadows, no ground plane, no text, no borders, no objects outside cells. Rows 1 and 2 are one EIGHT FRAME seamless WALK CYCLE facing diagonally DOWN RIGHT, shown in strict row-major order: left heel contact, left loading, left midstance with right passing, left toe off, right heel contact, right loading, right midstance with left passing, right toe off. Rows 3 and 4 repeat that same eight frame walk cycle facing diagonally UP RIGHT, back visible. Clear substantial alternating leg and opposite arm motion in each frame, feet planted and weight transferring, torso gentle counterrotation, head stable, no whole-character rotation between frames in same cycle. This must be a real sequential character animation sheet, not a grid of unrelated poses. Absolutely identical outfit and body design across all cells. Crisp alpha cutout, refined painterly finish matching an isometric medieval village.

### forager

Use case: stylized-concept. Production game animation sprite sheet. Exactly FOUR COLUMNS and FOUR ROWS equal rectangular cells, 16 full-body frames, transparent background. Character: a cheerful female village forager with auburn braided hair, green hood down, plum tunic, tan apron, brown boots, empty hands. Original high quality painted 3D fantasy village strategy game art, charming slightly chunky proportions, detailed clothing, expressive face, realistic articulated knees, elbows, heel-to-toe steps. Isometric elevated camera 30 degrees. Consistent orthographic scale and lighting, no perspective change. Each cell contains SAME character entirely visible with 15% transparent padding; foot contact baseline exactly 85% down each cell, character horizontally centered. NO ground shadows, no ground plane, no text, no borders, no objects outside cells. Rows 1 and 2 are one EIGHT FRAME seamless WALK CYCLE facing diagonally DOWN RIGHT, shown in strict row-major order: left heel contact, left loading, left midstance with right passing, left toe off, right heel contact, right loading, right midstance with left passing, right toe off. Rows 3 and 4 repeat that same eight frame walk cycle facing diagonally UP RIGHT, back visible. Clear substantial alternating leg and opposite arm motion in each frame, feet planted and weight transferring, torso gentle counterrotation, head stable, no whole-character rotation between frames in same cycle. This must be a real sequential character animation sheet, not a grid of unrelated poses. Absolutely identical outfit and body design across all cells. Crisp alpha cutout, refined painterly finish matching an isometric medieval village.

### artisan

Use case: stylized-concept. Production game animation sprite sheet. Exactly FOUR COLUMNS and FOUR ROWS equal rectangular cells, 16 full-body frames, transparent background. Character: an elderly male artisan with a white moustache, short white hair, mustard shirt, navy waistcoat, dark brown trousers, leather boots, empty hands. Original high quality painted 3D fantasy village strategy game art, charming slightly chunky proportions, detailed clothing, expressive face, realistic articulated knees, elbows, heel-to-toe steps. Isometric elevated camera 30 degrees. Consistent orthographic scale and lighting, no perspective change. Each cell contains SAME character entirely visible with 15% transparent padding; foot contact baseline exactly 85% down each cell, character horizontally centered. NO ground shadows, no ground plane, no text, no borders, no objects outside cells. Rows 1 and 2 are one EIGHT FRAME seamless WALK CYCLE facing diagonally DOWN RIGHT, shown in strict row-major order: left heel contact, left loading, left midstance with right passing, left toe off, right heel contact, right loading, right midstance with left passing, right toe off. Rows 3 and 4 repeat that same eight frame walk cycle facing diagonally UP RIGHT, back visible. Clear substantial alternating leg and opposite arm motion in each frame, feet planted and weight transferring, torso gentle counterrotation, head stable, no whole-character rotation between frames in same cycle. This must be a real sequential character animation sheet, not a grid of unrelated poses. Absolutely identical outfit and body design across all cells. Crisp alpha cutout, refined painterly finish matching an isometric medieval village.

## Transparency refinement

Forager and artisan used a background-extraction imagegen edit preserving the 4×4 layout, all poses and outfits, removing the pale backdrop to alpha zero. The renderer normalizes residual matte alpha during texture preparation.



---

# Embedded document: COMBAT-ASSETS.md

# Combat and resource art

Generated using the built-in imagegen tool. Active files: assets/combat/{warrior,archer,giant,goblin,bandit,skeleton,orc}.png, plus assets/resource-icons.png. Combat sheets use4 columns×4 rows: front walk, back walk, front attack, back attack. The resource atlas uses3 columns×1 row. Read the renderer rather than inferring a different frame layout.

## warrior

Production isometric fantasy strategy game ANIMATION SPRITE SHEET. EXACTLY FOUR COLUMNS and FOUR ROWS, 16 separate full-body poses, equal square cells, true alpha-zero transparent background. Character: an original heroic human swordsman in steel helmet with blue crest, blue scarf, steel breastplate over leather, boots, round blue shield in left hand and short steel sword in right. Premium painted 3D game rendering with chunky readable silhouette, detailed materials, upper-left warm light, elevated30degree camera, orthographic view. Identical character design, outfit, size and camera all16cells. Row1: FOUR frames of seamless walking cycle diagonally DOWN RIGHT, alternating heel contact and passing, arms counter-swing, weapon safely carried. Row2: same FOUR walking phases diagonally UP RIGHT with back visible. Row3: FOUR clear attack phases down-right: ready bothfeetplanted, windup, strike/release, recovery. Row4: same FOUR attack phases up-right backvisible. Archer attack drawbow/releasearrow; giant attack punch; others weaponstrike. Feet groundat85percentcellelevation, centeredtorso. All limbs and weapons fullycontained with15percenttransparentpadding insidecell. Crisp cutoutalpha, no white or gray matte, no scenery, no groundplane or bakedshadow, no text, no gridlines, no frames. Real articulated poses with limb changes, not duplicated standing figures.

## archer

Production isometric fantasy strategy game ANIMATION SPRITE SHEET. EXACTLY FOUR COLUMNS and FOUR ROWS, 16 separate full-body poses, equal square cells, true alpha-zero transparent background. Character: an original auburn-haired female archer in purple hood, green leather tunic, boots, wooden longbow and small quiver. Premium painted 3D game rendering with chunky readable silhouette, detailed materials, upper-left warm light, elevated30degree camera, orthographic view. Identical character design, outfit, size and camera all16cells. Row1: FOUR frames of seamless walking cycle diagonally DOWN RIGHT, alternating heel contact and passing, arms counter-swing, weapon safely carried. Row2: same FOUR walking phases diagonally UP RIGHT with back visible. Row3: FOUR clear attack phases down-right: ready bothfeetplanted, windup, strike/release, recovery. Row4: same FOUR attack phases up-right backvisible. Archer attack drawbow/releasearrow; giant attack punch; others weaponstrike. Feet groundat85percentcellelevation, centeredtorso. All limbs and weapons fullycontained with15percenttransparentpadding insidecell. Crisp cutoutalpha, no white or gray matte, no scenery, no groundplane or bakedshadow, no text, no gridlines, no frames. Real articulated poses with limb changes, not duplicated standing figures.

## giant

Production isometric fantasy strategy game ANIMATION SPRITE SHEET. EXACTLY FOUR COLUMNS and FOUR ROWS, 16 separate full-body poses, equal square cells, true alpha-zero transparent background. Character: an original towering muscular bald red-bearded giant, brown leather shoulder harness, heavy bracers, tan trousers, huge fists, no weapon. Premium painted 3D game rendering with chunky readable silhouette, detailed materials, upper-left warm light, elevated30degree camera, orthographic view. Identical character design, outfit, size and camera all16cells. Row1: FOUR frames of seamless walking cycle diagonally DOWN RIGHT, alternating heel contact and passing, arms counter-swing, weapon safely carried. Row2: same FOUR walking phases diagonally UP RIGHT with back visible. Row3: FOUR clear attack phases down-right: ready bothfeetplanted, windup, strike/release, recovery. Row4: same FOUR attack phases up-right backvisible. Archer attack drawbow/releasearrow; giant attack punch; others weaponstrike. Feet groundat85percentcellelevation, centeredtorso. All limbs and weapons fullycontained with15percenttransparentpadding insidecell. Crisp cutoutalpha, no white or gray matte, no scenery, no groundplane or bakedshadow, no text, no gridlines, no frames. Real articulated poses with limb changes, not duplicated standing figures.

## goblin

Production isometric fantasy strategy game ANIMATION SPRITE SHEET. EXACTLY FOUR COLUMNS and FOUR ROWS, 16 separate full-body poses, equal square cells, true alpha-zero transparent background. Character: a mischievous green-skinned goblin raider with pointed ears, rust leather armor, red neckband, curved short sword and tiny battered buckler. Premium painted 3D game rendering with chunky readable silhouette, detailed materials, upper-left warm light, elevated30degree camera, orthographic view. Identical character design, outfit, size and camera all16cells. Row1: FOUR frames of seamless walking cycle diagonally DOWN RIGHT, alternating heel contact and passing, arms counter-swing, weapon safely carried. Row2: same FOUR walking phases diagonally UP RIGHT with back visible. Row3: FOUR clear attack phases down-right: ready bothfeetplanted, windup, strike/release, recovery. Row4: same FOUR attack phases up-right backvisible. Archer attack drawbow/releasearrow; giant attack punch; others weaponstrike. Feet groundat85percentcellelevation, centeredtorso. All limbs and weapons fullycontained with15percenttransparentpadding insidecell. Crisp cutoutalpha, no white or gray matte, no scenery, no groundplane or bakedshadow, no text, no gridlines, no frames. Real articulated poses with limb changes, not duplicated standing figures.

## bandit

Production isometric fantasy strategy game ANIMATION SPRITE SHEET. EXACTLY FOUR COLUMNS and FOUR ROWS, 16 separate full-body poses, equal square cells, true alpha-zero transparent background. Character: a rugged human bandit in burgundy hood, black halfmask over lower face, dark quilted leather armor, brown boots, short sword and rough round wooden shield. Premium painted 3D game rendering with chunky readable silhouette, detailed materials, upper-left warm light, elevated30degree camera, orthographic view. Identical character design, outfit, size and camera all16cells. Row1: FOUR frames of seamless walking cycle diagonally DOWN RIGHT, alternating heel contact and passing, arms counter-swing, weapon safely carried. Row2: same FOUR walking phases diagonally UP RIGHT with back visible. Row3: FOUR clear attack phases down-right: ready bothfeetplanted, windup, strike/release, recovery. Row4: same FOUR attack phases up-right backvisible. Archer attack drawbow/releasearrow; giant attack punch; others weaponstrike. Feet groundat85percentcellelevation, centeredtorso. All limbs and weapons fullycontained with15percenttransparentpadding insidecell. Crisp cutoutalpha, no white or gray matte, no scenery, no groundplane or bakedshadow, no text, no gridlines, no frames. Real articulated poses with limb changes, not duplicated standing figures.

## skeleton

Production isometric fantasy strategy game ANIMATION SPRITE SHEET. EXACTLY FOUR COLUMNS and FOUR ROWS, 16 separate full-body poses, equal square cells, true alpha-zero transparent background. Character: a stylized fantasy skeleton soldier, ivory bones, battered iron helmet, tattered maroon tabard, rusty sword and round iron shield, playful game tone not horror. Premium painted 3D game rendering with chunky readable silhouette, detailed materials, upper-left warm light, elevated30degree camera, orthographic view. Identical character design, outfit, size and camera all16cells. Row1: FOUR frames of seamless walking cycle diagonally DOWN RIGHT, alternating heel contact and passing, arms counter-swing, weapon safely carried. Row2: same FOUR walking phases diagonally UP RIGHT with back visible. Row3: FOUR clear attack phases down-right: ready bothfeetplanted, windup, strike/release, recovery. Row4: same FOUR attack phases up-right backvisible. Archer attack drawbow/releasearrow; giant attack punch; others weaponstrike. Feet groundat85percentcellelevation, centeredtorso. All limbs and weapons fullycontained with15percenttransparentpadding insidecell. Crisp cutoutalpha, no white or gray matte, no scenery, no groundplane or bakedshadow, no text, no gridlines, no frames. Real articulated poses with limb changes, not duplicated standing figures.

## orc

Production isometric fantasy strategy game ANIMATION SPRITE SHEET. EXACTLY FOUR COLUMNS and FOUR ROWS, 16 separate full-body poses, equal square cells, true alpha-zero transparent background. Character: a bulky olive-skinned orc marauder, tusks, shaved head, dark iron shoulder armor, red cloth belt, big iron axe, brown boots. Premium painted 3D game rendering with chunky readable silhouette, detailed materials, upper-left warm light, elevated30degree camera, orthographic view. Identical character design, outfit, size and camera all16cells. Row1: FOUR frames of seamless walking cycle diagonally DOWN RIGHT, alternating heel contact and passing, arms counter-swing, weapon safely carried. Row2: same FOUR walking phases diagonally UP RIGHT with back visible. Row3: FOUR clear attack phases down-right: ready bothfeetplanted, windup, strike/release, recovery. Row4: same FOUR attack phases up-right backvisible. Archer attack drawbow/releasearrow; giant attack punch; others weaponstrike. Feet groundat85percentcellelevation, centeredtorso. All limbs and weapons fullycontained with15percenttransparentpadding insidecell. Crisp cutoutalpha, no white or gray matte, no scenery, no groundplane or bakedshadow, no text, no gridlines, no frames. Real articulated poses with limb changes, not duplicated standing figures.

## Resource meter icons

A single resource icon atlas for a polished fantasy village strategy game. EXACTLY THREE equal square cells in ONE horizontal ROW, transparent alpha-zero background. Left: small overflowing stack of warm golden coins with embossed sun insignia and bright polished rims. Center: glowing vivid purple elixir in a stout round glass flask with brass neck and cork, readable magical potion silhouette. Right: cluster of three faceted emerald-green gemstones, largest central diamond crystal, bright mint highlights. All three painted 3D collectible game inventory icons, rich dimensional materials, bold small-size readability, consistent upper-left lighting, centered in each cell with 20percent transparent padding, no text, no numbers, no frames, no scenery, no white matte. Original art matching warm medieval fantasy village.



---

# Embedded document: ICON-ASSETS.md

# Painted UI icons

















Generated with the built-in imagegen tool. The transparent atlas is saved at `assets/ui-icons.png` as a LEGACY unused design. The owner requested restoration of the original vector controls. Active resource-meter art is `assets/resource-icons.png`; its current prompt is in COMBAT-ASSETS.md. CSS preserves full icon bounds and adds padding within troop frames.

















## Generation prompt

















Use case: stylized-concept. Asset type: a single game UI icon atlas, square canvas divided into exactly 2 by 2 equal square cells. Transparent background throughout, no frames, no words or letters. Four separate polished hand-painted 3D fantasy strategy game icons, warm rich materials with bold readable silhouettes, designed for tiny 40px UI. Top left: friendly tough young male warrior portrait head and shoulders, steel helmet with blue crest, warm brown leather armor. Top right: confident female archer portrait head and shoulders, auburn hair, deep purple hood, small bow behind shoulder. Bottom left: friendly broad muscular giant portrait head and shoulders, bald, thick red beard, leather shoulder straps. Bottom right: two complete polished steel swords crossed diagonally with golden guards and brown grips, bright blue small shield behind them, battle emblem. Each icon must be entirely contained inside its own cell with at least 15 percent transparent padding on all sides; icons same visual size. Nothing extends into adjacent cells. Crisp edges, dimensional lighting from upper left, original charming fantasy game illustration. No backgrounds, no text, no UI panels, no cut off swords or heads.











---

# Embedded document: PATH-ASSETS.md

# Painted paths and settlement routing

`assets/village-path.png` was generated with the built-in imagegen tool on 29 November 2026 and copied into this project. Original generated output retained separately. No stock texture or third-party road asset is used.

Final generation prompt:

> Game texture asset, top-down orthographic view (not perspective), seamless repeating warm sandy-beige medieval village footpath surface. Hand-painted polished fantasy strategy game texture, softly rounded little worn limestone pebbles embedded in compacted earth, majority soft earth, subtle fine grain and sparse tiny stones, muted natural oat/tan colors, even soft daylight without directional cast shadows, restrained contrast. Fill entire square with uniform path ground texture edge to edge, seamless tile all sides. No grass, no objects, no border, no text, no scene, no roads layout, just the tileable material. Detail must read at very small scale on an isometric meadow.

`js/roads.js` builds a deterministic shared network rooted at the Town Hall. Every non-wall structure has an entrance at its footprint boundary. The planner avoids occupied tiles including walls and construction sites, chooses reachable entrances, and joins existing trunks. Layout signatures invalidate cached roads when a building is placed or moved. A completely sealed yard cannot connect across solid obstructions; it keeps a short doorstep where possible. Roads require no resource or manual-placement action.

`World.drawRoads()` projects the material onto the isometric ground plane with world-anchored texture coordinates and combined strokes, avoiding camera swimming and dark junction overlaps. The same planner handles enemy settlements, including fractional footprint coordinates.

Validation: `node development-tests/test-roads.mjs` covers connections, obstacle/construction rerouting, moved buildings, deterministic shared trunks, fractional lots and sealed yards. Village texture and connections were also inspected in the live browser.


---

# Embedded document: SETTLEMENT-ASSETS.md

# Cottage and Builders' Hut artwork

Generated with the built-in imagegen tool on 29 November 2026. Final project asset: `assets/settlement-buildings.png`, 1774×887, two equal 887-pixel cells: cottage left, Builders' Hut right. World frame extraction uses actual opaque bounds and ground contact; CSS build cards use the same two-cell atlas. Existing original building atlas remains unchanged.

Final generation prompt:

> Production game sprite atlas, exactly TWO separate fantasy isometric buildings side by side in two equal square cells of a wide horizontal 2:1 canvas. Transparent background. LEFT cell: a cozy medieval villager cottage, warm terracotta roof, stone lower walls, timber framing, little flower pot, welcoming front door facing lower right. RIGHT cell: builders' hut workshop, teal slate roof, timber shed stone foundation, hammer sign, neatly stacked planks, workbench and tools. Original high-quality polished painted 3D fantasy strategy game assets, crisp detailed grounded architecture, matching warm sunlit medieval mobile village game aesthetic. Same isometric view 30 degree ground diamond, same scale and baseline in both cells, each building wholly contained with generous transparent margin, each has a small irregular natural meadow grass and stone foundation (no large square block). Building occupies about 75% of each cell. No labels or text, no people, no scene or background, no cast floating shadows. Must clearly read cottage vs carpenter builders hut at small scale.

The first generation contained a noisy translucent backdrop. A built-in imagegen edit produced the clean final alpha asset with this prompt:

> Remove ALL background from this sprite atlas completely to true zero alpha transparent pixels. Keep exactly the same two buildings, their architecture and grass foundations, original size, placement, equal square cells and original colors unchanged. Remove the gray/white haze, noisy semi-transparent backdrop, center vertical divider, surrounding shadows and any rectangular cell background. Every pixel outside the two isolated grass/building silhouettes must have zero opacity, not gray or translucent white. Crisp natural antialiased edges. This is a production transparent sprite cutout atlas, not a picture on a white backdrop.

Final alpha range 0–255, corner pixel transparent. No blanket alpha threshold is applied to the final building paint. Lower green turf receives the established runtime terrain blending. Source generation outputs are retained under the Codex generated-images directory; the game references only its bundled project asset.


---

# Embedded document: assets/audio/README.md

# Battle soundtrack playback copy

`final-battle-game.mp3` is the normalized gameplay copy of **The Final Battle**, selected by the owner. Source: https://opengameart.org/content/the-final-battle — uploaded by skrjablin; embedded artist credit Lars Johan Martin Nilsson. Released under CC0. The original download and licence record remain in `battle-music-options/`.

Created from `02-the-final-battle.ogg` with FFmpeg `loudnorm=I=-16:TP=-1.5:LRA=11`, encoded using libmp3lame quality 2. Normalization makes the quiet introduction audible at the game's music level. No composition or arrangement edits.

Playback starts at live combat, after deployment of the first troop. Scouting, travel and results do not play it. Town Theme RPG remains the village-only soundtrack. Music settings and browser user-gesture requirements still apply.


---

# Embedded document: music-options/README.md

# Emberfall: five background-music options



**Selected and active: option 3, Town Theme RPG by cynicmusic.** It loops only while the player is in the village, starts after a user gesture, and respects the game sound/music toggles and master volume. It pauses on departure to battle and resumes after returning home. Existing procedural effects and woodland ambience remain available.



The original five village tracks remain below for reference and audition. Open `listen.html` or any MP3 directly. The next choice is a separate combat soundtrack: five CC0 options are in `../battle-music-options/`; none has been enabled for battle.



All five original source pages explicitly list **CC0** (public-domain dedication); this is stronger than merely “royalty-free.” Credit is not required by these CC0 listings, but the artists and source links are preserved below. Licence reference: https://creativecommons.org/publicdomain/zero/1.0/



Originally collected for Emberfall’s fantasy village/medieval atmosphere from creator descriptions and tags. Town Theme RPG has now been chosen; the other suggested moods are retained as reference. These are complete MP3 tracks; the full-track endings are not necessarily seamless loops. The two RandomMind source pages also offer purpose-built WAV loop versions if one is chosen for integration later.



## Options



### 1. Medieval: The Bard’s Tale



- File: `01-the-bards-tale.mp3`

- Artist: RandomMind

- Duration: 2:39 (158.589 seconds)

- Size: 3,810,344 bytes

- Suggested fit: Peaceful medieval folk; a strong village-building candidate.

- Licence: CC0 1.0 Universal; attribution optional.

- Primary source: https://opengameart.org/content/medieval-the-bards-tale

- Original audio URL: https://opengameart.org/sites/default/files/The_Bards_Tale.mp3

- Licence evidence: The creator labels this track CC0 and permits use in commercial projects.



### 2. Medieval: The Old Tower Inn



- File: `02-the-old-tower-inn.mp3`

- Artist: RandomMind

- Duration: 1:45 (105.482 seconds)

- Size: 2,535,801 bytes

- Suggested fit: Upbeat tavern/inn atmosphere; a livelier village candidate.

- Licence: CC0 1.0 Universal; attribution optional.

- Primary source: https://opengameart.org/content/medieval-the-old-tower-inn

- Original audio URL: https://opengameart.org/sites/default/files/The_Old_Tower_Inn.mp3

- Licence evidence: The creator labels it CC0 and states that the track can be used for any purpose.



### 3. Town Theme RPG — selected village soundtrack



- File: `03-town-theme-rpg.mp3`

- Artist: cynicmusic

- Duration: 1:37 (97.454 seconds)

- Size: 1,316,581 bytes

- Suggested fit: Calm fantasy town/home atmosphere; a gentle village candidate.

- Licence: CC0 1.0 Universal; attribution optional.

- Primary source: https://opengameart.org/content/town-theme-rpg

- Original audio URL: https://opengameart.org/sites/default/files/TownTheme.mp3

- Licence evidence: The artist’s OpenGameArt submission labels the music CC0.



### 4. Homestead



- File: `04-homestead.mp3`

- Artist: troubadour

- Duration: 2:27 (147.286 seconds)

- Size: 3,293,101 bytes

- Suggested fit: A fantasy homestead candidate from an eight-song soundtrack pack.

- Licence: CC0 1.0 Universal; attribution optional.

- Primary source: https://opengameart.org/content/fantasy-song-pack-volume-1

- Original audio URL: https://opengameart.org/sites/default/files/homestead.mp3

- Licence evidence: The source pack is labelled CC0. The author also states that credit and attribution are not required.



### 5. The Field Of Dreams



- File: `05-the-field-of-dreams.mp3`

- Artist: pauliuw

- Duration: 1:25 (84.637 seconds)

- Size: 3,385,581 bytes

- Suggested fit: Cinematic instrumental fantasy; an atmospheric exploration candidate.

- Licence: CC0 1.0 Universal; attribution optional.

- Primary source: https://opengameart.org/content/the-field-of-dreams

- Original audio URL: https://opengameart.org/sites/default/files/the_field_of_dreams.mp3

- Licence evidence: The artist’s submission labels this instrumental track CC0.



## Verification and provenance



Downloaded on 29 November 2026 from the creator-uploaded OpenGameArt audio links. All five files were verified as MPEG Layer III audio, stereo, 44.1 kHz. `tracks.json` records exact durations, byte sizes, source URLs and SHA-256 hashes. `licence-evidence/` retains the source-page HTML snapshots checked at download time. Audio is stored unchanged from the source downloads. Source licensing claims were checked directly; no account, purchase or subscription was used.



---

# Embedded document: battle-music-options/README.md

# Emberfall — five battle music options



Five distinct battle candidates, separate from the village soundtrack. **Selected and enabled: option2, The Final Battle by skrjablin, during live combat only.** Town Theme RPG remains the selected village-only song.



All five primary creator pages explicitly list **CC0**, the public-domain dedication. Attribution is not required by these listings, but the artists and original source URLs are retained. These are original downloaded files, not re-encoded copies. Licence: https://creativecommons.org/publicdomain/zero/1.0/



The creator descriptions identify these as orchestral, battle, medieval or fantasy/RPG music. They are intended as instrumental combat candidates. Listen before choosing: suggested moods are guidance, and full-track endings are not automatically seamless loops. Musical choir/pad instruments can appear in an orchestral arrangement; these options are not pop songs with sung lyrics.



Open [listen.html](listen.html) through the local game server to audition, then tell Codex the option number. The player pauses the other tracks automatically. Exact metadata and SHA256 hashes are in tracks.json; downloaded primary-source HTML is in licence-evidence/.



## 1. Battle Theme



- File: `01-battle-theme.mp3`

- Artist: Wolfgang_

- Duration: 1:56 (116.117 seconds)

- Size: 4,646,747 bytes

- Licence: CC0 1.0 Universal; attribution optional.

- Suggested fit: Tense orchestral battle theme; dramatic strings and a clear combat mood.

- Loop note: Not specifically advertised as a seamless loop.

- Primary source: https://opengameart.org/content/battle-theme-0

- Original audio URL: https://opengameart.org/sites/default/files/Battle.mp3

- SHA256: `dde7bd4f10bde031800ba8e22151fad591b7c13e1c9ae51920341b4e4ae37be5`



## 2. The Final Battle



- File: `02-the-final-battle.ogg`

- Artist: skrjablin

- Duration: 2:26 (145.824 seconds)

- Size: 2,822,466 bytes

- Licence: CC0 1.0 Universal; attribution optional.

- Suggested fit: Epic orchestral drama for a climactic raid or tougher stronghold.

- Loop note: Creator describes it as loopable with an audible pause.

- Primary source: https://opengameart.org/content/the-final-battle

- Original audio URL: https://opengameart.org/sites/default/files/the_final_battle.ogg

- SHA256: `401fa62b9ed9bb2eea5821bdbe245e3eb991a89ecd1509c3742f7b5393b0df1c`



## 3. Hope (Orchestral battle music)



- File: `03-hope.ogg`

- Artist: MintoDog

- Duration: 1:10 (69.821 seconds)

- Size: 2,192,846 bytes

- Licence: CC0 1.0 Universal; attribution optional.

- Suggested fit: Bright, energetic fantasy/RPG battle music at 165 BPM.

- Loop note: Creator explicitly describes it as loopable.

- Primary source: https://opengameart.org/content/hopeorchestral-battle-music

- Original audio URL: https://opengameart.org/sites/default/files/hope_orchestral_battle_music_bpm165_0.ogg

- SHA256: `1615903236286af59d14b4d71da3fc2518a3091ecdd8f162a50215b9b3d0f320`



## 4. War Theme — version 2



- File: `04-war-theme-v2.ogg`

- Artist: Spring Spring

- Duration: 4:44 (283.747 seconds)

- Size: 6,890,306 bytes

- Licence: CC0 1.0 Universal; attribution optional.

- Suggested fit: Orchestral military strategy atmosphere with drums, brass, strings and timpani.

- Loop note: Not specifically advertised as a seamless loop.

- Primary source: https://opengameart.org/content/war-theme

- Original audio URL: https://opengameart.org/sites/default/files/war%20theme%20ver%202_0.ogg

- SHA256: `1291731b7f99e58655954e5e6d1f256dc522601664bcd9c3d9d0d4618f020d3e`



## 5. Eye of the Storm



- File: `05-eye-of-the-storm.mp3`

- Artist: Indieteur

- Duration: 1:58 (117.981 seconds)

- Size: 3,777,653 bytes

- Licence: CC0 1.0 Universal; attribution optional.

- Suggested fit: Original orchestral warfare music described by its creator as suited to medieval games.

- Loop note: Not specifically advertised as a seamless loop.

- Primary source: https://opengameart.org/content/eye-of-the-storm-0

- Original audio URL: https://opengameart.org/sites/default/files/Eye%20of%20the%20Storm_1.mp3

- SHA256: `e7dff5f9d7d205237c6e767929230434666ea52e621f80038e9ea02dc5d6a629`



## Verification



Every file was identified with ffprobe and decoded end-to-end with ffmpeg without errors. No music was selected for combat or wired into gameplay.



---

# Embedded document: QA-VALIDATION.md





## Tutorial UI cleanup — 29 November 2026



Wall tutorial placement is free on any valid clear village tile. There is no recommended center wall tile or world-space spotlight while choosing its location. Construction still reserves the chosen footprint and highlights the actual job. Existing placed walls are not silently moved by this update.



Tutorial actions now occupy their own full-width row with generous padding, a 44–48px minimum target and separated progress. The guide portrait is hidden during assignment lessons so the working controls have room. Build-menu guide position is measured against the real dock rectangle rather than a fixed guessed offset; browser verification measured16px clearance. Redundant floating labels are hidden over build cards. Staffing guidance narrows or scrolls when necessary to avoid selected-building controls.



Narrow-screen selected-building panels now use one full-width column after their artwork is hidden, fixing descriptions being squeezed into the former65px art column. Verified at390×844: content width323px, no horizontal page overflow, guide and selected panel separate, Assign builder visible. Desktop builder action measured318×47.6px. Focused UI regressions and a wall-placement-guidance check passed. Owner save was preserved at25/27 with56gold435elixir and the13-troop army; no placement or progress change was performed on it. Temporary layout checks used a separate localhost. test save.



# First-third settlement update — 29 November 2026



Fourteen regression suites passed across this update, including the revised full tutorial/five-campaign simulation, staffing/banking/migration tests, actual new atlas/expanded-world tests and real-core UI tests. A stale pre-update naming-test fixture was updated to clear the new primary key before intentionally importing a legacy save. Existing UI training tests now include the assigned-worker requirement.



Browser checks: built Town Hall, cottage, hut and mine; assigned two builders and one miner through guided controls; production began after assignment. Separate QA bank deposited300, survived reload, withdrew300 and rejected999999. Owner resources remained656gold315elixir with seven buildings and Tom; onboarding moved to the new cottage lesson. No runtime errors reported. Dedicated save key prevents old tabs overwriting settlement bank/worker state. See PHASE-1-HANDOFF.md for exact scope and remaining work. This was targeted manual verification; all five current campaigns were rerun in simulation, not a new complete manual campaign run.



# Full-playthrough validation — 29 November 2026



The browser playthrough used the isolated `http://127.0.0.1:5173/` save. The owner's `http://localhost:5173/` village was preserved.



## Browser result



Started from the normal Reset progress confirmation in the disposable test village. Chose Tom Pearl, began with no resources/buildings/troops, claimed the introduced founders' caravan, and completed every timed foundation and collection lesson. Built Town Hall, Gold Mine, Elixir Well, Treasury, Barracks, Cannon, Archer Tower and Wall. Claimed expedition supplies and paid for the complete tutorial army. Waited for training, reviewed the village, scouted and won the first raid, and finished all seventeen tutorial stages.



Continued through the entire campaign using ordinary buttons, construction, collection, training, earned quest rewards and earned-gem shortcuts. No test cheats, injected resources, skipped tutorial steps or direct save-state edits were used. After the tutorial, added two Elixir Wells to support the economy. Later expeditions used10 Warriors,4 Archers and2 Giants. Also tested simultaneous construction, a real timed Town Hall upgrade, Treasury and Cannon upgrades, quest claims, gem completion, saving/reloading and live Army readiness.



| Mission | Result |

|---|---|

| Goblin Outpost | Victory,100% destruction,3 stars |

| Thornwood Camp | Victory,100% destruction,3 stars |

| Ironridge Fort | Victory,100% destruction,3 stars |

| Crimson Keep | Victory,100% destruction,3 stars |

| The Ashen Citadel | Victory,100% destruction,3 stars |



The final campaign screen exposed three earned stars on all five cards. The village goal counter was6/6 after claiming all rewards. Browser console error logs were empty. A real exported JSON snapshot is included as `save-backups/qa-complete-playthrough-2026-11-29.json`; it is clearly separate from the owner's backup.



## Movement and sprite checks



- All fighters now route around live building footprints with body clearance, cached A* paths and swept segment checks. Attack range is measured to the perimeter, and melee cannot pass through another live structure.

- Dedicated regression: Giant detoured around an intervening Town Hall and reached a Cannon. All five simulated missions checked every live fighter against every live building and won with three stars.

- Slow patrol animation ignores flickering intent flags. A20-second simulation produced41 walk-pose changes, one transition into walking and no noise-induced facing flips. Minimum slow-frame duration was approximately0.467s. Resting uses a planted ready pose; attacking retains responsive timing.

- Actual archer pixel regression found23,824 problematic pale matte pixels before cleanup and0 after cleanup, preserving100% of the measured opaque coloured paint. Archers were also checked during browser battles without the previous white halo.

- Civilian regression covered head-on passing, a six-way intersection, two-minute roaming and initial overlap recovery, with body spacing maintained.

- Off-map deployment was tested through the real canvas: reserves remained unchanged and the battle stayed paused with a clear error message.

- Deployment previews and clicks now share `game.deploymentValid` zone/clearance rules.



## Audio and interface checks



Town Theme RPG played in the village, paused in enemy scouting and stayed paused through battle, then resumed on returning home. Early tutorial Settings music controls were exercised. Tests cover user-gesture gating, music/sound mute, volume changes while away, and home resumption. The old procedural music notes are removed; effects and birds remain.



All five separate battle candidates were played through the local audition page. Each reported a finite correct duration and no media error. The owner later selected The Final Battle, now enabled during live combat only.



The Army roster was inspected at1280×720 and390×844. At390px the document width and scroll width both measured390px, with training buttons and expedition controls visible in the scrolling modal. Temporary viewport overrides were reset.



Additional audit fixes cover tutorial Settings controls, collecting replacement resources after tutorial defeat, live expedition-button updates when training finishes, and training-queue spotlight visibility.



## Automated checks



Run all nine commands in `development-tests/README.md`. Engine, civilian collision, enemy variation, sprite rendering, combat navigation, slow-patrol/real-pixel cleanup, village-only music and UI-flow suites passed.



This is validation of the implemented scenarios and identified regressions, not a claim that every possible future layout or browser is bug-free. The game remains a local single-player2D canvas game with painted directional animation sheets.





## Selected battle soundtrack follow-up



Browser-tested the actual music states after the selection: village=(Town Theme playing, Final Battle paused); scout=(both paused); live combat=(Town Theme paused, Final Battle playing with145.824s duration); results=(both paused); return home=(Town Theme playing, Final Battle paused). Both players reported no media errors and the console error log was empty. A deliberate one-troop retreat exercised the defeat cue in the isolated QA save only. The earlier complete-playthrough export remains intact. test-scene-audio.mjs additionally covers mute/volume, battle restart,24 distinct effect types and cooldowns with616 finite synthesis parameters.

# Village finish and soundtrack verification — 29 November 2026



Building collection bubbles now reuse the painted resource atlas in steel panels. Live village closeup inspected at increased zoom: architecture, flowers, foundation anchors and contact remain intact; green base edges are selectively toned/feathered into the surrounding meadow. All eight atlas cells covered, with zero changes to upper architecture or non-green pixels. Ground geometry and bubble positioning checked by the implementation agent.



Removed heavy text strokes from main headings/actions and used Nunito Sans at restrained weights. Refreshed both owner game tabs so they load the current audio implementation, preserving the owner's tutorial progress.



Live disposable-save combat verification: battle MP3 playback advanced from 0.195 to 3.864 seconds while village audio remained paused. Return home paused/reset battle audio and resumed village audio. No browser errors reported. Normalized playback copy and increased combat mix address the previously quiet song; strong-effect ducking is reduced during combat. All nine deterministic regression suites passed again, including five-mission simulation, navigation, animation, UI flows and scene audio. The previous full browser playthrough record below remains separate from this targeted check.





## Path and naming update — 29 November 2026



Inspected textured connected roads and vertically centered bottom navigation in the browser. Fresh disposable origin flow selected Strudel, required a village name, showed an inline error for an empty name, accepted Willowbrook and persisted it through reload at tutorial step1. Owner tutorial12/Tom save was preserved. Army active navigation state verified. No browser errors in targeted inspection. All eleven regression suites passed, including new road rerouting/obstacle cases and naming validation/migration/persistence tests. Focused audit also fixed stale Barracks help and faction wording. This update used targeted browser checks rather than repeating the previously completed full manual campaign run.



---

# Embedded document: development-tests/README.md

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



---

# Complete snapshot file manifest

Relative paths, byte counts and SHA256. context.md and SHA256SUMS.txt are excluded here to avoid self-reference; the checksum file covers context.md.

| Path | Bytes | SHA256 |
|---|---:|---|
| assets/advisor.png | 2248981 | 4a49c232b3016cd77a269af540c4fd5f6225b3a0255a407a9201f0857ce175da |
| assets/audio/final-battle-game.mp3 | 3577628 | e9a29cb749d5c7cffd6d4ddc135d5fc1706302aae961c9f79779d90e87a801a9 |
| assets/audio/README.md | 838 | 8d724fb767610a0e79c8ffeb4584437c78e9087d3347e9a703f3bd7197bb1bc4 |
| assets/buildings.png | 2053945 | cded6f67d63ce419a4d9df7c6f764343fa417ffa9603d0eaf9a86b0ff6d6f165 |
| assets/characters/artisan.png | 1241808 | dc700e1e2cbcc845f9d71cf5cc766d7fb241069b537f84546192c820e0f2c916 |
| assets/characters/courier.png | 1104494 | 981984fd6d6937d0a3ca374a38197414bf27700e544d9faa37ccdcfb6726a4de |
| assets/characters/farmer.png | 1564646 | 413b7e05b9e04a60aa0ce31f9f3647cf724442a724c55ed945ce30afd31d8684 |
| assets/characters/forager.png | 1381155 | 4c5113bc83f6fe6661113986485f5417fb5d360a93af16a632714f0ae3ba2160 |
| assets/characters/idle.png | 1619709 | dd496d67f434b348e8f877d7dc81bf02cd102f1f0ed75fcf9e098429c20f449b |
| assets/characters/mason.png | 1475499 | b33f8dec3354f7373d9122428015e9f86f6885b95eda3345a9387b6ff51076ae |
| assets/characters/weaver.png | 1130243 | e4812493baee294ee063ee0ac55f5c53e58c44ce2e1fffeab7f9ca315a5ec33b |
| assets/combat/archer.png | 2760623 | 331a013d816010943cbcab942cc710c3b336f01e372c480c665d32e3aff31a04 |
| assets/combat/bandit.png | 1754644 | ded5dffea288d4f3a439f534fc0de35091deb6a42ff02a86b27c8cae04cedd87 |
| assets/combat/giant.png | 1908149 | 7380c79ae188e817bb8b416be190eab968133a288cc4e3f2288c10804bce7a69 |
| assets/combat/goblin.png | 2067788 | e40671e4c36c26426a69598bbb41e352e75106c52d99c0cb7cdb4a527920f6f2 |
| assets/combat/orc.png | 1908231 | 06b7b86fbeb74825e0643028470545161d1484e05a2fdc9fbd533ed7931f0f27 |
| assets/combat/skeleton.png | 1932997 | ca287bac27c7a934d9d133ac41130d07b3c38aa4e78cbc46ebe5773435d8136e |
| assets/combat/warrior.png | 1529181 | beb6e93d9387c7e67e0d02ff0d7c7ec2cbce7c738658ef9c37b42fe365e24bb9 |
| assets/environment.png | 1743121 | ced9c301de31cbbf74cec1264f8d6583523b566c2deca022652765ce6da4d188 |
| assets/guides.png | 2483934 | f5cd18ef0fd923ca9691a6dcb5a1b7c6f48e06d852ad6ee941cdfa6ffc5e5286 |
| assets/resource-icons.png | 1478283 | a47e6ab85c606059b58a7baed50b93bb964a9a4cbdad7372d10dfb976eea75fa |
| assets/settlement-buildings.png | 2218340 | 92d83e025a3fea9ec419f571638ac0a4411c0c328981cfb75dd438de9773bcfe |
| assets/ui-icons.png | 1795992 | 06a8697d074bec2cf36b6956345c7eabf5d3d44a978e4f896a2c3bc50c49340b |
| assets/village-path.png | 2838905 | 260e5585441efdd4dde9b1bcbb316349d973a0de1e3ca9be5ea0445ee21889cb |
| battle-music-options/01-battle-theme.mp3 | 4646747 | dde7bd4f10bde031800ba8e22151fad591b7c13e1c9ae51920341b4e4ae37be5 |
| battle-music-options/02-the-final-battle.ogg | 2822466 | 401fa62b9ed9bb2eea5821bdbe245e3eb991a89ecd1509c3742f7b5393b0df1c |
| battle-music-options/03-hope.ogg | 2192846 | 1615903236286af59d14b4d71da3fc2518a3091ecdd8f162a50215b9b3d0f320 |
| battle-music-options/04-war-theme-v2.ogg | 6890306 | 1291731b7f99e58655954e5e6d1f256dc522601664bcd9c3d9d0d4618f020d3e |
| battle-music-options/05-eye-of-the-storm.mp3 | 3777653 | e7dff5f9d7d205237c6e767929230434666ea52e621f80038e9ea02dc5d6a629 |
| battle-music-options/licence-evidence/01-battle-theme-0-source.html | 35425 | b8137e607ccaeca26e18e8466782ede1b100ec6ea8b355be73525e5f5b60a403 |
| battle-music-options/licence-evidence/02-the-final-battle-source.html | 24234 | 6cabf7b7eb2410661ec6eb449bef831b628ac892969abba1f05851e493cbf413 |
| battle-music-options/licence-evidence/03-hopeorchestral-battle-music-source.html | 24106 | 3c7891b608824db8a7aa58b8cbcef73a4734d1dd4d281d24d71774d7e2e2fccf |
| battle-music-options/licence-evidence/04-war-theme-source.html | 25536 | 5465b98d3bc56bdf71b69fc83c3cdfbf048b780e6f79fe27f7eed6d8cea8ae8c |
| battle-music-options/licence-evidence/05-eye-of-the-storm-0-source.html | 28315 | 75ded8598dec27497b9a218790f04bf29a00806c3a2aea7b881fa70aff48efa4 |
| battle-music-options/listen.html | 4199 | 0253816a7d9429bc934074bafdeb1e813e1bfd3974370e019980ab3e1caf088a |
| battle-music-options/README.md | 4357 | 3423deda26881c09fc64fab4eec149fdfadbd9e5d8bd76c45b9743452920addc |
| battle-music-options/tracks.json | 4654 | 954b1c4e82a7deab95d8056602fed637a8bdbb9089206c280ed074a7f8889ebd |
| campaign.css | 10886 | b5a86859ac5847b5c2ca0d1056b4da991ee30bb4998a7e7b7ef7c14c5ee86b38 |
| CHARACTER-ASSETS.md | 10651 | 8c751c25df643e9bf967a90a5b4343f7bd11b2246a2173d2873d92d0092f9a2c |
| clash-ui.css | 58135 | af34d2c502e03af5c6456517d7c1ca7a863e9547f7172a8022dc11fd11f11e53 |
| COMBAT-ASSETS.md | 10707 | 6fd06ccbae308c5d020006d5f9883435ec1489ff78e3bf77d70dd44b15cd133c |
| development-tests/archer-pixel-metadata.json | 31 | 93441c0608de550269ebf6e886b2a1e2876fc3919f444dbbdca850ab1a31ba11 |
| development-tests/archer-pixels.rgba | 6289580 | 0623caa0246c31a6d47ab161620f7d74c934ac1d4d1c28e1eb10d27be6e105e4 |
| development-tests/README.md | 878 | f6534731a9a7a64de2e561b33f9394469eb4c39037c5a0e795bfac0edac90f57 |
| development-tests/test-combat-animation-stability.mjs | 3562 | 6c964411a26eff22570f9b272ee810b16f7a377d7351ceb744647d642221d71f |
| development-tests/test-combat-navigation.mjs | 3313 | 49adee71e2534a62e00478ce8112110f38a07d83c37d20df128c70dd030eb23a |
| development-tests/test-combat-sprites.mjs | 2718 | 7a948fb19ebf38cae476dd001b90109a165e875bf9c9599d9af9bdcf3d0b3b8d |
| development-tests/test-enemy-variety.mjs | 1788 | 3f4268d3cbdc29cf52d336471d03720daa94f853f458621a124d35eb8ffed2b5 |
| development-tests/test-roads.mjs | 2882 | 3887a42dd7143632c862314e3cf10d9ec87a0dad100187b1a13992983c70b8ce |
| development-tests/test-scene-audio.mjs | 3191 | 6b264122b6d17e10c2001e7599400cf69e0e74e79c1007dd7b87f0f2d725b1d7 |
| development-tests/test-settlement-ui.mjs | 1739 | 8fb9ff34a70f204f7e34b641018cbd12d314eac706f37eaff5cad24883d20819 |
| development-tests/test-settlement-world.mjs | 4075 | aad70ccecfe7656143565b8594b961076c5bbc18f2505d0d8fe810665b64d8cb |
| development-tests/test-settlement.mjs | 7089 | 2cdaab8dd530e528fcbef3bfc7073ad6ad9ec97446a3a79851a87156ae6d4169 |
| development-tests/test-ui-flows.mjs | 4819 | f8b60caaa316d4a5f1a69da6ff474bca8b469d3ee15a0a52161a3c69be8d0657 |
| development-tests/test-village-music.mjs | 1293 | 252c425cb4e846f8a64a6ffa1acff021a1032d9a516433af25198741a76ddf8e |
| development-tests/test-village-naming.mjs | 2042 | 0400aa9d61edc0feec4f7ec4bb89937197bcc2622910f2a7fb83b1be22e011e7 |
| development-tests/test-villager-collision.mjs | 2324 | 0033fd77ee5c4b195e6e0903d53155b1edd8dc4094514db67e16aaadf51d3160 |
| ICON-ASSETS.md | 1674 | d45332d62b08f267a58a01a227da07f5eb561f51f199737048a12072d5213fb2 |
| index.html | 4198 | 4e5ec86e636ada6187b1e2a40dffae3ec8d44d1eb2666ef0a9007051c5fc9534 |
| js/audio.js | 6838 | 60d1be600dbb675b0b0e4d3fae9ced641930244d85aa4ada825cb83c6fa56686 |
| js/characters.js | 3814 | c753631a1291f7e7f6d4897f5773c2cc9684940091aebf7b8d92f7700f862800 |
| js/combat-sprites.js | 9975 | df9a35c1a98580547d5de7cf74946e3c8af67037ec170f9fb6f62745292d5442 |
| js/game.js | 51111 | e81f5caf5b55476f61a759061856202a9907934d5e8ab0cf2608c77afd07c2d3 |
| js/ground-blend.js | 3641 | 4b68c11f00b17ae6025317d897b63db63559f28b1e540bb667f877a8e2cb6def |
| js/icons.js | 3258 | d03cf260c7fbc6de24514918f8c37f9810113f8d4419b0b11a8309aef9a529c8 |
| js/main.js | 63527 | 9f84ecc9fe6a0a8205e02a4831d3caa62e96a5497be5790340116625035e163d |
| js/placement-preview.js | 4421 | 3936e973290a9bc2a29a5a8335723545c13e783c26810c4a6d252e3e9d8f8f98 |
| js/roads.js | 6546 | 541719d73ee05066aba85a2a615e592abcee05f813f953d00720a7f24252a09d |
| js/world.js | 56383 | ec8e1cab430464b527f08cf79f28ddacd07b5055a78c23a227b9e7681ecae013 |
| launcher.cjs | 959 | 5ba6639a0542eb1ac45ced0b1de8350ab08b5150cdf85a4c871928ea5354f20d |
| music-options/01-the-bards-tale.mp3 | 3810344 | 6e93e8e8215bea17a209c321c182111058e024c53e3ad775ce1481ca1d1fcfc2 |
| music-options/02-the-old-tower-inn.mp3 | 2535801 | 3fe4070015b880b591c79a7fca31156a0083a8768d88a39da39ab6c54f2f014d |
| music-options/03-town-theme-rpg.mp3 | 1316581 | 2657861d5107d4a3c01ef81cb6a4d61ddd5e7a054b6da57e658373d79d0c3466 |
| music-options/04-homestead.mp3 | 3293101 | b6ce65fceb9373f32697ed27455ed995fa03a77649b04a6f3e86a0243d25d4b3 |
| music-options/05-the-field-of-dreams.mp3 | 3385581 | 103a7032a49be7e8399c5cb771f7759eac9ac1a0d2bf227f41fff42ad8d78194 |
| music-options/licence-evidence/01-the-bards-tale-source.html | 43013 | 9b8b18bf9c62fabc6027e212f6a1aeb5cedb0a00e72e3167b175a2d0dd9cde9b |
| music-options/licence-evidence/02-the-old-tower-inn-source.html | 50968 | 58f8b58b1f18af130758196a13341325df9513786519a19d9bfd997c371b1703 |
| music-options/licence-evidence/03-town-theme-rpg-source.html | 107405 | 1a363a3dd1945c1b133242889d0dd8fc0d37c3a39cb91c0a6cb20a09a4a9f9bb |
| music-options/licence-evidence/04-homestead-source.html | 26253 | bf85979e213e0e99a05fe64099566e622193fd2ed0b08a26e077c47cb0c9d8c5 |
| music-options/licence-evidence/05-the-field-of-dreams-source.html | 70347 | 927139ef5e5dc877c4b9fa817384e37eef77150e63bc9df24397befcb6c5c82c |
| music-options/listen.html | 4285 | fb671087b4d96abd9212068082a266529996795ee369b240a77b6e71783564f1 |
| music-options/README.md | 4598 | 2a59a8b4e549cd507a06028b474b7ecb7dd9ba2c5ba7145e8bf1436150c55ef2 |
| music-options/tracks.json | 4193 | bb068d125aa06af14a9b20753749a5dd676de566bd42445ab1a0194fa0198df9 |
| package.json | 172 | a017f285d007c029254ff848c1ce6599bb6a81716442ac03f62f9cace2722ef7 |
| PATH-ASSETS.md | 2024 | c06ae2f926459586ecb363106c6cbb18e25e3b57d7684293d7a3a54e7e736732 |
| PHASE-1-HANDOFF.md | 15821 | aa865f1db6924f2d121225fbc7b1934cbd62d87c13eefc2222886b72b721d5e3 |
| polish.css | 18583 | 93295350fe16edf366069dd2134c68d67c1a8478d22f3a46b98b338828d54d21 |
| QA-VALIDATION.md | 10238 | 4713bdd1d979250cfba52a1dae874258bd4fc6ead6411764f3d594b334558fe7 |
| README.md | 15308 | 942950f66c8126735bc15297dd36a0bf0f1eeec2bed2b52ed7825b86644496ce |
| save-backups/localhost-village-2026-11-29.json | 2733 | 731f393160d89e8450d91050317e258c42331e1a9ed719d93baf4ce9768037ce |
| save-backups/qa-complete-playthrough-2026-11-29.json | 3933 | a733d4b0bc8c841a505f83df204fa511684761d142cf6f49d0283ba211d9b983 |
| server.cjs | 1863 | 97b821593f27987f89562213cc6de963ecbb8bbf1ddb2da9ff2de2549f13a0c8 |
| SETTLEMENT-ASSETS.md | 2609 | 9498f429594e7a983cc7b4d15e3d9635d00fec675bab2f5b8e0506a524be177b |
| Start Emberfall.cmd | 64 | 87613f32b3eff25476fed510b4a2b7717614b8b143070b14b3f41fd71eedb5ed |
| styles.css | 28349 | 648df3d472276c8cc8fbf61851117762849ff3398d8789ffbde5202c6645e78a |
| test-game.mjs | 12451 | 31c9303f324641a27efdad5f20afe0d38be6af1095f99c31a96b81d090ff847a |
| UI-RESEARCH.md | 1246 | 9ef5f516d61a10e3a7e45c004995ce9cb490cbe5160636abc38c8d466f1948f7 |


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
