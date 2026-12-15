# ANIM-03 · Context Menu · Morph

- **Code:** `ANIM-03`  **Folder:** `animations/03-context-menu-morph/`
- **Source video:** ScreenRecording 21-08-36 (3.3 s) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/MorphMenu.kt` → `MorphMenu`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/03-context-menu-morph.html` — tap the phone, drag, slow-mo, scrub

## Summary
Tapping a round '...' button grows a menu out of that button's corner. Content starts big and blurry, then settles sharp. Dismiss shrinks it back into the button.

## Trigger
Tap the top-right '...' button.

## Anatomy
- Anchor: round button, top right.
- Menu: 240 dp wide, 20 dp corners, translucent white, shadow, anchored at its top-right corner.
- Rows: 45 dp high, icon left (20 dp) and label 16 sp; thin divider before the last two rows.
- No page dim.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap the button | — | — |  |
| 0-250 | Menu scale (origin top-right) | 0.25 | 1.0 | spring d=0.78 k=520 |
| 0-250 | Menu alpha | 0 | 1 | reaches 1 at 40% of progress |
| 0-250 | Content scale | 1.5 | 1.0 | same spring |
| 0-250 | Content blur | 14 dp | 0 | API 31+ only |
| close 0-180 | reverse |  |  | tween 180 ms ease-in; tap outside or pick a row |

## Values

```json
{
  "widthDp": 240,
  "cornerDp": 20,
  "rowHeightDp": 45,
  "iconDp": 20,
  "labelSp": 16,
  "startScale": 0.25,
  "contentStartScale": 1.5,
  "blurStartDp": 14,
  "openSpring": {
    "dampingRatio": 0.78,
    "stiffness": 520
  },
  "closeTweenMs": 180,
  "surfaceColor": "#F2FFFFFF"
}
```

## Where to use it (examples)
- Chat or session screen: the '...' button in the top bar (Pin, Rename, Share, Archive).
- List row overflow: the '...' on a card.
- Any toolbar button that opens 4 to 8 quick actions.

## Example prompt
> Build ANIM-03 (Context Menu · Morph) on the '...' button in the chat screen top bar with items Pin, Rename, Share, Archive, Send feedback.

## Example wiring (Compose)
```kotlin
var open by remember { mutableStateOf(false) }
Box(Modifier.fillMaxSize()) {
    ChatScreen(onMoreClick = { open = true })
    MorphMenu(open, { open = false }, Modifier.align(Alignment.TopEnd).padding(top = 56.dp, end = 16.dp)) {
        MenuItem("Pin", Icons.Default.Add) { open = false }
        MenuItem("Rename", Icons.Default.Edit) { open = false }
        MenuDivider()
        MenuItem("Archive", Icons.Default.Delete) { open = false }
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
- [ ] Closing mid-open works.
- [ ] 60 fps (use `graphicsLayer`, no layout per frame).

## Known gaps
- Android has no backdrop blur; the surface is 95% white instead.
- Content blur is ignored below API 31.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
