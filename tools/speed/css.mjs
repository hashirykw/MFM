// Packs each unbroken run of stylesheets in a page's <head> into small files, in the same order, and points the page at them.
//   (cd tools/folio && npm ci) once, then after changing ANY css:  node tools/speed/css.mjs
// tools/speed/pages.json lists, for every page, the source files in each run; add a new stylesheet there.
// The files every inner page starts with ("shared") are one file, so the second page a student opens already has them.
// Edit the source css files, never assets/min/*.css.
import fs from 'fs'; import crypto from 'crypto'; import { createRequire } from 'module';
const root = new URL('../../', import.meta.url).pathname, esbuild = createRequire(root + 'tools/folio/package.json')('esbuild');
const read = f => fs.readFileSync(root + f, 'utf8'), { shared, pages } = JSON.parse(read('tools/speed/pages.json'));
fs.rmSync(root + 'assets/min', { recursive: true, force: true }); fs.mkdirSync(root + 'assets/min', { recursive: true });
const pack = async (name, css) => {
  const code = (await esbuild.transform(css.map(read).join('\n'), { loader: 'css', minify: true, legalComments: 'none' })).code;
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
