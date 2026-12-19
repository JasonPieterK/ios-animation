# TAB-04 · Tab Bar · Swipe Between Tabs

- **Code:** `TAB-04`  **Folder:** `animations/26-tab-bar-swipe-between-tabs/`
- **Source video:** Video by arshan.adili (nav #4) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/TabBarSwipeTabs.kt` → `TabBarSwipeTabs`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/26-tab-bar-swipe-between-tabs.html` — tap the phone, drag, slow-mo, scrub

## Summary
Full-width pages sit side by side in a horizontal pager. Dragging sideways moves the pages 1:1 with the finger. A floating tab bar at the bottom holds 4 tabs; a dark capsule behind the selected tab is slid by the same offset, so it travels between tabs while the pages travel, and each label turns light as the capsule passes under it and dark as it leaves. On release the pages settle with a critically damped spring and the capsule settles with them.

## Trigger
Horizontal drag on the page area (or a tap on a tab). Scroll-linked while the finger is down; spring after release.

## Anatomy
- Pager: 4 pages, each as wide as the screen, content padded about 20 dp on each side. No parallax, scale or fade on the pages.
- Tab bar: floating pill 64 dp tall, 24 dp in from the left and right, 25 dp above the bottom; 4 equal cells (about 86 dp), icon + label side by side in each.
- Capsule: dark rounded indicator, 72 x 56 dp, centred in the selected cell (4 dp inside the pill height). Moves by one cell width (about 86 dp) per page.
- Labels: the label whose cell the capsule overlaps turns light, others stay dark. Colour follows the overlap, not a timer.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger down, drag sideways | pages at rest | page offset = finger distance | 1:1, scroll-linked |
| 0 to drag end | Capsule x | cell i | cell i +- 86 dp * (offset / 346 dp) | same value as the pages |
| 0 to drag end | Label colours | dark / light | blend with overlap | linear in overlap |
| release | Pages + capsule settle | remaining distance (about 20% of a page in the clip) | nearest page | critically damped spring d=1.0 k=400, starts with the finger velocity (about 480 px/s = 540 dp/s) |
| release + 250 | Settled (within 1 px) | — | — | about 0.25 s after release |
| tap tab | Pages + capsule | current | tapped page | same spring (tap not shown in the clip, assumed) |

## Values

```json
{
  "pages": 4,
  "barHeightDp": 64,
  "barInsetDp": 24,
  "barBottomDp": 25,
  "capsuleWidthDp": 72,
  "capsuleHeightDp": 56,
  "pageInsetDp": 20,
  "iconDp": 20,
  "snapFraction": 0.5,
  "flingVelocityDpPerSec": 400,
  "spring": {
    "dampingRatio": 1.0,
    "stiffness": 400
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.


| Value | Confidence |
|---|---|
| `barHeightDp` | measured |
| `barInsetDp` | measured |
| `barBottomDp` | measured |
| `capsuleWidthDp` | measured |
| `capsuleHeightDp` | measured |
| `pageInsetDp` | measured |
| `iconDp` | estimated |
| `snapFraction` | estimated |
| `flingVelocityDpPerSec` | estimated |
| `spring` | measured |

## Where to use it (examples)
- Coffee, plants or shop app: 4 sections, each a full page of cards.
- Media app: Songs, Albums, Artists, Playlists.
- Any app with 3-5 peer sections where swiping feels natural.

## Example prompt
> Build TAB-04 (Tab Bar · Swipe Between Tabs) as the main screen. Pages swipe sideways and the floating bar's capsule follows the swipe.

## Example wiring (Compose)
```kotlin
val pager = rememberPagerState { 4 }
TabBarSwipeTabs(
    labels = listOf("Beans", "Brew", "Cafes", "Bag"),
    state = pager,
) { index -> ScreenFor(index) }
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
- The clip is a screen demo: both swipes show a quick drag to about 80% of a page, a short pause, then release. The commit threshold (snapFraction 0.5) and fling velocity (400 dp/s) are guesses (standard pager values).
- Edge overscroll (swiping left of the first page) is not shown.
- Spring fit is from the tail of two releases at 60 fps, +-1 px noise in video; initial finger velocity is read from the last drag frames.
- Page gap: the pages look to meet edge to edge (pitch = screen width); a small gap (about 30 dp) between cards in one mid-drag frame is the cards' own side padding.
- Icon size and label size are not measured (about 20 dp icon, 12 sp label).
- Tap on a tab is not shown; assumed to run the same spring.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
