# Agent instructions

Goal: rebuild iOS-native animations in an Android app (Jetpack Compose) so they feel the same.

The user names an animation by **name**: "Floating sheet", "Sidebar", "Pop-up menu", … (full list in `README.md`; every name has a slug, e.g. `floating-sheet`). Example: "Build the Pop-up menu on the chat top bar." Internal codes (`OVL-01`) still work.

1. Find the folder for the name in `README.md` → `animations/<folder>/SPEC.md`. It is the source of truth.
2. Read `USAGE.md` for where that animation goes and an example wiring. If the user did not say where, ask once, or pick the first example placement.
3. Open `previews/<folder>.html` in a browser (or `python3 -m http.server` and open `previews/index.html`). It is the VISUAL TARGET: tap the phone, drag, use slow-mo and the scrub slider. Match it.
4. Copy `animations/<folder>/android-compose/*.kt` into the app, fix the `// REPLACE_ME` package line, adapt to the app's theme.
5. Copy MOTION only. Never copy colors, fonts, icons or text from `frames/`.
6. One progress value drives all parts. Springs, not fixed tweens, except where the spec says tween.
   **Ease-out only.** Timed tweens use ease-out (`LinearOutSlowInEasing`, `Easing.out`). No linear or ease-in, except a looping spinner.
   **No wiggle.** Every spring is critically damped (`dampingRatio >= 1`). No overshoot, bounce or settle. `python3 tools/check.py` fails the build otherwise.
7. Must be interruptible, draggable where the spec says so, and respond to the back button.
8. Animate with `graphicsLayer` (no recomposition or layout per frame).
9. Do not change values silently. To tune: edit `catalog.json`, run `python3 tools/build.py` (regenerates SPEC.md, spec.json, USAGE.md, README table, previews). Do not hand-edit generated files.
10. Check every item in the SPEC's acceptance checklist before reporting done.
11. New animation: add an entry to `catalog.json` (next free code), add `android-compose/` code and a scene in `tools/preview.src.js`, then run the build.

Do not stack two sheets. Close one before opening another.

## Names
Groups: Sheets, Screens, Tab bars, Pop-ups, Search, Controls, Lists. Each entry in `catalog.json` has `name`, `slug` and a one-line `desc`; `code` and `alias` are internal ids. App: Iosbit (Vercel, static `docs/`). Rebuild with `python3 tools/build.py && python3 tools/build_expo.py && python3 tools/build_site.py`.
