// Packs each unbroken run of stylesheets in a page's <head> into small files, in the same order, and points the page at them.
//   (cd tools/folio && npm ci) once, then after changing ANY css:  node tools/speed/css.mjs
// tools/speed/pages.json lists, for every page, the source files in each run; add a new stylesheet there.
// The files every inner page starts with ("shared") are one file, so the second page a student opens already has them.
// Edit the source css files, never assets/min/*.css.
import fs from 'fs'; import crypto from 'crypto'; import { createRequire } from 'module';
const root = new URL('../../', import.meta.url).pathname, esbuild = createRequire(root + 'tools/folio/package.json')('esbuild');
const read = f => fs.readFileSync(root + f, 'utf8'), { shared, pages } = JSON.parse(read('tools/speed/pages.json'));
fs.rmSync(root + 'assets/min', { recursive: true, force: true }); fs.mkdirSync(root + 'assets/min', { recursive: true });
/* Leaves out rules for classes that no page and no script mentions any more. Names finished by code ('era-' + n) are kept by their first part. */
const req = createRequire(root + 'tools/folio/package.json'), postcss = req('postcss'), selParser = req('postcss-selector-parser');
const files = dir => fs.readdirSync(root + dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? files(`${dir}/${d.name}`) : [`${dir}/${d.name}`]);
const source = [...fs.readdirSync(root).filter(f => /\.(html|js)$/.test(f)), ...files('assets').filter(f => f.endsWith('.js'))].map(read).join('\n');
const words = new Set(source.match(/[A-Za-z0-9_-]+/g)), starts = [...new Set([...source.matchAll(/([A-Za-z][A-Za-z0-9_-]*-{1,2})(?=\$\{|['"`]\s*\+)/g)].map(m => m[1]))];
const known = c => words.has(c) || starts.some(p => c.startsWith(p));
const dead = sel => { let gone = false; sel.walk(n => { if (n.type === 'pseudo' && /^:(not|is|where|has|matches)$/.test(n.value)) return; if (n.type === 'class' && !known(n.value)) { let p = n.parent; while (p && p !== sel) { if (p.type === 'pseudo') return; p = p.parent; } gone = true; } }); return gone; };
const prune = css => {
  const tree = postcss.parse(css);
  tree.walkRules(r => {
    if (r.parent.type === 'atrule' && /keyframes/.test(r.parent.name)) return;
    const keep = [];
    try { selParser(list => list.each(s => { if (!dead(s)) keep.push(String(s)); })).processSync(r.selector); } catch (e) { return; }   // unreadable: leave it as it is
    if (!keep.length) r.remove(); else if (keep.length < r.selectors.length) r.selector = keep.join(',');
  });
  let again = true; while (again) { again = false; tree.walkAtRules(/^(media|supports|layer|container)$/, a => { if (a.nodes && !a.nodes.length) { a.remove(); again = true; } }); }
  return tree.toString();
};
const pack = async (name, css) => {
  const min = async x => (await esbuild.transform(x, { loader: 'css', minify: true, legalComments: 'none' })).code;
  const code = await min(prune(await min(css.map(read).join('\n'))));
  fs.writeFileSync(`${root}assets/min/${name}.css`, code); console.log(name, css.length, 'files', Math.round(code.length / 1024) + ' KB');
  return `<link rel="stylesheet" href="/assets/min/${name}.css?v=${crypto.createHash('md5').update(code).digest('hex').slice(0, 8)}">`;
};
const common = await pack('shared', shared);
for (const [page, runs] of Object.entries(pages)) {
  let html = read(page + '.html'); const end = html.indexOf('</head>'); let head = html.slice(0, end), i = 0; const links = [];
  for (const [n, css] of runs.entries()) {
    const starts = shared.every((f, k) => css[k] === f), rest = starts ? css.slice(shared.length) : css;
    links.push((starts ? common : '') + (rest.length ? await pack(`${page}-${n + 1}`, rest) : ''));
  }
  // each run of packed links in the page is replaced by the fresh ones
  head = head.replace(/(?:<link rel="stylesheet" href="\/assets\/min\/[^"]+">\s*)+/g, () => links[i++] + '\n');
  if (i !== runs.length) throw new Error(`${page}: ${i} packed runs in the page, ${runs.length} in pages.json`);
  fs.writeFileSync(root + page + '.html', head + html.slice(end));
}
