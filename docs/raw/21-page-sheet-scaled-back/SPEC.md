# ANIM-21 · Page Sheet · Scaled Back

- **Code:** `ANIM-21`  **Folder:** `animations/21-page-sheet-scaled-back/`
- **Source video:** WhatsApp Video 2026-12-17 18.03.39 (2.6 s, 60 fps) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/FloatingSheet.kt` → `SheetStyle.Page`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/21-page-sheet-scaled-back.html` — tap the phone, drag, slow-mo, scrub

## Summary
A full-width sheet that touches left, right and bottom rises fast to about 6% below the top. The page behind scales back a little, rounds its top corners and dims. Critically damped: no bounce.

## Trigger
Tap a list row (e.g. Subscriptions).

## Anatomy
- Page (behind): full screen, scales to 0.93 around its center, top corners round, dims.
- Sheet: full width, flush with left, right and bottom, top corners 26 dp, top edge rests about 51 dp (6%) below the screen top.
- Backdrop: black shows around the scaled page.
- Sheet content may load after the motion ends (spinner first, then content); the motion does not wait for it.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-300 | Sheet translateY | 100% | 0 | spring d=1.0 k=900 (no overshoot); ~90% done at 180 ms |
| 0-300 | Page scale | 1.00 | 0.93 | same spring |
| 0-300 | Page corner radius | 0 dp | 20 dp | same spring |
| 0-300 | Scrim alpha | 0 | 0.4 | same spring |
| close 0-300 | reverse |  |  | drag-down, tap dim area, X or back |

## Values

```json
{
  "sideInsetDp": 0,
  "bottomInsetDp": 0,
  "sheetCornerDp": 26,
  "heightFraction": 0.94,
  "backgroundScale": 0.93,
  "backgroundCornerDp": 20,
  "scrimAlpha": 0.4,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 900
  },
  "dismiss": {
    "fractionThreshold": 0.4,
    "velocityDpPerSec": 700
  },
  "behindColor": "#000000"
}
```

## Where to use it (examples)
- Detail or account screens opened from a list row (Subscriptions, Billing, Privacy).
- Full-height forms and settings pages that should feel like a second screen above the page.
- Use ANIM-01 instead when the sheet should float with margins.

## Example prompt
> Build ANIM-21 (Page Sheet · Scaled Back) for the Subscriptions row on the Settings screen. Tap the row to open the sheet.

## Example wiring (Compose)
```kotlin
val state = rememberFloatingSheetState(SheetStyle.Page)
FloatingSheetHost(state, sheet = {
    SheetHeader("Subscriptions", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("WhatsApp Plus") }
}) {
    SettingsScreen(onSubscriptionsClick = { scope.launch { state.show() } })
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
- Measured from one 2.6 s, 60 fps open only. Close and drag-dismiss were not recorded: they reuse ANIM-01 values.
- Spring fitted to sheet-top positions per frame; stiffness is ±25%. Scrim alpha is read from page brightness, so verify on device.
- Gradient and content in the video are not part of the spec.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
