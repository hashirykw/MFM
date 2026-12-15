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
    st.textContent = ".frd{position:fixed;inset:0;z-index:130;display:flex;flex-direction:column;background:#101512;color:#f3f1ea;opacity:0;transition:opacity .25s;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}"
      + ".frd.open{opacity:1}.frd[hidden]{display:none}"
      + ".frd-h{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.1);background:#141b17}"
      + ".frd-h b{font-weight:800;font-size:.95rem;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
      + ".frd-x,.frd-sel{font:inherit;color:inherit;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:8px 10px;cursor:pointer}"
      + ".frd-x{width:40px;height:40px;padding:0;font-size:1.3rem;box-sizing:border-box;flex:none}.frd-sel{max-width:46vw}.frd-sel option{color:#111}"
      + ".frd-b{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px 10px 60px;display:flex;flex-direction:column;align-items:center;gap:12px}"
      + ".frd-p{position:relative;flex:none;width:min(820px,calc(100vw - 20px));aspect-ratio:1/1.414;background:#fff center/contain no-repeat;border-radius:6px;box-shadow:0 10px 30px -12px #000;overflow:hidden}"
      + ".frd-p:not(.on)::before{content:'Page ' attr(data-n);position:absolute;inset:0;display:grid;place-items:center;color:#9a9a9a;font-size:.9rem}"
      + ".frd-wm{position:absolute;inset:-20%;pointer-events:none;background-image:var(--wm);background-repeat:repeat;opacity:.13;transform:rotate(-24deg)}"
      + ".frd-g{position:fixed;inset:0;z-index:131;display:grid;place-items:center;padding:16px;background:rgba(8,12,10,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}"
      + ".frd-gb{width:min(420px,100%);background:#fbfaf6;color:#141a16;border-radius:18px;padding:22px;display:grid;gap:12px;box-shadow:0 30px 60px -20px #000}"
      + ".frd-gb h3{margin:0;font-size:1.25rem}.frd-gb p{margin:0;color:#4a534d;font-size:.92rem}"
      + ".frd-gb label{display:grid;gap:5px;font-size:.82rem;font-weight:700}.frd-gb input{font:inherit;font-size:1rem;padding:11px 12px;border-radius:10px;border:1.5px solid rgba(20,26,22,.18);background:#fff}"
      + ".frd-gb .go{font:inherit;font-weight:800;padding:13px;border-radius:12px;border:0;background:#195739;color:#fff;cursor:pointer}"
      + ".frd-gb .err{color:#b3261e;font-size:.85rem;min-height:1em}.frd-gb .no{background:none;border:0;color:#4a534d;cursor:pointer;font:inherit;text-decoration:underline}"
      + ".frd.hide .frd-b{filter:blur(24px)}"
      + "@media (max-width:640px){.frd-h{flex-wrap:wrap}.frd-h b{order:0;flex:1 1 calc(100% - 64px)}.frd-x{order:1}.frd-h>span,.frd-sel{order:2;flex:1 1 40%;min-width:0;max-width:none}}"
      + "@media print{.frd{display:none!important}}";
    document.head.appendChild(st);
  }
  var pass = function () { var p = get("mfm-read-pass"); return p && /^[0-9a-f]{48}$/.test(p.t || "") ? p : null; };

  /* once per phone: name, WhatsApp and email */
  function gate(then) {
    css();
    var g = document.createElement("div"); g.className = "frd-g"; g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true");
    var me = get("mfm-read-me") || {};
    g.innerHTML = '<form class="frd-gb" novalidate><h3>Read Sir Fazil’s notes free</h3><p>All four notes booklets for Papers 1 and 2, free to read here on the website. Tell us who you are once.</p>'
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
    el.innerHTML = '<div class="frd-h"><b id="frdT">Notes</b><select class="frd-sel" id="frdBook" aria-label="Booklet">' + BOOKS.map(function (b) { return '<option value="' + b[0] + '">' + esc(b[1] + " · " + b[2]) + "</option>"; }).join("")
      + '</select><select class="frd-sel" id="frdCh" aria-label="Chapter"></select><button class="frd-x" type="button" aria-label="Close">×</button></div><div class="frd-b" id="frdB"></div>';
    document.body.appendChild(el);
    $(".frd-x", el).addEventListener("click", close);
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
    book = b; $("#frdBook", el).value = b[0]; $("#frdT", el).textContent = b[2];
    urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
    if (io) io.disconnect();
    var box = $("#frdB", el), mark = wm(p ? p.m : "");
    box.scrollTop = 0;
    var html = ""; for (var n = 1; n <= b[3]; n++) html += '<div class="frd-p" data-n="' + n + '"><i class="frd-wm" style="--wm:' + mark + '"></i></div>';
    box.innerHTML = html;
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); page(e.target); } }); }, { root: box, rootMargin: "800px 0px" });
    Array.prototype.forEach.call(box.children, function (d) { io.observe(d); });
    chaptersOf(b[0]).then(function (ch) { $("#frdCh", el).innerHTML = '<option value="1">Chapters</option>' + ch.map(function (c) { return '<option value="' + c[1] + '">' + esc(c[0]) + "</option>"; }).join(""); });
    var last = (get("mfm-read-at") || {})[b[0]]; if (last > 1) setTimeout(function () { var d = $('[data-n="' + last + '"]', el); if (d) d.scrollIntoView({ block: "start" }); }, 60);
  }
  function page(d) {
    var p = pass(), id = book[0], n = d.getAttribute("data-n");
    fetch("/api/book?b=" + encodeURIComponent(id) + "&p=" + n, { headers: { "X-Reader": p ? p.t : "" }, cache: "no-store", credentials: "omit" })
      .then(function (r) { if (r.status === 401) { set("mfm-read-pass", null); throw new Error("pass"); } if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
      .then(function (blob) { if (!book || book[0] !== id) return; var u = URL.createObjectURL(blob); urls.push(u); d.style.backgroundImage = "url(" + u + ")"; d.classList.add("on");
        var at = get("mfm-read-at") || {}; at[id] = +n; set("mfm-read-at", at); })
      .catch(function (e) { if (String(e && e.message) === "pass") { close(); gate(function () { open(id); }); } });
  }
  function open(id) {
    if (!pass()) return gate(function () { open(id); });
    if (!el) build();
    el.hidden = false; requestAnimationFrame(function () { el.classList.add("open"); }); document.documentElement.classList.add("hc-lock");
    load(id || (book && book[0]) || BOOKS[0][0]);
  }
  function close() {
    if (!el) return; el.classList.remove("open"); document.documentElement.classList.remove("hc-lock");
    setTimeout(function () { el.hidden = true; urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; $("#frdB", el).innerHTML = ""; }, 250);
  }
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-read]"); if (t) { e.preventDefault(); open(t.getAttribute("data-read") || ""); } });
  window.MFM_READ = { open: open, close: close };
})();
