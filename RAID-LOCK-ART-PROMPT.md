Make the chains-and-lock sprite sheet for the "Raid players" button in Clash of Strudels, the game in C:\Users\Astry\OneDrive\Desktop\emberfall (read AGENTS.md first; that folder is the only one to edit).

Use your built-in image generation with a transparent background.

WHAT IT IS
An overlay that sits on top of a gold-orange button (look at the "To battle" button in the running game; the raid button is the same size, about 132 x 94, so wider than it is tall). While player raids are locked it shows two heavy chains crossed diagonally over the button with a padlock where they cross. When the player wins the last practice raid, the chains snap and the lock falls off.

STYLE
Match assets/logo.png and the shields in assets/avatars: painted, glossy fantasy game art, dark forged iron chains with bright edge highlights, a chunky gold-and-iron padlock with a keyhole, soft light from the upper left. No text, no button, no background, no ground shadow. Only chains, lock and a few small broken links and sparks.

ONE FILE: assets/raid-lock.png
A sprite sheet of 8 frames, 4 columns x 2 rows, read left to right then top to bottom. Every cell is the same SQUARE size (512 x 512, so the sheet is 2048 x 1024), real transparency, nothing crossing a cell edge.

Inside every cell the button would cover a centred rectangle 340 wide x 242 tall (from x 86 to 426, y 135 to 377). The chains run corner to corner across that rectangle, overshooting each corner very slightly. The padlock is centred in the cell and about 120 wide. Chains and lock must stay readable when the whole cell is shown only 200 pixels wide.

FRAMES
1. Locked and still (this frame is shown the whole time raids are locked, so it must look finished)
2. Lock jolts and tilts, chains pulled taut
3. A crack with a bright flash where the chains cross, first link splitting
4. Both chains snap in the middle, sparks and broken links
5. The four chain halves swing outwards, the lock opens its shackle and drops a little
6. Chain halves flying toward the corners, lock falling below the button rectangle, tumbling
7. Only small pieces near the cell edges and the bottom, fading
8. A few faint last fragments and sparks (almost empty)

Keep the same camera, scale, lighting and centre in every frame.

DO NOT change game code, saves or other art. The button already looks for this file and falls back to simple drawn chains until it exists.

AFTERWARDS
Check all 8 cells side by side and at 200 px each, redo any that do not match, save the exact prompt you used in RAID-LOCK-ART.md, add a short dated note to AGENTS.md, PHASE-1-HANDOFF.md and context.md, add the new files to SHA256SUMS.txt, then commit and push to main (do not commit secrets).
