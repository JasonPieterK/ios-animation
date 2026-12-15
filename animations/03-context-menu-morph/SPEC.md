# Context menu morphs out of its button

- **ID:** `03-context-menu-morph`
- **Source video:** ScreenRecording 21-08-36 (3.3 s, 60 fps) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/MorphMenu.kt` → `MorphMenu`
- **Machine-readable values:** `spec.json`
- **Live preview (visual target):** `../../previews/03-context-menu-morph.html` (open in a browser; slow-mo, scrub, tunable values)

## Summary
Tapping a round '...' button grows a menu from that button's corner. Content starts big and blurry, then settles sharp. Dismiss shrinks it back into the button.

## Trigger
Tap the top-right '...' button.

## Anatomy
- Anchor: round button, top right.
- Menu: 240 dp wide, ~330 dp tall, 20 dp corners, translucent white, shadow, anchored at its top-right corner.
- Rows: 45 dp high, icon left (20 dp) + label 16 sp; thin dividers before Archive and Send feedback.
- No page dim.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Button press highlight | — | — |  |
| 0-250 | Menu scale (origin top-right) | 0.25 | 1.0 | spring d=0.78 k=520 |
| 0-250 | Menu alpha | 0 | 1 | reaches 1 at 40% of progress |
| 0-250 | Content scale | 1.5 | 1.0 | same spring |
| 0-250 | Content blur | 14 dp | 0 | API 31+ only |
| held ~1.2 s | — |  |  |  |
| close 0-180 | reverse: scale to 0.25, alpha to 0, blur up |  |  | tween 180 ms ease-in |

## Values

```json
{
  "widthDp": 240,
  "cornerDp": 20,
  "rowHeightDp": 45,
  "iconDp": 20,
  "labelSp": 16,
  "originTopRight": true,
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
- Android has no backdrop blur; surface is 95% white instead.
- Content blur ignored below API 31.
- Values are estimated from video frames. Tune on a real device and update `spec.json` + this file together.
