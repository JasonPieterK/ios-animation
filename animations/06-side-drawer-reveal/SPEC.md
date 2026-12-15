# Side drawer: page slides away

- **ID:** `06-side-drawer-reveal`
- **Source video:** ScreenRecording 21-09-20 (3.0 s, 60 fps) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/SideDrawer.kt` → `SideDrawerHost`
- **Machine-readable values:** `spec.json`
- **Live preview (visual target):** `../../previews/06-side-drawer-reveal.html` (open in a browser; slow-mo, scrub, tunable values)

## Summary
The whole page slides right and reveals a drawer behind it. The page keeps a visible strip on the right. The drawer content drifts in from the left and un-dims.

## Trigger
Tap the menu icon top-left (or swipe right).

## Anatomy
- Drawer: sits behind, full screen.
- Page: rounded left corners (40 dp) and shadow while open; ~18% of it stays visible at the right.
- Tap the visible page strip, swipe left, or back to close.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap menu icon | — | — |  |
| 0-400 | Page translateX | 0 | 82% width | spring d=1.0 k=420 |
| 0-400 | Drawer translateX | -25% width | 0 | same spring (parallax) |
| 0-400 | Drawer dim | 0.20 | 0 | same spring |
| close 0-350 | reverse |  |  |  |

## Values

```json
{
  "pageOffsetFraction": 0.82,
  "drawerParallax": 0.25,
  "drawerDim": 0.2,
  "pageCornerDp": 40,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 420
  },
  "flingVelocityDpPerSec": 1200
}
```

## Rules for the implementing agent
- Drive every moving part from ONE progress value (0..1) so parts never drift apart.
- Use springs for open/close; carry finger velocity into the spring on release.
- Interruptible: a new tap or drag mid-animation continues from the current value.
- Do not copy colors, fonts or icons from the video. Use the host app's theme.
- Back gesture / back button must close it.

## Acceptance checklist
- [ ] Side by side with the live preview (slow-mo + scrub) the Android build matches at 0, 25, 50, 75, 100% progress.
- [ ] Timeline above matches within ~50 ms on a mid-range device.
- [ ] No frame where parts are out of sync.
- [ ] Closing mid-open works.
- [ ] 60 fps (no layout work per frame; use `graphicsLayer`).

## Known gaps
- Page edge shadow strength is a guess.
- Values are estimated from video frames. Tune on a real device and update `spec.json` + this file together.
