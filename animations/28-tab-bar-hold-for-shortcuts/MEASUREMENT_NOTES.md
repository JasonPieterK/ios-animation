# TAB-06 Tab Bar · Hold For Shortcuts: measurement notes

Source: Video by arshan.adili, nav #8 "Hold for shortcuts". Clip about 13.97 s to about 15.43 s (cuts to the next phone at 15.43 s). Phone screen = 347 px wide in the 1080x1920 frame (crop 350x750 at x=366, y=633), so 1 px = 1.127 dp (390 dp). Frames read at 60 fps (16.7 ms), mostly every frame in the 14.30-14.90 s window.

## Timeline (absolute video time)
| t (s) | what |
|---|---|
| 13.98-14.02 | clip starts, finger down on the 3rd tab: light circle (about 52 dp) appears behind the icon |
| 14.03-14.23 | ring fills clockwise, linear, about 200 ms (arc roughly 15, 40, 55, 70, 85, 100% at 33 ms steps) |
| 14.23-14.39 | ring complete, nothing moves (hold) |
| 14.39-14.41 | trigger: long press fires about 0.39 s after finger down |
| 14.39-14.55 | page blur + dim: sharpness (Laplacian) 17.7 -> 1.3, mean brightness 168.8 -> 113.4 (x0.67); near linear, 160 ms. Tab bar not blurred |
| 14.40-14.50 | ring grows and fades |
| 14.41-14.9 | card appears and scales 0.62 -> 1.04 (peak at 14.70) -> 1.00 (about 14.9) |
| 14.53-14.73 | rows fade in top to bottom, about 50 ms apart, about 130 ms each |
| 14.9-15.43 | card static, tab icon turns accent, clip cuts |

## Card geometry (px in phone crop -> dp)
| part | px | dp |
|---|---|---|
| final size | 219 x 243 | 247 x 274 |
| right edge to screen edge | 45 | about 46 (card left edge at 97 dp) |
| gap card bottom -> bar top | 26 | 29 |
| scale origin | x about 197, y about 741 | about card centre x, 126 dp below the card bottom (fit: top edge moves 16 px, bottom 5 px at peak) |
| bar | 319 x 72 | about 359 x 78 (+-4), side inset 17, bottom inset 25 |
| ring | 66 outer, 4 stroke | 74, 4.5 |

Scale is uniform (width and height ratios equal in every frame).

## Card scale fit
Width per frame at 60 fps (14.483 to 14.883) normalised to final: 0.74, 0.78, 0.83, 0.87, 0.91, 0.94, 0.97, 0.99, 1.01, 1.02, 1.03, 1.037, 1.041 (peak), then back to 1.00. Grid fit of a spring (mass 1): start 14.41 s, start scale 0.62, dampingRatio 0.55-0.6, stiffness 175-200: max error 0.009 (under 1 px). Chosen d=0.58, k=190. Predicted peak 0.28 s after start (measured 0.29 s) and 4.4% overshoot of the 0.38 scale range (progress overshoot ~10%) gives 1.038: matches.

## Confidence
- Hold timing, ring, card size, spring, blur/dim timing: medium-high (60 fps, +-1 frame).
- Blur radius 16 dp: LOW (estimated from sharpness).
- Bar height, corner radius of the card (28), row sizes: medium-low (video is small).
- Row fade timing: medium (4 frames each).

## Not determined
Dismiss (tap outside, tap row, Back): not in the clip. Close animation guessed (tween 180 ms ease-in; blur and dim 160 ms). Other tabs' card position (offset from tab centre assumed). Finger release after opening. Whether moving the finger before the trigger cancels (assumed: yes, standard long press).

## Test
Preview built in a throwaway repo copy (python3 tools/build.py ok). Playwright: hold 3rd tab shows ring then card, blur, dim; tap outside closes; quick tap on another tab selects it; no console errors. Expo: component + example typechecked with `npx tsc --noEmit` in the repo copy (clean). Kotlin not compiled (no toolchain).
