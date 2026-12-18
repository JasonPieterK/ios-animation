#!/usr/bin/env python3
"""Single source: catalog.json. Generates spec.json, SPEC.md, USAGE.md, README.md table, previews/*.html.
Edit catalog.json (names, values, timelines, placements), then run:  python3 tools/build.py"""
import json, os, html
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
C = json.load(open(f"{R}/catalog.json"))
w = lambda p, s: open(f"{R}/{p}", "w").write(s)

for a in C:
    d = f"animations/{a['folder']}"
    spec = dict(code=a['code'], id=a['folder'], name=a['name'], source_video=a['video'],
                android_entry=f"android-compose/{a['kt']}::{a['entry']}", values=a['values'], confidence=a.get('confidence', {}))
    w(f"{d}/spec.json", json.dumps(spec, indent=2))
    L = [f"# {a['code']} · {a['name']}", "",
         f"- **Code:** `{a['code']}`  **Folder:** `animations/{a['folder']}/`",
         f"- **Source video:** {a['video']} (only motion is specified; ignore app visuals in `frames/`)",
         f"- **Android reference:** `android-compose/{a['kt']}` → `{a['entry']}`",
         "- **Values:** `spec.json` (generated from `catalog.json`)",
         f"- **Live preview (visual target):** `previews/{a['folder']}.html` — tap the phone, drag, slow-mo, scrub",
         "", f"## Summary\n{a['summary']}", "", f"## Trigger\n{a['trigger']}", "", "## Anatomy"]
    L += [f"- {x}" for x in a['anatomy']]
    L += ["", "## Timeline (ms from trigger)", "", "| Time | What moves | From | To | Easing / note |", "|---|---|---|---|---|"]
    for r in a['timeline']:
        r = list(r) + [""] * (5 - len(r)); L.append("| " + " | ".join(r[:5]) + " |")
    L += ["", "## Values", "", "```json", json.dumps(a['values'], indent=2), "```", "",
          *( ["## Sources and confidence", "Values marked `estimated` are guesses to tune against a device recording. `documented` = stated by a public source. `measured` = from community or video measurement.", ""]
             + [f"- [{x.get('what') or x['url']}]({x['url']})" for x in a.get('sources', [])]
             + ["", "| Value | Confidence |", "|---|---|"] + [f"| `{k}` | {v} |" for k, v in a.get('confidence', {}).items()] + [""] if a.get('confidence') or a.get('sources') else [] ),
          "## Where to use it (examples)"] + [f"- {x}" for x in a['placements']] + [
          "", "## Example prompt", f"> {a['prompt']}", "", "## Example wiring (Compose)", "```kotlin", a['snippet'], "```", "",
          "## Rules for the implementing agent",
          "- Drive every moving part from ONE progress value (0..1) so parts never drift apart.",
          "- Use springs for open/close; carry finger velocity into the spring on release.",
          "- Interruptible: a new tap or drag mid-animation continues from the current value.",
          "- Do not copy colors, fonts or icons from the video. Use the host app's theme.",
          "- Back gesture / back button must close it.", "",
          "## Acceptance checklist",
          "- [ ] Side by side with the live preview (slow-mo + scrub) the Android build matches at 0, 25, 50, 75, 100% progress.",
          "- [ ] Timeline above matches within ~50 ms on a mid-range device.",
          "- [ ] Closing mid-open works.", "- [ ] 60 fps (use `graphicsLayer`, no layout per frame).", "", "## Known gaps"]
    L += [f"- {g}" for g in a['gaps']]
    L += ["- Values are estimated from video frames. Tune on a real device, then edit `catalog.json` and rebuild.", ""]
    w(f"{d}/SPEC.md", "\n".join(L))

# USAGE.md: where + what, copy-paste prompts
U = ["# Where to use each animation", "",
     "Tell your agent the **code**. Example: *\"Build OVL-01 on the chat top bar.\"* Agents read `animations/<folder>/SPEC.md`.", "",
     "| Code | Name | Folder | Good for |", "|---|---|---|---|"]
U += [f"| `{a['code']}` | {a['name']} | `{a['folder']}` | {a['placements'][0]} |" for a in C]
for a in C:
    U += ["", f"## {a['code']} · {a['name']}", "", "**Where to put it**"] + [f"- {x}" for x in a['placements']] + [
          "", "**Prompt to copy**", f"> {a['prompt']}", "", "**Wiring**", "```kotlin", a['snippet'], "```"]
U += ["", "## Combining", "- Main screen = NAV-02 sidebar around a list; row tap = NAV-01 push; header `...` = OVL-01 menu; header buttons = SHT-01/02/03 sheets; bottom bar = SRC-01.", "- Do not stack two sheets. Close one before opening another.", ""]
w("USAGE.md", "\n".join(U))

rows = "\n".join(f"| `{a['code']}` | [{a['name']}](animations/{a['folder']}/SPEC.md) | `animations/{a['folder']}/` | [preview](previews/{a['folder']}.html) |" for a in C)
w("README.md", f"""# iOS Animation

Specs and Android (Jetpack Compose) reference code that copy the **motion** of native iOS UI. One folder per animation, one code per animation.

| Code | Animation | Folder | Preview |
|---|---|---|---|
{rows}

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
- Measured from screen recordings: {', '.join(a['code'] for a in C if a['measured'])}. Researched from public sources (values mostly estimated, see each SPEC.md 'Sources and confidence'): {', '.join(a['code'] for a in C if not a['measured'])}. Tune on device or replace with measurements.
""")

# previews
CSS = open(f"{R}/tools/preview.css").read()
shell = open(f"{R}/tools/preview_shell.html").read()
os.makedirs(f"{R}/previews", exist_ok=True)
w("previews/preview.js", open(f"{R}/tools/preview.src.js").read())
for i, a in enumerate(C):
    spec = dict(code=a['code'], id=a['folder'], name=a['name'], stage=a['stage'], values=a['values'])
    pv = C[i-1] if i > 0 else None; nx = C[i+1] if i < len(C)-1 else None
    nav = ('<a class=all href=index.html>☰ All animations</a>'
           + (f'<a class=prev href="{pv["folder"]}.html">‹ {pv["code"]}</a>' if pv else '<a class="prev off">‹ Prev</a>')
           + f'<span class=mid>{a["code"]} · {i+1} of {len(C)} · ← → keys</span>'
           + (f'<a class=next href="{nx["folder"]}.html">{nx["code"]} ›</a>' if nx else '<a class="next off">Next ›</a>'))
    page = (shell.replace("%%TITLE%%", f"{a['code']} · {a['name']}").replace("%%CODE%%", a['code']).replace("%%NAME%%", html.escape(a['name']))
            .replace("%%SUMMARY%%", html.escape(a['summary'])).replace("%%TRIGGER%%", html.escape(a['trigger']))
            .replace("%%PROMPT%%", html.escape(a['prompt'])).replace("%%FOLDER%%", a['folder'])
            .replace("%%NAV%%", nav).replace("%%CSS%%", CSS).replace("%%SPEC%%", json.dumps(spec)))
    w(f"previews/{a['folder']}.html", page)
cards = "".join(f'<a href="{a["folder"]}.html"><div class=c><iframe src="{a["folder"]}.html?mini" loading=lazy></iframe></div><b><i>{a["code"]}</i> {html.escape(a["name"])}</b></a>' for a in C)
w("previews/index.html", f"""<!doctype html><meta charset=utf-8><title>iOS animation previews</title>
<meta name="claude:search" content="Gallery of interactive iOS-style animation previews in phone mockups: floating and docked bottom sheets, context menu, push navigation, sidebars and search bar. Tap a card to open one, press its buttons, drag, slow it down and tune values.">
<style>body{{margin:0;padding:28px;font:14px system-ui;background:#eceae6;color:#222}}h1{{font-size:22px;margin:0 0 4px}}p{{color:#666;margin:0 0 20px}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:22px}}a{{text-decoration:none;color:inherit}}
.c{{height:470px;overflow:hidden;border-radius:20px;background:#e3e1dc;position:relative}}iframe{{width:430px;height:940px;border:0;transform:scale(.5);transform-origin:0 0;pointer-events:none;position:absolute;left:50%;margin-left:-215px;}}
b{{display:block;margin-top:8px}}i{{font-style:normal;background:#222;color:#fff;border-radius:6px;padding:2px 7px;margin-right:6px;font-size:12px}}</style>
<h1>iOS animation previews</h1><p>Click a card to open an interactive phone. Tell your agent the code (for example NAV-03).</p><div class=g>{cards}</div>""")
print("built", len(C))
