# iOS Animation

Specs and Android (Jetpack Compose) reference code that copy the **motion** of native iOS UI. One folder per animation.

| # | Folder | Animation |
|---|---|---|
| 1 | [`01-bottom-sheet-floating-scaled`](animations/01-bottom-sheet-floating-scaled/SPEC.md) | Floating bottom sheet, page scales back |
| 2 | [`02-bottom-sheet-floating-inset`](animations/02-bottom-sheet-floating-inset/SPEC.md) | Floating bottom sheet, page stays, keyboard hides |
| 3 | [`03-context-menu-morph`](animations/03-context-menu-morph/SPEC.md) | Context menu morphs out of its button |
| 4 | [`04-bottom-sheet-docked-full-height`](animations/04-bottom-sheet-docked-full-height/SPEC.md) | Docked full-height bottom sheet |
| 5 | [`05-navigation-push-slide`](animations/05-navigation-push-slide/SPEC.md) | Push navigation (slide from right) |
| 6 | [`06-side-drawer-reveal`](animations/06-side-drawer-reveal/SPEC.md) | Side drawer: page slides away |
| 7 | [`07-search-bar-expand-keyboard`](animations/07-search-bar-expand-keyboard/SPEC.md) | Search bar expands above the keyboard |

## Live previews
Open `previews/index.html` in a browser. Each animation has an interactive preview (open/close, slow-mo, scrub, editable values). Agents use it as the visual target for the Android build. Regenerate after editing a spec: `python3 tools/build_previews.py`.

## Folder layout
```
animations/<id>/
  SPEC.md          human + agent readable spec (read first)
  spec.json        same numbers, machine readable
  android-compose/ copy-paste Kotlin reference
  frames/          video contact sheets (motion reference only)
previews/                   interactive web previews (generated from spec.json)
tools/build_previews.py     regenerates previews
tokens/motion-tokens.json   shared springs, radii
templates/ANIMATION_TEMPLATE.md   copy for each new animation
AGENTS.md          rules for coding agents
```

## Use
Tell your agent: "Implement `animations/03-context-menu-morph` in my Android app. Follow AGENTS.md."

## Status
- Android: reference code written, **not compiled** (no Android SDK where it was authored).
- iOS: not needed (native components).
- Numbers are estimated from screen recordings; tune on device.
