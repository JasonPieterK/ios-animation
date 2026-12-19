#!/usr/bin/env python3
"""Motion gate: no wiggle. Every spring must be critically damped or over-damped."""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
bad = []
def walk(o, path):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == "dampingRatio" and isinstance(v, (int, float)) and v < 1: bad.append(f"catalog {path}: dampingRatio {v}")
            else: walk(v, path)
for a in json.loads((ROOT / "catalog.json").read_text()): walk(a["values"], a["slug"])
for p in (ROOT / "animations").glob("*/android-compose/*.kt"):
    for n, line in enumerate(p.read_text().splitlines(), 1):
        for m in re.finditer(r"[dD]amping(?:Ratio)?\s*=\s*(\d*\.?\d+)f", line):
            if float(m.group(1)) < 1: bad.append(f"{p.relative_to(ROOT)}:{n}: damping {m.group(1)}")
for p in [ROOT / "tokens/motion-tokens.json"]:
    walk(json.loads(p.read_text()), p.name)
print("\n".join(bad) or "motion check ok: no wiggle")
sys.exit(1 if bad else 0)
