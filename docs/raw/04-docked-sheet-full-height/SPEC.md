# ANIM-04 · Docked Sheet · Full Height

- **Code:** `ANIM-04`  **Folder:** `animations/04-docked-sheet-full-height/`
- **Source video:** ScreenRecording 21-08-47 (6.3 s) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/FloatingSheet.kt` → `SheetStyle.Docked`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/04-docked-sheet-full-height.html` — tap the phone, drag, slow-mo, scrub

## Summary
A tall sheet that touches the left, right and bottom edges rises almost to the top. The page only dims.

## Trigger
Tap a round button in the header.

## Anatomy
- Page: static, dimmed.
- Sheet: full width, about 92% tall, top corners 40 dp, bottom square, small handle, header with X and centered title.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-330 | Sheet translateY | 100% | 0 | spring d=0.90 k=450 |
| 0-330 | Scrim alpha | 0 | 0.25 | same spring |
| close 0-300 | reverse |  |  | drag-down, tap dim area, X or back |

## Values

```json
{
  "sideInsetDp": 0,
  "bottomInsetDp": 0,
  "topCornerDp": 40,
  "heightFraction": 0.92,
  "scrimAlpha": 0.25,
  "spring": {
    "dampingRatio": 0.9,
    "stiffness": 450
  },
  "backgroundScale": 1.0,
  "dismiss": {
    "fractionThreshold": 0.4,
    "velocityDpPerSec": 700
  }
}
```

## Where to use it (examples)
- Activity or history list opened from a header button.
- Long forms or pickers that need nearly the full screen.
- Content that should feel like a second screen but keeps the page visible at the top.

## Example prompt
> Build ANIM-04 (Docked Sheet · Full Height) for the Activity screen. Open it from the clock button in the header.

## Example wiring (Compose)
```kotlin
val state = rememberFloatingSheetState(SheetStyle.Docked)
FloatingSheetHost(state, sheet = {
    SheetHeader("Activity", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("Environment") }
}) {
    HomeScreen(onActivityClick = { scope.launch { state.show() } })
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
- [ ] Closing mid-open works.
- [ ] 60 fps (use `graphicsLayer`, no layout per frame).

## Known gaps
- Timing read from a 30 fps strip of a 6 s clip; verify on device.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
