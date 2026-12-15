# ANIM-16 · Action · Sheet

- **Code:** `ANIM-16`  **Folder:** `animations/16-action-sheet/`
- **Source video:** research: Apple HIG action sheets (behavior); community-measured sizes; no video (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/ActionSheet.kt` → `ActionSheetHost`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/16-action-sheet.html` — tap the phone, drag, slow-mo, scrub

## Summary
Two floating rounded groups rise from the bottom over a dimmed page: the action list, then a separate Cancel group below it with a small gap. Tapping outside or Cancel dismisses.

## Trigger
Tap a more or share action; the sheet rises from the bottom edge.

## Anatomy
- Dim: full-screen black, 40% at full.
- Action group: rounded card (13 dp), rows 57 dp, hairline dividers.
- Gap: 8 dp between groups.
- Cancel group: separate rounded card, one 57 dp row, bold text.
- Margins: 8 dp from left, right and bottom (plus safe inset).
- Dismiss: tap dim, Cancel, any action, or back.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap trigger | — | — |  |
| 0-350 | Sheet translateY | 100% of its height + margin | 0 | spring d=1.0 k=400 |
| 0-350 | Dim alpha | 0 | 0.40 | same progress |
| close 0-300 | Reverse |  |  | same spring |

## Values

```json
{
  "sideMarginDp": 8,
  "bottomMarginDp": 8,
  "cornerDp": 13,
  "groupGapDp": 8,
  "rowHeightDp": 57,
  "dimAlpha": 0.4,
  "dividerDp": 0.5,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 400
  },
  "dismissFlingDpPerSec": 800
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Action sheet behavior guidance (cancel button separate, tap outside dismisses); no pixel numbers](https://developer.apple.com/design/human-interface-guidelines/action-sheets)
- [Alert behavior guidance; no pixel numbers](https://developer.apple.com/design/human-interface-guidelines/alerts)
- [Community measurement: action sheet width = window width minus 10 pt padding per side (iOS 10 era)](https://stackoverflow.com/a/42845472)

| Value | Confidence |
|---|---|
| `sideMarginDp` | measured |
| `bottomMarginDp` | estimated |
| `cornerDp` | measured |
| `groupGapDp` | measured |
| `rowHeightDp` | measured |
| `dimAlpha` | estimated |
| `dividerDp` | estimated |
| `spring` | estimated |
| `dismissFlingDpPerSec` | estimated |

## Where to use it (examples)
- Message long-press options (Copy, Share, Delete).
- Attach menu (Camera, Photos, File).
- Profile photo change.
- Share/export choices from a document.

## Example prompt
> Build ANIM-16 (Action · Sheet) for the attach button in the chat composer with Photos, Camera, File and a Cancel group.

## Example wiring (Compose)
```kotlin
var show by remember { mutableStateOf(false) }
ActionSheetHost(visible = show, actions = listOf(SheetAction("Photos") { pick() }, SheetAction("Delete", destructive = true) { del() }), onDismissRequest = { show = false })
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
- Spring, dim alpha and fling threshold are estimates.
- Real sheet uses blur material; Compose version uses flat fill.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
