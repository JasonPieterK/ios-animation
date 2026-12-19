# TAB-03 · Tab Bar · Grows Into Menu

- **Code:** `TAB-03`  **Folder:** `animations/25-tab-bar-grows-into-menu/`
- **Source video:** Video by arshan.adili (nav #3) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/TabBarGrowsIntoMenu.kt` → `TabBarGrowsIntoMenu`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/25-tab-bar-grows-into-menu.html` — tap the phone, drag, slow-mo, scrub

## Summary
A floating bar holds 4 tabs and a round action button at its right end. Tapping the action button makes the bar itself grow upward into a menu panel (bottom edge fixed, a little wider, same corner radius) with a springy overshoot. The tabs fade out first, the page behind blurs and dims, the action button turns its plus into a cross, and the menu rows fade in one after another. Closing is the reverse (not shown in the clip).

## Trigger
Tap the action button. Close with the same button (assumed), a tap outside, or Back. One time-based spring drives the shape; row fades are timed after it.

## Anatomy
- Bar: floating capsule, 62 dp tall, 335 dp wide (inset 28 dp left and right), 25 dp above the bottom edge. 4 tab icons on the left, round action button at the right end.
- Action button: 45 dp circle, 9 dp from the bar's right and bottom edges. It stays in the bottom-right corner of the growing shape.
- Panel (same surface as the bar): 360 dp wide (inset 16 dp), 420 dp tall, same bottom edge, corner radius about 30 dp the whole time.
- Panel content: a small section label at the top, then 4 rows (icon tile, title, subtitle) about 69 dp apart. Content is anchored to the panel's top edge and moves with it.
- Backdrop: the page behind blurs and dims, driven by the same progress.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap the action button | — | — | trigger; the first visible movement is 1 frame later |
| 0-900 | Panel top edge (bottom edge fixed) | 62 dp tall | 420 dp tall, overshoot about 9% (about 32 dp) at about 440 ms | spring d=0.62 k=86, mass 1 |
| 0-900 | Panel left and right edges | inset 28 dp | inset 16 dp, same overshoot | same progress as the top edge |
| 0-900 | Corner radius | about 30 dp | about 30 dp | does not change (bar is a fully round capsule of 62 dp) |
| 30-130 | Tab icons alpha | 1 | 0 | fast fade, gone before the panel is a third open |
| 0-300 | Backdrop dim and blur | none | dim about 28% black, blur about 6 dp | linear in the same progress, clamped at 1 |
| 0-300 | Action button size and place | 45 dp, 9 dp from corner | 49 dp, 6 dp from corner | follows the bottom-right corner |
| 170-300 | Action button glyph | plus | cross (rotated 45 deg) | short rotation, late in the opening |
| 200-250 | Section label | hidden | visible | fade |
| 250-480 | Menu rows | alpha 0, slightly blurred | alpha 1 | each row fades in about 70 ms, rows start 67 ms apart |
| reverse | Close | 420 dp | 62 dp | not in the clip; same spring assumed, rows and tabs fade fast |

## Values

```json
{
  "barHeightDp": 62,
  "barInsetDp": 28,
  "bottomInsetDp": 25,
  "panelInsetDp": 16,
  "panelHeightDp": 420,
  "cornerDp": 30,
  "fabDp": 45,
  "fabScaleOpen": 1.1,
  "fabInsetClosedDp": 9,
  "fabInsetOpenDp": 6,
  "fabRotateDeg": 45,
  "tabsFadeDelayMs": 30,
  "tabsFadeMs": 100,
  "scrimAlpha": 0.285,
  "backdropBlurDp": 6,
  "itemsStartMs": 250,
  "itemStaggerMs": 67,
  "itemFadeMs": 70,
  "itemBlurDp": 4,
  "spring": {
    "dampingRatio": 0.62,
    "stiffness": 86
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.


| Value | Confidence |
|---|---|
| `barHeightDp` | measured |
| `barInsetDp` | measured |
| `bottomInsetDp` | measured |
| `panelInsetDp` | measured |
| `panelHeightDp` | measured |
| `cornerDp` | measured |
| `fabDp` | measured |
| `fabScaleOpen` | measured |
| `fabInsetClosedDp` | estimated |
| `fabInsetOpenDp` | estimated |
| `fabRotateDeg` | measured |
| `tabsFadeDelayMs` | measured |
| `tabsFadeMs` | measured |
| `scrimAlpha` | measured |
| `backdropBlurDp` | estimated |
| `itemsStartMs` | measured |
| `itemStaggerMs` | measured |
| `itemFadeMs` | estimated |
| `itemBlurDp` | estimated |
| `spring` | measured |

## Where to use it (examples)
- Recipe, notes or finance app: a create menu that comes out of the bottom bar.
- Any app whose bottom bar has one primary add button.
- Quick-actions menu that should feel attached to the bar.

## Example prompt
> Build TAB-03 (Tab Bar · Grows Into Menu) on the bottom bar. Tapping the round add button makes the bar grow upward into a menu panel with a springy overshoot; tabs fade out, the page blurs and dims, menu rows fade in one by one.

## Example wiring (Compose)
```kotlin
val state = rememberTabBarGrowsIntoMenuState()
Box(Modifier.fillMaxSize()) {
    Box(Modifier.fillMaxSize().menuBackdrop(state)) { /* page */ }
    TabBarGrowsIntoMenu(
        state = state,
        tabs = { i -> /* icon i */ }, tabCount = 4,
        items = listOf("New list", "Scan", "Add recipe", "Plan week"),
        onItem = { /* ... */ state.close() },
        modifier = Modifier.align(Alignment.BottomCenter),
    )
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
- The clip shows only the opening. Closing (reverse), the close trigger and any drag to close are not shown; the same spring is assumed.
- Backdrop blur radius is a guess (about 6 dp): the video compression hides it. Dim is measured (page brightness falls to 72%).
- The action button looks like two layers in the clip (the bar's button rotates and fades while a panel button appears and rotates later). One button that grows slightly and rotates 45 degrees is used.
- Row fade shape (opacity plus a little blur) is read from 3 to 4 frames per row; the fade length could be 70 to 100 ms.
- Overshoot is measured on the top edge only; width overshoots about 1 px on each side.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
