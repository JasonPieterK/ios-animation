# ANIM-13 · Row · Swipe Actions

- **Code:** `ANIM-13`  **Folder:** `animations/13-swipe-actions/`
- **Source video:** research: Apple UIKit docs UISwipeActionsConfiguration (performsFirstActionWithFullSwipe); community measurements (no video) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/SwipeActions.kt` → `SwipeActionRow`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/13-swipe-actions.html` — tap the phone, drag, slow-mo, scrub

## Summary
Dragging a list row left slides it aside and reveals colored action buttons that follow the finger. Release past halfway and they stay open. Drag far across and the first button stretches over the row and fires. Release early and it springs closed.

## Trigger
Horizontal drag on a row, leftward. Tap an open row to close.

## Anatomy
- Row: full width, 64 dp tall, translates in X.
- Actions: 2 buttons of 76 dp each, right aligned behind the row; each is as wide as revealed share.
- First action: outermost button, expands to full width on full swipe.
- Other rows: opening one closes any other open row.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Touch down | — | — | direction lock after 8 dp |
| drag | Row translateX | 0 | -152 dp | 1:1 with finger; buttons revealed equally |
| drag >152 | Past buttons | -152 | -300 | still 1:1, first button grows to fill gap |
| release, open < 50% | Close | partial | 0 | spring d=0.9 k=500 |
| release, 50%..full | Open snap | partial | -152 | spring d=0.9 k=500; fling > 800 dp/s opens |
| release >= 60% of row width | Full swipe | -240 | -width | first action fires; row slides off then collapses 250 ms |

## Values

```json
{
  "actionWidthDp": 76,
  "actionCount": 2,
  "openOffsetDp": 152,
  "snapFraction": 0.5,
  "fullSwipeFraction": 0.6,
  "flingVelocityDpPerSec": 800,
  "directionLockDp": 8,
  "fullSwipeCollapseMs": 250,
  "rowHeightDp": 64,
  "spring": {
    "dampingRatio": 0.9,
    "stiffness": 500
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [performsFirstActionWithFullSwipe flag](https://developer.apple.com/documentation/uikit/uiswipeactionsconfiguration)
- [contextual actions](https://developer.apple.com/documentation/uikit/uicontextualaction)
- [third party default 0.75, only a reference point](https://pub.dev/documentation/flutter_swipe_action_cell/3.1.5/core_cell/SwipeActionCell/fullSwipeFactor.html)

| Value | Confidence |
|---|---|
| `actionWidthDp` | estimated |
| `actionCount` | estimated |
| `openOffsetDp` | estimated |
| `snapFraction` | estimated |
| `fullSwipeFraction` | estimated |
| `flingVelocityDpPerSec` | estimated |
| `directionLockDp` | estimated |
| `fullSwipeCollapseMs` | estimated |
| `rowHeightDp` | estimated |
| `spring` | estimated |

## Where to use it (examples)
- Mail-style inbox: archive and delete.
- Task list: complete and flag.
- Chat list: mute and delete.
- Notes list: pin and delete.

## Example prompt
> Build ANIM-13 (Row · Swipe Actions) on the chat list with Mute and Delete, full swipe deletes.

## Example wiring (Compose)
```kotlin
SwipeActionRow(
    actions = listOf(SwipeAction("Mute", Color.Gray) { }, SwipeAction("Delete", Color.Red) { onDelete() }),
) { Text("Row") }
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
- No published number for button width or full-swipe threshold; all values estimated from typical devices (about 74-80 pt buttons).
- Whether the full-swipe action is allowed is an API flag (performsFirstActionWithFullSwipe, documented); the 0.6 trigger fraction is estimated.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
