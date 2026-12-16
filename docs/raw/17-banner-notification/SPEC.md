# ANIM-17 · Banner · Notification

- **Code:** `ANIM-17`  **Folder:** `animations/17-banner-notification/`
- **Source video:** research: community-measured banner behavior; no video (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/Banner.kt` → `BannerHost`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/17-banner-notification.html` — tap the phone, drag, slow-mo, scrub

## Summary
A rounded card drops in from above the screen top with a slight overshoot, rests near the top, auto-dismisses after about 4 s, and can be swiped up (or flicked) to dismiss early.

## Trigger
An in-app event arrives (message, upload done). Tap the card to open its target.

## Anatomy
- Card: full width minus 8 dp margins, 22 dp corners, about 68 dp tall, soft shadow.
- Content: small app tile, title line, body line, time label.
- Rest position: 8 dp below the top safe area.
- Dismiss: auto after 4 s, swipe or flick up, or tap (opens target).

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Event arrives | — | — |  |
| 0-450 | Card translateY | -(height+inset) | 0 | spring d=0.75 k=300 |
| 0-450 | Card alpha | 0 | 1 | first 40% of progress |
| 4000 | Auto-dismiss starts |  |  | timer paused while finger down |
| 4000-4350 | Card translateY | 0 | -(height+inset) | spring d=1.0 k=500 |
| drag | Follows finger up; rubber-band 0.2 when pulled down |  |  |  |

## Values

```json
{
  "heightDp": 68,
  "sideMarginDp": 8,
  "topMarginDp": 8,
  "cornerDp": 22,
  "autoDismissMs": 4000,
  "swipeDismissDp": 24,
  "swipeFlingDpPerSec": 500,
  "pullDownResistance": 0.2,
  "spring": {
    "dampingRatio": 0.75,
    "stiffness": 300
  },
  "exitSpring": {
    "dampingRatio": 1.0,
    "stiffness": 500
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [Notification behavior guidance; no pixel numbers](https://developer.apple.com/design/human-interface-guidelines/notifications)

| Value | Confidence |
|---|---|
| `heightDp` | estimated |
| `sideMarginDp` | estimated |
| `topMarginDp` | estimated |
| `cornerDp` | estimated |
| `autoDismissMs` | estimated |
| `swipeDismissDp` | estimated |
| `swipeFlingDpPerSec` | estimated |
| `pullDownResistance` | estimated |
| `spring` | estimated |
| `exitSpring` | estimated |

## Where to use it (examples)
- New message while in another screen.
- Background upload finished.
- Offline/online status change.
- Timer or reminder fired.

## Example prompt
> Build ANIM-17 (Banner · Notification) to show an in-app message-received banner over any screen.

## Example wiring (Compose)
```kotlin
val state = rememberBannerState()
BannerHost(state) { AppNav() }
LaunchedEffect(event) { state.show(BannerData("Alex", "Lunch at 1?")) }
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
- All durations and springs are estimates; auto-dismiss 4-5 s is commonly reported.
- Notification stacking and queueing not modeled.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
