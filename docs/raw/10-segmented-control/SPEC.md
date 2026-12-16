# ANIM-10 · Segmented Control · Sliding Pill

- **Code:** `ANIM-10`  **Folder:** `animations/10-segmented-control/`
- **Source video:** research: Apple HIG segmented controls, UISegmentedControl docs, community measurements; no video (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/SegmentedControl.kt` → `SegmentedControl`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/10-segmented-control.html` — tap the phone, drag, slow-mo, scrub

## Summary
A grey rounded bar holds 2-5 equal text segments. A white pill marks the selected one. Tapping another segment slides the pill there with a springy glide; the pressed segment's pill shrinks slightly while the finger is down.

## Trigger
Tap a segment, or press the pill and drag across segments.

## Anatomy
- Track: 32 dp tall rounded rectangle, light grey, full width, equal-width segments.
- Pill: white rounded rectangle inset 2 dp, soft shadow, width = segment width minus insets.
- Labels: centered text; selected label is semibold, unselected regular, color cross-fades.
- Press: the pill under the finger scales to about 0.95 and returns on release.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger down on segment | — | — | pill press scale starts |
| 0-100 | Pill scale | 1.0 | 0.95 | spring d=0.8 k=900, only if pressing the pill itself |
| 0-350 | Pill x | segment A | segment B | spring d=0.85 k=450 (estimated) |
| 0-350 | Label weight/color | regular grey | semibold dark | cross-fade by distance to pill |
| release | Pill scale | 0.95 | 1.0 | press spring |

## Values

```json
{
  "heightDp": 32,
  "trackCornerDp": 9,
  "pillInsetDp": 2,
  "pillCornerDp": 7,
  "pillPressedScale": 0.95,
  "labelSp": 13,
  "pillShadowDp": 2,
  "trackColor": "#EDEDED",
  "pillColor": "#FFFFFF",
  "dragSnapOnRelease": true,
  "spring": {
    "dampingRatio": 0.85,
    "stiffness": 450
  },
  "pressSpring": {
    "dampingRatio": 0.8,
    "stiffness": 900
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Usage guidance (2-5 segments, equal width). Not fetched in detail](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)
- [Component reference](https://developer.apple.com/documentation/uikit/uisegmentedcontrol)

| Value | Confidence |
|---|---|
| `heightDp` | measured |
| `trackCornerDp` | estimated |
| `pillInsetDp` | estimated |
| `pillCornerDp` | estimated |
| `pillPressedScale` | estimated |
| `labelSp` | estimated |
| `pillShadowDp` | estimated |
| `trackColor` | estimated |
| `pillColor` | estimated |
| `spring` | estimated |
| `pressSpring` | estimated |

## Where to use it (examples)
- Filter row above a list: All / Unread / Starred.
- Day / Week / Month switcher in a calendar header.
- Chat settings: Model A / Model B / Model C.
- Map/list view mode switch.

## Example prompt
> Build ANIM-10 (Segmented Control · Sliding Pill) as the All/Unread/Starred filter above the inbox list.

## Example wiring (Compose)
```kotlin
var sel by remember { mutableIntStateOf(0) }
SegmentedControl(listOf("All", "Unread", "Starred"), sel, onSelect = { sel = it })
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
- Springs and press scale are estimated from slow-motion observation.
- Divider fade between unselected segments is not modeled.
- Compose has no native equivalent: this is a custom component.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
