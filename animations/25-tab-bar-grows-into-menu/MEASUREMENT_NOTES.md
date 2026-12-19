# TAB-03 Tab Bar · Grows Into Menu: measurement notes

Source: Video by arshan.adili, nav #3. Phone clip about 6.18 s to about 7.8 s (scene slides in 6.18-6.30 s, ignored). Phone screen 346 px wide, 1 px = 1.127 dp. Frames at 60 fps. The panel was tracked by a colour mask (bounding box per frame).

## Static sizes (px -> dp)
| part | px | dp used |
|---|---|---|
| bar width x height | 297 x 56 (x 38-335) | 335 x 62 (inset 28) |
| bar bottom to screen bottom | about 22 | 25 |
| panel width x height | 320 x 373 (x 26-346) | 360 x 420 (inset 16) |
| corner radius (bar and panel) | about 27 | about 30, unchanged |
| action button | 40 to 44 | 45 closed, 49 open (x1.1) |

## Timeline (t0 = 6.404 s from the fit)
- Top edge (px, y): 684 rest; 681 (6.417), 673, 660, 644, 622, 600, 578, 554, 530 ... 398 (6.667), 375 (6.70), 353 (6.75), 342 (6.80), **340 peak (6.83-6.87)**, 343 (6.90), 354 (7.0), 362 (7.08), 368 (7.2) rest. Overshoot 28 px of 316 = 9%, peak at about 440 ms, settled about 800 ms.
- Left/right edges move with the same progress: 38 to 26 and 335 to 346 (about 1 px overshoot).
- Tab icons fade 6.43 to 6.53 s (brightness 232 to 54), linear.
- Page brightness 220 to 157 (dim about 28%) follows the same progress (0.40 at 6.53 s, 0.79 at 6.63 s, 0.96 at 6.70 s). Blur: texture is lost within 4 frames; radius not readable (compression); about 6 dp guessed.
- Action button: two stacked layers in the clip (pale one rotating plus to cross 6.45-6.52 s, solid one starting as plus at 6.57 s and rotating to cross by 6.70 s). Modelled as one button, 45 deg late.
- Menu rows (text brightness relative to the panel top): row 1 starts 6.65-6.70 s, row 2 starts 4 frames later, row 3 4 frames later, row 4 4 to 5 frames later: stagger 67 ms; each fades about 2 to 4 frames. Section label visible from about 6.60 s.

## Fit
Spring on top edge (684 minus D times step, D = 318): grid search gives d = 0.625, k = 85.6 (w = 9.25 rad/s), start 6.404 s, RMS 0.75 px, max 2.4 px over 89 frames. Peak time and overshoot both match.

## Confidence
Geometry and spring: medium-high. Row timing: medium. Blur radius and button glyph detail: low. Close: not in clip.

## Not determined
Reverse motion and close trigger; drag-to-close; row fade length; whether rows scale; blur radius.

## Test
Preview built in a throwaway repo copy (python3 tools/build.py ok). Playwright: tap button opens (height trace 66, 141, 248, 321, 425, 445, 448 ... 420 dp: overshoot then settle), tap outside closes, toggle button opens; no console errors; screenshot shows blurred dimmed page, panel, rows, cross button. Expo typecheck clean (npx tsc --noEmit in the copy). Kotlin not compiled (no toolchain).
