/* A topic page of Sir Fazil's free notes: /notes/<slug> (vercel.json rewrites it here).

   The page is the notes store's own shell (api/_shell.json, made by tools/notes-pages/build.py from notes.html)
   with the topic filled in: the past-paper question(s), the questions and answers written from that topic in
   Sir's notes (Supabase notes_topic(), public and read-only), the section's other topics, and a link that opens
   the free notes reader at the topic's page. Search engines get real text for every topic; the full notes stay
   in the reader. Cached at the edge for a day, so Supabase sees about one request per topic per day. */
const SHELL = require("./_shell.json").html;
const DATA = require("./_topics.json");

const SUPA = "https://xgrqzlfmnkdosbaahkvn.supabase.co";
const ANON = "sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX";   /* public key, the same one the site uses */
const SITE = "https://mohammadfazilmaniya.com";

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const saw = s => esc(s).replace(/ ﷺ/g, "\u00a0ﷺ").replace(/ﷺ/g, '<span class="saw">ﷺ</span>');
const plain = s => String(s || "").replace(/\*\*/g, "").replace(/^\s*[-•]\s+/gm, "").replace(/\s+/g, " ").trim();
const noSaw = s => String(s || "").replace(/\s*ﷺ/g, "").replace(/\s+/g, " ").trim();

/* the assistant's answers use **bold** and "- " lists */
function md(s) {
  let out = "", ul = false;
  for (const line of String(s || "").trim().split(/\n+/)) {
    let l = saw(line).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    const m = l.match(/^\s*[-•]\s+(.*)/);
    if (m) { if (!ul) { out += "<ul>"; ul = true; } out += "<li>" + m[1] + "</li>"; continue; }
    if (ul) { out += "</ul>"; ul = false; }
    if (l.trim()) out += "<p>" + l + "</p>";
  }
  return out + (ul ? "</ul>" : "");
}

async function fetchTopic(sec, key) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(SUPA + "/rest/v1/rpc/notes_topic", {
      method: "POST", signal: ctl.signal,
      headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": "application/json" },
      body: JSON.stringify({ p_sec: sec, p_key: key })
    });
    return r.ok ? await r.json() : null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

function fill(map) { return SHELL.replace(/%%([A-Z]+)%%/g, (m, k) => (k in map ? map[k] : m)); }

module.exports = async (req, res) => {
  const slug = String((req.query && req.query.slug) || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  const t = DATA.topics[slug];
  if (!t) { res.statusCode = 301; res.setHeader("Location", "/notes#topics"); return res.end(); }
  const sec = DATA.sections[t.sec];
  const raw = await fetchTopic(t.sec, t.key), got = raw || { pq: [], qa: [] };
  const qa = (got.qa || []).slice(0, 16), pq = (got.pq || []).filter(x => x && x.length > 15).slice(0, 4);
  const url = SITE + "/notes/" + slug;
  const name = noSaw(t.name), secName = noSaw(sec.name);
  const read = "/notes#read=" + t.book + ":" + t.page;

  let title = name + " · O Level Islamiyat Notes";
  if (title.length > 64) title = name.slice(0, 50).replace(/[\s,·:;-]+\S*$/, "") + " · Islamiyat Notes";
  let desc = name + ": Sir Mohammad Fazil Maniya’s O Level Islamiyat 2058 and IGCSE 0493 notes, Paper " + sec.paper + " Section " + t.sec +
    (qa.length ? ", with " + qa.length + " key questions answered." : ".") + " Read the full topic free.";
  if (desc.length > 160) desc = name.slice(0, 70).replace(/[\s,·:;-]+\S*$/, "") + ": Sir Fazil Maniya’s O Level and IGCSE Islamiyat notes" + (qa.length ? ", " + qa.length + " questions answered" : "") + ". Free to read.";
  const kw = Array.from(new Set([name, name + " notes", name + " O Level Islamiyat", "Islamiyat " + secName, "Islamiyat Paper " + sec.paper + " notes",
    "O Level Islamiyat 2058 notes", "IGCSE Islamiyat 0493 notes", "Islamiyat notes Section " + t.sec, "Mohammad Fazil Maniya notes"])).join(", ");

  const list = sec.topics, k = list.indexOf(slug);
  const prev = k > 0 ? DATA.topics[list[k - 1]] : null, next = k < list.length - 1 ? DATA.topics[list[k + 1]] : null;
  const link = (s, x, cls, lbl) => x ? `<a class="${cls}" href="/notes/${s}" rel="${cls === "tn-prev" ? "prev" : "next"}"><small>${lbl}</small><b>${saw(x.name)}</b></a>` : "<span></span>";

  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Islamiyat notes", item: SITE + "/notes" },
      { "@type": "ListItem", position: 3, name: "Section " + t.sec + ": " + secName, item: SITE + "/notes#s-" + t.sec.replace(".", "-") },
      { "@type": "ListItem", position: 4, name: name, item: url }] },
    { "@context": "https://schema.org", "@type": "LearningResource", "@id": url + "#notes", name: name + " · O Level Islamiyat notes", headline: name,
      description: desc, url: url, inLanguage: "en", learningResourceType: "Study notes", isAccessibleForFree: true,
      educationalLevel: ["Cambridge O Level", "Cambridge IGCSE"], teaches: name,
      about: [name, "Islamiyat", "Islamiyat Paper " + sec.paper, secName, "Cambridge O Level Islamiyat 2058", "Cambridge IGCSE Islamiyat 0493"],
      author: { "@type": "Person", "@id": SITE + "/#person", name: "Mohammad Fazil Maniya" },
      provider: { "@type": "Person", "@id": SITE + "/#person", name: "Mohammad Fazil Maniya" },
      isPartOf: { "@type": "CreativeWork", name: "Sir Fazil’s O Level Islamiyat notes", url: SITE + "/notes" } }
  ];
  if (qa.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.slice(0, 12).map(x => ({ "@type": "Question", name: plain(x[0]), acceptedAnswer: { "@type": "Answer", text: plain(x[1]) } })) });

  const cards = qa.map((x, i) => `<details class="tq"${i < 3 ? " open" : ""} id="q${i + 1}"><summary><span class="tq-n">${String(i + 1).padStart(2, "0")}</span><h3>${saw(x[0])}</h3><i aria-hidden="true"></i></summary><div class="tq-a">${md(x[1])}</div></details>`).join("");
  const main = `<main id="main" class="tp">
<section class="s-paper tp-hero">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i></i><a href="/notes">Notes</a><i></i><a href="/notes#s-${t.sec.replace(".", "-")}">Section ${esc(t.sec)}</a><i></i><span>${esc(t.label)}</span></nav>
    <p class="lbl">Paper ${sec.paper} · Section ${esc(t.sec)} · ${saw(sec.name)}</p>
    <h1 class="tp-h">${saw(t.name)}</h1>
    <p class="tp-lede">From Sir Mohammad Fazil Maniya’s O Level Islamiyat (2058) and IGCSE Islamiyat (0493) notes${qa.length ? ": the key questions on this topic, answered the way Sir teaches them" : ""}. The full topic is free to read.</p>
    <div class="tp-cta"><a class="btn btn-pri" href="${read}" data-read="${t.book}" data-page="${t.page}">Read this topic free</a><a class="btn" href="/notes#topics">All topics</a></div>
  </div>
</section>
<section class="s-paper tp-body">
  <div class="wrap tp-g">
    <div class="tp-main">
      ${pq.length ? `<aside class="tp-pq" aria-label="Past paper question"><p class="lbl">Exam question</p>${pq.map(x => `<p>${saw(x)}</p>`).join("")}</aside>` : ""}
      ${qa.length ? `<h2 class="tp-h2">Key questions, answered from Sir’s notes</h2>${cards}` : ""}
      <div class="tp-more"><p>The full answer, point by point the way Sir Fazil writes it for the mark scheme, is in his notes.</p><a class="btn btn-pri" href="${read}" data-read="${t.book}" data-page="${t.page}">Open the notes at this topic</a></div>
      <nav class="tp-nav" aria-label="Next and previous topics">${link(list[k - 1], prev, "tn-prev", "Previous")}${link(list[k + 1], next, "tn-next", "Next")}</nav>
    </div>
    <aside class="tp-side" aria-label="Section ${esc(t.sec)} topics"><p class="lbl">Section ${esc(t.sec)}</p><h2>${saw(sec.name)}</h2><ol>${list.map(s => { const x = DATA.topics[s]; return `<li${s === slug ? ' aria-current="page"' : ""}><a href="/notes/${s}"><b>${esc(x.key)}</b><span>${saw(x.title)}</span></a></li>`; }).join("")}</ol></aside>
  </div>
</section>
</main>`;

  const page = fill({ TITLE: esc(title), DESC: esc(desc), KW: esc(kw), URL: url, OGTYPE: "article", MAIN: main,
    LD: ld.map(x => '<script type="application/ld+json">' + JSON.stringify(x).replace(/</g, "\\u003c") + "</script>").join("") });
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  /* a day at the edge; an hour of stale while it refreshes. If Supabase didn't answer, cache only briefly. */
  res.setHeader("Cache-Control", raw ? "public, max-age=0, s-maxage=86400, stale-while-revalidate=3600" : "public, max-age=0, s-maxage=300");
  res.end(page);
};
