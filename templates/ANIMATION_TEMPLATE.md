# ANIM-NN · <Name>

Add this as a new entry in `catalog.json` (fields below), then run `python3 tools/build.py`.

- code: `ANIM-NN`
- folder: `NN-kebab-case-name`
- name: short, distinct (e.g. "Sidebar · Reveal")
- kt / entry: Kotlin file and main composable or preset
- video: source file, length
- summary, trigger, anatomy[], timeline[[time, what, from, to, note]], values{}, gaps[]
- placements[]: 3-4 example places in an app
- prompt: one example sentence the user can give an agent
- snippet: minimal Compose wiring

Also add a scene named after the folder in `tools/preview.src.js`.
