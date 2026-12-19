# NAV-08 · Navigation · Hero Title Collapse

- **Code:** `NAV-08`  **Folder:** `animations/31-hero-title-collapse/`
- **Source video:** Video by arshan.adili (nav #9) (only motion is specified; ignore app visuals in `frames/`)
- **Android reference:** `android-compose/HeroTitleCollapse.kt` → `HeroTitleCollapse`
- **Values:** `spec.json` (generated from `catalog.json`)
- **Live preview (visual target):** `previews/31-hero-title-collapse.html` — tap the phone, drag, slow-mo, scrub

## Summary
A big left-aligned title sits above a rounded hero image at the top of a scrolling list. As the list scrolls up, the title does not just scroll away: it shrinks to 37% and glides into the centre of the top bar, where it stays pinned. Title size, position and the move are tied to the scroll distance (146 dp) with a smoothstep curve. The hero and the list scroll 1:1 and slide under a frosted top bar, so only a thin strip of the hero is left under the bar at the end. The subtitle scrolls away under the bar. Differs from NAV-04: a hero image sits under the title, the title moves to the bar instead of fading, and the bar is always frosted.

## Trigger
Scroll the list up and down. Everything is linked to the scroll offset, so scrolling back down reverses it (assumed, the clip only scrolls up).

## Anatomy
- Top bar: 103 dp tall including the status area (about 47 dp), fixed. Back button left, action button right (both 38 dp circles centred at y=78 dp). Frosted: about 80% page-colour tint plus blur. Content scrolls under it and is hidden by the tint and blur.
- Large title: starts at x=27 dp, vertically centred at y=134 dp, font about 48 sp. Overlay, not part of the scrolling content.
- Subtitle line: small caps line under the title at y=176 dp. Scrolls rigidly with the content and ends up under the bar.
- Hero: rounded image block, 17 dp side inset, top at 193 dp, 226 dp tall, 25 dp corners, caption inside at the bottom. Part of the scrolling content. No parallax, no scale.
- List cards below the hero: 17 dp inset, rounded, scroll rigidly.
- Collapse curve: t = scroll / 146 dp (0 to 1), s = smoothstep(t) = 3t^2 - 2t^3. Title scale = 1 + (0.37 - 1) x s. Title centre x moves from its start to 52% of the width with s. Title centre y = (start y - scroll) x (1 - s) + 77 dp x s, which blends from 'scrolls with content' to 'pinned in the bar'. This makes the title dip a few dp above its pinned spot around 60% of the collapse before it settles down.
- After 146 dp the title is fixed at the bar centre at 17.8 sp equivalent (48 x 0.37). Further scrolling only moves the list.

## Timeline (ms from trigger)

| Time | What moves | From | To | Easing / note |
|---|---|---|---|---|
| -190 | Scene slides in with the title at rest | scroll 0 | scroll 0 | title scale 1.0; ms are counted from the first scroll movement |
| 0-380 | Finger drag up: scroll speed ramps up | 0 dp/s | about 470 dp/s | not constant speed (human drag); scroll 0 to about 130 dp |
| 0-146 dp | Title scale | 1.0 | 0.37 | smoothstep of scroll distance |
| 0-146 dp | Title centre x | 27 dp + half the title width | 52% of the width | same smoothstep |
| 0-146 dp | Title centre y | scrolls with content (134 dp - scroll) | pinned at 77 dp | blend by the smoothstep; passes about 10 dp above the pinned y at s about 0.75 |
| 0-146 dp | Hero and list | scroll 0 | scroll 146 dp | rigid 1:1, hero top slides under the bar at about 90 dp of scroll |
| about 70-90 dp | Subtitle disappears | visible | hidden | it reaches the frosted bar and is covered |
| 550-830 | Release: fling decays | about 400 dp/s | 0 | velocity falls about linearly, stops after 0.28 s, covers about 65 dp |
| 830 | Rest | scroll 256 dp | scroll 256 dp | title pinned; hero strip about 64 dp visible under the bar |
| reverse | Scroll down | — | — | same curve backwards (assumed) |

## Values

```json
{
  "barHeightDp": 103,
  "collapseDistanceDp": 146,
  "titleFontSp": 48,
  "titleStartLeftDp": 27,
  "titleStartCenterYDp": 134,
  "titleEndScale": 0.37,
  "titleEndCenterXFraction": 0.52,
  "titleEndCenterYDp": 77,
  "subtitleCenterYDp": 176,
  "heroTopDp": 193,
  "heroHeightDp": 226,
  "heroInsetDp": 17,
  "heroCornerDp": 25,
  "barTintAlpha": 0.8,
  "barBlurDp": 20,
  "demoScrollDp": 256
}
```

## Where to use it (examples)
- Place, trail or destination detail pages with a hero photo.
- Playlist, album or profile pages with a cover block above a list.
- Product category pages with a banner above the items.

## Example prompt
> Build NAV-08 (Navigation · Hero Title Collapse) for the Trail Region screen: big title and subtitle over a hero image, list below. The title shrinks into the top bar while the list scrolls.

## Example wiring (Compose)
```kotlin
HeroTitleCollapse(
    title = "Dolomites", subtitle = "ITALY · 24 TRAILS",
    navigationIcon = { BackButton() }, actionIcon = { ShareButton() },
    hero = { TrailHeroImage() },
) {
    trails.forEach { TrailCard(it) }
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
- The clip only scrolls up. Scrolling back down is assumed to be the same curve backwards because every measured value is a function of the scroll offset (fit within 2 px).
- The title centre ends 7 dp to the right of the screen centre (52%). This looks like a layout choice of the source app and is kept as measured. Use 50% for a true centre.
- Bar blur radius is not measurable; 20 dp is a guess. The tint (about 80%) is measured from the colour over a dark hero.
- No hairline under the bar is measured; one very faint line may appear while content slides under. Not included.
- Overscroll (pull down) is not shown.
- Fling shape (about linear decay in 0.28 s) is the clip's own scroll physics. Use the platform scroll physics on device.
- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.
