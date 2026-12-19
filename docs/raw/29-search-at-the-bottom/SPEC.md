# SRC-02 · Search · At The Bottom

- **Code:** `SRC-02`  **Folder:** `animations/29-search-at-the-bottom/`
- **Source video:** Video by arshan.adili (nav #6) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/SearchAtBottom.kt` → `SearchAtBottom`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/29-search-at-the-bottom.html` — tap the phone, drag, slow-mo, scrub

## Summary
A search field floats near the bottom of the screen, within thumb reach. Tapping it raises the keyboard; the field rides on top of the keyboard while the page behind blurs and dims in step with it. As the user types, result rows stack upward from the field, nearest row first, each fading in while rising about 20 dp into place.

## Trigger
Tap the field (focus) opens the keyboard. Each typed character updates the results; rows are added above the field. Dismiss: tap the dimmed page, hide the keyboard or Back (dismiss not shown in the clip).

## Anatomy
- Page: full-screen content. Blurs and dims while the keyboard is up.
- Field: rounded pill, 58 dp tall, 18 dp from each side. Rests 24 dp above the bottom edge; with the keyboard open it sits about 2 dp above the keyboard.
- Keyboard: system keyboard, about 309 dp tall including the bottom safe area.
- Result rows: 3 cards, 70 dp tall, 11 dp apart, 22 dp from each side, stacked above the field with a 25 dp gap. The row nearest the field is the first result.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Tap the field | — | — | focus |
| 0-290 | Keyboard rises | hidden | 309 dp | system motion, fit as spring d=0.95 k=290 (RMS 7 px) |
| 20-290 | Field follows the keyboard | 24 dp above bottom | 2 dp above keyboard | bottom = max(24, keyboard height + 2); starts moving when the keyboard top reaches the field |
| 0-250 | Page blur and dim | blur 0, scrim 0 | blur about 16 dp, scrim 0.45 | same progress as the keyboard (done at about 85% of its travel) |
| ~290 (first key) | Typing begins | empty | characters appear | about 100 ms between characters in the clip |
| +200 after 2nd char | Result row 1 (nearest the field) | alpha 0, 20 dp lower | alpha 1, in place | fade about 70 ms; rise about 120 ms, ease-out, no overshoot |
| +90 | Result row 2 (above row 1) | alpha 0, 20 dp lower | alpha 1, in place | same motion, 90 ms after row 1 |
| +180 | Result row 3 | alpha 0, 20 dp lower | alpha 1, in place | same motion, 90 ms after row 2 |
| reverse | Dismiss keyboard | open | closed | not in the clip; guessed 220 ms ease-in, rows removed at once |

## Values

```json
{
  "fieldHeightDp": 58,
  "sideInsetDp": 18,
  "restBottomInsetDp": 24,
  "gapAboveKeyboardDp": 2,
  "keyboardHeightDp": 309,
  "blurDp": 16,
  "scrimAlpha": 0.45,
  "resultRowDp": 70,
  "resultGapDp": 11,
  "resultToFieldDp": 25,
  "resultSideInsetDp": 22,
  "resultCornerDp": 18,
  "maxResults": 3,
  "rowRiseDp": 20,
  "rowFadeMs": 70,
  "rowRiseMs": 130,
  "rowStaggerMs": 90,
  "closeTweenMs": 220,
  "spring": {
    "dampingRatio": 0.95,
    "stiffness": 290
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.


| Value | Confidence |
|---|---|
| `fieldHeightDp` | measured |
| `sideInsetDp` | measured |
| `restBottomInsetDp` | measured |
| `gapAboveKeyboardDp` | measured |
| `keyboardHeightDp` | measured |
| `blurDp` | estimated |
| `scrimAlpha` | estimated |
| `resultRowDp` | measured |
| `resultGapDp` | measured |
| `resultToFieldDp` | measured |
| `resultSideInsetDp` | measured |
| `resultCornerDp` | estimated |
| `maxResults` | measured |
| `rowRiseDp` | measured |
| `rowFadeMs` | measured |
| `rowRiseMs` | measured |
| `rowStaggerMs` | measured |
| `closeTweenMs` | guessed |
| `spring` | estimated |

## Where to use it (examples)
- Travel or stays app: search bar at the bottom of the home feed.
- Maps or places app: place search within thumb reach.
- Music or podcast app: quick find above the keyboard.
- Any large-phone app where the top search bar is hard to reach.

## Example prompt
> Build SRC-02 (Search · At The Bottom) as the home screen's search. The field floats near the bottom, rides on the keyboard, blurs the page, and shows up to three result rows above it as the user types.

## Example wiring (Compose)
```kotlin
var query by remember { mutableStateOf("") }
SearchAtBottom(
    query = query, onQueryChange = { query = it },
    results = places.filter { it.name.contains(query, true) }.take(3).map { SearchResult(it.id, it.name, it.detail) },
    onResult = { /* open it */ },
) {
    /* page content: blurred and dimmed while the keyboard is up */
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
- The keyboard is a system animation; its curve here is a spring fit (RMS error about 7 px of 263 px, with a 5 px overshoot and settle). On Android follow the real IME inset (WindowInsets.ime) instead of animating a value.
- Dismiss is not in the clip. Tap-outside, keyboard hide and Back are guesses; the close tween (220 ms) is invented.
- Blur radius and scrim strength are estimated from image sharpness and brightness (the page is a dark photo, so the scrim may read stronger than it is).
- Row stagger (90 ms) follows the typing speed in the clip (rows appear after the 2nd, 3rd and 4th character); with real search results they arrive when the data arrives.
- Row corner radius, row contents and the field's inner layout (icon, cursor) are not copied.
- What happens when more than 3 results exist or when results shrink (rows leaving) is not shown.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
