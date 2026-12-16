# ANIM-11 · Pull To Refresh · Rubber Band

- **Code:** `ANIM-11`  **Folder:** `animations/11-pull-to-refresh/`
- **Source video:** research: Apple UIRefreshControl docs, Stack Overflow/open-source thresholds (50-98 pt scaled with view height); no video (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/PullToRefresh.kt` → `PullToRefreshBox`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/11-pull-to-refresh.html` — tap the phone, drag, slow-mo, scrub

## Summary
Dragging a scrolled-to-top list downward moves the content with resistance (rubber band). A spinner above the list draws itself in as you pull. Past the threshold, releasing makes the content settle at a hold offset while the spinner spins. When loading ends, the content springs back to the top.

## Trigger
Drag down from the top of a list; release past the threshold.

## Anatomy
- Content: scrolls normally; at top, downward drag moves it with resistance 0.5.
- Spinner: 20 dp ring centered in the revealed gap; arc length and alpha grow with pull progress.
- Threshold: pulled distance (after resistance) of about 80 dp arms the refresh; release below it springs back.
- Hold: while refreshing, content rests 60 dp down, spinner rotates one turn per second.
- Settle: on completion, content springs back to 0 and spinner fades.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger drags down at top | 0 | up to 80 dp | offset = drag * 0.5 (estimated) |
| 0-armed | Spinner reveal | alpha 0, arc 0 | alpha 1, arc 270 deg | linear in pull / threshold |
| release >= threshold | Content to hold | pull offset | 60 dp | spring d=1.0 k=300, fling velocity carried |
| hold | Spinner rotates | 0 | 360 deg | 1000 ms per turn, linear, repeating |
| done | Content to top | 60 dp | 0 | spring d=1.0 k=300; spinner alpha to 0 |
| release < threshold | Content to top | pull offset | 0 | same spring, no refresh |

## Values

```json
{
  "dragResistance": 0.5,
  "thresholdDp": 80,
  "holdOffsetDp": 60,
  "maxPullDp": 160,
  "spinnerDp": 20,
  "spinnerStrokeDp": 2.5,
  "spinnerPeriodMs": 1000,
  "minRefreshMs": 600,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 300
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Component reference: attach to scroll view; no numeric threshold](https://developer.apple.com/documentation/uikit/uirefreshcontrol.md)
- [Pull distance scales with view height; example offset -98](https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/questions/12710755/uirefreshcontrol-in-landscape)
- [Custom example using 50 pt threshold (not system value)](https://keepcoding.io/blog-frr/uitableview-pull-to-refresh/)

| Value | Confidence |
|---|---|
| `dragResistance` | estimated |
| `thresholdDp` | estimated |
| `holdOffsetDp` | estimated |
| `maxPullDp` | estimated |
| `spinnerDp` | estimated |
| `spinnerStrokeDp` | estimated |
| `spinnerPeriodMs` | measured |
| `minRefreshMs` | estimated |
| `spring` | estimated |

## Where to use it (examples)
- Chat or session list: refresh recents.
- Feed or inbox list.
- Orders / history screen.
- Any LazyColumn that mirrors server state.

## Example prompt
> Build ANIM-11 (Pull To Refresh · Rubber Band) on the sessions list, calling reload() when released past the threshold.

## Example wiring (Compose)
```kotlin
var refreshing by remember { mutableStateOf(false) }
PullToRefreshBox(refreshing, onRefresh = { scope.launch { refreshing = true; reload(); refreshing = false } }) {
    LazyColumn { items(rows) { RowItem(it) } }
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
- System trigger distance is not documented; it reportedly scales with view height. 80 dp is a mid-range estimate.
- Haptic on arming not specified.
- Spinner arc sweep curve is estimated.
- Compose Material3 PullToRefreshBox has a different indicator; this spec replaces its motion.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
