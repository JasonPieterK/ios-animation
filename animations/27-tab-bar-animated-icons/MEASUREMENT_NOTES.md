# TAB-05 Tab Bar · Animated Icons: measurement notes

Source: Video by arshan.adili, nav #5 ("Animated icons"), about 9.27 s to 11.05 s. Crop 350x750 at (365,635), 60 fps frames read 1 per frame around each icon; 1 px = 1.127 dp.

## Static sizes
Bar x 16-335 px, y 650-723 px: 319 x 73 px -> ~360 x 82 dp (16 dp inset), bottom about 27 dp. Icon about 28 px -> 30 dp. Label about 10 px text.

## Drop (tab 2). Tap at about 9.50 s (grey touch circle from 9.38 to 9.50 is the recording overlay)
Frame offsets from 9.38 s (16.7 ms): outline lifts frames 7-13 (to ~22 px up = 24 dp); fill rises frames 13-20 (bottom to top); falls back and squashes frames 18-23; ring starts frame 20 (9.71 s, diameter ~28 px) and reaches diameter ~120 px (radius 68 dp) at frame 44 while fading out; 7 dots fan out across the top arc and fade by frame ~55 (10.3 s). Everything done 0.8 s after the tap.

## Leaf (tab 1). Tap at about 10.4 s
Frames from 10.2 s: grey circle until frame 11; leaf turns solid green, bigger and tilted, frames 11-17; settles to scale 1 by frame 26 (about 0.25 s later); two small green specks rise up and left and fade by frame ~50 (about 0.65 s).

## Confidence
Sizes, timings: medium-high (+-1 frame). Easing curves: medium (read by eye from positions, not fitted). Leaf peak scale 1.25 and tilt 25 degrees: estimated from low-res frames. Other two tabs: not shown. Label colour fade time: estimated (label is already coloured within 3 frames).

## Not determined
Animations of the Schedule and Profile tabs; deselect animation; whether tapping the already-selected tab replays (assumed yes).

## Test
Scene built in a throwaway repo copy and driven with Playwright (tap, toggle); Expo typecheck with tsc. Kotlin not compiled here.
