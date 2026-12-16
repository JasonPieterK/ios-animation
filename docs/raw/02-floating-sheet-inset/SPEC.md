# ANIM-02 · Floating Sheet · Inset

- **Code:** `ANIM-02`  **Folder:** `animations/02-floating-sheet-inset/`
- **Source video:** ScreenRecording 21-06-13 (5.6 s) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/FloatingSheet.kt` → `SheetStyle.Inset`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/02-floating-sheet-inset.html` — tap the phone, drag, slow-mo, scrub

## Summary
A shorter floating card rises from the bottom over a page that only dims. The page does not move or scale. No keyboard is involved.

## Trigger
Tap a button or row (e.g. Usage).

## Anatomy
- Page: static, only dimmed.
- Scrim: black overlay.
- Sheet: card inset 8 dp on the sides and 4 dp at the bottom, 36 dp corners, about half the screen tall, handle, header (X left, title center, actions right).

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-400 | Sheet translateY | 100% | 0 | spring d=0.88 k=420 |
| 0-400 | Scrim alpha | 0 | 0.25 | same spring |
| close 0-350 | reverse |  |  | drag-down, tap dim area, X or back |

## Values

```json
{
  "sideInsetDp": 8,
  "bottomInsetDp": 4,
  "sheetCornerDp": 36,
  "heightFraction": 0.5,
  "backgroundScale": 1.0,
  "backgroundCornerDp": 0,
  "scrimAlpha": 0.25,
  "spring": {
    "dampingRatio": 0.88,
    "stiffness": 420
  },
  "dismiss": {
    "fractionThreshold": 0.4,
    "velocityDpPerSec": 700
  }
}
```

## Where to use it (examples)
- Usage or quota details from a header button.
- Quick filters or sort options on a list screen.
- Short info panels (status, details) that need half the screen.
- Anywhere a small floating panel is enough and the page must stay still.

## Example prompt
> Build ANIM-02 (Floating Sheet · Inset) as the Usage panel. Open it from the 'Usage' button in the top bar.

## Example wiring (Compose)
```kotlin
val state = rememberFloatingSheetState(SheetStyle.Inset)
FloatingSheetHost(state, sheet = {
    SheetHeader("Usage", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("41% used") }
}) {
    HomeScreen(onUsageClick = { scope.launch { state.show() } })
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
- Single height only.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
