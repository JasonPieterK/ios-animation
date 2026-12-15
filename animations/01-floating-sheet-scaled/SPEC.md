# ANIM-01 · Floating Sheet · Scaled Page

- **Code:** `ANIM-01`  **Folder:** `animations/01-floating-sheet-scaled/`
- **Source video:** ScreenRecording 21-01-52 (4.0 s) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/FloatingSheet.kt` → `SheetStyle.Scaled`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/01-floating-sheet-scaled.html` — tap the phone, drag, slow-mo, scrub

## Summary
A card with margin on all sides rises from the bottom. The page behind shrinks, rounds its corners and dims.

## Trigger
Tap a row or button (e.g. Settings).

## Anatomy
- Page (behind): full screen, scales and rounds.
- Scrim: black overlay on the page.
- Sheet: card inset on left, right and bottom; 4 rounded corners; grab handle; header with X and title.
- Backdrop: black shows around the scaled page.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap | — | — |  |
| 0-450 | Sheet translateY | 100% | 0 | spring d=0.86 k=380 |
| 0-450 | Page scale | 1.00 | 0.92 | same spring |
| 0-450 | Page corner radius | 0 dp | 36 dp | same spring |
| 0-450 | Scrim alpha | 0 | 0.35 | same spring |
| close 0-350 | reverse |  |  | drag-down, tap dim area, X or back |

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
  "dismiss": {
    "fractionThreshold": 0.4,
    "velocityDpPerSec": 700
  },
  "behindColor": "#000000"
}
```

## Where to use it (examples)
- Settings: tap 'Settings' in the profile menu or tab bar.
- Account switcher: tap the avatar in the top bar.
- Share or export options after tapping a Share button.
- Any secondary screen that should keep the main page visible behind it.

## Example prompt
> Build ANIM-01 (Floating Sheet · Scaled Page) for the Settings screen. Open it when the user taps the Settings row in the profile menu.

## Example wiring (Compose)
```kotlin
val state = rememberFloatingSheetState(SheetStyle.Scaled)
val scope = rememberCoroutineScope()
FloatingSheetHost(state, sheet = {
    SheetHeader("Settings", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("Accounts") }
}) {
    ProfileScreen(onSettingsClick = { scope.launch { state.show() } })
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
- Real sheet grows slightly taller while rising; not copied.
- Single height only.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
