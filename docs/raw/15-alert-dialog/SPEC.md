# ANIM-15 · Alert · Dialog

- **Code:** `ANIM-15`  **Folder:** `animations/15-alert-dialog/`
- **Source video:** research: Apple HIG alerts (behavior); community-measured sizes; no video (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/AlertDialog.kt` → `AlertDialogHost`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/15-alert-dialog.html` — tap the phone, drag, slow-mo, scrub

## Summary
A small centered card pops in over a dimmed page: it scales down from slightly larger than its final size while fading in. Buttons highlight on press. Tapping a button closes it; tapping the dim does nothing.

## Trigger
Tap a destructive or confirm action (for example Delete) on the page.

## Anatomy
- Dim: full-screen black layer, 40% at full.
- Card: 270 dp wide, 14 dp corners, light translucent-look fill, centered.
- Text block: title (bold), message (smaller, centered), 20 dp padding.
- Button row: 44 dp tall rows separated by hairlines; two buttons sit side by side, three or more stack.
- Pressed button: grey fill about 10% black.
- Dismiss: tap a button or back. Tap on the dim is ignored.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap trigger | — | — |  |
| 0-250 | Card scale | 1.10 | 1.0 | spring d=0.9 k=500 |
| 0-250 | Card alpha | 0 | 1 | same progress |
| 0-250 | Dim alpha | 0 | 0.40 | same progress |
| close 0-200 | Reverse (scale to 0.95 equivalent via progress, alpha out) |  |  | faster spring |

## Values

```json
{
  "widthDp": 270,
  "cornerDp": 14,
  "scaleFrom": 1.1,
  "dimAlpha": 0.4,
  "buttonHeightDp": 44,
  "pressedFillAlpha": 0.1,
  "paddingDp": 20,
  "spring": {
    "dampingRatio": 0.9,
    "stiffness": 500
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Action sheet behavior guidance (cancel button separate, tap outside dismisses); no pixel numbers](https://developer.apple.com/design/human-interface-guidelines/action-sheets)
- [Alert behavior guidance; no pixel numbers](https://developer.apple.com/design/human-interface-guidelines/alerts)
- [Community measurement: action sheet width = window width minus 10 pt padding per side (iOS 10 era)](https://stackoverflow.com/a/42845472)

| Value | Confidence |
|---|---|
| `widthDp` | measured |
| `cornerDp` | measured |
| `scaleFrom` | estimated |
| `dimAlpha` | estimated |
| `buttonHeightDp` | measured |
| `pressedFillAlpha` | estimated |
| `paddingDp` | estimated |
| `spring` | estimated |

## Where to use it (examples)
- Confirm delete of a chat or project.
- Sign out confirmation.
- Discard unsaved draft.
- Permission rationale before a system prompt.

## Example prompt
> Build ANIM-15 (Alert · Dialog) as the delete-chat confirmation, shown from the chat menu Delete item.

## Example wiring (Compose)
```kotlin
var show by remember { mutableStateOf(false) }
AlertDialogHost(visible = show, title = "Delete chat?", message = "This cannot be undone.", buttons = listOf(AlertButton("Cancel") { show = false }, AlertButton("Delete", destructive = true) { show = false; vm.delete() }), onDismissRequest = { show = false })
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
- scaleFrom, spring and pressed alpha are estimates; verify against a device recording.
- Real alert uses a blur material; Compose version uses a flat fill.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
