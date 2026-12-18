# TAB-01 Tab Bar · Shrinks On Scroll: measurement notes

Source: Video by arshan.adili, nav #1. Phone clip about 3.80 s to about 5.0 s (cut to the next phone at about 5.05 s). Phone screen = 346 px wide in the 1080x1920 frame, so 1 px = 1.127 dp (390 dp = 346 px). Frames read at 60 fps, shrink frames every 2nd frame (33 ms).

## Static sizes (px in video -> dp)
| part | px | dp used |
|---|---|---|
| pill expanded (width x height) | 250 x 60 | 282 x 68 (width is computed: screen - 16 - 10 - 68 - 16) |
| action circle | 62 x 61 | 68 |
| gap pill-circle | 8-9 | 10 |
| left inset | 14.7 | 16 |
| bottom inset (pill bottom to screen bottom edge) | about 23 | 24 |
| collapsed circle | 55-60 x 61 | 68 (same as the action circle; the first read of 55 px width looks like compression) |

Right inset could not be read well (screen edge hidden by bezel): assumed equal to left.

## Shrink timeline (pill width, left edge fixed)
| t (s) | frame offset | pill width px | progress 0..1 | what |
|---|---|---|---|---|
| 3.95 | 0 | 250 | 0 | full, labels visible |
| 3.98 | 1 | 250 | 0 | full |
| 4.017 | 2 | 218 | 0.17 | labels fading |
| 4.050 | 3 | 190 | 0.31 | labels nearly gone, others faint |
| 4.083 | 4 | 158 | 0.48 | other tabs gone |
| 4.117 | 5 | 125 | 0.65 | |
| 4.150 | 6 | 96 | 0.80 | |
| 4.183 | 7 | 73 | 0.92 | |
| 4.217 | 8 | 58 | 1.0 | circle, icon only |

Shrink starts at about 4.00 s and settles at about 4.25 s (about 250-270 ms). Height stays 60 px (68 dp); corners stay fully round. Selected highlight (tinted capsule inside the pill) becomes the tint of the whole circle. Action circle does not move. Content scroll continues for about 0.5 s after the bar has finished, so the shrink is a one-shot reaction to scroll direction, not scroll-linked.

## Curve fit
Critically damped spring, mass 1, k = 500, d = 1.0 (w = 22.4 rad/s). Predicted progress at the frames above: 0.17 / 0.31 / 0.48 / 0.65 / 0.80 / 0.92 / 1.0 with start at 4.00 s: error under 0.05 per frame. Settling (2%) at about 260 ms matches. A tween of 260 ms ease-out also fits (error under 0.07). No overshoot seen.

## Fades (progress at which things reach 0)
labels about 0.35, unselected tabs about 0.45 (read from frames 2-4, +-0.1). Selected icon size is unchanged; it re-centres vertically (about 7 dp) when the label disappears.

## Confidence
- Sizes, timing, spring: medium-high (video is 1080 wide, phone only 346 px, compression blur).
- Scroll thresholds (24 dp collapse, 12 dp expand): LOW. Clip starts mid-scroll (list already moving at 3.8 s). Shrink starts about 0.2 s after the list starts moving, about 80-100 px of scroll in the video.
- Reverse (scroll up expands): NOT in the clip. Assumed same spring.

## Not determined
Reverse motion; velocity threshold; behaviour with a different selected tab; whether the pill has blur/glass (looks translucent, colour not copied); icon size (about 22 dp estimated).

## Test
Preview built in a throwaway repo copy (python3 tools/build.py ok). Playwright: drag up collapses (p=1), drag down expands (p=0), wheel works, toggle plays shrink with auto-scroll; no console errors. Kotlin and Expo files were not compiled (no toolchain here).
