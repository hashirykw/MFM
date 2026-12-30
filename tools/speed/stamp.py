"""Writes the right ?v= (md5, first 8) on every css and js link of every page. Run it before each release."""
import re, glob, hashlib, os
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..')); h = {}
def v(p):
    if p not in h: h[p] = hashlib.md5(open(p, 'rb').read()).hexdigest()[:8] if os.path.exists(p) else None
    return h[p]
for f in sorted(glob.glob('*.html')):
    s = open(f).read()
    n = re.sub(r'((?:src|href)=")(/?)((?:assets/)[^"?]+\.(?:js|css))\?v=([0-9a-f]{8})"', lambda m: f'{m[1]}{m[2]}{m[3]}?v={v(m[3]) or m[4]}"', s)
    if n != s: open(f, 'w').write(n); print('stamped', f)
