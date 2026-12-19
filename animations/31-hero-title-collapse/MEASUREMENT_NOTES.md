# NAV-08 Hero Title Collapse: measurement notes

Source: phone screen crop 348x747 px at (366,635) of the 1080x1920 video; 347 px = 390 dp (1 px = 1.124 dp). 60 fps.
Segment "nav #9" runs about 15.4 s to 17.1 s. The list scrolls 15.57 s to 16.40 s (finger drag, then a short fling); after that nothing moves.
Scroll offset s per frame comes from vertical shift matching of the list area between consecutive frames (error under 1 px; hero and list shift identically, so no parallax).

## Scroll
Total 228 px = 256 dp. Speed per frame (px): ramps 0 to 7 between 15.57 s and 15.95 s, 7 to 6 until about 16.12 s (release), then falls about linearly 6 to 0 by 16.40 s (about 54 px covered).

## Title (bounding box of the dark title pixels)
| scroll (px) | title width (px) | scale | centre x (px) | centre y (px) | smoothstep(s/130) |
|---|---|---|---|---|---|
| 0 | 209 | 1.00 | 128.5 | 119 | 0 |
| 21 | 200 | 0.957 | 132 | 96 | 0.07 |
| 49 | 166 | 0.794 | 145 | 69 | 0.31 |
| 61 | 149 | 0.713 | 151.5 | 62.5 | 0.46 |
| 85 | 112 | 0.536 | 166.5 | 58.5 | 0.74 |
| 98 | 95 | 0.455 | 172.5 | 61.5 | 0.86 |
| 112 | 84 | 0.402 | 177.5 | 65 | 0.94 |
| 125 | 78 | 0.373 | 180 | 68 | 0.995 |
| 151+ | 77 | 0.368 | 180.5 | 68.5 | 1 |

- Scale, centre x and centre y all follow s = smoothstep(scroll / 130 px) with error under 1.5 px. Centre y = (119 - scroll) x (1 - s) + 68.5 x s. The dip to 58.5 px at scroll 85 px (10 px above the final 68.5) is predicted by that blend, not a separate bounce.
- Start font estimated from the ascender height of 32 px = 36 dp, about 48 sp. End scale 0.37 gives about 17.8 sp.
- End centre x is 180.5 px = 52% of the width (not exactly centred, kept as measured).

## Top bar
92 px = 103 dp, fixed. Over a dark hero the bar colour is about (201,203,188); with page colour (242,240,236) and a hero around (45,45,25) this gives a tint of about 0.8. Hard bottom edge. The subtitle (scrolls rigidly) is hidden when it enters the bar (visible at 96 px, 38% at 84 px). Blur radius not measurable.
Hero: x 15-334 px (17 dp inset), top 172 px, 201 px tall, corners about 22 px. Bottom edge tracks scroll exactly (offset constant +5 px: my base estimate), so no parallax. At rest after the scroll about 57 px (64 dp) of hero show under the bar.

## Confidence
High: scroll distance 146 dp, scale 0.37, smoothstep curve, bar height, rigid hero and list. Medium: font size, end x 52%, bar tint. Low or guessed: blur radius, reverse direction, overscroll.

## Not determined
Scroll back down, pull-down overscroll, any press state of the buttons. The tab bar at the bottom was ignored (a separate floating bar, unchanged during the scroll).
Frames in frames/ are named by absolute video ms.
