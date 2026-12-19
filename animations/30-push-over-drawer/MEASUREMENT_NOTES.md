# NAV-07 Push-Over Drawer: measurement notes

Source: phone screen crop 348x747 px at (366,635) of the 1080x1920 video; 347 px = 390 dp (1 px = 1.124 dp). 60 fps.
Segment "nav #7" runs about 12.3 s to 13.9 s (next demo wipes in from the right at 13.88 s, so the drawer is never closed on screen).
Tap at about 12.44 s (touch ring on the menu button). Times below are ms from the tap.

## Card (left edge measured on row y=150, light-pixel mask)
| t (ms) | left edge (px) | p = x/232 | note |
|---|---|---|---|
| 20 | 22 | 0.09 | first motion |
| 60 | 52 | 0.22 | speed 17.5 px/frame (about 1050 px/s) reached in 3 frames |
| 120 | 122 | 0.53 | |
| 227 | 207 | 0.89 | |
| 277 | 232 | 1.0 | crosses rest |
| 393 | 252 | 1.086 | peak (also scale and height peak) |
| 600 | 241 | 1.04 | |
| 760 | 232 | 1.0 | settled (231-233 until the clip cuts) |

- Rest shape: left edge vertical at x=233 px (67% of the width). Height of the card is 618 px at the left edge, 630 px at x=286, 644 px at x=346 (full screen 747). Top and bottom edges slope, the card is vertically centred. This is a perspective view of a card turned about its vertical axis, right side nearer.
- Fit of the shape with scale + rotateY + translate (camera distance 1000 px): scale 0.87, rotateY 17.5 deg, centre moved 0.566 x width. With the same parameters scaled linearly with p, the left edge at p = 0.25 / 0.5 / 0.75 / 1.086 is 57 / 115 / 174 / 253 px, matching the measured edge (linear in p). So one progress value drives all four properties.
- Corner radius at rest about 40 px on screen (fit of the top-left corner curve), about 50 dp before scaling.
- No dim on the card (cream pixel value is 249,244,241 at every frame). Shadow on the drawer next to the left edge: background 35,19,41 darkens to 22,10,25 over about 40 px.
- Drawer background does not move, scale or dim.
- Spring fit (left edge, frames 12.44 s to 13.8 s): damping ratio 0.62, stiffness 90, start at 12.44 s, small initial speed. RMS 1.6 px of 232. Overshoot 8.6% gives ratio 0.61 independently; peak time 390 ms gives omega0 = 10.3 rad/s (k = 106). Stiffness 75-95 all fit within 2 px.

## Drawer items (brightness above background, in band around each item, compared to the settled frame)
Time to 50% opacity after the tap: header about 225 ms, row 1 280, row 2 320, row 3 365, row 4 425, row 5 490, row 6 545. About 53 ms apart. Fade takes about 150 ms. Slide: starts about 35-40 px left of rest, ends with about +2.6 px overshoot then 0. Items fit: spring d=0.7 k=500, start delays 145 ms (header) and 200 + 53 x i ms.
Layout (dp): avatar 63 dp at x=30, centre y=127; rows centred at y=270 + 57 x i; row icon at x=30, label at x=66.

## Confidence
High: card endpoints (0.67, 0.87), timing, overshoot, no dim, stagger timing. Medium: spring numbers, rotation and camera distance (trade-off, two heights only), corner radius, item slide distance. Low or guessed: everything about closing and dragging.

## Not determined
Close animation and trigger, drag-to-open and fling thresholds, how the card right side looks (off-screen), press feedback on the menu button, item slide distance at low contrast.
Frames in frames/ are named by absolute video ms.
