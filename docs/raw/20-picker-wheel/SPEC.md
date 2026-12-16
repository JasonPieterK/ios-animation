# ANIM-20 · Picker · Wheel

- **Code:** `ANIM-20`  **Folder:** `animations/20-picker-wheel/`
- **Source video:** research: Apple HIG pickers; no published row metrics, values measured by convention/estimated (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/WheelPicker.kt` → `WheelPicker`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/20-picker-wheel.html` — tap the phone, drag, slow-mo, scrub

## Summary
A vertical wheel of text rows. Rows near the center are sharp and full size; rows farther away rotate away on a cylinder, shrink, and fade. A flat highlight band marks the selected row. Release snaps to the nearest row with a spring, carrying fling velocity.

## Trigger
Drag or fling vertically on the wheel, or tap a visible row.

## Anatomy
- Wheel: 5 visible rows (about 170 dp tall), clipped.
- Row: 34 dp tall text line.
- Selection band: rounded flat rectangle behind the center row, 34 dp tall.
- Rows off center: rotated around the horizontal axis (24 deg per row), scaled, faded.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger down | row index n | n | stops any running animation |
| drag | Position | n | n - dy/34 | 1:1 tracking |
| release | Project target |  |  | round(position - v * 250 ms / 34) |
| 0-400 | Position to row | current | target integer | spring d=1.0 k=300, initial velocity = fling |
| every frame | Row i at offset d |  |  | rotateX = d*24 deg, scale = cos, alpha = 1 - 0.28*|d| |

## Values

```json
{
  "rowHeightDp": 34,
  "visibleRows": 5,
  "rowAngleDeg": 24,
  "alphaFalloffPerRow": 0.28,
  "cameraDistanceDp": 560,
  "selectionCornerDp": 8,
  "flingProjectionMs": 250,
  "tapToRow": true,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 300
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [HIG pickers: behavior description only, no metrics](https://developer.apple.com/design/human-interface-guidelines/pickers)
- [context for pickers in sheets](https://developer.apple.com/design/human-interface-guidelines/sheets.md)

| Value | Confidence |
|---|---|
| `rowHeightDp` | estimated |
| `visibleRows` | estimated |
| `rowAngleDeg` | estimated |
| `alphaFalloffPerRow` | estimated |
| `cameraDistanceDp` | estimated |
| `selectionCornerDp` | estimated |
| `flingProjectionMs` | estimated |
| `spring` | estimated |

## Where to use it (examples)
- Time or duration picker in a reminder sheet.
- Date picker in a scheduling form.
- Single-choice list such as unit or country code.
- Sort or filter option inside a ANIM-19 detent sheet.

## Example prompt
> Build ANIM-20 (Picker · Wheel) for choosing the reminder hour in the schedule form.

## Example wiring (Compose)
```kotlin
var idx by remember { mutableIntStateOf(8) }
WheelPicker(items = (0..23).map { "%02d".format(it) }, selectedIndex = idx, onSelected = { idx = it })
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
- No published row height; 32-34 dp is common practice, 34 chosen.
- Rotation per row, fade, camera distance, and springs are estimated.
- Haptic tick on each row crossing exists on iOS; Android should use a light tick (not specified here).
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
