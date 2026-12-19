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
# ease-out only: no ease-in or linear tweens (spinner and time-clock excepted)
OK_LINEAR = {"PullToRefresh.kt", "TabBarAnimatedIcons.kt"}
for p in (ROOT / "animations").glob("*/android-compose/*.kt"):
    t = p.read_text()
    if "FastOutLinearInEasing" in t.replace("import androidx.compose.animation.core.FastOutLinearInEasing", ""): bad.append(f"{p.name}: ease-in tween")
    if "LinearEasing" in re.sub(r"import [^\n]*LinearEasing", "", t.replace("LinearOutSlowInEasing", "")) and p.name not in OK_LINEAR: bad.append(f"{p.name}: linear tween")
for p in (ROOT / "expo/src/components").glob("*/*.tsx"):
    t = p.read_text()
    if "Easing.in(" in t: bad.append(f"{p.name}: ease-in tween")
    if "Easing.linear" in t and p.name not in ("PullToRefresh.tsx", "TabBarAnimatedIcons.tsx"): bad.append(f"{p.name}: linear tween")
print("\n".join(bad) or "motion check ok: no wiggle")
sys.exit(1 if bad else 0)
