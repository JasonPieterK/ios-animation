# Agent instructions

Goal: rebuild iOS-native animations in an Android app so they feel the same.

1. Open `animations/<id>/SPEC.md`. It is the source of truth. `spec.json` has the same numbers.
2. Copy `android-compose/*.kt` into the app, fix the `// REPLACE_ME` package line, adapt to the app's theme.
3. Copy MOTION only. Never copy colors, fonts, icons or copy text from `frames/`.
4. One progress value drives all parts. Springs, not fixed tweens, except where the spec says tween.
5. Must be interruptible, gesture-driven where the spec says so, and respond to the back button.
6. Animate with `graphicsLayer` (no recomposition or layout per frame).
7. Do not change values silently. If you tune, update `spec.json` and `SPEC.md` in the same change.
8. Check every item in the spec's acceptance checklist before reporting done.
9. Adding a new animation: copy `templates/ANIMATION_TEMPLATE.md`, folder name `NN-kebab-case-description`.
