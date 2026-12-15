# iOS Animation

Specs and Android (Jetpack Compose) reference code that copy the **motion** of native iOS UI. One folder per animation, one code per animation.

| Code | Animation | Folder | Preview |
|---|---|---|---|
| `ANIM-01` | [Floating Sheet · Scaled Page](animations/01-floating-sheet-scaled/SPEC.md) | `animations/01-floating-sheet-scaled/` | [preview](previews/01-floating-sheet-scaled.html) |
| `ANIM-02` | [Floating Sheet · Inset](animations/02-floating-sheet-inset/SPEC.md) | `animations/02-floating-sheet-inset/` | [preview](previews/02-floating-sheet-inset.html) |
| `ANIM-03` | [Context Menu · Morph](animations/03-context-menu-morph/SPEC.md) | `animations/03-context-menu-morph/` | [preview](previews/03-context-menu-morph.html) |
| `ANIM-04` | [Docked Sheet · Full Height](animations/04-docked-sheet-full-height/SPEC.md) | `animations/04-docked-sheet-full-height/` | [preview](previews/04-docked-sheet-full-height.html) |
| `ANIM-05` | [Push Navigation · Slide](animations/05-push-navigation-slide/SPEC.md) | `animations/05-push-navigation-slide/` | [preview](previews/05-push-navigation-slide.html) |
| `ANIM-06` | [Sidebar · Reveal](animations/06-sidebar-reveal/SPEC.md) | `animations/06-sidebar-reveal/` | [preview](previews/06-sidebar-reveal.html) |
| `ANIM-07` | [Search Bar · Expand](animations/07-search-bar-expand/SPEC.md) | `animations/07-search-bar-expand/` | [preview](previews/07-search-bar-expand.html) |
| `ANIM-08` | [Sidebar · Scaled Card](animations/08-sidebar-scaled-card/SPEC.md) | `animations/08-sidebar-scaled-card/` | [preview](previews/08-sidebar-scaled-card.html) |

Tell an agent: **"Build ANIM-03 on the chat top bar."** See `USAGE.md` for where each one goes and prompts to copy.

## Live previews
Open `previews/index.html` in a browser. Each preview is a phone you can tap and drag, with slow-mo, a scrub slider and editable values. It is the visual target for the Android build.

## Layout
```
catalog.json            SOURCE for names, values, timelines, placements
animations/<folder>/    SPEC.md, spec.json, android-compose/, frames/   (SPEC.md and spec.json are generated)
previews/               generated interactive previews
USAGE.md                where to put each animation + prompts
tools/build.py          python3 tools/build.py  (regenerates everything above)
tokens/motion-tokens.json   shared springs, radii
templates/ANIMATION_TEMPLATE.md
AGENTS.md               rules for coding agents
```

## Status
- Android reference code written, **not compiled** (no Android SDK where it was authored).
- Numbers are estimated from screen recordings; tune on device.
