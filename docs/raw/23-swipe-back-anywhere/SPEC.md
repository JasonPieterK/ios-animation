# NAV-06 · Navigation · Swipe Back Anywhere

- **Code:** `NAV-06`  **Folder:** `animations/23-swipe-back-anywhere/`
- **Source video:** Video by arshan.adili (nav #10) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/SwipeBackAnywhere.kt` → `SwipeBackAnywhere`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/23-swipe-back-anywhere.html` — tap the phone, drag, slow-mo, scrub

## Summary
Drag right from anywhere on the top screen (not only the edge) and the screen follows the finger 1:1. The screen underneath slides in from the left (27% of width), lights up from a 25% dim, and the tab bar stays fixed. Release past halfway or with a fling and the screen springs off to the right. Otherwise it springs back. Difference from NAV-01: the gesture covers the whole screen, so it needs a horizontal-vs-vertical intent lock and must not fight scrolling content.

## Trigger
Drag right anywhere on the top screen, or press the back button.

## Anatomy
- Top screen: full screen, translateX = finger dx (1:1), shadow on its left edge, no extra corner radius.
- Underlay screen: starts 27% of the width to the left, moves to 0 as the top screen leaves, dim 25% to 0.
- Tab bar: shared and fixed. It does not move or fade during the swipe.
- Gesture start region: the whole top screen (NAV-01 uses a 20 dp strip on the left edge only).
- Intent lock: after 8 dp of movement the gesture locks to horizontal if |dx| > 1.5 x |dy| (right drag only). Otherwise vertical scrolling keeps it. Once locked, the list stops scrolling.
- Scrolling content: a horizontal-only pager or carousel inside the screen should win the gesture first (let it consume drags until it reaches its start).
- Release: complete if progress passes 50% or the rightward velocity is above 800 dp/s, else cancel. One spring finishes both ways, carrying the release velocity.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Touch down in the middle of the screen | — | — | no change until the slop is passed |
| 0-370 | Top screen translateX | 0 | about 41% of width | follows the finger 1:1, no lag, no rubber band |
| 0-370 | Underlay translateX | -27% width | -16% width | moves with the top screen, 0.27 x remaining distance |
| 0-370 | Underlay dim | 0.25 | 0.15 | linear in progress |
| 370-520 | Finger pauses (hold) | — | — | screen stays under the finger |
| 520 | Release with a fling | — | — | about 1200-1500 dp/s to the right |
| 520-700 | Top screen translateX | about 41% of width | 100% width | spring d=1.0 k=400, starts with the release velocity |
| 520-700 | Underlay translateX and dim | -16% width / 0.15 | 0 / 0 | same spring |
| cancel | Release slow and under 50% |  |  | spring back to 0 with the same spring |

## Values

```json
{
  "underlayParallax": 0.27,
  "underlayDim": 0.25,
  "underlayScale": 1.0,
  "followRatio": 1.0,
  "topCornerDp": 0,
  "shadowDp": 24,
  "shadowAlpha": 0.25,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 400
  },
  "intentSlopDp": 8,
  "intentRatio": 1.5,
  "dismiss": {
    "fractionThreshold": 0.5,
    "velocityDpPerSec": 800
  }
}
```

## Where to use it (examples)
- Any pushed detail screen: list to detail, feed to post, settings sub-pages.
- Full-screen stacks where an edge strip is too small to hit one-handed.
- Screens with a fixed bottom tab bar that stays put during the swipe.

## Example prompt
> Build NAV-06 (Navigation · Swipe Back Anywhere) for the Lessons list to Lesson detail screen. A right drag anywhere on the detail goes back, vertical scrolling still works.

## Example wiring (Compose)
```kotlin
var open by remember { mutableStateOf(false) }
SwipeBackAnywhere(open, onBack = { open = false },
    root = { LessonList(onItemClick = { open = true }) },
    detail = { LessonDetail() })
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
- Release thresholds are not measurable from one clip: 0.5 of the width and 800 dp/s are chosen. The clip shows a completion at about 41% travel with a 1200-1500 dp/s fling.
- The cancel spring was never shown. It uses the same spring as the completion.
- The finger touch indicator and the status bar were ignored.
- Intent-lock numbers (8 dp, 1.5) are common practice, not measured.
- Spring fit is loose: damping 1.0, stiffness 350-500 all fit within 2 px.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
