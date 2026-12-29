/* =====================================================================================
   Mohammad Fazil Maniya · the student campus (portal, parent access, AI checker, sign-up, fee slips).
   The campus scripts in this folder are the same ones that run Sir Xahid Anwer's Digital Campus;
   they talk to a small helper called XA. This file is that helper, built on Sir Fazil's own site:
   his classical sounds (RA.Snd), his toasts (RA.toast), his campuses and his WhatsApp line.
   Also opens the database connection (only the PUBLIC key is here; every row is guarded in the database).
   ===================================================================================== */
/* ---- reach the database through this site's own address ----
   Some networks (ISP or office firewalls) block *.supabase.co, which shows up as "Failed to fetch".
   The site's vercel.json forwards /auth/v1, /rest/v1, /storage/v1 and /functions/v1 to the database,
   so every call goes to this domain first and only falls back to supabase.co if that fails.
   Large file uploads still go straight to supabase.co (with this domain as the fallback). */
(function () {
  var D = "https://xgrqzlfmnkdosbaahkvn.supabase.co";
  if (!/^https:$/.test(location.protocol) || window.__mfmSbProxy) return;   // local preview keeps the direct address
  window.__mfmSbProxy = true;
  var P = location.origin;
  var up = function (u, m) { return /\/storage\/v1\/object\//.test(u) && /^(POST|PUT)$/i.test(m || "GET"); };
  var urlOf = function (i) { return typeof i === "string" ? i : (i && i.url) || String(i); };
  var swap = function (i, from, to) {
    var u = urlOf(i).replace(from, to);
    return typeof i === "string" || !(window.Request && i instanceof Request) ? u : new Request(u, i);
  };
  var of = window.fetch;
  if (of) window.fetch = function (input, init) {
    var u = urlOf(input);
    if (u.indexOf(D) !== 0) return of.apply(this, arguments);
    var m = (init && init.method) || (input && input.method) || "GET";
    var a = up(u, m) ? input : swap(input, D, P), b = up(u, m) ? swap(input, D, P) : input;
    return of(a, init).catch(function () { return of(b, init); });
  };
  var XO = window.XMLHttpRequest && XMLHttpRequest.prototype.open;
  if (XO) XMLHttpRequest.prototype.open = function (m, u) {
    if (typeof u === "string" && u.indexOf(D) === 0 && !up(u, m)) { var a = [].slice.call(arguments); a[1] = P + u.slice(D.length); return XO.apply(this, a); }
    return XO.apply(this, arguments);
  };
})();

(function () {
  /* ---------------- the database ---------------- */
  var URL = "https://xgrqzlfmnkdosbaahkvn.supabase.co";
  var KEY = "sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX";
  window.XA_LOGIN_DOMAIN = "login.mohammadfazilmaniya.com";   /* IDs sign in as <id>@this, never shown */
  try {
    window.XA_DB = window.supabase ? window.supabase.createClient(URL, KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: window.XA_DB_KEY || "mfm-auth" }
    }) : null;
  } catch (e) { window.XA_DB = null; }
  /* pages without the database script (most public pages) can build the same client later, once it is loaded */
  window.XA_MAKE_DB = function () {
    if (!window.XA_DB && window.supabase) { try { window.XA_DB = window.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: window.XA_DB_KEY || "mfm-auth" } }); } catch (e) {} }
    return window.XA_DB;
  };

  var C = window.RA_CONFIG || {};
  var WA = C.whatsapp || "923332488819";
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ---------------- this year's campuses (the same list and order as the database's sign-up list) -------- */
  var FORM_GROUPS = [
    ["School", ["Head Start School System", "Froebel's Education Centre", "Credo School", "The Academy"]],
    ["Evening classes", ["TP Core (Jauhar)", "TP Core (Gulshan)", "TP Core × TCR (North Nazimabad)", "TP Core × Burraq (Defence)", "Maniya's (Bahadurabad)"]],
    ["Online", ["TP Core (Online)", "Forte Institute", "Gives", "Max Academy", "Online, directly with Sir Fazil"]]
  ];
  var FORM_CAMPUSES = FORM_GROUPS.reduce(function (a, g) { return a.concat(g[1]); }, []);
  var AFFILS = FORM_GROUPS.map(function (g, i) { return { id: ["schools", "evening", "online"][i], title: g[0], list: g[1].map(function (n) { return [n, ""]; }) }; });

  /* ---------------- remembered preferences ---------------- */
  var pref = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------------- sound: Sir Fazil's classical set (harp, bells, page turn), with his off switch -------- */
  var S = function () { return window.RA && RA.Snd; };
  var call = function (n) { return function () { var s = S(); if (s && s[n]) try { s[n](); } catch (e) {} }; };
  var sfx = {
    tap: call("click"), hover: function () {}, open: call("open"), close: call("close"), pop: call("soft"), send: call("soft"),
    success: call("chime"), error: call("err"), bell: call("chime"), tick: call("tick"), swap: function () { call("soft")(); }, ping: call("soft"),
    get on() { var s = S(); return s ? s.on : false; },
    set: function (v) { var s = S(); if (s) s.set(v); }
  };

  /* ---------------- phone back button closes the layer on top ---------------- */
  var back = (function () {
    var stack = [], skip = 0, after = [], leaving = false;
    var flush = function () { var f = after; after = []; f.forEach(function (fn) { try { fn(); } catch (x) {} }); };
    addEventListener("popstate", function (e) {
      if (skip) { skip--; e.stopImmediatePropagation(); if (!skip) setTimeout(flush, 0); return; }
      if (stack.length) { var it = stack.pop(); e.stopImmediatePropagation(); it.close(true); return; }
      /* a step left behind by a pop-up that is already closed: nothing to show there, so go one more */
      if (e.state && e.state.xaLayer) { e.stopImmediatePropagation(); history.back(); }
    });
    /* A link to another page, tapped while a pop-up (the menu, search, cart…) is open: the pop-up's
       history step is undone first and the new page opens after it. Before this, closing the pop-up
       ran history.back(), which cancelled the page that was opening, so menu links did nothing. */
    addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest && e.target.closest("a[href]"); if (!a) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      var u; try { u = new window.URL(a.href, location.href); } catch (x) { return; }
      if (!/^https?:$/.test(u.protocol)) return;
      if (u.origin === location.origin && u.pathname === location.pathname && u.search === location.search) return;   // same page
      if (!(history.state && history.state.xaLayer)) return;
      var n = Math.max(1, stack.length);
      e.preventDefault(); leaving = true; stack.length = 0; skip++;
      after.push(function () { location.href = u.href; });
      history.go(-n);
      setTimeout(function () { if (after.length) { skip = 0; flush(); } }, 700);
    });
    addEventListener("pageshow", function (e) { if (e.persisted) { leaving = false; skip = 0; after = []; } });
    return {
      push: function (key, close) { if (leaving || stack.some(function (x) { return x.key === key; })) return; stack.push({ key: key, close: close }); try { history.pushState({ xaLayer: key }, ""); } catch (e) {} },
      pop: function (key) {
        var i = stack.findIndex(function (x) { return x.key === key; }); if (i < 0) return;
        var top = i === stack.length - 1; stack.splice(i, 1);
        if (leaving) return;
        if (top && history.state && history.state.xaLayer === key) { skip++; history.back(); }
      },
      /* the top steps whose key starts with "prefix" go together, in one history move */
      drop: function (prefix, max) {
        var n = 0, topKey = stack.length ? stack[stack.length - 1].key : "";
        while (stack.length && stack[stack.length - 1].key.indexOf(prefix) === 0 && n < (max || 99)) { stack.pop(); n++; }
        if (n && !leaving && history.state && history.state.xaLayer === topKey) { skip++; history.go(-n); }
      },
      /* a form in steps: at(2) = two steps in. Back shows the step before through show(n), never the start of the page */
      steps: function (key, show) {
        var self = this, n = 0;
        return { at: function (k) {
          while (n < k) { n++; self.push(key + ":" + n, function () { n--; show(n); }); }
          if (n > k) { var m = n - k; n = k; self.drop(key + ":", m); }
        } };
      },
      after: function (fn) { if (!skip) return void setTimeout(fn, 0); after.push(fn); setTimeout(function () { if (after.length) { skip = 0; flush(); } }, 700); }
    };
  })();

  /* ---------------- every other pop-up on the site ----------------
     Folio pop-ups, the photo viewer, both carts, search, the chat helper and the menu: the phone's back
     gesture (or the browser's back button) closes the one that is open, and the page stays exactly where it was. */
  (function () {
    var LAYERS = [
      ["pop", function () { return document.documentElement.classList.contains("lx-pop-lock"); }],
      ["lbx", function () { var e = document.getElementById("lbx"); return !!(e && e.classList.contains("open")); }],
      ["hc", function () { var e = document.getElementById("hc"); return !!(e && e.classList.contains("open")); }],
      ["lxBuy", function () { var e = document.getElementById("lxBuy"); return !!(e && e.classList.contains("open")); }],
      ["fcLook", function () { var e = document.getElementById("fcLook"); return !!(e && e.classList.contains("open")); }],
      ["evd", function () { var e = document.getElementById("evd"); return !!(e && e.classList.contains("on")); }],
      ["frd", function () { var e = document.getElementById("frd"); return !!(e && !e.hidden && e.classList.contains("open")); }],
      ["cart", function () { var e = document.getElementById("cart"); return !!(e && e.classList.contains("open")); }],
      ["modal", function () { var e = document.getElementById("modal"); return !!(e && e.classList.contains("open")); }],
      ["cmdk", function () { var e = document.getElementById("cmdk"); return !!(e && e.classList.contains("open")); }],
      ["bot", function () { var e = document.getElementById("bot"); return !!(e && e.classList.contains("open")); }],
      ["menu", function () { return document.documentElement.classList.contains("menu-open") || document.body.classList.contains("menu-open"); }]
    ];
    var on = {};
    var esc = function () {
      var t = document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body;
      t.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true, cancelable: true }));
    };
    var check = function () {
      LAYERS.forEach(function (L) {
        var k = L[0], open = false; try { open = L[1](); } catch (e) {}
        if (open && !on[k]) { on[k] = 1; back.push("layer:" + k, function () { on[k] = 0; esc(); }); }
        else if (!open && on[k]) { on[k] = 0; back.pop("layer:" + k); }
      });
    };
    var raf = 0, kick = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; check(); }); };
    var start = function () { new MutationObserver(kick).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["class", "hidden"] }); };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
  })();

  /* ---------------- "Back" in the top bar, on every page ----------------
     One step back: the last screen on this site, whichever page or section it was. Someone who came straight to a
     page (from Google or WhatsApp) has no last screen here, so it opens the home page instead (in a portal: its Home). */
  (function () {
    var start = function () {
      var wrap = document.querySelector(".top .wrap"); if (!wrap || document.getElementById("stepBack")) return;
      var b = document.createElement("button"); b.type = "button"; b.id = "stepBack"; b.className = "iconbtn step-back"; b.title = "Back";
      b.setAttribute("data-plain", ""); b.setAttribute("aria-label", "Back to the previous screen");
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
      wrap.insertBefore(b, wrap.firstChild);
      var home = /^\/(index(\.html)?)?$/.test(location.pathname);
      var can = function () {
        if (window.navigation && typeof navigation.canGoBack === "boolean") return navigation.canGoBack;
        var s = history.state; if (s && (s.xaLayer || s.xaN > 0)) return true;
        try { return !!document.referrer && new window.URL(document.referrer).origin === location.origin; } catch (e) { return false; }
      };
      var portalHome = function () { var d = document.getElementById("dash") || document.getElementById("paDash"); return d && !d.hidden ? (d.dataset.view === "home" ? 1 : 2) : 0; };
      var paint = function () { b.hidden = !can() && (home || portalHome() === 1); };
      b.addEventListener("click", function () {
        sfx.tap && sfx.tap();
        if (can()) return void history.back();
        if (portalHome() === 2) { var h = document.querySelector('.dn[data-v="home"]'); if (h) return void h.click(); }
        location.href = "/";
      });
      paint(); var later = function () { setTimeout(paint, 80); };
      ["popstate", "pageshow", "hashchange", "xa:step"].forEach(function (n) { addEventListener(n, later); });
      document.addEventListener("click", later);
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
  })();

  /* ---------------- pop-ups (.modal elements in the page) ---------------- */
  function openModal(id) {
    var m = document.getElementById(id); if (!m || m.classList.contains("open")) return;
    sfx.open(); m.classList.add("open"); document.documentElement.classList.add("xa-modal-on");
    back.push("modal:" + id, function () { closeModal(m, true); });
    var f = m.querySelector("input,select,textarea,button:not(.modal-close)"); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeModal(m, fromBack) {
    if (m && m.classList.contains("open")) {
      m.classList.remove("open"); sfx.close(); if (!fromBack) back.pop("modal:" + m.id);
      if (!document.querySelector(".modal.open")) document.documentElement.classList.remove("xa-modal-on");
    }
  }
  document.addEventListener("click", function (e) {
    var opener = e.target.closest && e.target.closest("[data-modal]");
    if (opener) { e.preventDefault(); openModal(opener.dataset.modal); }
    if (e.target.matches && (e.target.matches(".modal") || e.target.closest(".modal-close"))) closeModal(e.target.closest(".modal"));
  });
  addEventListener("keydown", function (e) { if (e.key === "Escape") document.querySelectorAll(".modal.open").forEach(function (m) { closeModal(m); }); });

  /* ---------------- WhatsApp + forms ---------------- */
  function wa(msg) { window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); }
  function query(p) {
    try {
      return fetch(URL + "/rest/v1/rpc/submit_query", { method: "POST", keepalive: true, headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p: p }) })
        .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  function grCheck(campus, gr) {
    return fetch(URL + "/rest/v1/rpc/gr_check", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_campus: campus, p_gr: gr }) })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function form(el, rules, onValid) {
    function check(f) {
      var ok = rules[f.name] ? rules[f.name](f.value, f) : true;
      var box = f.closest(".field"); if (box) box.classList.toggle("invalid", !ok);
      f.setAttribute("aria-invalid", !ok); return ok;
    }
    el._rules = rules; el._check = check;
    el.querySelectorAll("input,select,textarea").forEach(function (f) {
      f.addEventListener("blur", function () { if (f.value) check(f); });
      var live = function () { var box = f.closest(".field"); if (box && box.classList.contains("invalid")) check(f); };
      f.addEventListener("input", live); f.addEventListener("change", live);
    });
    el.addEventListener("submit", function (e) {
      e.preventDefault(); var first = null;
      el.querySelectorAll("input,select,textarea").forEach(function (f) { if (f.type === "radio") return; if (!check(f) && !first) first = f; });
      if (first) { sfx.error(); el.dispatchEvent(new CustomEvent("xa:invalid", { detail: first })); (first._xbtn || first).focus({ preventScroll: el.hasAttribute("data-steps") }); return; }
      sfx.success(); onValid(Object.fromEntries(new FormData(el)));
    });
  }
  var isPhone = function (v) { return String(v || "").replace(/\D/g, "").length >= 10; };

  /* ---------------- themed dropdowns: the native select stays in the form, a styled list sits on top ------ */
  var CHEV = '<svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 1l5 5 5-5"/></svg>';
  function enhanceSelect(sel) {
    if (sel._x) return sel._x.sync();
    if (sel.closest(".fp-keep-native")) return;
    var wrap = document.createElement("div"); wrap.className = "xsel";
    sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "xsel-btn"; btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
    if (sel.id) { var lb = document.querySelector('label[for="' + sel.id + '"]'); if (lb) { lb.id = lb.id || sel.id + "-lb"; btn.setAttribute("aria-labelledby", lb.id + " " + sel.id + "-v"); lb.addEventListener("click", function (e) { e.preventDefault(); btn.focus(); }); } }
    var list = document.createElement("ul"); list.className = "xsel-list"; list.setAttribute("role", "listbox"); list.tabIndex = -1;
    wrap.append(btn, list); sel._xbtn = btn;
    var act = -1, shade = null;
    var escT = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
    function build() {
      list.innerHTML = [].map.call(sel.options, function (o, i) {
        if (o.value === "" && sel.hasAttribute("data-noph")) return ""; /* a "Jump to…" prompt is not a choice */
        return '<li role="option" data-i="' + i + '" aria-selected="' + (o.selected && o.value !== "" ? "true" : "false") + '"' + (o.value === "" ? " data-empty" : "") + '><span>' + escT(o.textContent) + "</span></li>";
      }).join("");
      sync();
    }
    function sync() {
      var o = sel.options[sel.selectedIndex];
      btn.innerHTML = '<span id="' + (sel.id ? sel.id + "-v" : "") + '" class="' + (!o || o.value === "" ? "ph" : "") + '">' + (o ? escT(o.textContent) : "") + "</span>" + CHEV;
      [].forEach.call(list.querySelectorAll("li"), function (li) { li.setAttribute("aria-selected", +li.dataset.i === sel.selectedIndex && sel.value !== "" ? "true" : "false"); });
    }
    var lo = function () { return sel.hasAttribute("data-noph") && sel.options[0] && sel.options[0].value === "" ? 1 : 0; };
    var sheetMode = function () { return matchMedia("(max-width:640px)").matches; };
    function open() {
      document.querySelectorAll(".xsel.open").forEach(function (x) { if (x !== wrap) x._close(); });
      var r = btn.getBoundingClientRect(); wrap.classList.toggle("up", innerHeight - r.bottom < 260 && r.top > 300);
      var sh = sheetMode(); wrap.classList.toggle("is-sheet", sh);
      if (sh) {
        var l2 = sel.id && document.querySelector('label[for="' + sel.id + '"]');
        list.dataset.title = l2 ? l2.textContent.trim() : "Choose one";
        shade = document.createElement("div"); shade.className = "xsel-shade"; document.body.appendChild(shade);
        shade.addEventListener("click", function (e) { e.stopPropagation(); close(); });
        requestAnimationFrame(function () { if (shade) shade.classList.add("on"); });
        document.documentElement.classList.add("xsel-lock"); list.classList.add("is-sheet"); document.body.appendChild(list);
      }
      requestAnimationFrame(function () { list.classList.add("show"); });
      wrap.classList.add("open"); btn.setAttribute("aria-expanded", "true"); act = Math.max(lo(), sel.selectedIndex); mark(); sfx.open();
      back.push("xsel", function () { close(false, true); });
    }
    function close(focus, fromBack) {
      if (!wrap.classList.contains("open")) return; wrap.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); list.classList.remove("show");
      if (list.classList.contains("is-sheet")) setTimeout(function () { if (!wrap.classList.contains("open")) { list.classList.remove("is-sheet"); wrap.appendChild(list); } }, 320);
      if (shade) { var s = shade; shade = null; s.classList.remove("on"); setTimeout(function () { s.remove(); }, 300); document.documentElement.classList.remove("xsel-lock"); }
      if (!fromBack) back.pop("xsel");
      if (focus) btn.focus({ preventScroll: true });
    }
    wrap._close = close;
    function mark() { [].forEach.call(list.querySelectorAll("li"), function (li) { li.classList.toggle("act", +li.dataset.i === act); }); var c = list.querySelector('[data-i="' + act + '"]'); if (c) c.scrollIntoView({ block: "nearest" }); }
    function pick(i) { if (i < 0 || i >= sel.options.length) return; sel.selectedIndex = i; sync(); sel.dispatchEvent(new Event("change", { bubbles: true })); var f = sel.closest(".field"); if (f && sel.value) f.classList.remove("invalid"); close(true); sfx.tap(); }
    btn.addEventListener("click", function (e) { e.stopPropagation(); wrap.classList.contains("open") ? close() : open(); });
    list.addEventListener("click", function (e) { var li = e.target.closest("li"); if (li) { e.stopPropagation(); pick(+li.dataset.i); } });
    btn.addEventListener("keydown", function (e) {
      var isOpen = wrap.classList.contains("open");
      if (["ArrowDown", "ArrowUp", "Enter", " "].indexOf(e.key) > -1 && !isOpen) { e.preventDefault(); open(); return; }
      if (!isOpen) return;
      if (e.key === "ArrowDown") { e.preventDefault(); act = Math.min(act + 1, sel.options.length - 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); act = Math.max(act - 1, lo()); mark(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(act); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === "Tab") close();
    });
    new MutationObserver(build).observe(sel, { childList: true, subtree: true });
    sel.addEventListener("change", sync);
    if (sel.form) sel.form.addEventListener("reset", function () { setTimeout(sync, 0); });
    sel._x = { sync: sync, build: build }; build();
  }
  var refreshSelects = function () { document.querySelectorAll(".campus .field select, .xa-panel .field select, .modal .field select").forEach(enhanceSelect); };
  document.addEventListener("click", function () { document.querySelectorAll(".xsel.open").forEach(function (x) { x._close(); }); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refreshSelects); else refreshSelects();
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.querySelectorAll && n.closest && (n.closest(".campus,.xa-panel,.modal") || n.matches(".xa-panel,.modal"))) n.querySelectorAll(".field select").forEach(enhanceSelect); }); }); })
    .observe(document.documentElement, { childList: true, subtree: true });

  var toast = function (msg) { if (window.RA && RA.toast) RA.toast(msg); };

  /* ---------------- a student's settings follow their account ----------------
     Theme, sound, the leaderboard switch, the page reached in each book, the syllabus tracker and past-paper
     scores are saved on this device as before, and also on the student's account (set_my_prefs, ADMIN-MFM 0111).
     The first page a signed-in student opens in a tab brings the account's copy down, so a reload or another
     device shows the same settings. */
  var prefSync = (function () {
    var RE = /^(ra-theme|ra-sound|xa-lb-hide|ilm-done|ilm-pp|ilm-exam-log|xa-bk-[a-z0-9-]{1,20}|xa-nt-[a-z0-9-]{1,40})$/;
    var LS; try { LS = window.localStorage; } catch (e) { return { pull: function () {} }; }
    var me = function () { try { var s = JSON.parse(LS.getItem("xa-student")); return s && s.id && /^MFM-/i.test(s.id) ? s.id : ""; } catch (e) { return ""; } };
    var orig = Storage.prototype.setItem, pend = {}, t = 0, quiet = false, dbP = null;
    function db() {
      if (window.XA_DB) return Promise.resolve(window.XA_DB);
      if (window.supabase) return Promise.resolve(window.XA_MAKE_DB());
      return dbP || (dbP = new Promise(function (ok, no) {
        var sc = document.createElement("script"); sc.src = "/assets/campus/supabase.js?v=bcb55476";
        sc.onload = function () { var d = window.XA_MAKE_DB(); d ? ok(d) : no(); }; sc.onerror = no; document.head.appendChild(sc);
      }));
    }
    function push() {
      clearTimeout(t); var p = pend; pend = {};
      if (!Object.keys(p).length || !me()) return;
      db().then(function (d) { return d.rpc("set_my_prefs", { p: p }); })
        .then(function (r) { if (r && r.error) throw r.error; })
        .catch(function () { for (var k in p) if (!(k in pend)) pend[k] = p[k]; });
    }
    Storage.prototype.setItem = function (k, v) {
      orig.apply(this, arguments);
      if (this !== LS || quiet) return;
      if (RE.test(k) && me()) { pend[k] = String(v); clearTimeout(t); t = setTimeout(push, 1200); }
      else if (k === "xa-student" && me()) setTimeout(pull, 0);
    };
    addEventListener("pagehide", push);
    document.addEventListener("visibilitychange", function () { if (document.hidden) push(); });
    function pull(force) {
      var id = me(); if (!id) return;
      var flag = "xa-prefs-in"; try { if (!force && sessionStorage.getItem(flag) === id) return; sessionStorage.setItem(flag, id); } catch (e) {}
      db().then(function (d) { return d.rpc("my_prefs"); }).then(function (r) {
        var srv = (r && r.data) || {}, changed = [], up = {};
        quiet = true;
        try {
          Object.keys(srv).forEach(function (k) { if (RE.test(k) && typeof srv[k] === "string" && !(k in pend) && LS.getItem(k) !== srv[k]) { orig.call(LS, k, srv[k]); changed.push(k); } });
          for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (RE.test(k) && !(k in srv)) up[k] = LS.getItem(k); }   /* first time on the account: send what this device has */
        } finally { quiet = false; }
        if (Object.keys(up).length) { for (var k2 in up) pend[k2] = up[k2]; push(); }
        if (!changed.length) return;
        if (changed.indexOf("ra-theme") > -1) { try { document.documentElement.dataset.theme = JSON.parse(LS.getItem("ra-theme")); } catch (e) {} }
        try { window.dispatchEvent(new CustomEvent("xa-prefs", { detail: changed })); } catch (e) {}
        /* pages that read their tracker only once while loading: show the account's copy straight away */
        var pg = location.pathname.replace(/\.html$/, "");
        var need = (/\/syllabus$/.test(pg) && changed.indexOf("ilm-done") > -1) || (/\/past-papers$/.test(pg) && (changed.indexOf("ilm-pp") > -1 || changed.indexOf("ilm-exam-log") > -1));
        if (need && performance.now() < 8000) location.reload();
      }).catch(function () { try { sessionStorage.removeItem(flag); } catch (e) {} });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { pull(); }); else pull();
    return { pull: pull, push: push };
  })();

  window.XA = { WA: WA, AFFILS: AFFILS, AFFIL_NAMES: FORM_CAMPUSES, FORM_CAMPUSES: FORM_CAMPUSES, FORM_GROUPS: FORM_GROUPS, BRANCHES: {},
    wa: wa, query: query, grCheck: grCheck, form: form, isPhone: isPhone, reduce: reduce, openModal: openModal, closeModal: closeModal,
    sfx: sfx, refreshSelects: refreshSelects, back: back, pref: pref, prefSync: prefSync, toast: toast,
    nudge: { used: true, wait: function () {} }, consent: { prefsOK: function () { return true; } } };
})();
