# ANIM-14 · Scroll · Rubber Band

- **Code:** `ANIM-14`  **Folder:** `animations/14-rubber-band-overscroll/`
- **Source video:** research: community reverse engineering of UIScrollView (gist 6961057, medium articles); Apple DecelerationRate constants (no video) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/RubberBand.kt` → `RubberBandScroll`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/14-rubber-band-overscroll.html` — tap the phone, drag, slow-mo, scrub

## Summary
Dragging a scroll view past its top or bottom edge moves the content with growing resistance, never beyond the view size. On release it springs back to the edge. A fling that hits the edge overshoots a little, then returns.

## Trigger
Drag or fling a scroll view beyond its first or last item.

## Anatomy
- Content: any scrolling column.
- Overscroll offset: derived from raw finger distance via the rubber-band curve.
- Spring-back: animates offset to 0 on release, carrying finger velocity.
- Fling: exponential decay; at an edge the leftover velocity feeds the overscroll.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| drag past edge | Offset | 0 | < view size | b = (1 - 1/(x*0.55/d + 1)) * d, x raw distance, d view length |
| release | Spring-back | offset | 0 | spring d=0.9 k=250 with release velocity |
| fling | Decay | v0 | 0 | velocity *= 0.998^ms (normal), 0.99^ms (fast) |
| fling hits edge | Overshoot | 0 | small | leftover velocity continues through the same curve, then spring-back |

## Values

```json
{
  "rubberCoefficient": 0.55,
  "decelerationNormal": 0.998,
  "decelerationFast": 0.99,
  "maxOverscrollFractionOfView": 1.0,
  "stopVelocityDpPerSec": 10,
  "spring": {
    "dampingRatio": 0.9,
    "stiffness": 250
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [rubber band formula, constant 0.55](https://gist.github.com/originell/6961057)
- [deceleration mechanics](https://medium.com/@esskeetit/scrolling-mechanics-of-uiscrollview-142adee1142c)
- [inertia and bounce write-up](https://www.holko.pl/2014/07/06/inertia-bouncing-rubber-banding-uikit-dynamics/)

| Value | Confidence |
|---|---|
| `rubberCoefficient` | measured |
| `decelerationNormal` | documented |
| `decelerationFast` | documented |
| `maxOverscrollFractionOfView` | measured |
| `stopVelocityDpPerSec` | estimated |
| `spring` | estimated |

## Where to use it (examples)
- Any long feed or list.
- Settings screen.
- Chat message history.
- Photo grid.

## Example prompt
> Build ANIM-14 (Scroll · Rubber Band) so the feed stretches past top and bottom and springs back.

## Example wiring (Compose)
```kotlin
RubberBandScroll {
    Column { repeat(30) { Text("Row $it") } }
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
- 0.55 comes from community reverse engineering; two algebraic forms exist and are equivalent.
- Spring-back values estimated; the system uses its own critically-damped-like curve.
- 0.998/0.99 per-millisecond rates were not re-verified on a page this session.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
