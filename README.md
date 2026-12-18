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
| `ANIM-09` | [Toggle Switch · Thumb Slide](animations/09-toggle-switch/SPEC.md) | `animations/09-toggle-switch/` | [preview](previews/09-toggle-switch.html) |
| `ANIM-10` | [Segmented Control · Sliding Pill](animations/10-segmented-control/SPEC.md) | `animations/10-segmented-control/` | [preview](previews/10-segmented-control.html) |
| `ANIM-11` | [Pull To Refresh · Rubber Band](animations/11-pull-to-refresh/SPEC.md) | `animations/11-pull-to-refresh/` | [preview](previews/11-pull-to-refresh.html) |
| `ANIM-12` | [Large Title · Collapse](animations/12-large-title-collapse/SPEC.md) | `animations/12-large-title-collapse/` | [preview](previews/12-large-title-collapse.html) |
| `ANIM-13` | [Row · Swipe Actions](animations/13-swipe-actions/SPEC.md) | `animations/13-swipe-actions/` | [preview](previews/13-swipe-actions.html) |
| `ANIM-14` | [Scroll · Rubber Band](animations/14-rubber-band-overscroll/SPEC.md) | `animations/14-rubber-band-overscroll/` | [preview](previews/14-rubber-band-overscroll.html) |
| `ANIM-15` | [Alert · Dialog](animations/15-alert-dialog/SPEC.md) | `animations/15-alert-dialog/` | [preview](previews/15-alert-dialog.html) |
| `ANIM-16` | [Action · Sheet](animations/16-action-sheet/SPEC.md) | `animations/16-action-sheet/` | [preview](previews/16-action-sheet.html) |
| `ANIM-17` | [Banner · Notification](animations/17-banner-notification/SPEC.md) | `animations/17-banner-notification/` | [preview](previews/17-banner-notification.html) |
| `ANIM-18` | [Tab Bar · Selection](animations/18-tab-bar-selection/SPEC.md) | `animations/18-tab-bar-selection/` | [preview](previews/18-tab-bar-selection.html) |
| `ANIM-19` | [Sheet · Detents](animations/19-sheet-detents/SPEC.md) | `animations/19-sheet-detents/` | [preview](previews/19-sheet-detents.html) |
| `ANIM-20` | [Picker · Wheel](animations/20-picker-wheel/SPEC.md) | `animations/20-picker-wheel/` | [preview](previews/20-picker-wheel.html) |
| `ANIM-21` | [Page Sheet · Scaled Back](animations/21-page-sheet-scaled-back/SPEC.md) | `animations/21-page-sheet-scaled-back/` | [preview](previews/21-page-sheet-scaled-back.html) |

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
- ANIM-01 to ANIM-08 and ANIM-21: measured from screen recordings. ANIM-09 to ANIM-20: researched from public sources, many values only estimated (see each SPEC.md 'Sources and confidence'). Tune on device or replace with measurements from recordings.
