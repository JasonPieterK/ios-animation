# Floating bottom sheet, page scales back

- **ID:** `01-bottom-sheet-floating-scaled`
- **Source video:** ScreenRecording 21-01-52 (4.0 s, 60 fps) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/FloatingSheet.kt` → `SheetStyle.Scaled`
- **Machine-readable values:** `spec.json`
- **Live preview (visual target):** `../../previews/01-bottom-sheet-floating-scaled.html` (open in a browser; slow-mo, scrub, tunable values)

## Summary
A card with margin on all sides rises from the bottom. The page behind shrinks, rounds its corners and dims.

## Trigger
Tap a row/button (e.g. Settings).

## Anatomy
- Page (behind): full screen, scales and rounds.
- Scrim: black overlay on the page.
- Sheet: card, inset on left/right/bottom, rounded on all 4 corners, grab handle on top, header (title center, Done right).
- Backdrop: black visible around the scaled page.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-450 | Sheet translateY | 100% (hidden) | 0 | spring d=0.86 k=380 |
| 0-450 | Page scale | 1.00 | 0.92 | same spring |
| 0-450 | Page corner radius | 0 dp | 36 dp | same spring |
| 0-450 | Scrim alpha | 0 | 0.35 | same spring |
| held | — | — | — | page stays shrunk while sheet is open |
| close 0-350 | everything reverses |  |  | same spring; drag velocity carried in |

## Values

```json
{
  "sideInsetDp": 8,
  "bottomInsetDp": 8,
  "sheetCornerDp": 36,
  "heightFraction": 0.88,
  "backgroundScale": 0.92,
  "backgroundCornerDp": 36,
  "scrimAlpha": 0.35,
  "spring": {
    "dampingRatio": 0.86,
    "stiffness": 380
  },
  "handle": {
    "wDp": 36,
    "hDp": 5
  },
  "dismiss": {
    "fractionThreshold": 0.4,
    "velocityDpPerSec": 700
  },
  "behindColor": "#000000"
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
- Real sheet grows slightly taller while rising; not copied.
- Single detent only.
- Values are estimated from video frames. Tune on a real device and update `spec.json` + this file together.
