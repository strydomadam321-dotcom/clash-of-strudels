I have attached a screenshot of the current "Raid players" button in Clash of Strudels, the game in C:\Users\Astry\OneDrive\Desktop\emberfall (read AGENTS.md first; that folder is the only one to edit).

Look at the attached image and make the chains-and-lock art to fit THAT button: its shape, size, rounded corners, border and lighting. While player raids are locked, two heavy chains are crossed diagonally over the button with a padlock where they cross. When the player wins the last practice raid, the chains snap and the lock falls off. You make both the locked image and the breaking sprites.

Use your built-in image generation with a transparent background.

STYLE
Match the attached button, assets/logo.png and the shields in assets/avatars: painted, glossy fantasy game art, dark forged iron chains with bright edge highlights, a chunky gold-and-iron padlock with a keyhole, soft light from the upper left. No text, no button, no background, no ground shadow. Only the chains, the lock and a few small broken links and sparks. Do not paint the button from the screenshot into the art; it is only your reference for fit.

ONE FILE: assets/raid-lock.png
A sprite sheet of 8 frames, 4 columns x 2 rows, read left to right then top to bottom. Every cell is the same SQUARE size (512 x 512, so the sheet is 2048 x 1024), real transparency, nothing crossing a cell edge.

Inside every cell the button covers a centred rectangle 340 wide x 242 tall (from x 86 to 426, y 135 to 377). Check this proportion against the attached screenshot and tell me if it differs. The chains run corner to corner across that rectangle, overshooting each corner very slightly. The padlock is centred in the cell and about 120 wide. Chains and lock must stay readable when the whole cell is shown only 200 pixels wide.

FRAMES
1. The locked image: chains and padlock still and complete. This frame is shown the whole time raids are locked, so it must look finished.
2. Lock jolts and tilts, chains pulled taut
3. A crack with a bright flash where the chains cross, first link splitting
4. Both chains snap in the middle, sparks and broken links
5. The four chain halves swing outwards, the lock opens its shackle and drops a little
6. Chain halves flying toward the corners, lock falling below the button rectangle, tumbling
7. Only small pieces near the cell edges and the bottom, fading
8. A few faint last fragments and sparks (almost empty)

Keep the same camera, scale, lighting and centre in every frame.

DO NOT change game code or saves. The game already looks for assets/raid-lock.png and plays the frames; until the file exists the button has no overlay.

AFTERWARDS
Check all 8 cells side by side and at 200 px each, and lay frame 1 over your reference to confirm it fits. Redo any that do not match. Save the exact prompt you used in RAID-LOCK-ART.md, add a short dated note to AGENTS.md, PHASE-1-HANDOFF.md and context.md, add the new files to SHA256SUMS.txt, then commit and push to main (do not commit secrets).
