#!/usr/bin/env node
/* Wording guard: students never see the word "AI", and the checker is never called an "AI checker".
 *
 * One phrase is allowed, by the owner's choice: the instant option of the answer check, "our trained AI".
 *
 * Scans what visitors can see: page text and attributes in every .html page, the strings in the site's own
 * scripts (comments and code names like ai_done don't count), the app manifest and the sitemap.
 *
 *   node tools/check-wording.mjs            → lists every problem, exits 1 if there is one (GitHub check)
 *   node tools/check-wording.mjs --vercel   → Vercel "Ignored Build Step": exits 0 (= skip this deploy, the
 *                                             last good version stays live) when there is a problem, 1 (= go
 *                                             ahead and deploy) when the wording is clean
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP_DIRS = new Set(['.git', 'node_modules', 'tools', 'app-android', '.github', 'supabase', '3d', 'vendor']);
const BAD = [
  [/(?<![A-Za-z0-9_])AI(?![A-Za-z0-9_])/, 'the word "AI"'],
  [/\bai[\s-]*checker\b/i, '"AI checker"'],
  [/\bartificial intelligence\b/i, '"artificial intelligence"'],
  [/\bchecked by (?:the )?ai\b/i, '"checked by AI"'],
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name), st = statSync(p);
    if (st.isDirectory()) { if (!SKIP_DIRS.has(name)) walk(p, out); }
    else if (['.html', '.js', '.mjs', '.webmanifest', '.xml', '.json'].includes(extname(name))) out.push(p);
  }
  return out;
}

/* visible text and the attributes people can read or hear */
function htmlParts(src) {
  const parts = [];
  src = src.replace(/<!--[\s\S]*?-->/g, ' ');
  // inline scripts: only their strings; inline styles: nothing
  src = src.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs, body) => {
    if (/application\/ld\+json/i.test(attrs)) parts.push(body); else if (!/\bsrc=/i.test(attrs)) parts.push(...jsStrings(body));
    return ' ';
  });
  src = src.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  for (const m of src.matchAll(/\b(?:alt|title|content|aria-label|placeholder|value|data-label)\s*=\s*"([^"]*)"/gi)) parts.push(m[1]);
  parts.push(src.replace(/<[^>]+>/g, ' '));
  return parts;
}

/* the string literals in a script, without comments */
function jsStrings(src) {
  const out = []; let i = 0;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2); if (i < 0) break; i += 2; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') { s += src[j + 1] ?? ''; j += 2; continue; } s += src[j]; j++; }
      out.push(s); i = j + 1; continue;
    }
    i++;
  }
  return out;
}

const problems = [];
for (const file of walk(ROOT)) {
  const rel = relative(ROOT, file);
  if (rel === 'vercel.json' || rel === 'package.json' || rel.endsWith('.min.js') || /supabase\.js$/.test(rel)) continue;
  const src = readFileSync(file, 'utf8');
  const ext = extname(file);
  const parts = ext === '.html' ? htmlParts(src) : (ext === '.js' || ext === '.mjs') ? jsStrings(src) : [src];
  for (const raw of parts) {
    const text = raw.replace(/\b(?:our )?trained AI\b/g, 'trained helper');
    for (const [re, what] of BAD) {
      const m = text.match(re);
      if (m) {
        const at = Math.max(0, m.index - 40);
        problems.push(`${rel}: ${what} in "…${text.slice(at, m.index + 60).replace(/\s+/g, ' ').trim()}…"`);
      }
    }
  }
}

const vercel = process.argv.includes('--vercel');
if (problems.length) {
  console.error(`Wording check failed: students must never see "AI" or "AI checker" (${problems.length}):`);
  for (const p of [...new Set(problems)]) console.error('  - ' + p);
  if (vercel) console.error('This deploy is skipped; the last good version stays live.');
  process.exit(vercel ? 0 : 1);
}
console.log('Wording check passed: no "AI" or "AI checker" anywhere students can see.');
process.exit(vercel ? 1 : 0);
