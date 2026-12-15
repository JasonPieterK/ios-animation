#!/usr/bin/env python3
"""Regenerate previews/*.html from animations/*/spec.json. Run after changing any spec."""
import json, glob, os
root = os.path.join(os.path.dirname(__file__), "..")
CSS = """body{margin:0;font:14px system-ui;background:#eceae6;color:#222;display:flex;gap:32px;padding:32px;flex-wrap:wrap;align-items:flex-start}
#side{width:320px}h1{font-size:18px;margin:0 0 4px}p{margin:4px 0 12px;color:#555}button{font:600 14px system-ui;padding:10px 18px;border-radius:10px;border:0;background:#222;color:#fff;cursor:pointer;margin-right:8px}
#params{margin-top:12px;max-height:420px;overflow:auto}#params label{display:flex;justify-content:space-between;gap:8px;margin:3px 0}#params input{width:90px}
#scrub{width:100%;margin:12px 0}"""
items = []
for sj in sorted(glob.glob(os.path.join(root, "animations", "*", "spec.json"))):
    spec = json.load(open(sj)); id_ = spec["id"]
    html = f"""<!doctype html><meta charset=utf-8><title>{spec['title']}</title><style>{CSS}</style>
<div id=phone></div>
<div id=side><h1>{spec['title']}</h1><p>{id_}. Motion only. Values from spec.json; edit below to tune, then copy.</p>
<button id=toggle>Open</button><label><input type=checkbox id=slow> slow-mo (0.2x)</label>
<input type=range id=scrub min=0 max=1 step=0.001 value=0><div id=readout></div>
<button id=copy style="margin-top:10px">Copy spec.json</button><div id=params></div></div>
<script>window.SPEC={json.dumps(spec)}</script><script src=preview.js></script>"""
    open(os.path.join(root, "previews", id_ + ".html"), "w").write(html)
    items.append((id_, spec["title"]))
cards = "".join(f'<a href="{i}.html"><div class=c><iframe src="{i}.html" loading=lazy></iframe></div><b>{t}</b></a>' for i, t in items)
open(os.path.join(root, "previews", "index.html"), "w").write(f"""<!doctype html><meta charset=utf-8><title>iOS animation previews</title>
<style>body{{margin:0;padding:24px;font:14px system-ui;background:#eceae6}}h1{{font-size:20px}}.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px}}
a{{text-decoration:none;color:#222;display:block}}iframe{{width:800px;height:930px;border:0;pointer-events:none;transform:scale(.42);transform-origin:0 0}}.c{{width:336px;height:390px;overflow:hidden;border-radius:16px;background:#eceae6}}b{{display:block;margin-top:6px}}</style>
<h1>iOS animation previews</h1><p>Click a card for the interactive preview. These are the visual targets for the Android code.</p><div class=g>{cards}</div>""")
print("built", len(items))
