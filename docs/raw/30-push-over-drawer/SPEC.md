# NAV-07 · Navigation · Push-Over Drawer

- **Code:** `NAV-07`  **Folder:** `animations/30-push-over-drawer/`
- **Source video:** Video by arshan.adili (nav #7) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/PushOverDrawer.kt` → `PushOverDrawer`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/30-push-over-drawer.html` — tap the phone, drag, slow-mo, scrub

## Summary
Tap the menu button and the whole screen is pushed over to the right and turned slightly away, like a card seen in perspective. About 33% of it stays visible on the right, shrunk to 87%, with large rounded corners and a soft shadow. A drawer menu is revealed behind it. The card springs out with a visible overshoot (about 9% past its rest position) and settles in about 0.8 s. The drawer rows then fade in and slide in from the left one after another, about 53 ms apart. No dimming, no parallax on the drawer.

## Trigger
Tap the menu button top-left. Closing is not shown in the clip: assumed tap on the visible card, drag left, or back.

## Anatomy
- Drawer layer: fixed full-screen solid colour behind the page. It never moves, scales or dims. Holds a profile header (avatar, name, plan line) and 6 rows (icon + label), 57 dp pitch, 30 dp from the left edge.
- Page card: the whole previous screen. Pivot at its centre. Moves by 56.6% of the width, scales to 0.87 and rotates about the vertical axis by 17.5 degrees so the right edge is nearer the viewer than the left edge (left edge about 83% of full height, right edge about 86%). Camera distance about 1125 dp.
- Resting position: card left edge at 67% of the screen width. The rest of the card runs off-screen to the right.
- Card corners: 0 at rest, about 50 dp (before scaling) when open, all four corners.
- Card shadow: soft, about 40 dp blur, about 40% black, darkens the drawer next to the left edge. The card itself is not dimmed.
- Drawer items: header first, then rows. Each one fades 0 to 1 and slides in from 40 dp to the left with a small overshoot. Start delays: header 145 ms, row i at 200 + 53 x i ms after the tap.
- One progress value p (0 closed, 1 open, overshoots to about 1.09) drives the card. The item stagger is a separate time-based clock started when the drawer opens.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap menu button | — | — | touch ring on the button; no press scale seen |
| 0-15 | Nothing moves yet | — | — | first frame of motion is at about 20 ms |
| 20-260 | Card translate, scale, rotate, corner radius | p 0 | p 0.97 | one spring, speed rises to about 1050 px/s (video) in 3 frames, then eases |
| 390 | Card reaches its peak | p 1.0 | p 1.09 | overshoot about 9%; card is slightly smaller and further right than rest |
| 390-780 | Card settles | p 1.09 | p 1.0 | spring d=0.62 k=90, rest by about 780 ms |
| 145 | Header (avatar, name, plan) starts | alpha 0, x -40 dp | alpha 1, x 0 | spring d=0.7 k=500, fade done in about 150 ms |
| 200 | Row 1 starts | alpha 0, x -40 dp | alpha 1, x 0 | each next row +53 ms |
| 465 | Row 6 starts (last) | alpha 0, x -40 dp | alpha 1, x 0 | all rows in place at about 650 ms |
| item end | Slight overshoot on x | x 0 | +3 dp then 0 | about 7% overshoot |
| 780+ | Hold | — | — | clip cuts to the next screen about 1.4 s after the tap; no close shown |
| close | Card swings back with a wiggle | p 1 | p 0 (dips to about -0.16, then rests) | closeSpring d=0.50 k=120; rows fade out in about 120 ms, no stagger. Assumed: not shown in the clip |

## Values

```json
{
  "cardTranslateFraction": 0.566,
  "cardLeftFraction": 0.67,
  "cardScale": 0.87,
  "cardRotateYDeg": 17.5,
  "cameraDistanceDp": 1125,
  "cardCornerDp": 50,
  "shadowDp": 40,
  "shadowAlpha": 0.4,
  "spring": {
    "dampingRatio": 0.62,
    "stiffness": 90
  },
  "itemSpring": {
    "dampingRatio": 0.7,
    "stiffness": 500
  },
  "itemSlideDp": 40,
  "headerDelayMs": 145,
  "itemStartDelayMs": 200,
  "itemStaggerMs": 53,
  "closeItemFadeMs": 120,
  "drawerPadStartDp": 30,
  "avatarDp": 63,
  "headerCenterYDp": 127,
  "itemFirstCenterDp": 270,
  "itemPitchDp": 57,
  "edgeOpenZoneDp": 24,
  "dismiss": {
    "fractionThreshold": 0.5,
    "velocityDpPerSec": 1200
  },
  "closeSpring": {
    "dampingRatio": 0.5,
    "stiffness": 120
  }
}
```

## Where to use it (examples)
- Main navigation of a media, notes or mail app where the profile sits at the top of the menu.
- Account or workspace switcher that keeps a peek of the current screen.
- Any hamburger menu that should feel like pushing the page away, not sliding over it.

## Example prompt
> Build NAV-07 (Navigation · Push-Over Drawer) as the main menu of the Home screen. The hamburger button opens it, the visible strip of the page closes it.

## Example wiring (Compose)
```kotlin
var open by remember { mutableStateOf(false) }
PushOverDrawer(open, onOpenChange = { open = it },
    drawer = { item ->
        ProfileHeader(Modifier.then(item(0)))
        listOf("Home", "Library", "Downloads").forEachIndexed { i, t -> MenuRow(t, Modifier.then(item(i + 1))) }
    }) {
    HomeScreen(onMenuClick = { open = true })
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
- Closing is never shown: the next demo wipes over the open drawer. The close spring (livelier than opening, so the card visibly wiggles past the left edge), the close triggers and the item fade-out are assumed.
- Dragging the card (follow the finger, fling thresholds, edge swipe to open) is not shown. The numbers 0.5 and 1200 dp/s and the 24 dp edge zone are guesses copied from the other drawers in this library.
- Angle and camera distance trade off: the clip gives two edge heights only. 10 degrees at 600 dp, 17.5 at 1125 dp and 22 at 1700 dp all fit within 1 px. The pair 17.5 and 1125 was picked. The sign of rotationY differs between platforms (see the code comments); check the right edge looks bigger than the left edge.
- The card right edge is off-screen, so its width after rotation is not measured. Only the left edge position (67%) and the heights at two columns are.
- Item slide distance (40 dp) is estimated from low-contrast frames; the fade and stagger timings are good to about 1 frame.
- Corner radius is measured on screen (about 40 px) and divided by the scale; the start radius is assumed 0 because the screen's own corners are clipped by the device.
- Spring starts with a small initial speed in the best fit (about 0.4 widths/s). Starting from rest fits within about 2 px as well.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
