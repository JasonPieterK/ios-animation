# ANIM-19 · Sheet · Detents

- **Code:** `ANIM-19`  **Folder:** `animations/19-sheet-detents/`
- **Source video:** research: Apple HIG sheets; WWDC21 session 10063; third-party sheet library defaults (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/DetentSheet.kt` → `DetentSheet`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/19-sheet-detents.html` — tap the phone, drag, slow-mo, scrub

## Summary
A bottom sheet that rests at two heights: medium (half the screen) and large (almost full). Dragging the grabber or content moves it with the finger; on release it snaps to the nearest detent, biased by fling velocity. When it reaches large, the page behind scales back and dims. Builds on ANIM-01/02/04 (open and dismiss); this spec covers only the in-sheet height change.

## Trigger
Drag the sheet up or down, or tap the grabber. Fling to jump a detent.

## Anatomy
- Sheet: top corners rounded, light surface, anchored at the bottom.
- Grabber: 36 x 5 dp pill, centered, 5 dp from the sheet top.
- Medium detent: sheet top at 50% of screen height.
- Large detent: sheet top a small gap below the top (about 54 dp).
- Presenting page: unchanged at medium, scales to 0.92 and gets rounded corners and a scrim at large.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger down and drag | detent y | finger y | 1:1 tracking, no spring |
| release | Project final position |  |  | position + velocity * 150 ms |
| 0-350 | Sheet height progress | current | 0 (medium) or 1 (large) | spring d=1.0 k=400, initial velocity = fling |
| 0-350 | Page scale | 1.0 | 0.92 | follows sheet progress, only above medium |
| 0-350 | Page corner and scrim | 0 / 0 | 12 dp / 0.2 | same progress |

## Values

```json
{
  "mediumFraction": 0.5,
  "largeTopGapDp": 54,
  "grabberWidthDp": 36,
  "grabberHeightDp": 5,
  "grabberTopDp": 5,
  "sheetCornerDp": 38,
  "backgroundScale": 0.92,
  "backgroundCornerDp": 12,
  "scrimAlpha": 0.2,
  "flingVelocityDpPerSec": 800,
  "projectionMs": 150,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 400
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Medium detent is about half height; large is full](https://developer.apple.com/wwdc21/10063)
- [Resizable sheets should show a grabber](https://developer.apple.com/design/human-interface-guidelines/sheets.md)
- [Third-party defaults: grabber 36 x 5, top margin 5](https://sheet.lodev09.com/reference/types)

| Value | Confidence |
|---|---|
| `mediumFraction` | documented |
| `largeTopGapDp` | estimated |
| `grabberWidthDp` | measured |
| `grabberHeightDp` | measured |
| `grabberTopDp` | measured |
| `sheetCornerDp` | estimated |
| `backgroundScale` | estimated |
| `backgroundCornerDp` | estimated |
| `scrimAlpha` | estimated |
| `flingVelocityDpPerSec` | estimated |
| `projectionMs` | estimated |
| `spring` | estimated |

## Where to use it (examples)
- Maps-style place card: peek at medium, expand to read details.
- Filter or share panel that can grow to full content.
- Playlist or order details over a content page.
- Comment thread sheet over a feed.

## Example prompt
> Build ANIM-19 (Sheet · Detents) for the order details panel, opening at medium and expandable to large.

## Example wiring (Compose)
```kotlin
DetentSheet(
    page = { Feed() },
    sheet = { OrderDetails() },
    initialDetent = Detent.Medium,
)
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
- Dismiss below medium is ANIM-01/02/04 territory and is not modeled here.
- Large top gap, corner radius, springs and projection time are estimated.
- Page scale 0.92 should be kept equal to the ANIM-01 backgroundScale if that differs.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
