/* =====================================================================================
   Free notes reader (Dec 2026). Sir Fazil's four notes booklets, free to read for every student, only on this
   website. A visitor gives their name, WhatsApp and email once (reader_join); this phone keeps a random reading
   pass and /api/book sends one page at a time for it, drawn as a picture, never a file. Nothing downloads, the
   pages carry the reader's number, and the reader blanks itself when the tab is hidden or printed.
   Open it with any element carrying data-read (optionally data-read="nt-1-12"), or MFM_READ.open(id).
   ===================================================================================== */
(function () {
  if (window.MFM_READ) return;
  var DB = "https://xgrqzlfmnkdosbaahkvn.supabase.co", KEY = "sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX";
  var BOOKS = [
    ["nt-1-12", "Paper 1 · Notes 1", "The Holy Qur’an", 132],
    ["nt-1-34", "Paper 1 · Notes 2", "Life of the Prophet ﷺ & the First Islamic Community", 211],
    ["nt-2-12", "Paper 2 · Notes 1", "Hadith", 100],
    ["nt-2-34", "Paper 2 · Notes 2", "Caliphate, Faith & Pillars", 225]
  ];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var get = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var el = null, book = null, urls = [], io = null, chapters = {};

  function css() {
    if ($("#frd-css")) return;
    var st = document.createElement("style"); st.id = "frd-css";
    var P = "var(--paper,#f4f1ea)", INK = "var(--text,#141a16)", G = "#195739";
    st.textContent = ".frd{position:fixed;inset:0;z-index:180;display:flex;flex-direction:column;color:" + INK + ";background:" + P + ";background-image:linear-gradient(rgba(20,26,22,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(20,26,22,.055) 1px,transparent 1px);background-size:28px 28px;opacity:0;transition:opacity .25s;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}"
      + ".frd.open{opacity:1}.frd[hidden]{display:none}"
      /* header: paper strip, ink rule, offset shadow */
      + ".frd-h{position:relative;display:flex;align-items:flex-end;gap:12px;padding:12px clamp(12px,2.4vw,28px) 14px;background:" + P + ";border-bottom:1.5px solid " + INK + ";box-shadow:0 6px 0 -3px rgba(20,26,22,.12)}"
      + ".frd-id{display:flex;align-items:center;gap:12px;min-width:0;flex:1 1 260px;align-self:center}"
      + ".frd-seal{width:44px;height:44px;border-radius:50%;flex:none;background:#0f2a1e url(/mfm-logo.webp?v=3) center/cover;box-shadow:0 0 0 2px #c8a35a,0 0 0 4px " + P + ",0 0 0 5.5px " + INK + "}"
      + ".frd-tt{display:grid;gap:4px;min-width:0}"
      + ".frd-k{font:700 10.5px/1 var(--f-display,system-ui);letter-spacing:.16em;text-transform:uppercase;color:" + G + "}"
      + ".frd-h b{font:800 clamp(.98rem,1.4vw,1.15rem)/1.15 var(--f-display,system-ui);letter-spacing:-.005em;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
      + ".frd-f{display:grid;gap:6px;min-width:0;flex:1 1 220px;max-width:340px}"
      + ".frd-f>small{font:700 10px/1 var(--f-display,system-ui);letter-spacing:.16em;text-transform:uppercase;color:var(--text-3,#6b746e)}"
      + ".frd-sel{width:100%;font:inherit;font-size:.92rem;color:" + INK + ";background:#fff;border:1.5px solid " + INK + ";border-radius:12px;padding:10px 12px;cursor:pointer}"
      + ".frd-f :is(.xsel,.lx-sel){width:100%;min-width:0}.frd-f :is(.xsel-btn,.lx-sel-btn){width:100%;min-width:0}.frd-f :is(.xsel-btn,.lx-sel-btn)>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
      + ".frd-pg{align-self:center;flex:none;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:999px;border:1.5px solid " + INK + ";background:#fff;font:700 12px/1 var(--f-display,system-ui);letter-spacing:.06em;white-space:nowrap}"
      + ".frd-pg i{font-style:normal;color:var(--text-3,#6b746e)}"
      + ".frd-x{align-self:center;flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:12px;border:1.5px solid " + INK + ";background:" + INK + ";color:" + P + ";cursor:pointer;box-shadow:3px 3px 0 " + G + ";transition:transform .2s,box-shadow .2s}"
      + ".frd-x:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 " + G + "}.frd-x:active{transform:translate(2px,2px);box-shadow:1px 1px 0 " + G + "}.frd-x svg{width:16px;height:16px}"
      + ".frd-bar{position:absolute;left:0;bottom:-1.5px;height:3px;width:var(--at,0%);background:" + G + ";transition:width .3s}"
      /* pages: white sheets with the card's ink edge */
      + ".frd-b{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:22px 12px 80px;display:flex;flex-direction:column;align-items:center;gap:18px;scrollbar-width:thin;scrollbar-color:" + G + " transparent}"
      + ".frd-b::-webkit-scrollbar{width:10px}.frd-b::-webkit-scrollbar-track{background:transparent}.frd-b::-webkit-scrollbar-thumb{background:" + G + ";border-radius:10px;border:3px solid transparent;background-clip:padding-box}"
      + ".frd-p{position:relative;flex:none;width:min(820px,calc(100vw - 34px));aspect-ratio:1/1.414;background:#fff center/contain no-repeat;border-radius:14px;border:1.5px solid #141a16;box-shadow:6px 6px 0 #141a16;overflow:hidden}"
      + ".frd-p:not(.on){background-image:linear-gradient(100deg,transparent 30%,rgba(25,87,57,.06) 50%,transparent 70%);background-size:220% 100%;animation:frdSh 1.4s linear infinite}"
      + ".frd-p:not(.on)::before{content:'Page ' attr(data-n);position:absolute;inset:0;display:grid;place-items:center;color:#7a837d;font:700 12px/1 var(--f-display,system-ui);letter-spacing:.14em;text-transform:uppercase}"
      + "@keyframes frdSh{to{background-position:-120% 0}}"
      + ".frd-wm{position:absolute;inset:-20%;pointer-events:none;background-image:var(--wm);background-repeat:repeat;opacity:.13;transform:rotate(-24deg)}"
      /* the once-only sign-up card */
      + ".frd-g{position:fixed;inset:0;z-index:181;display:grid;place-items:center;padding:16px;background:rgba(14,22,17,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:frdIn .25s ease}"
      + ".frd-gb{position:relative;width:min(440px,100%);color:#141a16;border-radius:22px;padding:26px 24px 22px;display:grid;gap:13px;background:#f4f1ea;background-image:linear-gradient(rgba(20,26,22,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(20,26,22,.05) 1px,transparent 1px);background-size:24px 24px;border:1.5px solid #141a16;box-shadow:7px 7px 0 #141a16;animation:frdUp .35s cubic-bezier(.2,.8,.2,1)}"
      + ".frd-gb .frd-k{display:flex;align-items:center;gap:8px}.frd-gb .frd-k::before{content:'';width:8px;height:8px;border-radius:50%;background:#2f9e62;box-shadow:0 0 0 4px rgba(47,158,98,.18)}"
      + ".frd-gb h3{margin:0;font:800 1.35rem/1.1 var(--f-display,system-ui);letter-spacing:-.01em;text-transform:uppercase}.frd-gb p{margin:0;color:#4a534d;font-size:.92rem;line-height:1.5}"
      + ".frd-gb label{display:grid;gap:6px;font:700 10.5px/1 var(--f-display,system-ui);letter-spacing:.14em;text-transform:uppercase;color:#141a16}"
      + ".frd-gb input{font:500 1rem/1.2 inherit;font-family:inherit;letter-spacing:0;text-transform:none;padding:12px 14px;border-radius:12px;border:1.5px solid rgba(20,26,22,.28);background:#fff;color:#141a16;transition:border-color .2s,box-shadow .2s}"
      + ".frd-gb input:focus{outline:0;border-color:#195739;box-shadow:0 0 0 4px rgba(25,87,57,.14)}"
      + ".frd-gb .go{margin-top:4px;font:800 .85rem/1 var(--f-display,system-ui);letter-spacing:.12em;text-transform:uppercase;padding:16px;border-radius:14px;border:1.5px solid #141a16;background:#195739;color:#fff;cursor:pointer;box-shadow:4px 4px 0 #141a16;transition:transform .2s,box-shadow .2s}"
      + ".frd-gb .go:hover{transform:translate(-1px,-1px);box-shadow:5px 5px 0 #141a16}.frd-gb .go:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #141a16}"
      + ".frd-gb .err{color:#b3261e;font-size:.85rem;min-height:1em}.frd-gb .err:empty{display:none}.frd-gb .no{justify-self:center;background:none;border:0;color:#4a534d;cursor:pointer;font:600 .85rem/1 inherit;font-family:inherit;text-decoration:underline;text-underline-offset:3px}"
      + "@keyframes frdIn{from{opacity:0}}@keyframes frdUp{from{opacity:0;transform:translateY(16px) scale(.98)}}"
      + ".frd.hide .frd-b{filter:blur(24px)}"
      + "@media (max-width:760px){.frd-h{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:10px 8px;align-items:center;padding:10px 12px 12px}.frd-id{grid-column:1/7;grid-row:1}.frd-pg{grid-column:7/11;grid-row:1;justify-self:end;height:36px;padding:0 10px}.frd-x{grid-column:11/13;grid-row:1;justify-self:end;width:40px;height:40px}.frd-f{grid-row:2;grid-column:1/7;max-width:none}.frd-f+.frd-f{grid-column:7/13}.frd-seal{width:36px;height:36px}.frd-f>small,.frd-id .frd-k{display:none}.frd-f :is(.xsel,.lx-sel,button){min-width:0;max-width:100%}}"
      + "@media (prefers-reduced-motion:reduce){.frd-p:not(.on),.frd-g,.frd-gb{animation:none}}"
      + "@media print{.frd{display:none!important}}";
    document.head.appendChild(st);
  }
  var pass = function () { var p = get("mfm-read-pass"); return p && /^[0-9a-f]{48}$/.test(p.t || "") ? p : null; };

  /* once per phone: name, WhatsApp and email */
  function gate(then) {
    css();
    var g = document.createElement("div"); g.className = "frd-g"; g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true");
    var me = get("mfm-read-me") || {};
    g.innerHTML = '<form class="frd-gb" novalidate><span class="frd-k">Free · once per phone</span><h3>Read Sir Fazil’s notes free</h3><p>All four notes booklets for Papers 1 and 2, free to read here on the website. Tell us who you are once.</p>'
      + '<label>Your name<input name="n" autocomplete="name" maxlength="60" value="' + esc(me.n || "") + '"></label>'
      + '<label>WhatsApp number<input name="p" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="03xx xxxxxxx" value="' + esc(me.p || "") + '"></label>'
      + '<label>Email<input name="e" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="you@gmail.com" value="' + esc(me.e || "") + '"></label>'
      + '<p class="err" role="alert"></p><button class="go" type="submit">Open the notes</button><button class="no" type="button">Not now</button></form>';
    document.body.appendChild(g);
    var f = $("form", g), err = $(".err", g);
    $(".no", g).addEventListener("click", function () { g.remove(); });
    setTimeout(function () { var i = f.n.value ? (f.p.value ? f.e : f.p) : f.n; i.focus(); }, 50);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = f.n.value.trim(), p = f.p.value.replace(/[^\d+]/g, ""), em = f.e.value.trim();
      if (n.length < 2) { err.textContent = "Add your name."; return f.n.focus(); }
      if (p.replace(/\D/g, "").length < 10) { err.textContent = "Add a WhatsApp number like 0300 1234567."; return f.p.focus(); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = "Add a real email, like you@gmail.com."; return f.e.focus(); }
      var a = new Uint8Array(24); crypto.getRandomValues(a);
      var t = Array.prototype.map.call(a, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
      $(".go", g).textContent = "Opening…";
      fetch(DB + "/rest/v1/rpc/reader_join", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p: { name: n, phone: p, email: em, token: t } }) })
        .then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (r) {
          $(".go", g).textContent = "Open the notes";
          if (!r || !r.ok) { err.textContent = r && r.reason === "too_many" ? "Too many tries from here. Please try again later." : r && r.reason ? "Check your " + (r.reason === "phone" ? "WhatsApp number" : r.reason) + "." : "We couldn’t open the notes just now. Try again."; return; }
          set("mfm-read-pass", { t: t, m: p.replace(/\D/g, "").slice(-4) }); set("mfm-read-me", { n: n, p: f.p.value.trim(), e: em });
          g.remove(); then();
        });
    });
  }

  function build() {
    css();
    el = document.createElement("div"); el.id = "frd"; el.className = "frd"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Notes reader");
    el.innerHTML = '<div class="frd-h"><div class="frd-id"><span class="frd-seal" aria-hidden="true"></span><span class="frd-tt"><span class="frd-k">Sir Fazil’s notes · free reader</span><b id="frdT">Notes</b></span></div>'
      + '<label class="frd-f"><small>Booklet</small><select class="frd-sel" id="frdBook" aria-label="Booklet">' + BOOKS.map(function (b) { return '<option value="' + b[0] + '">' + esc(b[1] + " · " + b[2]) + "</option>"; }).join("") + '</select></label>'
      + '<label class="frd-f"><small>Chapter</small><select class="frd-sel" id="frdCh" aria-label="Chapter"></select></label>'
      + '<span class="frd-pg" id="frdPg" aria-live="polite">Page <b id="frdN">1</b> <i>/ <span id="frdOf">1</span></i></span>'
      + '<button class="frd-x" type="button" aria-label="Close the notes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><i class="frd-bar" id="frdBar"></i></div><div class="frd-b" id="frdB"></div>';
    document.body.appendChild(el);
    $(".frd-x", el).addEventListener("click", close);
    var tick = 0;
    $("#frdB", el).addEventListener("scroll", function () { if (tick) return; tick = requestAnimationFrame(function () { tick = 0; where(); }); }, { passive: true });
    $("#frdBook", el).addEventListener("change", function (e) { load(e.target.value); });
    $("#frdCh", el).addEventListener("change", function (e) { var p = $('[data-n="' + e.target.value + '"]', el); if (p) p.scrollIntoView({ block: "start" }); });
    ["contextmenu", "dragstart", "copy", "selectstart"].forEach(function (t) { el.addEventListener(t, function (e) { e.preventDefault(); }); });
    document.addEventListener("keydown", function (e) {
      if (el.hidden) return;
      if (e.key === "Escape") close();
      if ((e.ctrlKey || e.metaKey) && /^[spc]$/i.test(e.key)) e.preventDefault();
      if (e.key === "PrintScreen") { el.classList.add("hide"); setTimeout(function () { el.classList.remove("hide"); }, 1500); }
    });
    document.addEventListener("visibilitychange", function () { if (el) el.classList.toggle("hide", document.hidden); });
    addEventListener("blur", function () { if (el && !el.hidden) el.classList.add("hide"); });
    addEventListener("focus", function () { if (el) el.classList.remove("hide"); });
  }
  function where() {
    var box = $("#frdB", el), first = box && box.firstElementChild; if (!first || !book) return;
    var step = first.offsetHeight + 18, n = Math.max(1, Math.min(book[3], Math.floor((box.scrollTop + box.clientHeight * .35) / step) + 1));
    $("#frdN", el).textContent = n; $("#frdOf", el).textContent = book[3];
    $("#frdBar", el).style.setProperty("--at", (book[3] > 1 ? (n - 1) / (book[3] - 1) * 100 : 100).toFixed(1) + "%");
  }
  function chaptersOf(id) {
    if (chapters[id]) return Promise.resolve(chapters[id]);
    return new Promise(function (ok) {
      if (window.XA_BOOKS) return ok(done());
      var s = document.createElement("script"); s.src = "/assets/campus/books-data.js"; s.onload = function () { ok(done()); }; s.onerror = function () { ok([]); }; document.head.appendChild(s);
    });
    function done() { (window.XA_BOOKS || []).forEach(function (b) { chapters[b.id] = b.chapters || []; }); return chapters[id] || []; }
  }
  function wm(mark) {
    var c = document.createElement("canvas"); c.width = 260; c.height = 120; var x = c.getContext("2d");
    x.fillStyle = "#000"; x.font = "700 15px Arial"; x.fillText("MFM · mohammadfazilmaniya.com", 8, 40); x.fillText("Reader ••" + mark, 8, 66);
    return "url(" + c.toDataURL() + ")";
  }
  function load(id) {
    var b = BOOKS.filter(function (x) { return x[0] === id; })[0] || BOOKS[0], p = pass();
    book = b; $("#frdBook", el).value = b[0]; $("#frdT", el).innerHTML = esc(b[2]).replace(/\uFDFA/g, '<span class="saw" aria-label="peace be upon him">\uFDFA</span>');
    urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
    if (io) io.disconnect();
    var box = $("#frdB", el), mark = wm(p ? p.m : "");
    box.scrollTop = 0;
    var html = ""; for (var n = 1; n <= b[3]; n++) html += '<div class="frd-p" data-n="' + n + '"><i class="frd-wm" style="--wm:' + mark + '"></i></div>';
    box.innerHTML = html; where();
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); page(e.target); } }); }, { root: box, rootMargin: "800px 0px" });
    Array.prototype.forEach.call(box.children, function (d) { io.observe(d); });
    chaptersOf(b[0]).then(function (ch) { $("#frdCh", el).innerHTML = '<option value="1">Chapters</option>' + ch.map(function (c) { return '<option value="' + c[1] + '">' + esc(c[0]) + "</option>"; }).join(""); });
    var last = goTo || (get("mfm-read-at") || {})[b[0]]; goTo = 0; if (last > 1) setTimeout(function () { var d = $('[data-n="' + last + '"]', el); if (d) d.scrollIntoView({ block: "start" }); }, 60);
  }
  function page(d) {
    var p = pass(), id = book[0], n = d.getAttribute("data-n");
    fetch("/api/book?b=" + encodeURIComponent(id) + "&p=" + n, { headers: { "X-Reader": p ? p.t : "" }, cache: "no-store", credentials: "omit" })
      .then(function (r) { if (r.status === 401) { set("mfm-read-pass", null); throw new Error("pass"); } if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
      .then(function (blob) { if (!book || book[0] !== id) return; var u = URL.createObjectURL(blob); urls.push(u); d.style.backgroundImage = "url(" + u + ")"; d.classList.add("on");
        var at = get("mfm-read-at") || {}; at[id] = +n; set("mfm-read-at", at); })
      .catch(function (e) { if (String(e && e.message) === "pass") { close(); gate(function () { open(id); }); } });
  }
  var goTo = 0;
  /* open(id, page): a topic page's "Read this topic" link opens the book at that topic */
  function open(id, pg) {
    if (pg) goTo = +pg || 0;
    if (!pass()) return gate(function () { open(id, pg); });
    if (!el) build();
    el.hidden = false; requestAnimationFrame(function () { el.classList.add("open"); }); document.documentElement.classList.add("hc-lock");
    load(id || (book && book[0]) || BOOKS[0][0]);
  }
  function close() {
    if (!el) return; el.classList.remove("open"); document.documentElement.classList.remove("hc-lock");
    setTimeout(function () { el.hidden = true; urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; $("#frdB", el).innerHTML = ""; }, 250);
  }
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-read]"); if (t) { e.preventDefault(); open(t.getAttribute("data-read") || "", t.getAttribute("data-page")); } });
  /* /notes#read=nt-1-34:157 opens that book at that page */
  var hm = location.hash.match(/^#read=(nt-\d-\d\d)(?::(\d+))?$/); if (hm) setTimeout(function () { open(hm[1], hm[2]); }, 400);
  window.MFM_READ = { open: open, close: close };
})();
