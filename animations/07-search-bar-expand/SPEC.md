# ANIM-07 · Search Bar · Expand

- **Code:** `ANIM-07`  **Folder:** `animations/07-search-bar-expand/`
- **Source video:** ScreenRecording 21-14-29 (3.8 s) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/ExpandingSearchBar.kt` → `ExpandingSearchBar`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/07-search-bar-expand.html` — tap the phone, drag, slow-mo, scrub

## Summary
The bottom bar has a round search button and a pill action. Tapping search grows the button into a full-width field, adds an X button, pushes the pill out, and rides up on the keyboard. Close reverses.

## Trigger
Tap the round search button.

## Anatomy
- Collapsed: 44 dp search circle (left) and an action pill (right).
- Expanded: field takes the full width minus the X circle; X circle 44 dp on the right.
- The bar sits on top of the keyboard.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap search | — | — |  |
| 0-400 | Field width | 44 dp | full - 52 dp | spring d=0.90 k=420 |
| 0-400 | X button alpha and scale | 0 / 0.6 | 1 / 1 | same spring |
| 0-400 | Pill alpha and translateX | 1 / 0 | 0 / +24 dp | fades out in the first 30% |
| 0-400 | Field text alpha | 0 | 1 | starts at 30% |
| 0-400 | Keyboard | hidden | shown | system; bar follows via imePadding |
| close | reverse |  |  | pill fades in after 30% |

## Values

```json
{
  "circleDp": 44,
  "gapDp": 8,
  "spring": {
    "dampingRatio": 0.9,
    "stiffness": 420
  },
  "pillSlideDp": 24,
  "fieldTextFadeStart": 0.3,
  "pillFadeStart": 0.3,
  "xStartScale": 0.6
}
```

## Where to use it (examples)
- Sessions or chat list: search plus 'New session' pill at the bottom.
- Any list screen with a bottom action bar.
- Filter fields that should sit just above the keyboard.

## Example prompt
> Build ANIM-07 (Search Bar · Expand) at the bottom of the Sessions list, with a 'New session' pill as the action.

## Example wiring (Compose)
```kotlin
var expanded by remember { mutableStateOf(false) }
var query by remember { mutableStateOf("") }
Column(Modifier.fillMaxSize()) {
    SessionsList(query, Modifier.weight(1f))
    ExpandingSearchBar(expanded, { expanded = it }, query, { query = it }) {
        Button(onClick = { /* new session */ }) { Text("New session") }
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
- Keyboard motion is Android's own; only the bar is animated.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
