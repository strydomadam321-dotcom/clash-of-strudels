# Raid lock artwork — 2 December 2026

Deliverable: assets/raid-lock.png, exactly2048×1024 RGBA,4×2cells, eight512×512frames. Created using built-in ImageGen, transparent_background:true for both calls. No game code, existing art or owner saves changed.

## Fit and references

Screenshot168×123; actual button body132×94 at x14..146,y12..106, excluding shadow. Current desktop .dock-action independently specifies132×94. Ratio1.40426 versus340/242=1.40496 differs by only0.05%. The first rough estimate included the shadow and was corrected. Requested invisible button rectangle remainsx86..426,y135..377. Frame1 was composited over the actual screenshot at that rectangle and reviewed again at native resolution. Whole lock silhouette is approximately130pxwide, centered near256,256.

Initial references in order:
1. C:/Users/Astry/AppData/Local/Temp/codex-clipboard-2bf474ac-5de8-402d-ace2-bc140c89f93f.png
2. C:/Users/Astry/OneDrive/Desktop/emberfall/assets/logo.png
3. C:/Users/Astry/OneDrive/Desktop/emberfall/assets/avatars/avatar-02.png

## Exact initial prompt

```text
Create a production animation SPRITE SHEET for a fantasy game UI unlock effect, transparent PNG, EXACT 2048x1024 canvas, EXACTLY 4 columns x2 rows of identical512x512 square cells,8 frames ordered left-to-right then top-to-bottom. Reference1 is the SMALL BROWN RAID BUTTON screenshot: use only its rounded rectangular shape/proportions and warm upper-left lighting to plan the chain fit. Do NOT paint or reproduce the button, text, trophy, scenery or any background. Reference2 logo and reference3 avatar provide glossy painted fantasy material style. Only two crossed dark forged-iron chains, one chunky gold-and-iron padlock, and breaking fragments/sparks. No other objects, no letters or numbers, no ground or ground shadow. True alpha transparency outside metal and sparks.
CRITICAL FIXED REGISTRATION IN EACH512pxCELL: imagine an invisible centered rounded rectangle x86..426,y135..377 (340x242). In frames1-3 TWO chains run exactly diagonal corner-to-corner over this invisible rectangle, from approx(78,127) to(434,385) and from(434,127) to(78,385). This makes a wide shallow X, NOT a square X: total X width356, height258. Consistent heavy oval interlocking metal links, about28px thick, bright silver edge highlights, dark iron centers, no spindly wire. Central padlock centered(256,256), approx120px wide, chunky golden brass face with forged iron border and dark keyhole, including thick iron U-shaped shackle. Metal modeled in dimensional hand-painted glossy fantasy game art matching the logo. Soft illumination upper-left. Lock stays same size in all frames, one lock only. No button or plate or shield behind it. Chain ends rest just beyond the four corners, no big loops. Keep every pixel inside its OWN cell with at least12px transparent gutter.
FRAME1(top-left): finished still locked image, two complete taut crossed chains, centered upright closed padlock, no sparks, no motion trails; this frame remains on screen until unlocked.
FRAME2(top second): same exact chain endpoints, chain alignment and scale, lock jolts about8 degrees, taut tension. No resizing or camera change.
FRAME3(top third): tiny intense warm flash at crossing, first central link cracks, lock tilts; keep corner positions stable.
FRAME4(top fourth): BOTH diagonal chains snap at middle; four separate chain arms recoil a little away from center, small bright sparks and two broken links, padlock begins release. No complete chains crossing middle anymore.
FRAME5(bottom first): four chain halves swing outward, central gap increases; SAME lock shackle visibly opens and drops slightly to center(264,309).
FRAME6(bottom second): four chain halves fly toward their respective corners, central area EMPTY; SAME opened lock tumbles below invisible button rectangle, centered approx(280,425), uncut fully inside cell.
FRAME7(bottom third): only a few short chain ends/loose links near outer corners and bottom, very faint, central area EMPTY, falling lock is gone. Much LESS metal than prior frame.
FRAME8(bottom fourth): almost entirely transparent, only2-4 tiny faint final fragments and sparks near outer edges or bottom, central area EMPTY. Nothing crosses or touches any cell edge. Continuity matters: one chain/lock design, same camera, fixed scale, no framing drift. No labels, no grid, no backgrounds. This is an original game effect, not another game's art.
```

Result: C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-5b3d2080-eb5f-4c33-8bbd-3f49fc27f7c3.png. Retained as assets/source-archive/2026-12-02-raid-lock/generated-sheet.png. Rejected as final because the screenshot overlay showed excessive scale and low lock placement.

## Exact refinement prompt

```text
Refine this SAME eight-frame transparent sprite sheet; preserve its high quality iron/gold design, lighting, link construction and break progression. Output EXACT2048x1024, four columns two rows,512px square cells. REPAIR REGISTRATION AND SIZE. In frame1 the current whole chains-and-lock effect is too large and the lock too LOW. In every cell the invisible underlying button rectangle is x86..426,y135..377. Make the four closed-chain end centers in frame1 EXACTLY(83,132),(429,132),(83,380),(429,380), with only about12px thickness outside those positions. Both diagonal chains cross at(256,256). Make the entire closed padlock silhouette (including shackle) exactly120px wide and approximately160px high; its full silhouette is centered at(256,256), top176,bottom336,left196,right316. The padlock BODY is therefore ABOVE where it sits in the source image. This is IMPORTANT: do not let the large lock hang down to y385 in frame1 like the current version. Keep this same fixed120px lock width across all frames, no scaling between frames. Upper chain branches must meet crossing naturally behind padlock. Chains are heavy oval forged iron links about26-30px thick, smaller than the source's chunky48px links. This gives breathing room and a polished fit on a132x94 game button. No button drawn in any frame; fully transparent outside metal and sparks.
Frames1-8 remain same ORDER: frame1 static fully locked with two complete X chains; frame2 only slight jolt/tilt with same corners; frame3 first split flash at crossing; frame4 BOTH chains snapped in middle, four chain halves recoiling, lock detaching; frame5 four chain halves swing farther out, padlock shackle OPEN, same lock center descends to(260,315); frame6 chain halves flying out toward four corners, center EMPTY, same lock OPEN and tumbling center(280,425) fully contained; frame7 only sparse fading pieces near edges/bottom, no lock; frame8 just2-4 very faint small fragments almost invisible, no lock. All pixels inside their cell with minimum12px edge margin, no overlap between cells. Frame3 flash small; no large opaque glow. Decrease opacity of final fragments in frames7/8. Real alpha, no shadows on any background, no grid, no letters/text/numbers. No scenery, no underlying shield/button. Same glossy painted fantasy game style and upper-left lighting. Preserve design continuity and change only sizing, fit and the mentioned corrections.
```

Reference/edit target: C:/Users/Astry/OneDrive/Desktop/emberfall/assets/source-archive/2026-12-02-raid-lock/generated-sheet.png.
Selected output: C:/Users/Astry/.codex/generated_images/01a22248-0c56-7d82-a1e6-212f1a3fa23e/exec-fd7d0dba-4bdb-4bbb-a838-3b4a3d513d39.png,1774×887 RGBA. Unmodified archive copy: assets/source-archive/2026-12-02-raid-lock/refined-sheet.png. Both Codex originals remain in place.

## Export and frame continuity

Reproducible export.py is in that local archive. Resize the whole sheet to2048×1024 with Lanczos; clear alpha below16 to discard near-invisible generated matte while preserving stronger antialiasing/glow. Split equal512pxcells. Apply the SAME registration to every cell: x'=256+.90*(x-256), y'=256+.98*(y-256)-28. No per-frame trimming/recentering. This fits the chains and raises the lock. Final fragment frames7/8 multiply generated alpha by.45/.20. Composite on a transparent RGBA atlas. All visible art comes from ImageGen; postprocessing packages/registers/fades it.

Order:1locked;2jolt;3crack/flash;4both chains snapped;5open/drop;6tumble below the button with departing ends;7fading fragments;8almost empty. Existing130msplayback unchanged. Frame1 total alpha bounds85,113..428,386. Final alpha maxima112/33. All cells have12pxcompletely transparent borders.

## Validation and local review artifacts

Reviewed all eight side by side at512px and200px, and frame1 over the actual screenshot. No button, text, scenery, labels or baked ground shadow in the delivered atlas. Export assertions check exact size/RGBA,8unique cells,12pxclear gutters and decreasing final fragment opacity.

Archive contains button-reference.png, export.py, export-manifest.json, review-512.png, review-200.png, frame-01-over-reference.png, reference-native-overlay.png and unlock-preview.gif alongside the two generated sheets. Existing source-archive Git-ignore policy is preserved; only production PNG and requested docs/checksums are committed.

Live muted127.0.0.1:5180: existing locked button displayed frame1 in a199.3125pxsquareoverlay and correctly reported4of5practicewins. The existing $sudo unlock-raids command ONLY in the disposable village triggered the remaining seven frame positions and then hid the overlay. Returned from the temporary account gate to the unchained Other villages button. No console errors. This checks art/trigger playback, not a replay of the final practice battle.

All55 current automated test suites passed. No secrets were read, hashed or staged. SHA256SUMS.txt covers the new atlas, this prompt record and updated handoff notes.

