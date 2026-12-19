# TAB-04 Tab Bar · Swipe Between Tabs: measurement notes

Source: Video by arshan.adili, nav #4 ("Swipe between tabs"), about 7.85 s to 9.25 s (cut in from the previous phone at 7.85, cut to the next at 9.26). 1080x1920, 60 fps, phone screen 346 px = 390 dp (1 px = 1.127 dp). Crop 350x750 at (365,635).

## Static sizes (px -> dp)
| part | px | dp |
|---|---|---|
| bar pill | 304 x 57, 22 px from left and ~20 from right, 22 px above screen bottom | 343 (24 inset) x 64, bottom 25 |
| capsule | 64-65 x ~51 | 72 x 56 |
| capsule pitch (Brew -> Cafes) | 76 px | 86 dp = bar width / 4 |
| page content | card left 17 px, right inset ~11-15 px | 20 dp padding |
| page pitch | 346 px (= screen width) | pages edge to edge |

## Motion (60 fps)
Tracked with pixel scans: capsule left edge, and the dark "button" runs of the page.
- Swipe 2 (Brew to Cafes): drag 8.62 to 8.88 s (capsule left 107 -> 164 px = 75% of the 76 px move), brief hold 8.88-8.97, release at 8.97, then settle 164 -> 183 px by 9.22 s.
- Release speed at 8.97: about 8 px/frame = 480 px/s; remaining about 73 px of page travel (21% of a page).
- Page and capsule are linked: capsule fraction = page fraction (0.62 at 8.80, 0.75 at 8.85, 0.82 at 9.0, 1.0 at 9.2).
- Swipe 1 (Beans to Brew): clip starts at the cut-in at 7.85; capsule 55 -> 107 px over 7.97-8.5 s, same two-stage look (drag, then slow tail).

## Fit
Critically damped spring x(t) = (x0 + (v0 + w x0) t) e^(-w t), x0 = 73 px, v0 = 480 px/s, w = 20 rad/s (stiffness 400, ratio 1.0): predicts 19 px at +0.113 s (video 21), 4.9 px at +0.2 s (video 4). Error under 3 px. No overshoot.

## Label colours
Selected label and icon turn light on the dark capsule; the leaving label turns dark again during the pass (frames 8.7-8.8 show both mid-blend). Modelled as linear in overlap (1 - |pos - i|).

## Confidence
- Sizes, linkage, spring: medium-high.
- Commit threshold, fling velocity, overscroll, tap-to-switch: NOT in the clip (estimates).

## Test
Preview scene built in a throwaway repo copy and driven with Playwright (drag, release, toggle). Kotlin and Expo files not compiled with the Android toolchain; Expo files typechecked with tsc.
