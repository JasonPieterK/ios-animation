#!/usr/bin/env python3
"""Build the static library site into docs/ (GitHub Pages, branch deploy). Reads committed files only.
Run: python3 tools/build_site.py      Output: docs/ (committed; Pages source = main /docs). Re-run after catalog changes."""
import json, html, pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__import__("os").environ.get("OUT_DIR") or ROOT / "docs")
REPO = "https://github.com/JasonPieterK/ios-animation"
SITE = "https://jasonpieterk.github.io/ios-animation"
ORDER = ["Sheets", "Navigation", "Tab Bars", "Overlays", "Search", "Controls", "Lists"]
GDESC = {"Sheets": "Cards and panels that rise over the page.", "Navigation": "Moving between screens and drawers.", "Tab Bars": "Bottom bars that shrink, float and open.", "Overlays": "Menus, alerts and banners above content.",
         "Search": "Search fields that expand and filter.", "Controls": "Small controls. No phone needed.", "Lists": "Scrolling, refresh and swipe rows."}
GSLUG = lambda g: g.lower()
def mark(g, cls="mk"):
    sh = {"Sheets": '<rect width="20" height="20" fill="#E63222" stroke="#111" stroke-width="2"/>',
          "Navigation": '<polygon points="10,1 19,19 1,19" fill="#1F3FA8" stroke="#111" stroke-width="2"/>',
          "Tab Bars": '<rect x="1" y="5" width="18" height="10" rx="5" fill="#E63222" stroke="#111" stroke-width="2"/>',
          "Overlays": '<circle cx="10" cy="10" r="9" fill="#F6C400" stroke="#111" stroke-width="2"/>',
          "Search": '<path d="M1 12a9 9 0 0 1 18 0z" fill="#111"/>',
          "Controls": '<circle cx="10" cy="10" r="9" fill="#1F3FA8" stroke="#111" stroke-width="2"/>',
          "Lists": '<rect x="1" y="6" width="18" height="8" fill="#F6C400" stroke="#111" stroke-width="2"/>'}[g]
    return f'<svg class="{cls}" viewBox="0 0 20 20" aria-hidden="true">{sh}</svg>'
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
    CAT = {a["code"]: a["group"] for a in cat}
    if OUT.exists(): shutil.rmtree(OUT)
    for d in ("c", "embed", "raw"): (OUT / d).mkdir(parents=True)
    shutil.copy(ROOT / "tools/site/style.css", OUT / "style.css")
    (OUT / "brand").mkdir(exist_ok=True)
    for bf in (ROOT / "brand/logo").iterdir():
        if bf.suffix in (".svg", ".png", ".ico", ".webmanifest") and bf.name != "motion-library-symbol.png":
            shutil.copy(bf, OUT / "brand" / bf.name)
    shutil.copy(ROOT / "previews/preview.js", OUT / "preview.js")
    JSV = __import__("hashlib").md5((ROOT / "previews/preview.js").read_bytes()).hexdigest()[:8]
    page_tpl = rd("tools/site/page.html"); home_tpl = rd("tools/site/home.html")
    shared = {n: rd(f"expo/src/{n}") for n in ("springFromRatio.ts", "reducedMotion.ts", "tokens.ts")}
    comps, cards = [], {g: [] for g in ORDER}
    byg = {g: [a for a in cat if a["group"] == g] for g in ORDER}
    for i, a in enumerate(cat):
        f = a["folder"]; code = a["code"]; est = not a["measured"]; G = a["group"]; bare = a["stage"] == "bare"
        emb = rd(f"previews/{f}.html").replace("src=preview.js", f"src=../preview.js?v={JSV}")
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
        for kind, files in (("android", android), ("expo", expo)):
            (OUT / "raw" / f / kind).mkdir(parents=True, exist_ok=True)
            for fl in files: (OUT / "raw" / f / kind / fl["name"]).write_text(fl["code"])
        (OUT / "raw" / f / "SPEC.md").write_text(spec_md)
        shutil.copy(ROOT / f"animations/{f}/spec.json", OUT / "raw" / f / "spec.json")
        gl = byg[G]; gi = gl.index(a)
        prev, nxt = (gl[gi - 1] if gi else None), (gl[gi + 1] if gi < len(gl) - 1 else None)
        data = dict(code=code, alias=a["alias"], stage=a["stage"], folder=f, name=a["name"], category=G, summary=a["summary"], trigger=a["trigger"],
                    placements=a["placements"], prompt=a["prompt"], estimated=est, specMd=spec_md, values=a["values"],
                    android=android, expo=expo, repo=REPO, site=SITE, video=a["video"], prev=prev and prev["folder"], next=nxt and nxt["folder"], checklist=[
                        "Matches the live preview (slow-mo + scrub) at 0, 25, 50, 75, 100% progress.",
                        "Interruptible mid-animation; back button / gesture closes overlays.",
                        "Uses springs and one progress value; 60 fps (no layout work per frame).",
                        "Motion only: use the host app's colors, fonts and icons."])
        nav = ('<a class="btn" href="%s.html" rel="prev">&lsaquo; %s</a>' % (prev["folder"], prev["code"]) if prev else '<span class="btn off">&lsaquo; start</span>') + \
              ('<a class="btn" href="%s.html" rel="next">%s &rsaquo;</a>' % (nxt["folder"], nxt["code"]) if nxt else '<span class="btn off">end &rsaquo;</span>')
        pg = (page_tpl.replace("%%TITLE%%", esc(f"{code} · {a['name']} · Motion Library")).replace("%%CODE%%", code)
              .replace("%%NAME%%", esc(a["name"])).replace("%%SUMMARY%%", esc(a["summary"])).replace("%%CAT%%", G).replace("%%GSLUG%%", GSLUG(G))
              .replace("%%MARK%%", mark(G)).replace("%%ALIAS%%", a["alias"]).replace("%%STAGE%%", a["stage"])
              .replace("%%TRIGGER%%", esc(a["trigger"])).replace("%%NAV%%", nav).replace("%%SPECHTML%%", md(spec_md))
              .replace("%%BADGE%%", '<span class="tag est">RESEARCHED · VALUES ESTIMATED</span>' if est else '<span class="tag mea">MEASURED FROM VIDEO</span>')
              .replace("%%JSV%%", JSV).replace("%%PROMPTLINE%%", esc(a["prompt"])).replace("%%SPEC%%", jdump(dict(code=code, id=f, name=a["name"], stage=a["stage"], values=a["values"])))
              .replace("%%DATA%%", jdump(data)).replace("%%REPO%%", REPO))
        (OUT / "c" / f"{f}.html").write_text(pg)
        comps.append(dict(code=code, alias=a["alias"], group=G, stage=a["stage"], folder=f, name=a["name"], summary=a["summary"], measured=not est,
                          page=f"{SITE}/c/{f}.html", spec=f"{SITE}/raw/{f}/SPEC.md", spec_json=f"{SITE}/raw/{f}/spec.json",
                          android=f"{SITE}/raw/{f}/android/", expo=f"{SITE}/raw/{f}/expo/"))
        q = " ".join([code, a["alias"], a["name"], a["summary"], G, a["stage"], "measured" if not est else "estimated researched"]).lower()
        cards[G].append(f'<article class="card {"bare" if bare else "phone"}" data-q="{esc(q)}" data-code="{code}" data-name="{esc(a["name"])}" data-folder="{f}">'
                     f'<a class="lk" href="c/{f}.html"><div class="v"><iframe loading="lazy" tabindex="-1" src="embed/{f}.html?mini" title="{esc(a["name"])}"></iframe></div>'
                     f'<div class="m"><div class="top2">{mark(G)}<span class="tag{" est" if est else " mea"}">{"ESTIMATED" if est else "MEASURED"}</span></div>'
                     f'<span class="cd">{code}</span><b>{esc(a["name"])}</b></div></a>'
                     f'<button class="cp" type="button">Copy prompt</button></article>')
    chips = "".join(f'<button class="chip" data-f="{GSLUG(g)}">{mark(g)}<span>{g}</span><i>{len(byg[g])}</i></button>' for g in ORDER)
    side = f'<button class="sd on" data-f="all"><span class="allm"></span><span>All</span><i>{len(cat)}</i></button>' + "".join(
        f'<button class="sd" data-f="{GSLUG(g)}">{mark(g)}<span>{g}</span><i>{len(byg[g])}</i></button>' for g in ORDER)
    secs = "".join(f'<section class="grp" id="{GSLUG(g)}" data-g="{GSLUG(g)}"><header class="gh">{mark(g, "mk big")}<h2>{g}</h2><span class="n">{len(byg[g])}</span><p>{GDESC[g]}</p></header><div class="grid">{"".join(cards[g])}</div></section>' for g in ORDER if byg[g])
    home = (home_tpl.replace("%%CARDS%%", secs).replace("%%CHIPS%%", chips).replace("%%SIDE%%", side).replace("%%COUNT%%", str(len(cat)))
            .replace("%%MEASURED%%", ", ".join(a["code"] for a in cat if a["measured"])).replace("%%RESEARCHED%%", ", ".join(a["code"] for a in cat if not a["measured"]))
            .replace("%%REPO%%", REPO).replace("%%SITE%%", SITE))
    (OUT / "index.html").write_text(home)
    (OUT / "components.json").write_text(json.dumps([dict(group=g, items=[c for c in comps if c["group"] == g]) for g in ORDER if byg[g]], indent=1))
    ll = ["# Motion Library", "", "> Native iOS component motion rebuilt for Android (Jetpack Compose) and Expo (React Native + Reanimated 4). Motion only: no Apple code, SF Symbols, fonts or logos.", "",
          f"Repo: {REPO}", "", "## How to use (agents)", "1. Pick a component by code (or old alias) below.", "2. Read raw/<folder>/SPEC.md (source of truth) and raw/<folder>/spec.json.",
          "3. Copy raw/<folder>/android/*.kt (Compose) or raw/<folder>/expo/*.tsx (Expo) into the app, fix the package line, adapt to the app theme.",
          "4. Match the live preview at c/<folder>.html (slow-mo + scrub). Copy motion only.",
          "5. Stage 'bare' = small control, no phone needed. Machine list: components.json (grouped)."]
    for g in ORDER:
        if not byg[g]: continue
        ll += ["", f"## {g}: {GDESC[g]}"]
        for c in comps:
            if c["group"] == g:
                ll.append(f"- {c['code']} (was {c['alias']}) {c['name']} [{c['stage']}{'' if c['measured'] else ', estimated values'}]: {c['summary']} | {c['page']} | {c['spec']} | {c['android']} | {c['expo']}")
    (OUT / "llms.txt").write_text("\n".join(ll) + "\n")
    (OUT / ".nojekyll").write_text("")
    print("site built:", len(cat), "components ->", OUT)


main()
