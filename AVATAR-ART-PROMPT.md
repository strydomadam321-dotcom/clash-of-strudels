Make 10 profile icons for Clash of Strudels, the game in C:\Users\Astry\OneDrive\Desktop\emberfall (read AGENTS.md first; that folder is the only one to edit).

Use your built-in image generation, one image per icon, with a transparent background.

STYLE (all ten must look like one set)
- Match assets/logo.png: painted, glossy fantasy game art, a thick bevelled gold shield frame, dark slate stone inside, warm baked-pastry golds, rich reds, soft light from the upper left.
- Also match the in-game art (assets/buildings.png, assets/guide-o-algo.png) so they feel like part of this village builder and raider.
- Same shield shape, frame thickness, size, centring and lighting in every icon. Only the emblem inside (and a small accent colour on the banner or inner stone) changes.
- One bold emblem per shield that is still readable at 48 pixels. No text, letters, numbers, watermarks or background scenery.
- Do not copy art, characters or logos from any other game.

THE TEN EMBLEMS
1. A strudel-crusted watchtower with a red pennant
2. A warrior's helmet with a pastry-braid crest
3. An archer's bow with a cinnamon-stick arrow
4. A giant's fist holding a wooden rolling pin
5. Two crossed baker's peels over a glowing brick oven
6. A golden apple with a small crown
7. A fierce boar head (a camp raider's trophy)
8. A purple elixir flask with rising bubbles
9. A pile of gold coins around a strudel slice
10. A friendly little dragon curled around a strudel, breathing a puff of flame

FILES (exact names, the game already looks for them)
assets/avatars/avatar-01.png ... assets/avatars/avatar-10.png, numbered in the order above.
Each 512 x 512 PNG with real transparency outside the shield, the shield filling about 92% of the canvas.

DO NOT change any game code, saves or other art. The picker is already built: it deals each player a random icon and lets them cycle through them in the Profile menu.

AFTERWARDS
Check all ten side by side at 512 px and 48 px and redo any that do not match. Save the exact prompts you used in AVATAR-ART.md, add a short dated note to AGENTS.md, PHASE-1-HANDOFF.md and context.md, add the new files to SHA256SUMS.txt, then commit and push to main (do not commit secrets).
