# ANIM-12 · Large Title · Collapse

- **Code:** `ANIM-12`  **Folder:** `animations/12-large-title-collapse/`
- **Source video:** research: Apple HIG Navigation bars; WWDC17 session 810; community measurements (no video) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/LargeTitle.kt` → `LargeTitleScaffold`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/12-large-title-collapse.html` — tap the phone, drag, slow-mo, scrub

## Summary
A big bold title sits above the list. Scrolling up shrinks it away while a small centered title fades in inside the top bar. A blur and a thin line appear under the bar once content slides beneath it. Pulling down past the top stretches the big title.

## Trigger
Scroll the list up/down. Releasing mid-collapse snaps the header to fully open or fully collapsed.

## Anatomy
- Top bar: 44 dp tall, sits under the status bar. Holds back/action buttons and the small centered title.
- Large title area: 52 dp tall region below the bar, 34 sp bold title, left aligned.
- Blur layer: translucent bar background, alpha 0 at rest, 1 once content scrolls under it.
- Hairline: 0.5 dp line at the bottom of the bar, fades in with the blur.
- List: scrolls under the bar.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Scroll at top | — | — | large title fully shown, blur 0, hairline 0 |
| 0-52 dp scroll | Large title | alpha 1, scale 1 | alpha 0 | fades out over first ~60% of travel; moves with content |
| 30-52 dp scroll | Inline title | alpha 0 | alpha 1 | fades in over last ~40% of travel |
| 0-12 dp past collapse | Blur + hairline | 0 | 1 | ramp over 12 dp once content reaches the bar |
| release in 0-52 | Snap | partial | 0 or 1 | spring d=1.0 k=400, nearest end, velocity aware |
| pull down < 0 | Overscroll stretch | scale 1 | up to 1.12 | title scales from bottom-left with the stretch |

## Values

```json
{
  "largeTitleSp": 34,
  "inlineTitleSp": 17,
  "navBarDp": 44,
  "largeAreaDp": 52,
  "collapseDistanceDp": 52,
  "largeFadeEndFraction": 0.6,
  "inlineFadeStartFraction": 0.6,
  "blurRampDp": 12,
  "hairlineDp": 0.5,
  "stretchMaxScale": 1.12,
  "stretchPerDp": 0.0012,
  "snapThreshold": 0.5,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 400
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Large title shows when scrolled to top, standard title when scrolled (behavior only)](https://developer.apple.com/design/human-interface-guidelines/navigation-bars)
- [WWDC17 session 810, large title behavior](https://developer.apple.com/videos/play/wwdc2017/810/)

| Value | Confidence |
|---|---|
| `largeTitleSp` | documented |
| `inlineTitleSp` | documented |
| `navBarDp` | documented |
| `largeAreaDp` | measured |
| `collapseDistanceDp` | measured |
| `largeFadeEndFraction` | estimated |
| `inlineFadeStartFraction` | estimated |
| `blurRampDp` | estimated |
| `hairlineDp` | measured |
| `stretchMaxScale` | estimated |
| `stretchPerDp` | estimated |
| `snapThreshold` | estimated |
| `spring` | estimated |

## Where to use it (examples)
- Inbox or mail list screen.
- Settings root screen.
- Files or documents library.
- Search results with a long list.

## Example prompt
> Build ANIM-12 (Large Title · Collapse) on the Settings screen so the big title shrinks into the top bar as the list scrolls.

## Example wiring (Compose)
```kotlin
LargeTitleScaffold(title = "Settings") { listState ->
    LazyColumn(state = listState) { items(40) { Text("Row $it") } }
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
- Exact fade curves and spring values are estimated by eye, not published.
- Standard bar 44 pt and 34 pt title are widely cited; this session could not re-verify them on an Apple page.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
