# iOS Animation

Specs and Android (Jetpack Compose) reference code that copy the **motion** of native iOS UI. One folder per animation, one code per animation.

| Code | Animation | Folder | Preview |
|---|---|---|---|
| `SHT-01` | [Floating sheet](animations/01-floating-sheet-scaled/SPEC.md) | `animations/01-floating-sheet-scaled/` | [preview](previews/01-floating-sheet-scaled.html) |
| `SHT-03` | [Tall sheet](animations/04-docked-sheet-full-height/SPEC.md) | `animations/04-docked-sheet-full-height/` | [preview](previews/04-docked-sheet-full-height.html) |
| `SHT-04` | [Resizable sheet](animations/19-sheet-detents/SPEC.md) | `animations/19-sheet-detents/` | [preview](previews/19-sheet-detents.html) |
| `NAV-01` | [Push screen](animations/05-push-navigation-slide/SPEC.md) | `animations/05-push-navigation-slide/` | [preview](previews/05-push-navigation-slide.html) |
| `NAV-02` | [Sidebar](animations/06-sidebar-reveal/SPEC.md) | `animations/06-sidebar-reveal/` | [preview](previews/06-sidebar-reveal.html) |
| `NAV-03` | [Sidebar card](animations/08-sidebar-scaled-card/SPEC.md) | `animations/08-sidebar-scaled-card/` | [preview](previews/08-sidebar-scaled-card.html) |
| `NAV-04` | [Big title](animations/12-large-title-collapse/SPEC.md) | `animations/12-large-title-collapse/` | [preview](previews/12-large-title-collapse.html) |
| `NAV-05` | [Tab highlight](animations/18-tab-bar-selection/SPEC.md) | `animations/18-tab-bar-selection/` | [preview](previews/18-tab-bar-selection.html) |
| `NAV-06` | [Swipe back anywhere](animations/23-swipe-back-anywhere/SPEC.md) | `animations/23-swipe-back-anywhere/` | [preview](previews/23-swipe-back-anywhere.html) |
| `NAV-07` | [Push drawer](animations/30-push-over-drawer/SPEC.md) | `animations/30-push-over-drawer/` | [preview](previews/30-push-over-drawer.html) |
| `NAV-08` | [Hero title](animations/31-hero-title-collapse/SPEC.md) | `animations/31-hero-title-collapse/` | [preview](previews/31-hero-title-collapse.html) |
| `TAB-01` | [Shrinking tab bar](animations/22-tab-bar-shrink-on-scroll/SPEC.md) | `animations/22-tab-bar-shrink-on-scroll/` | [preview](previews/22-tab-bar-shrink-on-scroll.html) |
| `TAB-03` | [Tab bar with menu](animations/25-tab-bar-grows-into-menu/SPEC.md) | `animations/25-tab-bar-grows-into-menu/` | [preview](previews/25-tab-bar-grows-into-menu.html) |
| `TAB-04` | [Swipe between tabs](animations/26-tab-bar-swipe-between-tabs/SPEC.md) | `animations/26-tab-bar-swipe-between-tabs/` | [preview](previews/26-tab-bar-swipe-between-tabs.html) |
| `TAB-05` | [Animated tab icons](animations/27-tab-bar-animated-icons/SPEC.md) | `animations/27-tab-bar-animated-icons/` | [preview](previews/27-tab-bar-animated-icons.html) |
| `TAB-06` | [Hold for shortcuts](animations/28-tab-bar-hold-for-shortcuts/SPEC.md) | `animations/28-tab-bar-hold-for-shortcuts/` | [preview](previews/28-tab-bar-hold-for-shortcuts.html) |
| `OVL-01` | [Pop-up menu](animations/03-context-menu-morph/SPEC.md) | `animations/03-context-menu-morph/` | [preview](previews/03-context-menu-morph.html) |
| `OVL-02` | [Alert](animations/15-alert-dialog/SPEC.md) | `animations/15-alert-dialog/` | [preview](previews/15-alert-dialog.html) |
| `OVL-03` | [Action sheet](animations/16-action-sheet/SPEC.md) | `animations/16-action-sheet/` | [preview](previews/16-action-sheet.html) |
| `OVL-04` | [Top banner](animations/17-banner-notification/SPEC.md) | `animations/17-banner-notification/` | [preview](previews/17-banner-notification.html) |
| `SRC-01` | [Expanding search](animations/07-search-bar-expand/SPEC.md) | `animations/07-search-bar-expand/` | [preview](previews/07-search-bar-expand.html) |
| `SRC-02` | [Bottom search](animations/29-search-at-the-bottom/SPEC.md) | `animations/29-search-at-the-bottom/` | [preview](previews/29-search-at-the-bottom.html) |
| `CTL-01` | [Toggle](animations/09-toggle-switch/SPEC.md) | `animations/09-toggle-switch/` | [preview](previews/09-toggle-switch.html) |
| `CTL-02` | [Segmented control](animations/10-segmented-control/SPEC.md) | `animations/10-segmented-control/` | [preview](previews/10-segmented-control.html) |
| `CTL-03` | [Wheel picker](animations/20-picker-wheel/SPEC.md) | `animations/20-picker-wheel/` | [preview](previews/20-picker-wheel.html) |
| `LST-01` | [Pull to refresh](animations/11-pull-to-refresh/SPEC.md) | `animations/11-pull-to-refresh/` | [preview](previews/11-pull-to-refresh.html) |
| `LST-02` | [Swipe row](animations/13-swipe-actions/SPEC.md) | `animations/13-swipe-actions/` | [preview](previews/13-swipe-actions.html) |

Tell an agent: **"Build OVL-01 on the chat top bar."** See `USAGE.md` for where each one goes and prompts to copy.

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
- Values come from screen recordings and public research. See each SPEC.md 'Sources and confidence'. Tune on device.
