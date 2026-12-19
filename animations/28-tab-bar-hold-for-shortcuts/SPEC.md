# TAB-06 · Tab Bar · Hold For Shortcuts

- **Code:** `TAB-06`  **Folder:** `animations/28-tab-bar-hold-for-shortcuts/`
- **Source video:** Video by arshan.adili (nav #8) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/TabBarHoldShortcuts.kt` → `TabBarHoldShortcuts`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/28-tab-bar-hold-for-shortcuts.html` — tap the phone, drag, slow-mo, scrub

## Summary
Press and hold one tab of a floating bottom bar. A thin ring fills around the pressed tab; at about 0.4 s the page behind blurs and dims and a rounded shortcut card pops out above the tab, growing from about 62% with a small overshoot while its rows fade in one after another. The tab bar itself stays sharp.

## Trigger
Press and hold a tab for about 390 ms without moving (long press). A quick tap still selects the tab. Dismiss: tap outside, tap a shortcut or Back (dismiss not shown in the clip).

## Anatomy
- Page: full-screen content behind the bar. Gets blurred and dimmed; not interactive while the menu is open.
- Tab bar: floating rounded bar, 4 equal tabs (icon over label), about 17 dp from the sides and 25 dp above the bottom. Stays sharp above the blur.
- Press highlight: a light circle (about 52 dp) behind the pressed tab icon, with a ring (about 74 dp, 4.5 dp stroke) that fills clockwise during the hold.
- Scrim: dark overlay on the page only, about 33% black.
- Shortcut card: 247 x 274 dp, corner 28 dp, light surface, 4 rows (icon, title, subtitle) with 13 dp padding. Sits 29 dp above the bar, about 21 dp left of the pressed tab centre.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger down on a tab | — | — | long-press timer starts |
| 0-30 | Press highlight circle appears | 0 | 1 | no ring yet |
| 30-230 | Ring fills clockwise | 0% | 100% | linear, about 200 ms |
| 230-390 | Ring complete, finger holds | 100% | 100% | nothing moves |
| 390 | Long press fires (trigger) | — | — | hold time about 0.39 s after down |
| 390-550 | Page blur and dim | blur 0, scrim 0 | blur about 16 dp, scrim 0.33 | near linear tween 160 ms, tab bar excluded |
| 390-440 | Ring | scale 1, alpha 1 | scale 1.15, alpha 0 | fades out as the menu starts |
| 400-900 | Card scale | 0.62 | 1.0 | spring d=0.58 k=190, overshoot to 1.04 at about 290 ms |
| 400-900 | Card alpha | 0 | 1 | same progress, mostly opaque by 100 ms |
| 520-760 | Row fade-in | 0 | 1 | 4 rows, first at about 130 ms after the card starts, 50 ms stagger, 130 ms each |
| reverse | Tap outside, tap a row, Back | 1 | 0 | not in the clip; guessed tween 180 ms ease-in, blur and dim 160 ms |

## Values

```json
{
  "barHeightDp": 78,
  "barSideInsetDp": 17,
  "barBottomInsetDp": 25,
  "pressCircleDp": 52,
  "ringDp": 74,
  "ringStrokeDp": 4.5,
  "ringStartMs": 30,
  "ringFillMs": 200,
  "longPressMs": 390,
  "ringExitScale": 1.15,
  "blurDp": 16,
  "scrimAlpha": 0.33,
  "blurDimMs": 160,
  "menuWidthDp": 247,
  "menuHeightDp": 274,
  "menuCornerDp": 28,
  "menuRowDp": 62,
  "menuPadDp": 13,
  "menuGapAboveBarDp": 29,
  "menuShiftLeftOfTabDp": 21,
  "menuEdgeInsetDp": 16,
  "menuStartScale": 0.62,
  "menuOriginBelowBottomDp": 126,
  "rowFadeStartProgress": 0.55,
  "rowStaggerProgress": 0.06,
  "rowFadeProgress": 0.25,
  "closeTweenMs": 180,
  "spring": {
    "dampingRatio": 0.58,
    "stiffness": 190
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.


| Value | Confidence |
|---|---|
| `barHeightDp` | estimated |
| `barSideInsetDp` | measured |
| `barBottomInsetDp` | measured |
| `pressCircleDp` | estimated |
| `ringDp` | measured |
| `ringStrokeDp` | estimated |
| `ringStartMs` | measured |
| `ringFillMs` | measured |
| `longPressMs` | measured |
| `ringExitScale` | estimated |
| `blurDp` | estimated |
| `scrimAlpha` | measured |
| `blurDimMs` | measured |
| `menuWidthDp` | measured |
| `menuHeightDp` | measured |
| `menuCornerDp` | estimated |
| `menuRowDp` | estimated |
| `menuPadDp` | estimated |
| `menuGapAboveBarDp` | measured |
| `menuShiftLeftOfTabDp` | measured |
| `menuEdgeInsetDp` | estimated |
| `menuStartScale` | measured |
| `menuOriginBelowBottomDp` | measured |
| `rowFadeStartProgress` | estimated |
| `rowStaggerProgress` | estimated |
| `rowFadeProgress` | estimated |
| `closeTweenMs` | guessed |
| `spring` | measured |

## Where to use it (examples)
- Smart-home or settings app: hold Scenes to pick a scene.
- Social or media app: hold Compose or Library for new post, upload, playlist shortcuts.
- Shopping app: hold Orders or Cart for recent orders, track, reorder.
- Any bottom tab bar where a tab has 3-5 quick actions.

## Example prompt
> Build TAB-06 (Tab Bar · Hold For Shortcuts) on the main bottom tab bar. Long-pressing the Scenes tab fills a ring, blurs and dims the page and pops a shortcut card above the tab.

## Example wiring (Compose)
```kotlin
var sel by remember { mutableIntStateOf(0) }
TabBarHoldShortcuts(
    tabs = listOf("Home", "Rooms", "Scenes", "Climate"),
    selected = sel, onSelect = { sel = it },
    shortcuts = { tab -> if (tab == 2) listOf(ShortcutItem("Good morning", "Blinds up"), ShortcutItem("Movie night", "Dim lights")) else emptyList() },
    onShortcut = { tab, index -> /* run it */ },
) {
    /* page content: blurred and dimmed while the card is open */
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
- Dismiss is not in the clip (it cuts to the next phone while the card is still open). Close animation, tap-outside and Back are guesses: 180 ms ease-in on the card, 160 ms on blur and dim.
- Only the third tab was held. Card position for other tabs is guessed: same offset from the tab centre, clamped 16 dp from the screen edges.
- Blur radius is estimated from image sharpness (drops by about 90%); the exact radius is unknown.
- Row icons, titles and the card colour are not copied (motion only). Row fade timing is read from 4 frames at 60 fps (+-1 frame).
- Release without moving the finger after the card opened: not shown. Assumed the card stays open (a drag onto a row to pick is not shown either).
- Haptic or sound at the trigger moment cannot be seen in a screen recording.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
