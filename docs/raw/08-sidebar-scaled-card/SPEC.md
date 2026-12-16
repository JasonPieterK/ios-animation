# ANIM-08 · Sidebar · Scaled Card

- **Code:** `ANIM-08`  **Folder:** `animations/08-sidebar-scaled-card/`
- **Source video:** 1000051292 (5.6 s, iPad split view, dark theme) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/SidebarCard.kt` → `SidebarCardHost`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/08-sidebar-scaled-card.html` — tap the phone, drag, slow-mo, scrub

## Summary
The page turns into a rounded, slightly smaller card and slides right, revealing a sidebar behind it. The sidebar title stays; its list fades and drifts in from the left once the card is part-way across.

## Trigger
Tap the menu icon top-left, or swipe right. Tap the visible card, swipe left, or press back to close.

## Anatomy
- Sidebar: solid black behind the page. Header (logo/title) always visible; list below fades and slides in.
- Page card: scales to 91% (anchored left, centered vertically), 32 dp rounded corners on all four sides, 1 dp hairline border, no dim.
- Resting position: card left edge at 83% of the width; the rest of the card runs off-screen to the right.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap menu icon | — | — |  |
| 0-400 | Card translateX | 0 | 83% width | spring d=1.0 k=420 |
| 0-400 | Card scale (origin left-center) | 1.00 | 0.91 | same spring |
| 0-400 | Card corner radius | 0 dp | 32 dp | same spring |
| 0-400 | Card hairline border | off | 1 dp white 12% | visible whenever progress > 0 |
| 35%-100% progress | Sidebar list alpha | 0 | 1 | header stays at 1 the whole time |
| 0-400 | Sidebar list translateX | -40 dp | 0 | same spring |
| close 0-350 | reverse |  |  | list fades out first while the card slides back |

## Values

```json
{
  "pageOffsetFraction": 0.83,
  "pageScale": 0.91,
  "pageCornerDp": 32,
  "borderDp": 1,
  "borderColor": "#1FFFFFFF",
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 420
  },
  "contentFadeStart": 0.35,
  "contentSlideDp": 40,
  "flingVelocityDpPerSec": 1200,
  "sidebarColor": "#000000"
}
```

## Where to use it (examples)
- Workspace or channel switcher (Everything, channels, folders, New channel).
- Main navigation on dark-themed apps where a flat slide would look heavy.
- Any sidebar where the page should feel like a card lifted off the background.

## Example prompt
> Build ANIM-08 (Sidebar · Scaled Card) as the channel sidebar. Open it from the menu icon in the chat top bar; keep the 'Claude Duet' title fixed and fade in the channel list.

## Example wiring (Compose)
```kotlin
val state = rememberSidebarCardState()
SidebarCardHost(
    state,
    sidebarHeader = { WorkspaceTitle() },
    sidebarContent = { ChannelList(onChannelClick = { scope.launch { state.close() } }) },
) {
    ChatScreen(onMenuClick = { scope.launch { state.open() } })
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
- Recorded on a tablet split view; scale and offsets are measured from that window, so check them on a phone.
- Corner radius and border opacity are estimated from a small strip.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
