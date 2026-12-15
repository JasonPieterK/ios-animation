# Agent instructions

Goal: rebuild iOS-native animations in an Android app so they feel the same.

1. Open `animations/<id>/SPEC.md`. It is the source of truth. `spec.json` has the same numbers.
2. Open `previews/<id>.html` in a browser (or run a static server, e.g. `python3 -m http.server`, and open `previews/index.html`). This is the VISUAL TARGET: use slow-mo and the scrub slider to see each frame. Build your Android version to match it.
3. Copy `android-compose/*.kt` into the app, fix the `// REPLACE_ME` package line, adapt to the app's theme.
4. Copy MOTION only. Never copy colors, fonts, icons or copy text from `frames/`.
5. One progress value drives all parts. Springs, not fixed tweens, except where the spec says tween.
6. Must be interruptible, gesture-driven where the spec says so, and respond to the back button.
7. Animate with `graphicsLayer` (no recomposition or layout per frame).
8. Do not change values silently. If you tune, update `spec.json` and `SPEC.md` in the same change.
9. Check every item in the spec's acceptance checklist before reporting done.
10. Adding a new animation: copy `templates/ANIMATION_TEMPLATE.md`, folder name `NN-kebab-case-description`.
10. After tuning values, run `python3 tools/build_previews.py` so the previews match `spec.json`. If you need different motion, change it in the preview first (Copy spec.json button), then update the spec files.
