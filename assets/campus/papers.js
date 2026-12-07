/* Portal "Papers" tab: Cambridge past papers for 2058 and 0493, opened inside the portal.
   Each paper is drawn page by page with PDF.js from this site's own /api/paper copy of the public archive,
   in a full-screen viewer in the site's theme: tabs for the question paper, mark scheme and examiner report,
   and the mark scheme side by side on a computer. Nothing opens in a new tab or another page. */
/* the site's top bar stays on screen while signed in: the side tabs and section bar sit just under it */
(function () {
  const top = document.querySelector(".top"); if (!top) return;
  const set = () => document.documentElement.style.setProperty("--ptop", Math.round(top.getBoundingClientRect().height) + "px");
  set(); if (window.ResizeObserver) new ResizeObserver(set).observe(top); addEventListener("resize", set);
})();
/* the full-screen reader and paper viewer live on <body>, so nothing on the page (cookie bar, chat button, the
   page column's own layer) can sit over them or shrink them */
["bookReader", "ppViewer"].forEach(id => { const m = document.getElementById(id); if (m && m.parentNode !== document.body) document.body.appendChild(m); });
(function () {
  const box = document.getElementById("ppBox"), modal = document.getElementById("ppViewer");
  if (!box || !modal) return;
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CFG = { "2058": { name: "O Level Islamiyat", years: [2020, 2026] }, "0493": { name: "IGCSE Islamiyat", years: [2020, 2026] } };
  const PAPERS = { 1: "The Qur’an, the Prophet and the first community", 2: "The Hadiths, the Caliphs, faith and pillars" };
  const SESS = { s: "May / June", w: "Oct / Nov" }, LAST = { 2026: ["s"] }, VARS = [1, 2];
  const DOC = { qp: "Question paper", ms: "Mark scheme", er: "Examiner report", gt: "Grade thresholds" }, SHORT = { qp: "Paper", ms: "Mark scheme", er: "Report", gt: "Thresholds" };
  const ARW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const syl = () => { try { const s = JSON.parse(localStorage.getItem("xa-student")) || {}; return s.syllabus === "0493" ? "0493" : "2058"; } catch (e) { return "2058"; } };
  const V = { code: syl(), year: 2025, sess: "s" };
  const tag = () => V.code + "_" + V.sess + String(V.year).slice(2);
  const sfx = k => { try { XA.sfx[k](); } catch (e) {} };

  /* ---------- finder ---------- */
  function years() {
    const c = CFG[V.code]; let h = "";
    for (let y = c.years[1]; y >= c.years[0]; y--) h += `<button type="button" data-y="${y}" aria-pressed="${y === V.year}">${y}</button>`;
    $("ppYears").innerHTML = h;
  }
  function sessions() {
    let ss = Object.keys(SESS); if (LAST[V.year]) ss = ss.filter(s => LAST[V.year].includes(s));
    if (!ss.includes(V.sess)) V.sess = ss[0];
    $("ppSess").innerHTML = ss.map(s => `<button type="button" data-v="${s}" aria-pressed="${s === V.sess}">${SESS[s]}</button>`).join("");
  }
  function list() {
    const t = tag();
    $("ppSbar").innerHTML = `<div class="pp-sid"><span>${esc(CFG[V.code].name)} · ${V.code}</span><b>${SESS[V.sess]} ${V.year}</b></div>
      <div class="pp-sdocs"><button type="button" class="btn btn-line btn-sm" data-s="er">Examiner report</button><button type="button" class="btn btn-line btn-sm" data-s="gt">Grade thresholds</button></div>`;
    $("ppList").innerHTML = Object.entries(PAPERS).map(([p, n]) => `<article class="pp-paper">
        <div class="pp-ph"><span class="pp-n">${p}</span><div><h3>Paper ${p}</h3><small>${esc(n)} · 1h 30m · 50 marks</small></div></div>
        ${VARS.map(v => `<div class="pp-row"><span class="pp-code"><b>Paper ${p}${v}</b><small>${V.code}/${p}${v} · ${V.sess}${String(V.year).slice(2)}</small></span>
          <span class="pp-acts"><button type="button" class="pp-b pp-qp" data-pv="${p}${v}" data-d="qp">Question paper</button><button type="button" class="pp-b" data-pv="${p}${v}" data-d="ms">Mark scheme</button><button type="button" class="pp-b pp-both" data-pv="${p}${v}" data-d="both">Both ${ARW}</button></span></div>`).join("")}
      </article>`).join("");
  }
  $("ppCode").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; V.code = b.dataset.v; $("ppCode").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); years(); sessions(); list(); sfx("tap"); });
  $("ppYears").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; V.year = +b.dataset.y; years(); sessions(); list(); sfx("tap"); });
  $("ppSess").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; V.sess = b.dataset.v; sessions(); list(); sfx("tap"); });
  $("ppList").addEventListener("click", e => {
    const b = e.target.closest("[data-pv]"); if (!b) return;
    const pv = b.dataset.pv, t = tag(), d = b.dataset.d;
    show(`${V.code} Paper ${pv}`, `${CFG[V.code].name} · ${SESS[V.sess]} ${V.year}`,
      [["qp", t + "_qp_" + pv + ".pdf"], ["ms", t + "_ms_" + pv + ".pdf"], ["er", t + "_er.pdf"]], d === "both" ? "qp" : d, d === "both");
  });
  $("ppSbar").addEventListener("click", e => {
    const b = e.target.closest("[data-s]"); if (!b) return; const t = tag();
    show(`${CFG[V.code].name} · ${SESS[V.sess]} ${V.year}`, "Examiner report and grade thresholds", [["er", t + "_er.pdf"], ["gt", t + "_gt.pdf"]], b.dataset.s, false);
  });
  { const c = $("ppCode").querySelector(`[data-v="${V.code}"]`); if (c) $("ppCode").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === c))); }
  years(); sessions(); list();

  /* ---------- viewer ---------- */
  let pdfLib = null;
  const getPdf = () => pdfLib || (pdfLib = import("/assets/vendor/pdfjs/pdf.min.mjs").then(m => { m.GlobalWorkerOptions.workerSrc = "/assets/vendor/pdfjs/pdf.worker.min.mjs"; return m; }).catch(e => { pdfLib = null; throw e; }));
  const wide = () => matchMedia("(min-width:900px)").matches;
  let S = null;
  function show(title, sub, docs, start, split) {
    S = { docs, main: start, split };
    $("pvTitle").textContent = title; $("pvSub").textContent = sub;
    $("pvPanes").innerHTML = docs.map(([k, f]) => `<section class="pv-pane" data-k="${k}" hidden><span class="pv-lbl">${DOC[k]}</span><div class="pdfv" data-f="${esc(f)}" data-t="${DOC[k]}"><span class="load"><i></i>Opening the ${DOC[k].toLowerCase()}…</span></div></section>`).join("");
    XA.openModal("ppViewer"); draw();
  }
  function draw() {
    if (!S) return;
    const hasMs = S.docs.some(d => d[0] === "ms"), sp = S.split && hasMs && wide() && S.main !== "ms";
    const tabs = sp ? S.docs.filter(d => d[0] !== "ms") : S.docs;
    $("pvTabs").innerHTML = tabs.length > 1 ? tabs.map(([k]) => `<button type="button" role="tab" aria-selected="${k === S.main}" data-k="${k}"><span class="l">${DOC[k]}</span><span class="s">${SHORT[k]}</span></button>`).join("") : "";
    const sb = $("pvSplit"); sb.hidden = !hasMs; sb.setAttribute("aria-pressed", String(sp)); sb.textContent = sp ? "One at a time" : "Side by side";
    $("pvPanes").classList.toggle("split", sp);
    $("pvPanes").querySelectorAll(".pv-pane").forEach(p => { p.hidden = !(p.dataset.k === S.main || (sp && p.dataset.k === "ms")); });
    requestAnimationFrame(() => $("pvPanes").querySelectorAll(".pv-pane:not([hidden]) .pdfv:not([data-on])").forEach(el => { el.dataset.on = 1; drawPdf(el); }));
  }
  $("pvTabs").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b || !S) return; S.main = b.dataset.k; draw(); sfx("tap"); const on = $("pvTabs").querySelector("[aria-selected=true]"); if (on) on.scrollIntoView({ block: "nearest", inline: "nearest" }); });
  $("pvSplit").addEventListener("click", () => { if (!S) return; S.split = !S.split; if (S.split && S.main === "ms") S.main = S.docs[0][0]; draw(); sfx("tap"); });
  addEventListener("resize", () => { if (S && modal.classList.contains("open")) draw(); });
  new MutationObserver(() => { if (!modal.classList.contains("open") && S) { S = null; $("pvPanes").innerHTML = ""; } }).observe(modal, { attributes: true, attributeFilter: ["class"] });
  modal.addEventListener("contextmenu", e => e.preventDefault());

  async function drawPdf(el) {
    const f = el.dataset.f, label = el.dataset.t || "paper";
    const fail = msg => { if (!el.isConnected) return; el.innerHTML = `<div class="pdf-fail"><b>The ${esc(label.toLowerCase())} didn’t open</b><span>${msg || "Cambridge may not have set this paper, or the archive is busy. Try again in a moment."}</span><button type="button" class="btn btn-sm" data-retry>Try again</button></div>`;
      el.querySelector("[data-retry]").onclick = () => { el.innerHTML = `<span class="load"><i></i>Opening the ${esc(label.toLowerCase())}…</span>`; drawPdf(el); }; };
    let lib, doc = null;
    try { lib = await getPdf(); } catch (e) { return fail("The paper viewer didn’t load. Check your internet and try again."); }
    try { doc = await lib.getDocument({ url: "/api/paper?f=" + encodeURIComponent(f), disableRange: true, disableStream: true, isEvalSupported: false }).promise; } catch (e) { doc = null; }
    if (!el.isConnected) return; if (!doc) return fail();
    el.innerHTML = ""; el.classList.add("ready");
    const W = Math.min(900, el.clientWidth || innerWidth), dpr = Math.min(2.5, (devicePixelRatio || 1) * 1.4);
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); paint(en.target); } }), { root: el, rootMargin: "900px 0px" });
    async function paint(b) {
      try {
        const pg = await doc.getPage(+b.dataset.p), v1 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: W / v1.width * dpr });
        const c = document.createElement("canvas"); c.width = Math.floor(v.width); c.height = Math.floor(v.height);
        await pg.render({ canvasContext: c.getContext("2d"), viewport: v }).promise; b.innerHTML = ""; b.appendChild(c); b.classList.add("in");
      } catch (e) { b.textContent = "This page couldn’t be drawn."; }
    }
    const r = (await doc.getPage(1)).getViewport({ scale: 1 }), ratio = r.height / r.width;
    for (let i = 1; i <= doc.numPages; i++) { const b = document.createElement("div"); b.className = "pdf-pg"; b.dataset.p = i; b.style.aspectRatio = "1 / " + ratio; el.appendChild(b); io.observe(b); }
  }
})();
