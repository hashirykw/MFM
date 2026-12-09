#!/usr/bin/env python3
"""Rebuild the home page "Teaches at" logo wall from config.js (affiliations).

Mornings, then evenings, then online. In each group the places with a logo come
first (current ones before earlier ones), then the rest as name cards. The first
8 cards show; "Show all" opens the rest of that group.

Run from the site folder after changing `affiliations` in config.js:
    python3 tools/affiliations.py
"""
import html, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GROUPS = [('morning', 'Mornings', 'Schools'), ('evening', 'Evenings', 'Centres and colleges'), ('online', 'Online', 'Online academies')]

cfg = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('./config.js');console.log(JSON.stringify(window.RA_CONFIG.affiliations))"], cwd=ROOT))

def tile(c):
    n = html.escape(c['n'])
    if c.get('logo'):
        return f'<div class="tile" title="{n}"><img src="{html.escape(c["logo"])}" alt="{n}" loading="lazy" decoding="async"></div>'
    return f'<div class="tile tile-t more" title="{n}"><b>{n}</b></div>'

blocks = []
for key, name, sub in GROUPS:
    items = [c for c in cfg.get(key, []) if 'mfm-logo' not in (c.get('logo') or '')]
    items = [c for c in items if c.get('logo')] + [c for c in items if not c.get('logo')]
    more = (f'\n      <button class="trust-more" type="button" aria-expanded="false" data-more="{len(items)}">'
            f'<span>Show all {len(items)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>') if any(not c.get('logo') for c in items) else ''
    blocks.append(f'''    <div class="trust-g" id="aff-{key}">
      <p class="trust-gh"><b>{name}</b><span>{sub}</span></p>
      <div class="trust-row">
        {chr(10).join('        ' + tile(c) for c in items).strip()}
      </div>{more}
    </div>''')

section = f'''<section class="trust s-paper" aria-labelledby="trust-h">
  <div class="wrap">
    <h2 class="lbl" id="trust-h">Teaches at · mornings, evenings and online</h2>
{chr(10).join(blocks)}
  </div>
</section>'''

JS = ('<script>document.querySelectorAll(".trust-more").forEach(function(b){b.addEventListener("click",function(){'
      'var g=b.closest(".trust-g"),o=g.classList.toggle("open");b.setAttribute("aria-expanded",o);'
      'b.firstChild.textContent=o?"Show less":"Show all "+b.dataset.more;if(!o)g.scrollIntoView({block:"nearest",behavior:"smooth"});});});</script>')

p = ROOT / 'index.html'
s = p.read_text()
a = s.index('<section class="trust s-paper"'); b = s.index('</section>', a) + len('</section>')
s = s[:a] + section + s[b:]
s = re.sub(r'\n?<script>document\.querySelectorAll\("\.trust-more"\).*?</script>', '', s, flags=re.S)
s = s.replace('<!-- ================= ABOUT ================= -->', JS + '\n\n<!-- ================= ABOUT ================= -->', 1)
p.write_text(s)
print('ok:', {k: len(cfg.get(k, [])) for k, _, _ in GROUPS})
