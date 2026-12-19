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
 'notes': ('Notes written the way', 'answers get marked.', 'Study Pack Rs 8,000 · each pack Rs 2,000', 'quran'),
 'crash-course': ('Islamiyat', 'crash course.', 'The weeks before the exam · Karachi & online', 'badr'),
 'reviews': ('In his students’', 'own words.', '7,000+ students since 2012', 'mihrab'),
 'about': ('Mohammad Fazil', 'Maniya.', 'IBA gold medalist · 15+ years · Cambridge-trained', 'hira'),
 'contact': ('Seats go fast.', 'One message gets you one.', 'Campus · live online · recorded lectures', 'nabawi'),
}
TPL = '''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/folio/base.css"><style>
/* Link previews that work wide and square (Dec 2026). Phones and laptops show these differently: a wide 1.91:1 card,
   or a square thumbnail cut from the middle. Everything that matters sits in the middle 630 x 630; the sides only carry art. */
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background-color:#F7F6F1;background-image:linear-gradient(rgba(20,26,22,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(20,26,22,.06) 1px,transparent 1px);background-size:28px 28px;font-family:"Archivo",var(--f-body);color:#141A16}
.side{position:absolute;top:50%;width:300px;height:300px;transform:translateY(-50%);display:grid;place-items:center}
.side img{width:100%;height:auto;display:block;filter:drop-shadow(0 18px 24px rgba(20,26,22,.18))}
.og-l{left:-6px}.og-r{right:-6px}
.c{position:absolute;left:300px;top:22px;width:600px;height:586px;box-sizing:border-box;border-radius:30px;background:#fff;border:3px solid #141A16;box-shadow:12px 12px 0 #141A16;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 40px}
.b{display:flex;flex-direction:column;align-items:center;gap:10px;font:900 18px/1 "Archivo Wide",var(--f-display);text-transform:uppercase}
.b img{width:78px;height:78px;border-radius:50%;border:2.5px solid #141A16}
.b small{display:block;font:700 11px/1 "Archivo Wide",var(--f-display);letter-spacing:.16em;color:rgba(20,26,22,.6);margin-top:7px}
h1{margin:26px 0 0;font:900 {fs}px/1 "Archivo Wide",var(--f-display);text-transform:uppercase;letter-spacing:-.01em;text-wrap:balance}
h1 em{font-style:normal;color:#195739;background:linear-gradient(rgba(25,87,57,.16),rgba(25,87,57,.16)) 0 88%/100% .34em no-repeat}
p{display:inline-block;margin:26px 0 0;padding:10px 14px;border:2px solid #141A16;border-radius:12px;background:#fff;font:800 13px/1.35 "Archivo Wide",var(--f-display);letter-spacing:.08em;text-transform:uppercase;box-shadow:4px 4px 0 #141A16;max-width:500px}
.u{margin-top:22px;font:900 13px/1 "Archivo Wide",var(--f-display);letter-spacing:.08em;text-transform:uppercase;color:#195739}
</style></head><body><div class="side og-l"><img src="/assets/folio/img/folio/{img}.webp"></div><div class="side og-r"><img src="/assets/folio/img/folio/{img2}.webp"></div>
<div class="c"><div class="b"><img src="/mfm-logo.webp?v=3"><span>Mohammad Fazil Maniya<small>O Level &amp; IGCSE Islamiyat · 2058 · 0493</small></span></div>
<h1>{a} <em>{b}</em></h1><p>{c}</p><div class="u">mohammadfazilmaniya.com</div></div></body></html>'''
OTHER = {'nabawi': 'kaaba', 'kaaba': 'nabawi', 'quran': 'hira', 'hira': 'quran', 'mihrab': 'aqsa', 'aqsa': 'mihrab', 'badr': 'kaaba'}
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        for slug, (a, bb, c, img) in PAGES.items():
            n = len(a) + len(bb)
            fs = 46 if n <= 34 else 40 if n <= 44 else 36
            img2 = OTHER.get(img, 'nabawi')
            doc = TPL.replace('{a}', html.escape(a)).replace('{b}', html.escape(bb)).replace('{c}', html.escape(c)).replace('{img2}', img2).replace('{img}', img).replace('{fs}', str(fs))
            (ROOT / '_og.html').write_text(doc)
            await pg.goto('http://127.0.0.1:8812/_og.html?' + slug, wait_until='load'); await pg.wait_for_function('[...document.images].every(i => i.complete && i.naturalWidth > 0)'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=str(ROOT / 'og' / f'{slug}.jpg'), type='jpeg', quality=86)
        (ROOT / '_og.html').unlink()
        await b.close()
asyncio.run(main())
