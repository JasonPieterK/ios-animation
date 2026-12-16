# ANIM-05 · Push Navigation · Slide

- **Code:** `ANIM-05`  **Folder:** `animations/05-push-navigation-slide/`
- **Source video:** ScreenRecording 21-09-06 (2.35 s) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/PushNavigation.kt` → `PushNavigation`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/05-push-navigation-slide.html` — tap the phone, drag, slow-mo, scrub

## Summary
A new screen slides in from the right edge. The old screen moves left about 30% and dims. The incoming screen has rounded left corners while moving.

## Trigger
Tap a navigation button or a row.

## Anatomy
- Root page: moves left, dims.
- Detail page: full screen, rounded left corners (40 dp) while moving, shadow on its left edge.
- Back: left-edge swipe or the back button reverses it.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-350 | Detail translateX | 100% width | 0 | spring d=1.0 k=380 |
| 0-350 | Root translateX | 0 | -30% width | same spring |
| 0-350 | Root dim | 0 | 0.12 | same spring |
| back | reverse |  |  | edge drag follows the finger 1:1 |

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

## Where to use it (examples)
- List to detail (a session, a task, a message).
- Home to Scheduled tasks or another full screen.
- Any drill-down inside the main navigation.

## Example prompt
> Build ANIM-05 (Push Navigation · Slide) for going from the Sessions list to the Session detail screen, with edge-swipe back.

## Example wiring (Compose)
```kotlin
var pushed by remember { mutableStateOf(false) }
PushNavigation(pushed, onBack = { pushed = false },
    root = { SessionsList(onItemClick = { pushed = true }) },
    detail = { SessionDetail(onBack = { pushed = false }) })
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
- [ ] Closing mid-open works.
- [ ] 60 fps (use `graphicsLayer`, no layout per frame).

## Known gaps
- Header title cross-fade between screens is not copied.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
