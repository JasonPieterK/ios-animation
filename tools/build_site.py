#!/usr/bin/env python3
"""Build the static library site into docs/ (GitHub Pages, branch deploy). Reads committed files only.
Run: python3 tools/build_site.py      Output: docs/ (committed; Pages source = main /docs). Re-run after catalog changes."""
import json, html, pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs"
REPO = "https://github.com/JasonPieterK/ios-animation"
SITE = "https://jasonpieterk.github.io/ios-animation"
CAT = {  # category per code
    "ANIM-01": "Sheets", "ANIM-02": "Sheets", "ANIM-04": "Sheets", "ANIM-19": "Sheets", "ANIM-21": "Sheets",
    "ANIM-03": "Overlays", "ANIM-15": "Overlays", "ANIM-16": "Overlays", "ANIM-17": "Overlays",
    "ANIM-05": "Navigation", "ANIM-06": "Navigation", "ANIM-08": "Navigation", "ANIM-18": "Navigation",
    "ANIM-07": "Controls", "ANIM-09": "Controls", "ANIM-10": "Controls", "ANIM-20": "Controls",
    "ANIM-11": "Lists", "ANIM-12": "Lists", "ANIM-13": "Lists", "ANIM-14": "Lists",
}
ORDER = ["Sheets", "Overlays", "Navigation", "Controls", "Lists"]
rd = lambda p: (ROOT / p).read_text()
esc = html.escape


def jdump(o):
    return json.dumps(o).replace("</", "<\\/")


def md(src):
    """Tiny markdown -> html (headings, tables, lists, fences, bold, inline code, quotes, links)."""
    out, lines, i = [], src.split("\n"), 0
    inl = lambda t: re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>',
                           re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", re.sub(r"`([^`]+)`", r"<code>\1</code>", esc(t))))
    while i < len(lines):
        l = lines[i]
        if l.startswith("```"):
            j = i + 1; buf = []
            while j < len(lines) and not lines[j].startswith("```"): buf.append(lines[j]); j += 1
            out.append("<pre><code>" + esc("\n".join(buf)) + "</code></pre>"); i = j + 1; continue
        if l.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[-| ]+\|$", lines[i + 1]):
            hdr = [c.strip() for c in l.strip("|").split("|")]; j = i + 2; rows = []
            while j < len(lines) and lines[j].startswith("|"): rows.append([c.strip() for c in lines[j].strip("|").split("|")]); j += 1
            out.append("<table><tr>" + "".join(f"<th>{inl(h)}</th>" for h in hdr) + "</tr>" + "".join("<tr>" + "".join(f"<td>{inl(c)}</td>" for c in r) + "</tr>" for r in rows) + "</table>"); i = j; continue
        m = re.match(r"^(#{1,3}) (.*)", l)
        if m: out.append(f"<h{len(m[1]) + 1}>{inl(m[2])}</h{len(m[1]) + 1}>"); i += 1; continue
        if l.startswith("- ") or l.startswith("- ["):
            buf = []
            while i < len(lines) and lines[i].startswith("- "): buf.append(f"<li>{inl(lines[i][2:])}</li>"); i += 1
            out.append("<ul>" + "".join(buf) + "</ul>"); continue
        if l.startswith("> "): out.append(f"<blockquote>{inl(l[2:])}</blockquote>"); i += 1; continue
        if l.strip(): out.append(f"<p>{inl(l)}</p>")
        i += 1
    return "\n".join(out)


def main():
    cat = json.loads(rd("catalog.json"))
    if OUT.exists(): shutil.rmtree(OUT)
    for d in ("c", "embed", "raw"): (OUT / d).mkdir(parents=True)
    shutil.copy(ROOT / "tools/site/style.css", OUT / "style.css")
    shutil.copy(ROOT / "previews/preview.js", OUT / "preview.js")
    page_tpl = rd("tools/site/page.html"); home_tpl = rd("tools/site/home.html")
    shared = {n: rd(f"expo/src/{n}") for n in ("springFromRatio.ts", "reducedMotion.ts", "tokens.ts")}
    comps, cards = [], []
    for i, a in enumerate(cat):
        f = a["folder"]; code = a["code"]; est = 9 <= int(code[5:]) <= 20
        # embed (mini preview) page: reuse generated previews/<folder>.html
        emb = rd(f"previews/{f}.html").replace("src=preview.js", "src=../preview.js")
        (OUT / "embed" / f"{f}.html").write_text(emb)
        spec_md = rd(f"animations/{f}/SPEC.md")
        android = [{"name": a["kt"], "lang": "kotlin", "code": rd(f"animations/{f}/android-compose/{a['kt']}")}]
        android.append({"name": "Usage.kt", "lang": "kotlin", "code": "// Example wiring\n" + a["snippet"]})
        expo = []
        edir = ROOT / f"expo/src/components/{f}"
        for p in sorted(edir.glob("*.tsx")): expo.append({"name": p.name, "lang": "typescript", "code": p.read_text()})
        for p in sorted(edir.glob("values.ts")): expo.append({"name": p.name, "lang": "typescript", "code": p.read_text()})
        ex = ROOT / f"expo/example/app/{f}.tsx"
        if ex.exists(): expo.append({"name": "Usage.tsx", "lang": "typescript", "code": ex.read_text(), "usage": True})
        for n, c in shared.items(): expo.append({"name": n, "lang": "typescript", "code": c, "shared": True})
        # raw files for agents
        for kind, files in (("android", android), ("expo", expo)):
            (OUT / "raw" / f / kind).mkdir(parents=True, exist_ok=True)
            for fl in files: (OUT / "raw" / f / kind / fl["name"]).write_text(fl["code"])
        (OUT / "raw" / f / "SPEC.md").write_text(spec_md)
        shutil.copy(ROOT / f"animations/{f}/spec.json", OUT / "raw" / f / "spec.json")
        prev, nxt = (cat[i - 1] if i else None), (cat[i + 1] if i < len(cat) - 1 else None)
        data = dict(code=code, folder=f, name=a["name"], category=CAT[code], summary=a["summary"], trigger=a["trigger"],
                    placements=a["placements"], prompt=a["prompt"], estimated=est, specMd=spec_md, values=a["values"],
                    android=android, expo=expo, repo=REPO, site=SITE, video=a["video"], checklist=[
                        "Matches the live preview (slow-mo + scrub) at 0, 25, 50, 75, 100% progress.",
                        "Interruptible mid-animation; back button / gesture closes overlays.",
                        "Uses springs and one progress value; 60 fps (no layout work per frame).",
                        "Motion only: use the host app's colors, fonts and icons."])
        nav = ('<a class="btn" href="%s.html">&lsaquo; %s</a>' % (prev["folder"], prev["code"]) if prev else '') + \
              ('<a class="btn" href="%s.html">%s &rsaquo;</a>' % (nxt["folder"], nxt["code"]) if nxt else '')
        pg = (page_tpl.replace("%%TITLE%%", esc(f"{code} · {a['name']} · iOS Motion Library")).replace("%%CODE%%", code)
              .replace("%%NAME%%", esc(a["name"])).replace("%%SUMMARY%%", esc(a["summary"])).replace("%%CAT%%", CAT[code])
              .replace("%%TRIGGER%%", esc(a["trigger"])).replace("%%NAV%%", nav).replace("%%SPECHTML%%", md(spec_md))
              .replace("%%BADGE%%", '<span class="tag est">RESEARCHED · VALUES ESTIMATED</span>' if est else '<span class="tag mea">MEASURED FROM VIDEO</span>')
              .replace("%%PROMPTLINE%%", esc(a["prompt"])).replace("%%SPEC%%", jdump(dict(code=code, id=f, name=a["name"], values=a["values"])))
              .replace("%%DATA%%", jdump(data)).replace("%%REPO%%", REPO))
        (OUT / "c" / f"{f}.html").write_text(pg)
        comps.append(dict(code=code, folder=f, name=a["name"], category=CAT[code], summary=a["summary"], estimated=est))
        cards.append(f'<a class="card" data-cat="{CAT[code]}" data-q="{esc((code + " " + a["name"] + " " + a["summary"] + " " + CAT[code]).lower())}" href="c/{f}.html">'
                     f'<div class="v"><iframe loading="lazy" src="embed/{f}.html?mini" title="{esc(a["name"])}"></iframe></div>'
                     f'<div class="m"><span class="tag{" est" if est else " mea"}">{code}</span><b>{esc(a["name"])}</b><small>{CAT[code]}{" · estimated" if est else " · measured"}</small></div></a>')
    chips = "".join(f'<button class="chip" data-f="{c}">{c}</button>' for c in ORDER)
    home = home_tpl.replace("%%CARDS%%", "\n".join(cards)).replace("%%CHIPS%%", chips).replace("%%COUNT%%", str(len(cat))).replace("%%REPO%%", REPO).replace("%%SITE%%", SITE)
    (OUT / "index.html").write_text(home)
    (OUT / "components.json").write_text(json.dumps(comps, indent=1))
    ll = [f"# iOS Motion Library", "", "> Native iOS component motion rebuilt for Android (Jetpack Compose) and Expo (React Native + Reanimated 4). Motion only: no Apple code, SF Symbols, fonts or logos.", "",
          f"Repo: {REPO}", "", "## How to use (agents)", "1. Pick a component by code below.", "2. Read raw/<folder>/SPEC.md (source of truth) and raw/<folder>/spec.json.",
          "3. Copy raw/<folder>/android/*.kt (Compose) or raw/<folder>/expo/*.tsx (Expo) into the app, fix the package line, adapt to the app theme.",
          "4. Match the live preview at c/<folder>.html (slow-mo + scrub). Copy motion only.", "", "## Components"]
    for c in comps:
        ll.append(f"- {c['code']} {c['name']} ({c['category']}{', estimated values' if c['estimated'] else ''}): {SITE}/c/{c['folder']}.html | {SITE}/raw/{c['folder']}/SPEC.md")
    (OUT / "llms.txt").write_text("\n".join(ll) + "\n")
    (OUT / ".nojekyll").write_text("")
    print("site built:", len(cat), "components ->", OUT)


main()
