#!/usr/bin/env python3
"""Rebuild the home page "Teaches at" logo wall from config.js (affiliations).

Mornings, then evenings, then online. In each group the current places (now: 1)
sit under "Currently" and the earlier ones under "Previously". Up to 7 cards a row
on desktop, balanced (10 become 5 + 5, 11 become 6 + 5), so no row is left with one card.
Every logo is sized by its shape so a wide wordmark and a round badge look the
same size, and each one sits in the middle of its card.

Run from the site folder after changing `affiliations` in config.js, or after
adding a logo to /logos:
    python3 tools/affiliations.py
"""
import html, json, math, re, subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GROUPS = [('morning', 'Mornings', 'Schools'), ('evening', 'Evenings', 'Centres and colleges'), ('online', 'Online', 'Online academies')]
PER_ROW = {'d': 7, 't': 5, 'm': 4}    # cards per row: desktop, tablet, phone

# Optical sizing, as a share of the card's inner width (the inner box is about 4 wide by 3 tall).
AREA, MAX_W, MAX_H = 0.33, 0.92, 0.68

cfg = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('./config.js');console.log(JSON.stringify(window.RA_CONFIG.affiliations))"], cwd=ROOT))

def logo_width(src):
    """Width (% of the card's inner width) that gives this logo the same visual weight as the others."""
    im = Image.open(ROOT / src.split('?')[0].lstrip('/')).convert('RGBA')
    box = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() or (0, 0, *im.size)
    r = (box[2] - box[0]) / max(1, box[3] - box[1])
    h = math.sqrt(AREA / r)
    w = r * h
    if w > MAX_W: w = MAX_W
    if w / r > MAX_H: w = MAX_H * r
    return round(w * 100, 1)

def tile(c):
    n = html.escape(c['n'])
    if c.get('logo'):
        src = c["logo"].split('?')[0] + '?v=4'   # bump when the logo files change
        return (f'<div class="tile" title="{n}"><img src="{html.escape(src)}" alt="{n}" '
                f'style="--w:{logo_width(c["logo"])}" loading="lazy" decoding="async"></div>')
    return f'<div class="tile tile-t" title="{n}"><b>{n}</b></div>'

def row_ends(n, per):
    """Indexes after which a row ends, with the cards spread evenly over the rows."""
    rows = max(1, math.ceil(n / per))
    sizes = [n // rows + (1 if i < n % rows else 0) for i in range(rows)]
    ends, at = set(), 0
    for s in sizes[:-1]:
        at += s; ends.add(at)
    return ends

def segment(items):
    out = []
    ends = {k: row_ends(len(items), p) for k, p in PER_ROW.items()}
    for i, c in enumerate(items, 1):
        out.append(tile(c))
        cls = [k for k in PER_ROW if i in ends[k]]
        if cls and i < len(items):
            out.append(f'<i class="brk {" ".join("brk-" + k for k in cls)}" aria-hidden="true"></i>')
    return out

# Online, first card: study directly with Sir Fazil (a wide card, logo + words), opens WhatsApp
DIRECT = ('<a class="tile tile-direct" href="https://wa.me/923332488819?text=Assalam%20o%20Alaikum%20Sir%2C%20I%27d%20like%20to%20join%20your%20online%20Islamiyat%20class%20directly%20as%20an%20exclusive%20student." target="_blank" rel="noopener" title="Online directly with Mohammad Fazil Maniya">'
          '<img src="/mfm-logo.webp?v=3" alt="Mohammad Fazil Maniya" width="120" height="120" loading="lazy" decoding="async">'
          '<span class="td-t"><small>Online · direct</small><b>Get direct with Sir Fazil</b>'
          '<em>Join as an exclusive student <svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></em></span></a>')

blocks = []
for key, name, sub in GROUPS:
    items = [c for c in cfg.get(key, []) if 'mfm-logo' not in (c.get('logo') or '')]
    now = [c for c in items if c.get('now')]
    was = [c for c in items if not c.get('now')]
    was = [c for c in was if c.get('logo')] + [c for c in was if not c.get('logo')]
    rows = []
    for label, part, cls in (('Currently', now, ' trust-now'), ('Previously', was, '')):
        if not part: continue
        tiles = segment(part)
        if key == 'online' and label == 'Currently':
            tiles = [DIRECT] + tiles
        rows.append(f'''      <p class="trust-sub"><span>{label}</span></p>
      <div class="trust-row{cls}">
        {(chr(10) + '        ').join(tiles)}
      </div>''')
    blocks.append(f'''    <div class="trust-g" id="aff-{key}">
      <p class="trust-gh"><b>{name}</b><span>{sub}</span></p>
{chr(10).join(rows)}
    </div>''')

section = f'''<section class="trust s-paper" id="affiliations" aria-labelledby="trust-h">
  <div class="wrap">
    <h2 class="lbl" id="trust-h">Teaches at · mornings, evenings and online</h2>
{chr(10).join(blocks)}
  </div>
</section>'''

p = ROOT / 'index.html'
s = p.read_text()
a = s.index('<section class="trust s-paper"'); b = s.index('</section>', a) + len('</section>')
s = s[:a] + section + s[b:]
s = re.sub(r'\n?<script>document\.querySelectorAll\("\.trust-more"\).*?</script>\n?', '\n', s, flags=re.S)
p.write_text(s)
# the About page shows the same wall (same tiles, same groups), inside its "Schools & centres" section
pa = ROOT / 'about.html'
t = pa.read_text()
a = t.index('<div class="sw">') if '<div class="sw">' in t else t.index('<div class="trust trust-about">')
end_tag = '\n    </div>\n  </div>\n</section>'
b = t.index(end_tag, a) + len('\n    </div>')
wall = '<div class="trust trust-about">\n' + '\n'.join(blocks) + '\n    </div>'
t = t[:a] + wall + t[b:]
pa.write_text(t)
print('ok:', {k: (sum(1 for c in cfg.get(k, []) if c.get('now')), len(cfg.get(k, []))) for k, _, _ in GROUPS})
