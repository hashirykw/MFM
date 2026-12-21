"""Topic pages for Sir Fazil's free notes: /notes/<slug>, one per question/passage/hadith in the four booklets.

The pages are rendered by api/topic.js on request (cached at the edge for a day), with the questions and answers
written from that topic in Sir's notes (Supabase: notes_topic(section, key), migration 0114 in ADMIN-MFM), so they
grow as the assistant's bank grows. This script makes the static parts from the books' own contents and notes.html:

  api/_topics.json   slug -> book, page, section, key, title (and the section's topic order)
  api/_shell.json    notes.html's head, header, footer and scripts with %%TOKENS%% for the renderer
  notes.html         the "Every topic" index (between <!-- topics:start --> and <!-- topics:end -->)
  sitemap.xml        one <url> per topic (between <!-- topics:start --> and <!-- topics:end -->)
  llms.txt           the topic list (between <!-- topics:start --> and <!-- topics:end -->)

Run from the repo root after a change to notes.html or assets/campus/books-data.js:  python3 tools/notes-pages/build.py
"""
import json, re, html, os, datetime
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://mohammadfazilmaniya.com'
SEC = {'1.1': ('15 Passages of the Holy Qur’an', 1), '1.2': ('History and Importance of the Qur’an', 1),
       '1.3': ('Life of the Holy Prophet ﷺ', 1), '1.4': ('The First Islamic Community', 1),
       '2.1': ('20 Hadiths of the Holy Prophet ﷺ', 2), '2.2': ('History and Importance of Hadith', 2),
       '2.3': ('The Rightly Guided Caliphs', 2), '2.4': ('Articles of Faith and Pillars of Islam', 2)}
E = lambda s: html.escape(str(s), quote=True)
SAW = lambda s: E(s).replace(' ﷺ', '\u00a0ﷺ').replace('ﷺ', '<span class="saw">ﷺ</span>')   # never let ﷺ wrap onto a line of its own
R = lambda p: os.path.join(ROOT, p)

def slugify(t):
    t = re.sub(r'\(([^)]*)\)', r' \1 ', t.replace('ﷺ', '').replace('’', '').replace("'", ''))
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')[:72].strip('-')

CALIPH = [(1, 10, 'Hazrat Abu Bakr (R)'), (11, 19, 'Hazrat Umar (R)'), (20, 23, 'Hazrat Uthman (R)'), (25, 28, 'Hazrat Ali (R)')]
FIX = {('1.2', 'Q1'): 'Compilation of the Qur’an: Stages 1 and 2', ('1.2', 'Q2'): 'Compilation of the Qur’an: Stages 2 and 3',
       ('1.2', 'Q3'): 'Compilation of the Qur’an: Stages 1, 2 and 3', ('1.4', 'Q5'): 'Conversion to Islam of the four Rightly Guided Caliphs',
       ('1.4', 'Q15'): 'Wives of the Holy Prophet ﷺ after Hazrat Khadija (R)', ('2.2', 'Q17'): 'Sources of Islamic law: Qur’an and Hadith used together',
       ('2.2', 'Q21'): 'Sources of Islamic law: how each source is used'}

def better(sec, key, title):
    """the books' contents use short headings ("His leadership"); a page needs a title that stands alone"""
    if (sec, key) in FIX: return FIX[(sec, key)]
    n = int(key[1:])
    if sec == '2.3' and key[0] == 'Q':
        for a, b, who in CALIPH:
            if a <= n <= b and who.split(' (')[0].split()[-1] not in title: return f'{who}: {title}'
    if sec == '2.2' and title.strip().lower() == 'sources of islamic law': return f'Sources of Islamic law (question {n})'
    return title

def between(s, block, start='<!-- topics:start -->', end='<!-- topics:end -->'):
    if start in s:
        return s[:s.index(start)] + start + block + s[s.index(end):]
    return None

def main():
    src = open(R('assets/campus/books-data.js')).read()
    B = {b['id']: b for b in json.loads(src[src.index('['):src.rindex(']') + 1])}
    topics, seen = [], set()
    for bid in ['nt-1-12', 'nt-1-34', 'nt-2-12', 'nt-2-34']:
        for name, page in B[bid]['chapters']:
            parts = [p.strip() for p in name.split(' · ')]
            if len(parts) < 3: continue
            sec, label, title = parts[0], parts[1], ' · '.join(parts[2:])
            m = re.match(r'^(Q|Passage|Hadith)\s*(\d+)$', label)
            if not m or sec not in SEC: continue
            key = m.group(1)[0] + m.group(2)
            if '(see Section' in title: continue          # a pointer to another section, not a topic of its own
            title = better(sec, key, title)
            kind = {'Q': '', 'P': 'Passage', 'H': 'Hadith'}[key[0]]
            name = f'{kind} {m.group(2)}: {title}' if kind else title
            slug = slugify(name)
            if slug in seen: slug = f'{slug}-{sec.replace(".", "-")}'
            if slug in seen: slug = f'{slug}-{key.lower()}'
            seen.add(slug)
            topics.append({'slug': slug, 'book': bid, 'page': page, 'sec': sec, 'key': key, 'label': label, 'title': title, 'name': name})
    by_sec = {}
    for t in topics: by_sec.setdefault(t['sec'], []).append(t['slug'])
    json.dump({'sections': {k: {'name': v[0], 'paper': v[1], 'topics': by_sec.get(k, [])} for k, v in SEC.items()},
               'topics': {t['slug']: {k: t[k] for k in ('book', 'page', 'sec', 'key', 'label', 'title', 'name')} for t in topics}},
              open(R('api/_topics.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

    # the page shell, from notes.html
    tpl = open(R('notes.html')).read()
    head, rest = tpl[:tpl.index('</head>')], tpl[tpl.index('</head>'):]
    head = re.sub(r'<title>.*?</title>', '<title>%%TITLE%%</title>', head, flags=re.S)
    for attr, tok in [('name="description"', 'DESC'), ('name="keywords"', 'KW'), ('property="og:title"', 'TITLE'), ('property="og:description"', 'DESC'),
                      ('name="twitter:title"', 'TITLE'), ('name="twitter:description"', 'DESC'), ('property="og:url"', 'URL'), ('property="og:type"', 'OGTYPE')]:
        head, n = re.subn(r'(<meta ' + re.escape(attr) + r' content=")[^"]*(")', r'\g<1>%%' + tok + r'%%\2', head)
        assert n == 1, attr
    head, n = re.subn(r'(<link rel="canonical" href=")[^"]*(")', r'\1%%URL%%\2', head); assert n == 1
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', '', head, flags=re.S)
    head = re.sub(r'<style>\s*\.nt-free.*?</style>', '', head, flags=re.S)
    head += '%%LD%%\n'
    m0, m1 = rest.index('<main id="main"'), rest.index('</main>') + len('</main>')
    mid, tail = rest[:m0], rest[m1:]
    mid = mid.replace('class="fp fp-notes"', 'class="fp fp-notes fp-topic"')
    tail = re.sub(r'<script>/\* notes store.*?</script>\s*', '', tail, flags=re.S)
    assert '%%' not in mid + tail
    json.dump({'html': head + mid + '%%MAIN%%' + tail}, open(R('api/_shell.json'), 'w'), ensure_ascii=False)

    # the index on notes.html
    hub = '\n<section class="s-paper sec tp-hub" id="topics" aria-labelledby="topicsH"><div class="wrap">' \
          '<p class="lbl">Every topic · free to read</p><h2 class="h2" id="topicsH">Every topic in Sir Fazil’s notes</h2>' \
          '<p class="tp-hub-l">O Level Islamiyat 2058 and IGCSE Islamiyat 0493, Paper 1 and Paper 2. Open a topic for its key questions answered from Sir’s notes, then read the full topic free.</p><div class="tp-hub-g">'
    for s, (nm, paper) in SEC.items():
        st = [t for t in topics if t['sec'] == s]
        hub += f'<section id="s-{s.replace(".", "-")}"><h3><small>Paper {paper} · Section {s}</small>{SAW(nm)}</h3><ol>' + \
               ''.join(f'<li><a href="/notes/{t["slug"]}"><b>{E(t["key"])}</b><span>{SAW(t["title"])}</span></a></li>' for t in st) + '</ol></section>'
    hub += '</div></div></section>\n'
    s = open(R('notes.html')).read()
    out = between(s, hub)
    if out is None:
        anchor = '<section class="s-paper sec nt-free"' if '<section class="s-paper nt-free"' in s else None
        i = s.index('</section>', s.index(anchor)) + len('</section>') if anchor else s.index('</main>')
        out = s[:i] + '\n<!-- topics:start -->' + hub + '<!-- topics:end -->' + s[i:]
    open(R('notes.html'), 'w').write(out)

    # sitemap and llms.txt
    today = datetime.date.today().isoformat()
    urls = ''.join(f'\n  <url><loc>{SITE}/notes/{t["slug"]}</loc><lastmod>{today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>' for t in topics) + '\n  '
    s = open(R('sitemap.xml')).read()
    out = between(s, urls) or s.replace('</urlset>', '  <!-- topics:start -->' + urls + '<!-- topics:end -->\n</urlset>')
    open(R('sitemap.xml'), 'w').write(out)
    lines = '\n## Notes, topic by topic\n\nEach page has the topic\'s key exam questions answered from Sir Fazil\'s notes and a link to read the full topic free.\n\n'
    for s_, (nm, paper) in SEC.items():
        lines += f'### Paper {paper}, Section {s_}: {nm}\n' + ''.join(f'- [{t["name"]}]({SITE}/notes/{t["slug"]})\n' for t in topics if t['sec'] == s_) + '\n'
    s = open(R('llms.txt')).read()
    out = between(s, lines) or s.rstrip('\n') + '\n\n<!-- topics:start -->' + lines + '<!-- topics:end -->\n'
    open(R('llms.txt'), 'w').write(out)
    print(len(topics), 'topics')

if __name__ == '__main__': main()
