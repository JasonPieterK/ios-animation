# ANIM-11 notes
Sources: Apple UIRefreshControl doc (no numbers), Stack Overflow thread (pull distance scales with view height, offset -98 example), custom tutorial (50 pt), third-party libs (ratio-based).
Measured: spinner period 1000 ms (typical indicator rotation; not from a primary source).
Estimated: threshold 80, hold 60, resistance 0.5, max pull 160, spinner size/stroke, spring d=1.0 k=300, min refresh 600.
Scene caveat: scene.js release check compares sp.x*hold (post-resistance offset) to threshold; threshold is therefore in offset dp, matching entry.
Kotlin: spinner translationY expression is simplified; verify placement in a real build.
