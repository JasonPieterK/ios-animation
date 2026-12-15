# Floating bottom sheet, page stays, keyboard hides

- **ID:** `02-bottom-sheet-floating-inset`
- **Source video:** ScreenRecording 21-06-13 (5.6 s, 60 fps) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/FloatingSheet.kt` → `SheetStyle.Inset`
- **Machine-readable values:** `spec.json`
- **Live preview (visual target):** `../../previews/02-bottom-sheet-floating-inset.html` (open in a browser; slow-mo, scrub, tunable values)

## Summary
Shorter floating card rises from the bottom over a still page that only dims. If the keyboard is open it slides away as the sheet comes up and returns when the sheet closes.

## Trigger
Tap a button while the keyboard is open.

## Anatomy
- Page: does NOT scale or round.
- Scrim: black overlay.
- Sheet: card inset 8 dp sides, 4 dp bottom, 36 dp corners, ~50% tall, handle, header (X left, title center, 2 actions right).
- Keyboard: hides during open, shows again after close.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-400 | Sheet translateY | 100% | 0 | spring d=0.88 k=420 |
| 0-400 | Scrim alpha | 0 | 0.25 | same spring |
| 0-400 | Keyboard | visible | hidden | system animation |
| close 0-350 | reverse; keyboard returns |  |  |  |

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
  "hideKeyboardOnOpen": true,
  "restoreKeyboardOnClose": true,
  "dismiss": {
    "fractionThreshold": 0.4,
    "velocityDpPerSec": 700
  }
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
- iOS slides the keyboard down in lockstep with the sheet; Android hides it with its own animation.
- Values are estimated from video frames. Tune on a real device and update `spec.json` + this file together.
