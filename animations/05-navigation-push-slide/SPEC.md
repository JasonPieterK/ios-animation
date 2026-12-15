# Push navigation (slide from right)

- **ID:** `05-navigation-push-slide`
- **Source video:** ScreenRecording 21-09-06 (2.35 s, 60 fps) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/PushNavigation.kt` → `PushNavigation`
- **Machine-readable values:** `spec.json`
- **Live preview (visual target):** `../../previews/05-navigation-push-slide.html` (open in a browser; slow-mo, scrub, tunable values)

## Summary
New screen slides in from the right edge. Old screen moves left about 30% and dims. Incoming screen has rounded left corners while moving.

## Trigger
Tap a nav button (e.g. clock icon).

## Anatomy
- Root page: translates left, dims.
- Detail page: full screen, rounded left corners (40 dp) during motion, shadow on left edge.
- Back: left-edge swipe or back button reverses it.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-350 | Detail translateX | 100% width | 0 | spring d=1.0 k=380 |
| 0-350 | Root translateX | 0 | -30% width | same spring |
| 0-350 | Root dim | 0 | 0.12 | same spring |
| back | reverse |  |  | edge drag follows finger 1:1 |

## Values

```json
{
  "rootParallax": 0.3,
  "rootDim": 0.12,
  "detailCornerDp": 40,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 380
  },
  "edgeSwipeStripDp": 20,
  "popVelocityDpPerSec": 1500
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
- Header title cross-fade between screens not copied.
- Values are estimated from video frames. Tune on a real device and update `spec.json` + this file together.
