"""Puts the student campus into the live pages. Run from the repo root after changing anything in
tools/campus/src or assets/campus:   python3 tools/campus/apply.py

The campus is Sir Xahid Anwer's Digital Campus front end (student portal, parent access, AI checker
workspace, Sign in / Register panel, fee slips), on Sir Fazil's own backend (Supabase project MFM) and
dressed in his folio by assets/campus/campus-folio.css. The pages keep Sir Fazil's shell (top bar,
menu, dock, footer); only these parts change:
  portal.html      the whole <main> becomes tools/campus/src/portal-main.html (+ the branch pop-up)
  parent.html      the whole <main> becomes tools/campus/src/parent-main.html
  paper-checker.html  the workspace and "your checks" sections become checker-workspace.html
  every page       Sign in / Register in the top bar (assets/campus/join.js)
Running it again replaces what it put in before (marked with campus:start / campus:end), so it is safe to repeat.
"""
import hashlib, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC, CAMPUS = ROOT / "tools/campus/src", ROOT / "assets/campus"

PAGE_CSS = {"portal": ["portal.css"], "parent": ["portal.css"], "paper-checker": ["ai.css"]}
PAGE_JS = {"portal": ["slip.js", "notify.js", "fee.js", "live.js", "portal.js", "books-data.js", "reader.js", "papers.js", "steps.js", "portal-fx.js"],
           "parent": ["notify.js", "slip.js", "fee.js", "live.js", "parent.js", "portal-fx.js"], "paper-checker": ["notify.js", "ai.js"]}
PRE = {"parent": '<script>window.XA_DB_KEY = "mfm-auth-parent";</script>'}
SKIP = {"404.html", "offline.html"}

def v(name):
    return hashlib.md5((CAMPUS / name).read_bytes()).hexdigest()[:8]

def block(tag, body):
    return f"<!-- campus:{tag}:start -->{body}<!-- campus:{tag}:end -->"

def unblock(s, tag):
    return re.sub(rf"<!-- campus:{tag}:start -->.*?<!-- campus:{tag}:end -->\n?", "", s, flags=re.S)

def element(s, start, tag):
    a, depth = s.index(start), 0
    for m in re.finditer(r"<(/?)" + tag + r"\b", s[a:]):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return a, a + m.end() + len(tag) + 2
    raise ValueError(start)

def apply(path):
    slug = path.stem
    s = path.read_text(encoding="utf-8")
    for t in ("head", "tail", "post"):
        s = unblock(s, t)

    if slug in ("portal", "parent"):
        a = s.index('<main id="main">') + len('<main id="main">'); b = s.index("</main>")
        s = s[:a] + "\n" + block("main", '\n<div class="campus campus-' + slug + '">\n' + (SRC / f"{slug}-main.html").read_text(encoding="utf-8") + "</div>\n") + "\n" + s[b:]
        s = re.sub(r"<!-- campus:main:start -->.*?<!-- campus:main:start -->", "<!-- campus:main:start -->", s, flags=re.S)
        # the page's old preview script (RA.page, sample data) goes: the campus scripts run this page now
        s = re.sub(r"<script>\s*/\* (?:student portal|parent access) ·[^\n]*preview.*?</script>", "", s, flags=re.S)
        # the old portal's own stylesheet was written for the preview markup and fights the campus layout
        s = s.replace('<link rel="stylesheet" href="/assets/portal-app.css?v=5">', '')
        if slug == "portal":
            f = s.index("</footer>") + 9
            s = s[:f] + "\n" + block("post", (SRC / "portal-post.html").read_text(encoding="utf-8")) + s[f:]
    if slug == "paper-checker":
        frag = '<div class="campus campus-checker">\n' + (SRC / "checker-workspace.html").read_text(encoding="utf-8") + "</div>"
        if "<!-- campus:main:start -->" in s:
            s = re.sub(r"<!-- campus:main:start -->.*?<!-- campus:main:end -->", lambda m: block("main", frag), s, flags=re.S)
        else:
            a, _ = element(s, '<section class="s-lapis tear-t sec ws-sec" id="workspace"', "section")
            _, b = element(s, '<section class="s-paper sec" id="mine"', "section")
            s = s[:a] + block("main", frag) + s[b:]
        s = re.sub(r"<script>\s*/\* AI checker · front end.*?</script>", "", s, flags=re.S)
        s = s.replace('<a class="btn btn-pri btn-lg" href="#workspace">', '<a class="btn btn-pri btn-lg" href="#workspace" id="heroOpen">', 1)

    css = PAGE_CSS.get(slug, []) + ["campus-folio.css"] + {"portal": ["portal-shell.css", "study.css", "live.css", "lectures.css"], "parent": ["portal-shell.css", "study.css", "live.css", "parent.css"]}.get(slug, [])
    head = "".join(f'<link rel="stylesheet" href="/assets/campus/{n}?v={v(n)}">' for n in css)
    if slug == "paper-checker":  # inside the portal's Checker tab: only the checker and the student's own checks
        head = '<script>if(/[?&]embed=1(&|$)/.test(location.search)&&window.top!==window.self)document.documentElement.classList.add("embed");</script>' + head
    s = s.replace("</head>", block("head", head) + "\n</head>", 1)
    js = (["supabase.js"] if slug in PAGE_JS else []) + ["xa.js"] + PAGE_JS.get(slug, []) + ["join.js"]
    tail = PRE.get(slug, "") + "".join(f'<script src="/assets/campus/{n}?v={v(n)}"></script>' for n in js)
    s = s.replace("</body>", block("tail", tail) + "\n</body>", 1)
    path.write_text(s, encoding="utf-8")
    return slug

done = [apply(p) for p in sorted(ROOT.glob("*.html")) if p.name not in SKIP]
print("campus applied to", len(done), "pages:", " ".join(done))
