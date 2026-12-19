# SRC-02 Search · At The Bottom: measurement notes

Source: Video by arshan.adili, nav #6 "Search at the bottom". Clip about 11.03 s to about 12.37 s. Phone screen 347 px wide (crop 350x750 at x=366, y=633): 1 px = 1.127 dp. Read at 60 fps.

## Timeline (absolute video time)
| t (s) | what |
|---|---|
| 11.03-11.20 | field at rest, bottom of page |
| ~11.21 | tap: keyboard starts rising |
| 11.22-11.50 | keyboard top 750 -> 476 px (309 dp tall incl. safe area); 5 px overshoot then settle by 11.75 |
| 11.20-11.45 | page blur (Laplacian sharpness 26 -> 1.5) and dim (header brightness x0.55); same motion as keyboard |
| 11.5 | first character typed, about 100 ms per character |
| 11.65 / 11.74 / 11.83 | result rows 1, 2, 3 appear, each above the previous (rows after 2, 3, 4 characters) |
| 11.67-11.78 | row 1: alpha 0.3 -> 1 in about 70 ms, rises 17 px (19 dp) with ease-out (steps 6,3,3,2,2,1 px per frame) |
| 12.37 | clip cuts |

## Geometry (px -> dp)
| part | px | dp |
|---|---|---|
| field height | 52 (50-52) | 58 |
| field side inset | 16 | 18 |
| field bottom at rest | 21 above bottom | 24 |
| field bottom open | 2 above keyboard top | 2 |
| keyboard height | 274 | 309 |
| result row height / pitch | 62 / 72.5 | 70 / 82 (gap 11) |
| result side inset | 20 | 22 |
| rows to field gap | 22 | 25 |
Field travel = keyboard travel minus the rest margin, so the field only starts moving when the keyboard top reaches it.

## Fit
Keyboard top (11 usable frames): spring grid fit gives d 0.95 k 275-300, RMS 7 px of 263 px. The real curve is system-driven (fast ease-out, small ripple), so treat the spring as an approximation; on Android use the IME inset.

## Confidence
Sizes, positions, row timing: medium-high. Blur radius and scrim: low (estimated). Keyboard curve: medium (approximation).

## Not determined
Dismiss and close motion (guessed 220 ms). Rows leaving or changing. More than 3 results. Row stagger may just follow typing speed.

## Test
Preview built in a throwaway repo copy (build.py ok). Playwright: tap field -> keyboard rises, page blurs, auto-types "Kyoto", rows stack above the field; tap page closes and resets; no console errors. Expo typecheck (`npx tsc --noEmit`) clean. Kotlin not compiled (no toolchain).
