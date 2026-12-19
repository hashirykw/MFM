#!/usr/bin/env python3
"""Draws the link-preview (OG) images for every page in the folio design, 1200 x 630.
Needs the site served at http://127.0.0.1:8812 and Playwright. Run: python3 tools/folio/og/make.py"""
import asyncio, pathlib, html
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parents[3]
PAGES = {
 'index': ('Islamiyat, taught the way it is', 'marked.', 'O Level 2058 · IGCSE 0493 · Karachi & online', 'nabawi'),
 'courses': ('Two papers, taught the way', 'they’re marked.', 'Campus classes · live online · recorded lectures', 'kaaba'),
 'syllabus': ('Every topic, ticked off as', 'you learn it.', '83 topics · passages, Hadiths, Seerah, Caliphs', 'quran'),
 'lab': ('Learn it here before', 'the exam asks.', 'Zakat · timeline · passages · Hadiths · key terms', 'quran'),
 'paper-checker': ('Your answer,', 'checked and marked.', 'Instant check · 30 min  ·  Team check · 24 hrs', 'mihrab'),
 'portal': ('Your course,', 'in one place.', 'Live classes · lectures · notes · results · rank', 'nabawi'),
 'parent': ('Your child’s progress,', 'without asking twice.', 'Marks · position · attendance · live classes · fees', 'mihrab'),
 'past-papers': ('Sit it like', 'the real thing.', '2058 & 0493 papers 2020–2026 · timed', 'badr'),
 'notes': ('Notes written the way', 'answers get marked.', 'Full Study Pack Rs 8,000 · each pack Rs 2,000', 'quran'),
 'crash-course': ('Islamiyat', 'crash course.', 'The weeks before the exam · Karachi & online', 'badr'),
 'reviews': ('In his students’', 'own words.', '7,000+ students since 2012', 'mihrab'),
 'about': ('Mohammad Fazil', 'Maniya.', 'IBA gold medalist · 15+ years · Cambridge-trained', 'hira'),
 'contact': ('Seats go fast.', 'One message gets you one.', 'Campus · live online · recorded lectures', 'nabawi'),
}
TPL = '''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/folio/base.css"><style>
/* the site's own look (Dec 2026): grid paper, ink type, one green accent, a white card with an ink border and a hard shadow */
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background-color:#F7F6F1;background-image:linear-gradient(rgba(20,26,22,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(20,26,22,.06) 1px,transparent 1px);background-size:28px 28px;font-family:"Archivo",var(--f-body);color:#141A16}
.l{position:absolute;left:72px;top:64px;width:600px;bottom:64px;display:flex;flex-direction:column}
.b{display:flex;align-items:center;gap:14px;font:900 20px/1 "Archivo Wide",var(--f-display);text-transform:uppercase}
.b img{width:56px;height:56px;border-radius:50%;border:2px solid #141A16}
.b small{display:block;font:700 12px/1 "Archivo Wide",var(--f-display);letter-spacing:.14em;color:rgba(20,26,22,.6);margin-top:7px}
h1{margin:auto 0 0;font:900 62px/.98 "Archivo Wide",var(--f-display);text-transform:uppercase;letter-spacing:-.01em}
h1 em{font-style:normal;color:#195739;background:linear-gradient(rgba(25,87,57,.16),rgba(25,87,57,.16)) 0 88%/100% .34em no-repeat}
p{display:inline-block;white-space:nowrap;margin:28px 0 0;padding:10px 14px;border:2px solid #141A16;border-radius:12px;background:#fff;font:800 14px/1.3 "Archivo Wide",var(--f-display);letter-spacing:.1em;text-transform:uppercase;box-shadow:5px 5px 0 #141A16;align-self:flex-start}
.r{position:absolute;right:64px;top:64px;width:400px;bottom:64px;border-radius:28px;background:#fff;border:3px solid #141A16;box-shadow:14px 14px 0 #141A16;display:flex;flex-direction:column;overflow:hidden}
.r .pl{flex:1;margin:18px 18px 0;border-radius:18px;background:#F3F1EA;border:2px solid rgba(20,26,22,.14);display:grid;place-items:center;overflow:hidden}
.r .pl img{width:92%;aspect-ratio:4/3;object-fit:contain;display:block}
.r .t{padding:18px 20px 22px;text-align:center;font:900 15px/1 "Archivo Wide",var(--f-display);text-transform:uppercase;letter-spacing:.06em}
.r .t span{display:block;margin-top:10px;font:400 26px/1 var(--f-hand);text-transform:none;letter-spacing:0;color:#195739}
</style></head><body><div class="l"><div class="b"><img src="/mfm-logo.webp?v=3"><span>Mohammad Fazil Maniya<small>Islamiyat · 2058 · 0493</small></span></div>
<h1>{a} <em>{b}</em></h1><p>{c}</p></div><div class="r"><div class="pl"><img src="/assets/folio/img/folio/{img}.webp"></div><div class="t">mohammadfazilmaniya.com<span>When you learn, teach.</span></div></div></body></html>'''
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        for slug, (a, bb, c, img) in PAGES.items():
            doc = TPL.replace('{a}', html.escape(a)).replace('{b}', html.escape(bb)).replace('{c}', html.escape(c)).replace('{img}', img)
            (ROOT / '_og.html').write_text(doc)
            await pg.goto('http://127.0.0.1:8812/_og.html?' + slug, wait_until='load'); await pg.wait_for_timeout(250)
            await pg.screenshot(path=str(ROOT / 'og' / f'{slug}.jpg'), type='jpeg', quality=86)
        (ROOT / '_og.html').unlink()
        await b.close()
asyncio.run(main())
