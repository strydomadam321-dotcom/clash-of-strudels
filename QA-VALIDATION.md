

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
