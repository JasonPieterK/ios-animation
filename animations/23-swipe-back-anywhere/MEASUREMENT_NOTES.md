# NAV-06 Swipe Back Anywhere: measurement notes

Source: phone screen crop 348x747 px at (366,635) of the 1080x1920 video; 348 px = 390 dp (x1.12). 60 fps.
Segment "nav #10" runs about 17.1 s to 19.0 s. The swipe itself: 17.43 s (drag starts) to 17.97 s (top screen gone).
Frame times below are ms from 16.8 s (video 17.43 s = 633 ms).

| t (ms) | top-screen edge x (px) | underlay shift (px) | underlay brightness | note |
|---|---|---|---|---|
| 700 | 22-27 | -87 | 0.62 | drag, finger follows |
| 733 | 33-45 | -81 | 0.69 | |
| 767 | 41-75 | -73 | 0.73 | |
| 800 | 60-101 | -66 | 0.77 | |
| 867 | 127 | -59 | 0.74 (0.80 far from edge) | |
| 933-1000 | 143-150 | -55 | 0.78 | finger pauses, screen holds (~41% travel) |
| 1017 | 187 | -48 | 0.79 | release flick |
| 1033 | 207 | -40 | 0.83 | |
| 1050 | 230 | -33 | 0.86 | |
| 1067 | 252 | -27 | 0.89 | |
| 1083 | 271 | -22 | 0.91 | |
| 1100 | 288 | -17 | 0.92 | |
| 1117 | 303 | -13 | 0.94 | |
| 1133 | 312 | -10 | 0.95 | |
| 1150+ | gone | 0 | 1.0 | |

Results
- Underlay: pure translate, no scale (shift-only match, corr 0.98-0.99). shift = -93 px x (1 - p) = 0.27 x width.
- Dim: brightness 0.77 at p=.43, 0.95 at p=.9, about 0.25 black at p=0, linear in (1-p). Extra darkening within 30 px of the edge (soft shadow).
- Follow ratio: about 1.0 (edge speed matches finger speed in drag phase); finger touch indicator detection was noisy, so this is approximate.
- Release at p about 0.41 with 1200-1500 dp/s fling completes. Edge speed after release 20 px/frame (1340 dp/s) falling to 9 px/frame.
- Fit of release (frames 1017-1133), progress units of width: critically damped spring, stiffness 350-500, RMS 1.1-2.3 px. Chosen d=1.0, k=400. Initial velocity not well pinned (fit is flat).
- Tab bar is a shared fixed floating bar: no movement, no fade. Back button on the top screen moves with it.
- Direction: left to right only. The top screen has no extra corner radius (clipped by phone corners), shadow on left edge.

Confidence: medium for parallax (0.27), dim (0.25), spring family; low for thresholds (50% / 800 dp/s), intent lock numbers, cancel spring.
Not determined: cancel path (not shown), velocity threshold, what happens with scrolling (the clip shows no scroll), multi-touch.
Frames in frames/ are named by ms from video start 16.8 s offset (17300 = absolute video time in ms).
