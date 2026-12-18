# TAB-01 · Tab Bar · Shrinks On Scroll

- **Code:** `TAB-01`  **Folder:** `animations/22-tab-bar-shrink-on-scroll/`
- **Source video:** Video by arshan.adili (nav #1) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/TabBarShrink.kt` → `TabBarShrink`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/22-tab-bar-shrink-on-scroll.html` — tap the phone, drag, slow-mo, scrub

## Summary
A floating bar sits above the list: a wide pill with 4 tabs on the left and a round action button on the right. When the list is scrolled down, the pill quickly shrinks (left edge fixed) into a single circle that holds only the selected tab. Labels and the other tabs fade out first. Scrolling back up expands it again.

## Trigger
Scroll the list down past a short distance (collapse). Scroll up, or return to the top (expand). Time-based spring, not scroll-linked.

## Anatomy
- Pill: floating capsule, 68 dp tall, inset 16 dp from the left and 24 dp above the bottom; fills the width left of the action button. Left edge never moves.
- Tabs: 4 equal cells, icon over a short label. The selected cell has a soft tinted highlight capsule.
- Action button: separate 68 dp circle on the right, 10 dp from the pill. Does not move or change.
- Collapsed state: pill width = height = 68 dp (a circle) showing only the selected icon; the circle takes the tint of the selected highlight.
- List: scrolls under the bar; bar floats above it.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Scroll down starts | — | — | finger drag, content moves up |
| ~0 | Scroll distance passes the threshold | — | — | trigger, not scroll-linked |
| 0-270 | Pill width | 282 dp | 68 dp | spring d=1.0 k=500 (no overshoot) |
| 0-270 | Pill height | 68 dp | 68 dp | unchanged, corner stays fully round |
| 0-95 | Tab labels alpha | 1 | 0 | same progress, gone at 35% |
| 0-120 | Other tabs alpha | 1 | 0 | same progress, gone at 45% |
| 0-270 | Selected tab icon | its cell | circle centre | same spring; icon size unchanged |
| 0-270 | Selected highlight | pill-tinted capsule | whole circle tinted | same spring |
| 0-270 | Action button | — | unchanged | does not animate |
| reverse | Scroll up or top | 68 dp | 282 dp | same spring (reverse not shown in the clip) |

## Values

```json
{
  "barHeightDp": 68,
  "searchCircleDp": 68,
  "sideInsetDp": 16,
  "gapDp": 10,
  "bottomInsetDp": 24,
  "iconDp": 22,
  "labelFadeEndFraction": 0.35,
  "othersFadeEndFraction": 0.45,
  "collapseDistanceDp": 24,
  "expandDistanceDp": 12,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 500
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.


| Value | Confidence |
|---|---|
| `barHeightDp` | measured |
| `searchCircleDp` | measured |
| `sideInsetDp` | measured |
| `gapDp` | measured |
| `bottomInsetDp` | measured |
| `iconDp` | estimated |
| `labelFadeEndFraction` | measured |
| `othersFadeEndFraction` | measured |
| `collapseDistanceDp` | estimated |
| `expandDistanceDp` | estimated |
| `spring` | measured |

## Where to use it (examples)
- Travel or listing app: Explore, Saved, Trips, You with a search button.
- Feed or photo list where the bar should get out of the way while reading.
- Music or media app: Home, Search, Library, Radio over a long track list.
- Any main list with a floating bottom bar.

## Example prompt
> Build TAB-01 (Tab Bar · Shrinks On Scroll) as the floating bottom bar of the Explore list. It shrinks to one circle when the user scrolls down and expands when they scroll up.

## Example wiring (Compose)
```kotlin
val state = rememberTabBarShrinkState()
val scroll = rememberTabBarShrinkScroll(state, isAtTop = { listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0 })
var sel by remember { mutableIntStateOf(0) }
Box(Modifier.fillMaxSize()) {
    LazyColumn(state = listState, modifier = Modifier.nestedScroll(scroll)) { /* items */ }
    TabBarShrink(
        labels = listOf("Explore", "Saved", "Trips", "You"),
        selected = sel, onSelect = { sel = it }, state = state,
        modifier = Modifier.align(Alignment.BottomCenter),
    )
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
- Scroll thresholds (24 dp down / 12 dp up) are estimated: the clip starts mid-scroll.
- The reverse (scroll up expands) is not in the clip; assumed to use the same spring.
- Video resolution is low: bar size is within about 4 dp, side insets within about 4 dp.
- Selected tab was always the first one: sliding another selected tab to the left is a guess.
- Spring is a fit from 6 frames of the shrink (about 33 ms apart); a 250-300 ms ease-out tween fits almost as well.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
