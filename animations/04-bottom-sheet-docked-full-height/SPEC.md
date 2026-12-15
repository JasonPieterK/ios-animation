# Docked full-height bottom sheet

- **ID:** `04-bottom-sheet-docked-full-height`
- **Source video:** ScreenRecording 21-08-47 (6.3 s, 60 fps) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/FloatingSheet.kt` → `SheetStyle.Docked`
- **Machine-readable values:** `spec.json`
- **Live preview (visual target):** `../../previews/04-bottom-sheet-docked-full-height.html` (open in a browser; slow-mo, scrub, tunable values)

## Summary
A tall sheet that touches left, right and bottom edges rises almost to the top. Page only dims (no scale).

## Trigger
Tap a round button in the header.

## Anatomy
- Page: static, dimmed.
- Sheet: full width, ~92% tall, top corners 40 dp, bottom square (device corners), small handle, header X left + title center.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap (button darkens) | — | — |  |
| 0-330 | Sheet translateY | 100% | 0 | spring d=0.90 k=450 |
| 0-330 | Scrim alpha | 0 | 0.25 | same spring |
| close 0-300 | reverse |  |  | drag-down or tap scrim |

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
  "backgroundScale": 1.0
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
- Timing read at 30 fps from a 6 s clip; verify on device.
- Values are estimated from video frames. Tune on a real device and update `spec.json` + this file together.
