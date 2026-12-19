#!/usr/bin/env python3
"""Writes the reviews into the pages as plain HTML (no loading, no blink, readable by search engines).

  python3 tools/reviews/build.py

Edit tools/reviews/data.py, run this, then bump ?v= and push.
- reviews.html: between <!-- reviews:start --> and <!-- reviews:end -->
- crash-course.html: between <!-- crash-reviews:start --> and <!-- crash-reviews:end -->
"""
import html, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from data import R

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
e = lambda s: html.escape(str(s or ""), quote=True)
PALS = ["green", "ink", "forest", "leaf", "moss"]
ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
ARL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
QUOTE = '<svg class="mr-q" viewBox="0 0 34 26" aria-hidden="true"><path d="M0 26V15.4C0 6.9 4.7 1.6 13 0l1.5 3.7C9.7 5.2 7.6 8.2 7.4 12h6.3v14H0zm19.3 0V15.4C19.3 6.9 24 1.6 32.3 0l1.5 3.7c-4.8 1.5-6.9 4.5-7.1 8.3H33v14H19.3z"/></svg>'
PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="4.2"/><path d="M3.6 21c.7-4.4 4.1-7.2 8.4-7.2s7.7 2.8 8.4 7.2z"/></svg>'


def who(r):
    if r["name"]:
        return r["name"]
    return "Parent" if "parent" in r["tags"] else "Student"


def initial(r):
    n = r["name"]
    if not n or n.startswith("Parent"):
        return PERSON
    return e(n.replace("M. ", "").replace("Muhammad ", "M")[0])


def grade_html(g):
    if not g:
        return ""
    return e(g[0]) + ("<sup>*</sup>" if g.endswith("*") else "")


def filt(r):
    t = list(r["tags"])
    if r["grade"] == "A*":
        t.append("astar")
    t.append("y%d" % r["year"])
    return " ".join(t)


# ---------------------------------------------------------------- featured wheel
def wheel_card(r, i):
    pal = PALS[i % len(PALS)]
    g = grade_html(r["grade"])
    plate = (f'<div class="mr-plate"><span class="mr-plate-k">O Level Islamiyat</span><b class="mr-plate-g">{g}</b>'
             f'<span class="mr-plate-b"><i></i>Grade achieved<i></i></span></div>') if g else f'<div class="mr-plate mr-plate-q">{QUOTE}</div>'
    name = e(who(r))
    return (f'<figure class="mr-card" data-pal="{pal}"><div class="mr-in"><div class="mr-full">'
            f'<div class="mr-copy"><span class="mr-meta">{e(r["meta"])}</span><h3 class="mr-head">{e(r["head"])}</h3>'
            f'<blockquote><p>{e(r["text"])}</p></blockquote>'
            f'<figcaption><span class="mr-av">{initial(r)}</span><span class="mr-who"><b>{name}</b><small>{e(r["meta"])}</small></span>'
            f'<a class="mr-link" href="#r-{e(r["id"])}" data-open="{e(r["id"])}">Full review {ARR}</a></figcaption></div>'
            f'<div class="mr-panel" aria-hidden="true">{plate}<span class="mr-sig">Islamiyat with MFM</span></div></div>'
            f'<div class="mr-mini" aria-hidden="true"><span class="mr-mg">{g or "★"}</span><span class="mr-vname">{name}</span><span class="mr-mav">{initial(r)}</span></div>'
            f'</div></figure>')


def wheel(rs):
    return ('<div class="mrw" data-mrw><div class="mrw-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Featured reviews, use the arrow keys">'
            + "".join(wheel_card(r, i) for i, r in enumerate(rs)) +
            f'</div><div class="mrw-ctrl"><button type="button" class="mrw-btn mrw-prev" aria-label="Previous review">{ARL}</button>'
            '<div class="mrw-dots" role="tablist" aria-label="Choose a review"></div>'
            f'<button type="button" class="mrw-btn mrw-next" aria-label="Next review"><svg class="mrw-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/></svg>{ARR}</button></div></div>')


# ---------------------------------------------------------------- wall card
def wall_card(r):
    g = r["grade"]
    head = f'<h3 class="mr-ch">{e(r["head"])}</h3>' if r["head"] else ""
    badge = f'<span class="mr-g" aria-label="Grade {e(g)}">{grade_html(g)}</span>' if g else ""
    return (f'<article class="mr-c" id="r-{e(r["id"])}" data-f="{filt(r)}" data-id="{e(r["id"])}">'
            f'<div class="mr-ctop">{QUOTE}{badge}</div>{head}'
            f'<p class="mr-ct">{e(r["text"])}</p>'
            f'<button type="button" class="mr-more" data-open="{e(r["id"])}" hidden>Read in full {ARR}</button>'
            f'<footer class="mr-cf"><span class="mr-av">{initial(r)}</span><span class="mr-who"><b>{e(who(r))}</b><small>{e(r["meta"])}</small></span></footer>'
            f'</article>')


def roll(rs, year):
    rows = "".join(
        f'<li data-f="{filt(r)}"><span class="mr-rn"><b>{e(who(r))}</b>{("<small>" + e(r["meta"]) + "</small>") if r["meta"] else ""}</span>'
        f'<span class="mr-rt">{e(r["text"])}</span>{("<span class=mr-g>" + grade_html(r["grade"]) + "</span>") if r["grade"] else "<span class=mr-g></span>"}</li>'
        for r in rs)
    return (f'<section class="mr-roll" aria-labelledby="roll{year}"><header><span class="lbl">Results day</span>'
            f'<h3 id="roll{year}" class="mr-rh">August {year}</h3><span class="mr-rc">{len(rs)} messages</span></header><ol>{rows}</ol></section>')


def page():
    feat = [r for r in R if r["feat"]]
    full = [r for r in R if not r["feat"] and not r["short"]]
    short = [r for r in R if r["short"]]
    allfull = sorted(full, key=lambda r: (-r["year"], 0 if r["head"] else 1, 0 if r["grade"] == "A*" else 1)) + feat
    n = len(R)
    astar = sum(1 for r in R if r["grade"] == "A*")
    a = sum(1 for r in R if r["grade"] == "A")
    parents = sum(1 for r in R if "parent" in r["tags"])
    tiles = [(n, "Messages on this page", "From students and parents"), (astar, "A* grades", "Mentioned in these messages"),
             (a, "A grades", "Mentioned in these messages"), (2, "Results days", "August 2025 and August 2026")]
    stats = "".join(f'<div class="mr-st"><span class="mr-stn">{v}</span><span class="mr-stl">{e(l)}</span><span class="mr-sts">{e(s)}</span></div>' for v, l, s in tiles)
    F = [("all", "All"), ("astar", "A* results"), ("change", "Real change"), ("crash", "Workshops &amp; guess papers"),
         ("notes", "Notes"), ("online", "Online"), ("parent", "Parents"), ("y2026", "2026"), ("y2025", "2025")]
    bar = "".join(f'<button type="button" class="mr-f" data-f="{k}" aria-pressed="{"true" if k == "all" else "false"}">{l}</button>' for k, l in F)
    rolls = roll([r for r in short if r["year"] == 2026], 2026) + roll([r for r in short if r["year"] == 2025], 2025)
    import json
    data = json.dumps({r["id"]: {"n": who(r), "m": r["meta"], "g": r["grade"], "h": r["head"], "t": r["text"]} for r in R if not r["short"]}, ensure_ascii=False).replace("</", "<\\/")
    return f'''<!-- reviews:start · written by tools/reviews/build.py from tools/reviews/data.py, do not edit by hand -->
<section class="s-paper sec mr-stats-sec" aria-label="In numbers">
  <div class="wrap"><div class="mr-stats">{stats}</div></div>
</section>
<section class="s-paper sec mr-best" id="best" aria-labelledby="mrb-title">
  <div class="wrap">
    <div class="sec-head"><div class="meta"><span class="folio">Real change</span><span class="hair"></span></div><h2 class="title" id="mrb-title">Reviews that show <em>the change.</em></h2><p class="lede">From a C in the mocks to an A. From 30% prepared to a B. Notes only, no classes, and still an A. Swipe, drag or use the arrows.</p></div>
    {wheel(feat)}
  </div>
</section>
<section class="s-paper sec mr-all" id="all" aria-labelledby="mra-title">
  <div class="wrap">
    <div class="sec-head"><div class="meta"><span class="folio">All reviews</span><span class="hair"></span></div><h2 class="title" id="mra-title">Every message, <em>in their words.</em></h2><p class="lede">From SWK, Askari, The Academy, Maniya's, Credo, FEC, Burraq, the online batches and the workshops before the Cambridge exams.</p></div>
    <div class="mr-fbar" role="group" aria-label="Show reviews about">{bar}</div>
    <div class="mr-wall" id="mrWall">{"".join(wall_card(r) for r in allfull)}</div>
    <p class="mr-none" id="mrNone" hidden>No full reviews in this group yet. The short results-day messages are below.</p>
    <div class="mr-wfoot"><button type="button" class="btn btn--line" id="mrMore" hidden>Show more reviews</button></div>
    <div class="mr-rolls" id="results-day">{rolls}</div>
    <p class="mr-note">Typed out from WhatsApp and Instagram messages, with spelling lightly tidied. Names are shown as first name and initial; one student asked for her name to be left out. No result slips, numbers or screenshots are shown.</p>
  </div>
  <dialog class="mrm" id="mrModal" aria-labelledby="mrmHead"><div class="mrm-box">
    <button type="button" class="mrm-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="mrm-panel" aria-hidden="true"></div>
    <div class="mrm-copy"><span class="mr-meta mrm-kick"></span><h3 class="mr-head" id="mrmHead"></h3><div class="mrm-text">{QUOTE}<p></p></div><div class="mrm-who"></div>
      <div class="mrm-nav"><button type="button" class="mrw-btn mrm-prev" aria-label="Previous review">{ARL}</button><button type="button" class="mrw-btn mrm-next" aria-label="Next review">{ARR}</button></div></div>
  </div></dialog>
  <script type="application/json" id="mrData">{data}</script>
</section>
<!-- reviews:end -->'''


def crash():
    rs = [r for r in R if "crash" in r["tags"] and not r["short"]]
    rs.sort(key=lambda r: (0 if r["feat"] else 1, -len(r["text"])))
    return ('<!-- crash-reviews:start · written by tools/reviews/build.py -->'
            '<div class="mr-wall mr-wall-3">' + "".join(wall_card(r) for r in rs[:6]) + '</div>'
            '<div class="mr-wfoot"><a class="btn btn--line" href="/reviews#all">Read all reviews</a></div>'
            '<!-- crash-reviews:end -->')


def put(path, start, end, body):
    p = os.path.join(ROOT, path)
    s = open(p, encoding="utf-8").read()
    i, j = s.find(start), s.find(end)
    assert i >= 0 and j > i, (path, start)
    j = s.find("-->", j) + 3
    open(p, "w", encoding="utf-8").write(s[:i] + body + s[j:])
    print("wrote", path)


put("reviews.html", "<!-- reviews:start", "<!-- reviews:end", page())
put("crash-course.html", "<!-- crash-reviews:start", "<!-- crash-reviews:end", crash())
