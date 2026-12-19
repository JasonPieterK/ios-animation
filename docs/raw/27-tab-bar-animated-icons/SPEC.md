# TAB-05 · Tab Bar · Animated Icons

- **Code:** `TAB-05`  **Folder:** `animations/27-tab-bar-animated-icons/`
- **Source video:** Video by arshan.adili (nav #5) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/TabBarAnimatedIcons.kt` → `TabBarAnimatedIcons`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/27-tab-bar-animated-icons.html` — tap the phone, drag, slow-mo, scrub

## Summary
A plain floating bottom bar with 4 icon + label tabs. Tapping a tab makes its own icon play a short one-shot animation (about 0.8 s) and the label takes the tab's colour. In the clip, the drop icon lifts as an outline, fills from the bottom, falls back and bursts a ring and a fan of small dots; the leaf icon pops 25% bigger while turning solid and straightening, and two small specks float up and fade.

## Trigger
Tap a tab. Time-based tween (no spring), plays once, restarts from 0 on every tap.

## Anatomy
- Bar: floating pill 82 dp tall, 16 dp in from each side, 27 dp above the bottom; 4 equal cells; no moving indicator.
- Cell: 30 dp icon box over a short label (11 sp). The selected cell has a coloured, semi-bold label; the others are grey.
- Icon: outline when idle; solid in the tab colour after the tap. Each tab has its own animation style.
- Burst layer: ring and dots (drop style) or floating specks (leaf style) drawn around the icon, not clipped by the bar, fading to 0 on their own.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap (release) | idle outline | — | trigger |
| 0-100 | DROP: icon lifts | 0 dp | -24 dp | ease-out |
| 80-220 | DROP: fills from the bottom | outline | solid | linear |
| 180-260 | DROP: falls back, small squash (scale up to 1.12) | -24 dp | 0 | ease-in |
| 210-650 | DROP: ring radius, opacity | 14 dp, 0.5 | 68 dp, 0 | ease-out radius, linear fade |
| 210-800 | DROP: 7 dots fan across the top, size 8 -> 4 dp | radius 24 dp | radius 60 dp | ease-out, fade ease-in |
| 0-150 | LEAF: outline -> solid | outline | solid | linear |
| 0-140 | LEAF: scale | 1.0 | 1.25 | ease-out |
| 140-300 | LEAF: scale back, rotation -25 deg -> 0 | 1.25 | 1.0 | ease-out |
| 150-750 | LEAF: 2 specks rise 28 dp and fade | opacity 0.8 | 0 | ease-out |
| 0-150 | Label colour | grey | tab colour | linear |

## Values

```json
{
  "barHeightDp": 82,
  "barInsetDp": 16,
  "barBottomDp": 27,
  "iconDp": 30,
  "labelFadeMs": 150,
  "liftDp": 24,
  "liftMs": 100,
  "fillStartMs": 80,
  "fillMs": 140,
  "fallStartMs": 180,
  "fallMs": 80,
  "ringStartMs": 210,
  "ringMs": 440,
  "ringStartRadiusDp": 14,
  "ringEndRadiusDp": 68,
  "dotCount": 7,
  "dotsMs": 590,
  "dotStartRadiusDp": 24,
  "dotEndRadiusDp": 60,
  "dotSizeDp": 8,
  "leafFillMs": 150,
  "leafScalePeak": 1.25,
  "leafPopMs": 140,
  "leafSettleMs": 160,
  "leafRotateDeg": 25,
  "leafSpecks": 2,
  "leafSpeckRiseDp": 28,
  "leafSpeckMs": 600,
  "totalMs": 800
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.


| Value | Confidence |
|---|---|
| `barHeightDp` | measured |
| `barInsetDp` | measured |
| `barBottomDp` | measured |
| `iconDp` | measured |
| `liftDp` | measured |
| `liftMs` | measured |
| `fillMs` | measured |
| `ringMs` | measured |
| `ringEndRadiusDp` | measured |
| `dotCount` | measured |
| `dotsMs` | measured |
| `leafScalePeak` | estimated |
| `leafRotateDeg` | estimated |
| `leafSpeckRiseDp` | estimated |
| `labelFadeMs` | estimated |

## Where to use it (examples)
- Plant, habit or weather app: each tab icon reacts in its own way (leaf grows, drop falls).
- Playful consumer app with 4-5 tabs.
- Any bottom bar where the tap needs a small reward.

## Example prompt
> Build TAB-05 (Tab Bar · Animated Icons) as the bottom bar. Each tab icon plays a short one-shot animation when tapped.

## Example wiring (Compose)
```kotlin
var sel by remember { mutableIntStateOf(0) }
TabBarAnimatedIcons(
    labels = listOf("Plants", "Water", "Schedule", "Profile"),
    selected = sel, onSelect = { sel = it },
    modifier = Modifier.align(Alignment.BottomCenter),
)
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
- Only 2 of 4 tabs are tapped in the clip (the drop and the leaf); the calendar and person tabs are not shown. A simple pop (scale 1.2) is a guess.
- Easing is read from frame positions (+-1 frame), not fitted exactly; no spring overshoot is visible except the small leaf pop.
- Times start at the finger release; the clip shows a grey touch circle (a screen-recording overlay) for about 0.12 s before, which is not part of the app and is not copied.
- Dot angles and counts are read from the frames (7 dots over the top arc); exact angles are within about 10 degrees.
- Switching away from a tab (the old tab going back to outline) is not shown; assumed instant to the grey outline.
- Burst layers are drawn outside the bar bounds in the clip (ring reaches 68 dp radius, wider than the bar is tall); keep the bar unclipped.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
