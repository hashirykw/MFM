/* Portal book reader: Sir Fazil's Study Pack (workbooks and notes) page by page, for registered students.
   - Every page comes from /api/book with the student's own session: the server checks the account, decrypts
     that one page and sends only its picture (no file links, nothing cached). Demo accounts get a short preview.
   - Pages are drawn as backgrounds (no "save image", no drag, no right click), loaded only as they scroll into view,
     and dropped again when far away
   - The student's ID is watermarked across every page and moves across the screen; the reader blacks out on
     screenshot keys, app switching and printing. In the Android app the system blacks out every screenshot.
   - Remembers the last page per book on this device
   Book data: assets/campus/books-data.js (made from the approved PDFs) */
(function () {
  const BOOKS = (window.XA_BOOKS || []).filter(b => b.dir), shelf = document.getElementById("shelf"), wbShelf = document.getElementById("wbShelf");
  if (!document.getElementById("bookReader")) return;
  const token = async () => { try { const s = window.XA_DB && (await XA_DB.auth.getSession()).data.session; return s ? s.access_token : ""; } catch (e) { return ""; } };
  let refused = null;
  async function SRC(b, n) {
    const t = await token();
    if (!t) throw Object.assign(new Error("signed_out"), { code: "signed_out" });
    const r = await fetch(`/api/book?b=${encodeURIComponent(b.id)}&p=${n}`, { headers: { Authorization: "Bearer " + t }, cache: "no-store", credentials: "omit" });
    if (!r.ok) { let c = "error"; try { c = (await r.json()).error || c; } catch (e) {} throw Object.assign(new Error(c), { code: c }); }
    return URL.createObjectURL(await r.blob());
  }
  const me = () => { try { return JSON.parse(localStorage.getItem("xa-student")) || {}; } catch (e) { return {}; } };
  const saved = id => +(XA.pref.get("xa-bk-" + id) || 0);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* ﷺ is one wide Arabic glyph; inside an uppercase wide heading the fallback font draws it huge over the next line.
     Set it in Amiri, slightly smaller, with no line height of its own */
  const ttl = t => esc(t).replace(/\uFDFA/g, '<span class="saw" aria-label="peace be upon him">\uFDFA</span>');

  /* ---------- shelves: Notes tab and Workbooks tab ---------- */
  const ARW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  function card(b, i) {
    const at = saved(b.id), pct = at ? Math.max(1, Math.round(at / b.pages * 100)) : 0, unit = b.kind === "Notes" ? "topics" : "questions";
    return `<article class="sp-card" data-tag="${esc(b.tag)}" style="--i:${i}">
        <button class="sp-cover" type="button" data-open="${b.id}" aria-label="Open ${esc(b.title)}"><span class="sp-book"><img src="/assets/img/books/covers/${b.id}-front.webp" alt="" width="420" height="594" loading="lazy" draggable="false"></span></button>
        <div class="sp-body">
          <span class="sp-tag">${esc(b.tag)}</span>
          <h3>${ttl(b.title)}</h3>
          <ul class="sp-meta"><li><b>${b.pages}</b> pages</li><li><b>${b.chapters.length}</b> ${unit}</li><li>${b.kind === "Notes" ? "Study notes" : "With marking schemes"}</li></ul>
          <div class="sp-prog" aria-label="${pct}% read"><span><i style="width:${pct}%"></i></span><small>${at > 1 ? `${pct}% read · page ${at}` : "Not started"}</small></div>
          <div class="sp-acts"><button class="btn btn-sm sp-go" type="button" data-open="${b.id}">${at > 1 ? `Continue reading` : "Start reading"} ${ARW}</button></div>
          ${b.chapters.length ? `<details class="sp-toc"><summary>All ${b.chapters.length} ${unit}</summary><ol>${b.chapters.map(c => `<li><button type="button" data-open="${b.id}" data-page="${c[1]}"><span>${ttl(c[0])}</span><small>p. ${c[1]}</small></button></li>`).join("")}</ol></details>` : ""}
        </div>
      </article>`;
  }
  function renderShelf() {
    if (!BOOKS.length) return;
    if (shelf) shelf.innerHTML = BOOKS.filter(b => b.kind === "Notes").map(card).join("");
    if (wbShelf) wbShelf.innerHTML = BOOKS.filter(b => b.kind === "Workbook").map(card).join("");
    [["noteFilters", shelf], ["wbFilters", wbShelf]].forEach(([id, sh]) => { const on = document.querySelector(`#${id} .pill.on`); if (on && sh) filt(sh, on.dataset.f); });
  }
  const filt = (sh, f) => sh.querySelectorAll(".sp-card").forEach(c => { c.hidden = f !== "all" && !c.dataset.tag.startsWith(f); });
  renderShelf();
  /* Paper 1 / Paper 2: the Notes filters also filter the class notes (portal.js); the Workbooks tab has its own */
  [["noteFilters", shelf], ["wbFilters", wbShelf]].forEach(([id, sh]) => {
    const bar = document.getElementById(id); if (!bar || !sh) return;
    bar.addEventListener("click", e => {
      const b = e.target.closest(".pill"); if (!b) return;
      if (id === "wbFilters") bar.querySelectorAll(".pill").forEach(p => p.classList.toggle("on", p === b));
      filt(sh, b.dataset.f);
    });
  });
  /* reading positions came down from the student's account (another device): refresh "continue from" */
  addEventListener("xa-prefs", e => { if (!book && (e.detail || []).some(k => /^xa-(bk|nt)-/.test(k))) renderShelf(); });
  [shelf, wbShelf].forEach(sh => sh && sh.addEventListener("click", e => { const t = e.target.closest("[data-open]"); if (t) open(t.dataset.open, +t.dataset.page || 0); }));

  /* ---------- reader ---------- */
  const modal = document.getElementById("bookReader"), scroller = document.getElementById("brScroll"), pages = document.getElementById("brPages");
  const sel = document.getElementById("brChapter"), where = document.getElementById("brWhere"), bar = document.getElementById("brBar");
  const kind = document.getElementById("brKind"), thumb = document.getElementById("brThumb"), zl = document.getElementById("brZ");
  let book = null, io = null, cur = 1, zoom = 1;
  XA.refreshSelects(); /* the chapter list uses the site's own themed dropdown (bottom sheet on phones) */

  /* ID watermark, tiled diagonally across every page so a photo or screenshot always says whose copy it was */
  function mark() {
    const s = me(), id = esc(`${s.id || "MFM"}${s.name && s.name !== "Student" ? " · " + s.name : ""}`);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='240'><text x='20' y='140' transform='rotate(-28 180 120)' font-family='Onest,Arial,sans-serif' font-size='17' font-weight='700' fill='rgba(20,26,22,0.1)'>${id}</text></svg>`;
    modal.style.setProperty("--wm", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }

  function open(id, page) {
    book = BOOKS.find(b => b.id === id); if (!book) return;
    sel.closest(".br-ch").hidden = false;
    mark();
    document.getElementById("br-title").innerHTML = ttl(book.title);
    kind.textContent = `${book.kind === "Notes" ? "Notes" : "Workbook"} · ${book.tag.replace(/^Paper (\d) · Section /, "P$1 · ")}`; thumb.hidden = false; thumb.src = `/assets/img/books/covers/${book.id}-front.webp`;
    modal.className = modal.className.replace(/\bv-\w+/g, "").trim() + " v-mfm"; refused = null;
    const jl = book.kind === "Notes" ? "Jump to a topic" : "Jump to a question";
    sel.setAttribute("data-noph", ""); const lab = document.querySelector('label[for="brChapter"]'); if (lab) lab.textContent = jl;
    sel.innerHTML = `<option value="">${jl}</option>` + book.chapters.map(c => `<option value="${c[1]}">${esc(c[0])}</option>`).join("");
    let html = "";
    for (let n = 1; n <= book.pages; n++) html += `<div class="br-page" data-n="${n}" style="aspect-ratio:1075/1520"><span class="br-num">${n}</span></div>`;
    pages.innerHTML = html;
    if (io) io.disconnect();
    io = new IntersectionObserver(seen, { root: scroller, rootMargin: "120% 0px" });
    pages.querySelectorAll(".br-page").forEach(p => io.observe(p));
    XA.openModal("bookReader");
    const start = page || saved(id) || 1;
    requestAnimationFrame(() => jump(start, false));
  }
  /* load pages near the screen, drop far-away ones so long books stay light on phones */
  function seen(entries) {
    if (book && book.pdf) return seenPdf(entries);
    entries.forEach(en => {
      const p = en.target;
      if (en.isIntersecting && !p.dataset.on) {
        p.dataset.on = 1; const b = book, n = +p.dataset.n;
        if (refused) return lockPage(p, refused);
        SRC(b, n).then(url => {
          if (!p.dataset.on || book !== b) return URL.revokeObjectURL(url);
          const im = new Image();
          im.onload = () => { if (p.dataset.on && book === b) { p.style.backgroundImage = `url("${url}")`; p._url = url; p.classList.add("in"); } else URL.revokeObjectURL(url); };
          im.src = url;
        }).catch(e => {
          delete p.dataset.on;
          if (["preview", "fee_due", "signed_out", "paused", "not_student"].includes(e.code)) {
            if (e.code !== "preview") refused = e.code;
            lockPage(p, e.code); p.dataset.on = 1;
          }
        });
      } else if (!en.isIntersecting && p.dataset.on) {
        delete p.dataset.on; p.style.backgroundImage = ""; p.classList.remove("in");
        if (p._url) { URL.revokeObjectURL(p._url); p._url = null; }
      }
    });
  }
  const LOCK = {
    preview: ["Demo preview", "The demo shows the first pages of each book. Sign in with your own student ID to read the whole book."],
    fee_due: ["Fee due", "Your books open again as soon as this month's fee is cleared."],
    signed_out: ["Signed out", "Sign in again with your student ID to keep reading."],
    paused: ["Account paused", "Message Sir Fazil's team on WhatsApp."],
    not_student: ["Students only", "Sir Fazil's books open with a student ID."]
  };
  function lockPage(p, code) {
    const [h, t] = LOCK[code] || LOCK.signed_out;
    if (!p.querySelector(".br-lock")) p.insertAdjacentHTML("beforeend", `<div class="br-lock"><b>${h}</b><span>${t}</span></div>`);
  }
  function jump(n, smooth) {
    const p = pages.querySelector(`[data-n="${Math.max(1, Math.min(book.pages, n))}"]`);
    if (p) scroller.scrollTo({ top: p.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8, behavior: smooth && !XA.reduce ? "smooth" : "auto" });
  }
  let rt = 0;
  scroller.addEventListener("scroll", () => {
    if (!book) return;
    const h = pages.firstElementChild ? pages.firstElementChild.offsetHeight + 12 : 1;
    cur = Math.max(1, Math.min(book.pages, Math.floor((scroller.scrollTop + scroller.clientHeight * .35) / h) + 1));
    where.innerHTML = `Page <b>${cur}</b> of ${book.pages}`;
    bar.style.transform = `scaleX(${cur / book.pages})`;
    const ch = [...book.chapters].reverse().find(c => c[1] <= cur), v = ch ? String(ch[1]) : ""; if (sel.value !== v) { sel.value = v; if (sel._x) sel._x.sync(); }
    clearTimeout(rt); rt = setTimeout(() => { if (book) XA.pref.set((book.pdf ? "xa-nt-" : "xa-bk-") + book.id, cur); }, 400);
  }, { passive: true });
  sel.addEventListener("change", () => { if (sel.value) jump(+sel.value, true); });

  /* zoom: the page column widens; pinch-zoom still works on phones */
  function setZoom(z) {
    const keep = cur; zoom = Math.round(Math.max(.6, Math.min(2.2, z)) * 10) / 10; pages.style.setProperty("--z", zoom); if (zl) zl.textContent = Math.round(zoom * 100) + "%";
    requestAnimationFrame(() => { jump(keep, false); if (book && book.pdf) redrawPdf(); });
  }
  document.getElementById("brIn").addEventListener("click", () => setZoom(zoom + .2));
  document.getElementById("brOut").addEventListener("click", () => setZoom(zoom - .2));
  document.getElementById("brPrev").addEventListener("click", () => book && jump(cur - 1, true));
  document.getElementById("brNext").addEventListener("click", () => book && jump(cur + 1, true));
  modal.addEventListener("keydown", e => {
    if (e.target === sel) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); jump(cur + 1, true); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); jump(cur - 1, true); }
  });
  modal.addEventListener("contextmenu", e => e.preventDefault());

  /* when the reader closes, free the pages and refresh "continue from" on the shelf */
  new MutationObserver(() => {
    if (!modal.classList.contains("open") && book) {
      if (io) io.disconnect(); pages.querySelectorAll(".br-page").forEach(p => { if (p._url) URL.revokeObjectURL(p._url); }); pages.innerHTML = ""; XA.pref.set((book.pdf ? "xa-nt-" : "xa-bk-") + book.id, cur);
      if (book.doc) { try { book.doc.destroy(); } catch (e) {} }
      const wasPdf = book.pdf; book = null; if (!wasPdf) renderShelf();
    }
  }).observe(modal, { attributes: true, attributeFilter: ["class"] });

  /* ---------- class notes (PDF) in the same protected reader ----------
     The file is fetched with the student's own session (never a link), read by pdf.js in memory, and each page is
     drawn onto a canvas with the student's ID painted into the pixels. Nothing to save, print, drag or open in a tab. */
  let pdfLib = null;
  const getPdf = () => pdfLib || (pdfLib = import("/assets/vendor/pdfjs/pdf.min.mjs").then(m => { m.GlobalWorkerOptions.workerSrc = "/assets/vendor/pdfjs/pdf.worker.min.mjs"; return m; }));
  const markText = () => { const s = me(); return `${s.id || "MFM"}${s.name && s.name !== "Student" ? " · " + s.name : ""} · ${new Date().toLocaleDateString("en-GB")}`; };
  /* the ID tiled diagonally into the page itself, so even a photo of the screen says whose copy it was */
  function stamp(ctx, w, h) {
    const t = markText(), fs = Math.max(13, Math.round(w / 30)), gapX = fs * 4, gapY = fs * 6;
    ctx.save(); ctx.font = `700 ${fs}px Onest, Arial, sans-serif`; ctx.fillStyle = "rgba(20,26,22,.09)"; ctx.textBaseline = "middle";
    const tw = ctx.measureText(t).width + gapX, R = Math.hypot(w, h);
    ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 7);
    let row = 0;
    for (let y = -R; y < R; y += gapY, row++) for (let x = -R + (row % 2 ? tw / 2 : 0); x < R; x += tw) ctx.fillText(t, x, y);
    ctx.restore();
  }
  async function openPdf(o) {
    book = { id: o.id, title: o.title, pages: 1, chapters: [], pdf: true, doc: null };
    mark();
    document.getElementById("br-title").innerHTML = ttl(o.title);
    kind.textContent = "Class notes"; thumb.hidden = true;
    sel.closest(".br-ch").hidden = true;
    where.textContent = "Opening…"; bar.style.transform = "scaleX(0)";
    pages.innerHTML = `<div class="br-page" style="aspect-ratio:1000/1414"><span class="br-num">1</span></div>`;
    if (io) io.disconnect();
    XA.openModal("bookReader");
    const me0 = book;
    try {
      const [lib, bytes] = await Promise.all([getPdf(), o.load()]);
      if (book !== me0) return;
      const doc = await lib.getDocument({ data: bytes, isEvalSupported: false, disableAutoFetch: true }).promise;
      if (book !== me0) { doc.destroy(); return; }
      book.doc = doc; book.pages = doc.numPages;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 }), ratio = `${Math.round(first.width)}/${Math.round(first.height)}`;
      let html = "";
      for (let n = 1; n <= doc.numPages; n++) html += `<div class="br-page br-page--pdf" data-n="${n}" style="aspect-ratio:${ratio}"><span class="br-num">${n}</span></div>`;
      pages.innerHTML = html;
      where.textContent = `Page 1 of ${doc.numPages}`;
      io = new IntersectionObserver(seen, { root: scroller, rootMargin: "150% 0px" });
      pages.querySelectorAll(".br-page").forEach(p => io.observe(p));
      const start = +(XA.pref.get("xa-nt-" + o.id) || 0);
      if (start > 1) requestAnimationFrame(() => jump(start, false));
    } catch (e) {
      console.error(e);
      if (book === me0) { where.textContent = ""; pages.innerHTML = `<p class="br-fail">These notes couldn't open. Check your internet and try again.</p>`; }
    }
  }
  async function drawPage(p) {
    const b = book, n = +p.dataset.n; if (!b || !b.doc) return;
    p.dataset.on = 1;
    const page = await b.doc.getPage(n); if (book !== b || !p.dataset.on) return;
    const vp1 = page.getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const vp = page.getViewport({ scale: (p.clientWidth * dpr) / vp1.width });
    const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const ctx = c.getContext("2d", { alpha: false });
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    if (book !== b || !p.dataset.on) return;
    stamp(ctx, c.width, c.height);
    p.style.aspectRatio = `${Math.round(vp1.width)}/${Math.round(vp1.height)}`;
    const old = p.querySelector("canvas"); if (old) old.remove();
    p.appendChild(c); p.classList.add("in");
  }
  function seenPdf(entries) {
    entries.forEach(en => {
      const p = en.target;
      if (en.isIntersecting && !p.dataset.on) drawPage(p).catch(() => { delete p.dataset.on; });
      else if (!en.isIntersecting && p.dataset.on) { delete p.dataset.on; const c = p.querySelector("canvas"); if (c) { c.width = c.height = 0; c.remove(); } p.classList.remove("in"); }
    });
  }
  /* after a zoom, the pages on screen are drawn again at the new size so the text stays sharp */
  let zt = 0;
  function redrawPdf() { clearTimeout(zt); zt = setTimeout(() => pages.querySelectorAll(".br-page[data-on]").forEach(p => drawPage(p).catch(() => {})), 250); }
  window.XA_READER = { openPdf };

  /* ---------- extra protection while a book is open ----------
     Laptops: the page goes black the moment a screenshot key combination starts (Windows key, Cmd, PrintScreen,
     Ctrl+Shift), when the mouse leaves the window (towards a screenshot tool), when the window loses focus,
     when developer tools open, and on print/save shortcuts. Phones can't be blocked by any website,
     so there the student's ID moves across the page the whole time (like the lecture player) and is tiled on every page. */
  const isOpen = () => modal.classList.contains("open");
  let offT = 0;
  const black = (ms) => { if (!isOpen()) return; clearTimeout(offT); modal.classList.add("shielded"); if (ms) offT = setTimeout(() => { if (document.hasFocus() && !document.hidden && !held) modal.classList.remove("shielded"); }, ms); };
  let held = false;
  addEventListener("keydown", e => {
    if (!isOpen()) return;
    const k = (e.key || "").toLowerCase();
    /* any modifier starts a shortcut: black out on the first key, before the rest of Cmd+Shift+3/4/5 or Win+Shift+S lands */
    if (["meta", "os", "shift", "control", "alt", "altgraph", "printscreen", "snapshot", "fn"].includes(k) || e.metaKey || e.ctrlKey || e.altKey) { held = true; black(); }
    if ((e.ctrlKey || e.metaKey) && ["s", "p", "u", "c", "a"].includes(k)) { e.preventDefault(); black(1500); }
    if (k === "f12" || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c", "s"].includes(k))) { e.preventDefault(); black(2500); }
  }, true);
  addEventListener("keyup", e => {
    const k = (e.key || "").toLowerCase();
    if (["meta", "os", "shift", "control", "alt", "altgraph", "printscreen", "snapshot", "fn"].includes(k)) { held = e.metaKey || e.ctrlKey || e.altKey || e.shiftKey; black(1800); }
  }, true);
  document.documentElement.addEventListener("mouseleave", () => { if (matchMedia("(pointer:fine)").matches) black(); });
  document.documentElement.addEventListener("mouseenter", () => { if (document.hasFocus() && !held) black(300); });
  /* developer tools docked open make the window's inner size much smaller than the outer size */
  setInterval(() => { if (isOpen() && matchMedia("(pointer:fine)").matches && (outerWidth - innerWidth > 180 || outerHeight - innerHeight > 220)) black(2000); }, 900);

  const trace = document.getElementById("brTrace");
  let tRaf = 0, tx = 40, ty = 120, tdx = .6, tdy = .45;
  function tStep() {
    const W = scroller.clientWidth - trace.offsetWidth - 8, H = modal.clientHeight - trace.offsetHeight - 8;
    tx += tdx; ty += tdy;
    if (tx <= 8 || tx >= W) { tdx = -tdx; tx = Math.max(8, Math.min(W, tx)); }
    if (ty <= 70 || ty >= H) { tdy = -tdy; ty = Math.max(70, Math.min(H, ty)); }
    trace.style.transform = `translate(${tx}px,${ty}px) rotate(-12deg)`;
    tRaf = requestAnimationFrame(tStep);
  }
  new MutationObserver(() => {
    if (isOpen()) { const s = me(); trace.textContent = `${s.id || "MFM"}${s.name && s.name !== "Student" ? " · " + s.name : ""}${s.phone ? " · " + s.phone : ""}`; cancelAnimationFrame(tRaf); tRaf = requestAnimationFrame(tStep); }
    else cancelAnimationFrame(tRaf);
  }).observe(modal, { attributes: true, attributeFilter: ["class"] });
})();
