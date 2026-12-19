# TAB-02 Tab Bar · Floating Pill: measurement notes

Source: Video by arshan.adili, nav #2 "Floating pill" (highlight on in the list). Phone clip about 5.05 s to about 6.18 s (cut to nav #3 at about 6.18 s). Phone screen = 346 px wide in the 1080x1920 frame (crop box x 355, y 620, 372x780 includes the bezel), so 1 px = 1.127 dp. Frames read at 60 fps (16.7 ms).

Two taps are shown: Home to Library (touch dot on the bar 5.23-5.55 s) and Library to Search (touch dot 5.77-6.05 s). The touch dot is a recording overlay, ignored. The first frames (5.05-5.25 s) show the bar coming in with the clip cut, ignored.

## Static sizes (px in video -> dp)
| part | px | dp used |
|---|---|---|
| pill width x height | 273 x 62 | 308 x 70 |
| pill left / right inset (to screen edge) | 38 / 35 | 41 (symmetric) |
| pill bottom to screen bottom | 27 | 30 |
| tab pitch (icon centre to icon centre) | 66.7 | 75 (cell = (308 - 8) / 4) |
| lens at rest | 47 x 47 | 53 x 53 (circle ends) |

## Lens edge positions (crop x, px) read at rest-row y, 60 fps
Home to Library (lens rest Home 25-75, Library 160-207): leading (right) edge starts at 5.39 s, 76 px, then 85, 99, ..., 210 (5.567), 217, 221, 225, **226 (5.633 s peak)**, 224, 219, 215, 210, 208, then 207 rest. Overshoot about 19 px on 131 px travel = 14%. Trailing (left) edge: 62 (5.55), 76, 91, 105, 118, 128, 138, 146, 152, 156, 159, 162, 163 (5.75 s): no overshoot. Lens is widest about 5.55-5.58 s: about 138 px (about 155 dp).
Library to Search (1 tab left, 67 px): leading (left) edge 163 to 151 (5.917), 146, 139, 131, 121, 112, 103, 97, ... 76 px at 6.12-6.15 (undershoots the target by about 12 px = 17%); trailing (right) edge starts 6.0 s: 205, 200, 193, 186, 178, 171, 164, 157, 153, 148, 144 (6.17 s, still settling when the clip ends). Widest about 96 px (108 dp).

## Fits (mass 1, spring(dampingRatio, stiffness) as in Compose; grid search, RMS in px)
| edge | d | k | start | RMS |
|---|---|---|---|---|
| move A leading | 0.55 | 225 | 5.388 s | 1.1 |
| move A trailing | 0.80 | 256 | 5.49 s | 1.0 |
| move B leading | 0.50 | 170 | 5.82 s | 2.0 |
| move B trailing | 0.65 | 196 | 5.92 s | 0.5 |
Trailing start minus leading start: 104 ms (A) and 100 ms (B). Used: leading d=0.55 k=215, trailing d=0.8 k=250, delay 100 ms (RMS 1.1 / 3.8 px on A with these rounded values).

## Confidence
- Sizes: medium-high (+-1 dp from 60 fps frames, blur and compression).
- Edge springs and trailing delay: medium-high (two moves agree within 10% on k and delay).
- Trailing spring: medium (leading d 0.5-0.55 in both moves; trailing 0.65-0.8).
- Tint of icon and label, press feedback: not measured.

## Not determined
Finger-following drag of the lens; any press scale; label colour/weight transition timing; behaviour when the same tab is tapped; behaviour on very long moves (one 2-tab and one 1-tab move only); blur/translucency of the pill.

## Test
Preview built in a throwaway repo copy (python3 tools/build.py ok). Playwright: tap Library, then Search, then toggle button; lens trace shows leading edge overshoot, trailing delay, rests at the computed cell (left 91.1 vs expected 91.1 dp); no console errors. Expo typecheck: `npx tsc --noEmit` in the repo copy, clean. Kotlin was not compiled (no toolchain here).
