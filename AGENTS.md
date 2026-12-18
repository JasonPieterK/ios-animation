# Agent instructions

Goal: rebuild iOS-native animations in an Android app (Jetpack Compose) so they feel the same.

The user names an animation by **code**: `SHT-01`, `SHT-02`, … (full list in `README.md`). Example: "Build OVL-01 on the chat top bar."

1. Find the folder for the code in `README.md` → `animations/<folder>/SPEC.md`. It is the source of truth.
2. Read `USAGE.md` for where that animation goes and an example wiring. If the user did not say where, ask once, or pick the first example placement.
3. Open `previews/<folder>.html` in a browser (or `python3 -m http.server` and open `previews/index.html`). It is the VISUAL TARGET: tap the phone, drag, use slow-mo and the scrub slider. Match it.
4. Copy `animations/<folder>/android-compose/*.kt` into the app, fix the `// REPLACE_ME` package line, adapt to the app's theme.
5. Copy MOTION only. Never copy colors, fonts, icons or text from `frames/`.
6. One progress value drives all parts. Springs, not fixed tweens, except where the spec says tween.
7. Must be interruptible, draggable where the spec says so, and respond to the back button.
8. Animate with `graphicsLayer` (no recomposition or layout per frame).
9. Do not change values silently. To tune: edit `catalog.json`, run `python3 tools/build.py` (regenerates SPEC.md, spec.json, USAGE.md, README table, previews). Do not hand-edit generated files.
10. Check every item in the SPEC's acceptance checklist before reporting done.
11. New animation: add an entry to `catalog.json` (next free code), add `android-compose/` code and a scene in `tools/preview.src.js`, then run the build.

Do not stack two sheets. Close one before opening another.

## Codes
Codes are grouped: SHT sheets, NAV navigation, OVL overlays, SRC search, CTL controls, LST lists. Old `ANIM-nn` codes are aliases (see `alias` in `catalog.json`, `tools/code_map.json`). Library site: https://jasonpieterk.github.io/ios-animation/ . Rebuild with `python3 tools/build.py && python3 tools/build_expo.py && python3 tools/build_site.py`.
