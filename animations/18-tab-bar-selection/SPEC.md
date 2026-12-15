# ANIM-18 · Tab Bar · Selection

- **Code:** `ANIM-18`  **Folder:** `animations/18-tab-bar-selection/`
- **Source video:** research: Apple HIG tab bars; third-party design wiki (49 pt); estimated springs (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/TabBar.kt` → `SelectionTabBar`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/18-tab-bar-selection.html` — tap the phone, drag, slow-mo, scrub

## Summary
A bottom bar with 3-5 tabs. Tapping a tab moves a soft pill indicator to it with a spring, brightens the new icon with a small bounce, and fades the old one. Pressing a tab shrinks its icon slightly before release.

## Trigger
Tap a tab. Tap the already selected tab does nothing (or scrolls to top, app decides).

## Anatomy
- Bar: 49 dp tall content area plus bottom safe area, flat light surface with a hairline top divider.
- Tab: equal-width tap target, icon (25 dp) over a short label.
- Indicator: rounded pill behind the selected icon, slides between tabs.
- Floating variant (optional): same bar inset from the screen edges with fully rounded ends. Exact numbers not verified.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| 0 | Finger down on tab | scale 1 | 0.90 | press spring d=1.0 k=900 |
| 0-300 | Indicator x | old tab center | new tab center | spring d=0.6 k=600 |
| 0-300 | New icon alpha/tint | 0.45 | 1.0 | same progress |
| 0-300 | Old icon alpha/tint | 1.0 | 0.45 | same progress |
| 0-450 | New icon bounce | 1.18 | 1.0 (overshoots under) | spring d=0.35 k=500 |
| release | Press scale | 0.90 | 1.0 | press spring |

## Values

```json
{
  "barHeightDp": 49,
  "iconDp": 25,
  "indicatorWidthDp": 64,
  "indicatorHeightDp": 32,
  "unselectedAlpha": 0.45,
  "pressScale": 0.9,
  "bounceScale": 1.18,
  "spring": {
    "dampingRatio": 0.6,
    "stiffness": 600
  },
  "bounceSpring": {
    "dampingRatio": 0.35,
    "stiffness": 500
  },
  "pressSpring": {
    "dampingRatio": 1.0,
    "stiffness": 900
  }
}
```

## Sources and confidence
Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.

- [HIG tab bars: behavior, icon sizes 25 pt regular / 18 pt compact](https://developer-rno.apple.com/design/human-interface-guidelines/components/navigation-and-search/tab-bars)
- [Third-party wiki: tab bar 49 pt excluding safe area](https://skelenote.gitbook.io/docs/design-system/mobile)

| Value | Confidence |
|---|---|
| `barHeightDp` | measured |
| `iconDp` | documented |
| `indicatorWidthDp` | estimated |
| `indicatorHeightDp` | estimated |
| `unselectedAlpha` | estimated |
| `pressScale` | estimated |
| `bounceScale` | estimated |
| `spring` | estimated |
| `bounceSpring` | estimated |
| `pressSpring` | estimated |

## Where to use it (examples)
- Main app shell: Home, Search, Library, Profile.
- Chat app: Chats, Projects, Code, Settings.
- Shop app: Browse, Cart, Orders, Account.

## Example prompt
> Build ANIM-18 (Tab Bar · Selection) as the bottom navigation of the app with four tabs.

## Example wiring (Compose)
```kotlin
var sel by remember { mutableIntStateOf(0) }
SelectionTabBar(
    labels = listOf("Home", "Search", "Library", "Profile"),
    selected = sel,
    onSelect = { sel = it },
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
- Floating tab bar sizes (inset, corner, height) were not found in a reliable source.
- Springs and bounce scale are estimated, not measured from a recording.
- Indicator pill size is a design choice, not a documented number.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
