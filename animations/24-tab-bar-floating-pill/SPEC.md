# TAB-02 · Tab Bar · Floating Pill

- **Code:** `TAB-02`  **Folder:** `animations/24-tab-bar-floating-pill/`
- **Source video:** Video by arshan.adili (nav #2) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/TabBarFloatingPill.kt` → `TabBarFloatingPill`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/24-tab-bar-floating-pill.html` — tap the phone, drag, slow-mo, scrub

## Summary
A wide floating pill holds 4 tabs. The selected tab sits in a round highlight lens. Tapping another tab stretches the lens like elastic: the edge facing the new tab runs ahead and overshoots a little, the other edge follows about 100 ms later, so the lens is longest in the middle of the move and then shrinks back to a circle on the new tab. The pill itself never moves.

## Trigger
Tap a tab. Selection changes at once; the lens animation is time-based (two springs), not finger-linked. Tapping again mid-flight retargets from the current edge positions.

## Anatomy
- Pill: floating capsule, 70 dp tall, 308 dp wide (inset about 41 dp left and right on a 390 dp screen), 30 dp above the bottom edge. Translucent dark glass in the clip (colour not copied).
- Tabs: 4 equal cells of 75 dp (4 dp padding left and right), icon over a short label.
- Lens: 53 dp circle-ended highlight behind the selected tab, vertically centred (about 8 dp above and below). At rest it is a circle on the cell centre.
- Lens edges: left edge and right edge are two separate animated values. The edge toward the destination is the leading edge.
- Selected tab icon and label take the accent tint; the others stay neutral (tint timing not measured).

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap a tab | — | — | selection changes immediately; this starts both springs |
| 0-450 | Lens leading edge (the edge on the destination side) | old tab edge | new tab edge, overshooting about 14% of the travel at about 215 ms | spring d=0.55 k=215, mass 1 |
| 100-550 | Lens trailing edge | old tab edge | new tab edge | starts 100 ms after the leading edge, spring d=0.8 k=250, almost no overshoot |
| 100-450 | Lens width (result of the two edges) | 53 dp | up to about 158 dp (move of 2 tabs) or 108 dp (move of 1 tab), then back to 53 dp | no separate animation |
| 0-150 | Selected icon and label tint | neutral | accent | not measured, 150 ms tween assumed |
| 0-550 | Pill | unchanged | unchanged | no scale, no movement |
| retarget | Tap during a move | current edge values | new tab edges | springs keep their velocity, delay applies again to the trailing edge |

## Values

```json
{
  "barHeightDp": 70,
  "sideInsetDp": 41,
  "bottomInsetDp": 30,
  "cellPaddingDp": 4,
  "lensDp": 53,
  "iconDp": 22,
  "tabCount": 4,
  "trailDelayMs": 100,
  "spring": {
    "dampingRatio": 0.55,
    "stiffness": 215
  },
  "trailSpring": {
    "dampingRatio": 0.8,
    "stiffness": 250
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.


| Value | Confidence |
|---|---|
| `barHeightDp` | measured |
| `sideInsetDp` | measured |
| `bottomInsetDp` | measured |
| `cellPaddingDp` | estimated |
| `lensDp` | measured |
| `iconDp` | estimated |
| `tabCount` | measured |
| `trailDelayMs` | measured |
| `spring` | measured |
| `trailSpring` | measured |

## Where to use it (examples)
- Music or media app: Home, Search, Library, Radio.
- Any main screen with 3 to 5 bottom tabs over a scrolling list.
- Retail or booking app where the tab bar floats over content.

## Example prompt
> Build TAB-02 (Tab Bar · Floating Pill) as the main bottom navigation. When a tab is tapped the highlight lens stretches to it like elastic: the leading edge overshoots, the trailing edge follows 100 ms later.

## Example wiring (Compose)
```kotlin
var sel by remember { mutableIntStateOf(0) }
Box(Modifier.fillMaxSize()) {
    LazyColumn(Modifier.fillMaxSize()) { /* items */ }
    TabBarFloatingPill(
        labels = listOf("Home", "Search", "Library", "Radio"),
        selected = sel, onSelect = { sel = it },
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
- Both taps in the clip were short taps (a touch dot sits on the bar for about 170 ms, the motion starts at release). Dragging the lens with a finger is not shown; if you want a finger-following lens, that is a guess.
- Only two moves are shown: Home to Library (2 tabs right) and Library to Search (1 tab left). Moving a different distance uses the same springs; the trailing delay may scale with distance (100 ms in both clips, so it is kept constant).
- The clip ends about 100 ms before the second move has settled; the last 100 ms of that move are extrapolated.
- Fit quality: edge positions read to about 1 px (1.1 dp) on 60 fps frames. Overshoot of the leading edge is 14-17% in both moves. The trailing spring of the one-tab move fits a slightly softer value (d=0.65, k=196); one value for both moves is used.
- Tint change of icon and label, label weight change, and any press feedback on the pill are not measured. The pill shows an entry transition at the start of the clip that belongs to the clip cut, not to this animation.
- Glass blur / translucency of the pill is visible but not specified.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
