# ANIM-09 · Toggle Switch · Thumb Slide

- **Code:** `ANIM-09`  **Folder:** `animations/09-toggle-switch/`
- **Source video:** research: Apple UISwitch docs (fixed-size control), public measurements 51x31 pt, community write-ups; no video (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/ToggleSwitch.kt` → `ToggleSwitch`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/09-toggle-switch.html` — tap the phone, drag, slow-mo, scrub

## Summary
A pill track with a round thumb. Tapping or dragging the thumb slides it to the other end while the track fades from grey to the accent color. While the finger is down the thumb stretches wider toward the travel direction, then springs back on release.

## Trigger
Tap the switch, or press and drag the thumb across the midpoint and release.

## Anatomy
- Track: 51 x 31 dp pill, fully rounded. Off = light grey, on = accent color.
- Thumb: white circle 27 dp, 2 dp inset from the track edge, soft shadow.
- Press: thumb width grows 27 to 34 dp, anchored to the edge it sits against (grows inward).
- Drag: thumb follows the finger inside the track; release past the midpoint commits, otherwise returns.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger down on switch | — | — | starts press stretch |
| 0-120 | Thumb width | 27 dp | 34 dp | spring d=0.8 k=900, only while pressed |
| 0-300 | Thumb x (tap) | 2 dp | 22 dp | spring d=0.75 k=500 (estimated) |
| 0-300 | Track color | off grey | accent | same progress value, linear color mix |
| release | Thumb width | 34 dp | 27 dp | same press spring |
| reverse | Turn off |  |  | same motion mirrored |

## Values

```json
{
  "trackWidthDp": 51,
  "trackHeightDp": 31,
  "thumbDp": 27,
  "thumbInsetDp": 2,
  "thumbPressedWidthDp": 34,
  "thumbShadowDp": 3,
  "commitFraction": 0.5,
  "trackOffColor": "#E3E3E3",
  "trackOnColor": "#34B058",
  "spring": {
    "dampingRatio": 0.75,
    "stiffness": 500
  },
  "pressSpring": {
    "dampingRatio": 0.8,
    "stiffness": 900
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Switch has a fixed system size; frame size is ignored (documented)](https://developer.apple.com/documentation/uikit/uiswitch/init(frame:).md)
- [Developer forum: default size 51 x 31 pt](https://developer.apple.com/forums/thread/675534)
- [Community: size is fixed at 51x31; scale transform leaves frame unchanged](https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/questions/25104605/changing-uiswitch-width-and-height)

| Value | Confidence |
|---|---|
| `trackWidthDp` | documented |
| `trackHeightDp` | documented |
| `thumbDp` | measured |
| `thumbInsetDp` | measured |
| `thumbPressedWidthDp` | estimated |
| `thumbShadowDp` | estimated |
| `commitFraction` | estimated |
| `trackOffColor` | estimated |
| `trackOnColor` | estimated |
| `spring` | estimated |
| `pressSpring` | estimated |

## Where to use it (examples)
- Settings rows: notifications, sync, dark mode.
- Form option inside a bottom sheet.
- Permission toggles in onboarding.
- Per-item enable switch in a list.

## Example prompt
> Build ANIM-09 (Toggle Switch · Thumb Slide) as the notifications toggle in the settings list, with thumb stretch on press.

## Example wiring (Compose)
```kotlin
var on by remember { mutableStateOf(false) }
ToggleSwitch(checked = on, onCheckedChange = { on = it })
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
- Thumb stretch amount and both spring parameters are estimated from slow-motion observation, not documented.
- Haptic tick on commit is not specified; add HapticFeedbackType.TextHandleMove if wanted.
- Dark mode colors not captured.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
