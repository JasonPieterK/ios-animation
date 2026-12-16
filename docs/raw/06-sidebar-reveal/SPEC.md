# ANIM-06 · Sidebar · Reveal

- **Code:** `ANIM-06`  **Folder:** `animations/06-sidebar-reveal/`
- **Source video:** ScreenRecording 21-09-20 (3.0 s) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/Sidebar.kt` → `SidebarHost`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/06-sidebar-reveal.html` — tap the phone, drag, slow-mo, scrub

## Summary
The whole page slides right and reveals a sidebar behind it. A strip of the page stays visible on the right. The sidebar content drifts in from the left and un-dims.

## Trigger
Tap the menu icon top-left, or swipe right.

## Anatomy
- Sidebar: sits behind the page, full screen.
- Page: left corners rounded (40 dp) and shadow while open; about 18% of it stays visible on the right.
- Close: tap the visible page strip, swipe left, pick an item, or back.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap menu icon | — | — |  |
| 0-400 | Page translateX | 0 | 82% width | spring d=1.0 k=420 |
| 0-400 | Sidebar translateX | -25% width | 0 | same spring (parallax) |
| 0-400 | Sidebar dim | 0.20 | 0 | same spring |
| close 0-350 | reverse |  |  |  |

## Values

```json
{
  "pageOffsetFraction": 0.82,
  "sidebarParallax": 0.25,
  "sidebarDim": 0.2,
  "pageCornerDp": 40,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 420
  },
  "flingVelocityDpPerSec": 1200
}
```

## Where to use it (examples)
- Main navigation: Projects, Code, Artifacts, Recents.
- Account or workspace switcher.
- Any top-level menu that replaces a bottom tab bar.

## Example prompt
> Build ANIM-06 (Sidebar · Reveal) as the main navigation. Open it from the hamburger icon in the home top bar.

## Example wiring (Compose)
```kotlin
val state = rememberSidebarState()
SidebarHost(state, sidebar = { MainNavigation(onItemClick = { scope.launch { state.close() } }) }) {
    HomeScreen(onMenuClick = { scope.launch { state.open() } })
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
- Page edge shadow strength is a guess.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
