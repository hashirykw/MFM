/* =====================================================================================
   Join · sign in / sign up for Sir Fazil's portal (Dec 2026). Loaded on every page by main.js.

   Top bar: signed out → "Sign in" (plain) + "Register" (orange); signed in → the student's ID + "Sign out".
   Register opens two doors:
     I'm a new student        name, WhatsApp, email, live selfie. Nothing else; Sir's team calls them.
     Already a student of Sir 3 short steps: you → campus → proof (fee slip + live selfie). The careful checker
                              checks the slip in the background and the login arrives by email.
     Renew a month            student ID, registered WhatsApp, fee slip, live selfie.
   The slip photo is shrunk on the phone and checked by a quick automatic look the moment it's picked
   (slip-check?a=gate), so a fee card cover is turned back in seconds while the student keeps typing.
   A half-filled form reopens at the same step. The device that registered (or renewed) signs in by
   itself once approved (slip-check?a=claim → one-time token → /portal).
   ===================================================================================== */
(function () {
  if (window.XA_JOIN) return;
  const DB_URL = "https://xgrqzlfmnkdosbaahkvn.supabase.co", DB_KEY = "sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX";
  const FN = DB_URL + "/functions/v1", WA_TEAM = "923332488819";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const sfx = n => { try { window.XA && XA.sfx && XA.sfx[n] && XA.sfx[n](); } catch (e) {} };
  const hex = a => [...a].map(b => b.toString(16).padStart(2, "0")).join("");
  const rand = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return hex(a); };
  const sha = async s => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
  /* this phone or laptop's own ID: the same one the portal uses, so a renewing device is recognised */
  const DEVICE = (() => {
    const ok = v => typeof v === "string" && /^d-[0-9a-f]{16,64}$/.test(v);
    let d = null; try { d = localStorage.getItem("xa-device"); } catch (e) {}
    if (!ok(d)) d = (document.cookie.match(/(?:^|; )xa_dev=(d-[0-9a-f]{16,64})/) || [])[1];
    if (!ok(d)) d = "d-" + rand(16);
    try { localStorage.setItem("xa-device", d); } catch (e) {}
    try { document.cookie = "xa_dev=" + d + "; max-age=157680000; path=/; SameSite=Lax; Secure"; } catch (e) {}
    return d;
  })();
  const rpc = (fn, body) => fetch(DB_URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: DB_KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(r => r.json().catch(() => null)).catch(() => null);
  const digits = v => String(v || "").replace(/\D/g, "");
  const last10 = v => digits(v).slice(-10);
  const isPhone = v => { const d = digits(v); return d.length >= 10 && d.length <= 13; };
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim());
  const DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "live.com"];
  function emailHint(v) {
    const m = /^([^@\s]+)@([^@\s]+)$/.exec(String(v || "").trim().toLowerCase()); if (!m) return null;
    const d = m[2]; if (DOMAINS.includes(d)) return null;
    const near = DOMAINS.find(x => dist(x, d) <= 2 && Math.abs(x.length - d.length) <= 2);
    return near ? m[1] + "@" + near : null;
  }
  function dist(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i].concat(Array(b.length).fill(0)));
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }
  /* the student's initials in a small ember badge, with a tick: "signed in" without a blinking dot */
  const avatar = me => {
    const ini = String(me.name || "").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "MFM";
    return `<span class="jn-av" aria-hidden="true">${esc(ini)}<i><svg viewBox="0 0 12 12"><path d="M3 6.2l2 2 4-4.4"/></svg></i></span>`;
  };
  const signedIn = () => {
    const s = store.get("mfm-auth"), st = store.get("xa-student");
    return s && s.access_token && st && st.id ? st : null;
  };

  /* ---------------------------------------------------------------- styles (loaded once) */
  if (!document.querySelector('link[href^="/assets/campus/join.css"]')) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/assets/campus/join.css?v=7e41bad1"; document.head.appendChild(l);
  }

  /* ---------------------------------------------------------------- top bar: Sign in · Register */
  function topBar() {
    const me0 = signedIn(); barKey = me0 ? me0.id + "|" + (me0.name || "") : "";
    $$(".top .top-r, .nav-actions").forEach(box => {
      const prev = $(".jn-bar", box);
      if (box.dataset.joinBar && !prev) return; box.dataset.joinBar = "1";
      const old = prev || $(".nav-cta, .top-cta", box);
      const wrap = document.createElement("span"); wrap.className = "jn-bar";
      const me = signedIn();
      wrap.innerHTML = me
        ? `<a class="jn-me" href="/portal" title="Your portal">${avatar(me)}${esc(me.id)}</a><button class="jn-out" type="button" aria-label="Sign out" title="Sign out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h3"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg><span>Sign out</span></button>`
        : `<a class="jn-in" href="/portal" aria-label="Sign in" title="Sign in" data-plain><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h3a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg><span>Sign in</span></a><a class="nav-cta jn-reg" href="/#register" data-join data-plain><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M19 8v6M16 11h6"/></svg><span>Register</span></a>`;
      if (old) old.replaceWith(wrap); else box.insertBefore(wrap, $(".menu-btn", box));
      wireOut($(".jn-out", wrap));
    });
    sheetFoot();
  }
  /* the portal signs in (or out) after the page has loaded: keep the top bar in step with this device's session */
  let barKey = null;
  const barSync = () => { const me = signedIn(), k = me ? me.id + "|" + (me.name || "") : ""; if (barKey !== null && k !== barKey) { topBar(); bellEverywhere(); } };
  addEventListener("storage", barSync); setInterval(barSync, 1500);
  /* the same top bar on every page: a signed-in student gets the notifications bell everywhere, not only
     in the portal and the checker. The database and bell scripts load only for signed-in students, so
     visitors' pages stay light. Keep these two ?v= in step with portal.html when those files change. */
  function bellEverywhere() {
    if (window.XA_NOTIFY || document.querySelector('script[src^="/assets/campus/notify.js"]')) return;
    if (document.documentElement.classList.contains("embed") || !signedIn()) return;
    const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    (window.supabase ? Promise.resolve() : load("/assets/campus/supabase.js?v=bcb55476"))
      .then(() => { const db = window.XA_MAKE_DB ? XA_MAKE_DB() : window.XA_DB; if (!db) throw 0; return load("/assets/campus/notify.js?v=081bd2fa").then(() => db); })
      .then(db => { window.XA_NOTIFY && XA_NOTIFY.start(db); })
      .catch(() => {});
  }
  /* Sign out asks for a second tap, then clears this device's session */
  function wireOut(out) {
    if (!out) return;
    out.addEventListener("click", async e => {
      e.stopPropagation();
      const label = out.querySelector("span") || out;
      if (!out.classList.contains("sure")) { out.classList.add("sure"); label.textContent = "Tap again"; setTimeout(() => { out.classList.remove("sure"); label.textContent = "Sign out"; }, 3000); return; }
      try { if (window.XA_DB) await XA_DB.auth.signOut({ scope: "local" }); } catch (x) {}
      store.set("mfm-auth", null); store.set("xa-student", null); location.reload();
    });
  }
  /* the phone menu gets the same choices: Sign in and Register (or the ID and Sign out), then Search */
  function sheetFoot() {
    const foot = $("#menu .mf-act, #sheet .sheet-foot"); if (!foot || foot.dataset.joinBar === barKey) return; foot.dataset.joinBar = barKey;
    const search = $("[data-open-palette]", foot), me = signedIn();
    foot.classList.add("jn-foot");
    foot.innerHTML = me
      ? `<a class="btn jn-fme" href="/portal" data-plain>${avatar(me)}${esc(me.id)}</a><button class="btn btn-glass jn-out jn-fout" type="button" data-plain><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h3"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg><span>Sign out</span></button>`
      : `<a class="btn btn-bone jn-fin" href="/portal">Sign in</a><a class="btn btn-ember" href="/#register" data-join>Register</a>`;
    if (search) { search.classList.add("jn-fsearch"); foot.appendChild(search); }
    wireOut($(".jn-fout", foot));
  }

  /* ---------------------------------------------------------------- the sign-up panel */
  const DRAFT = "xa-join-draft";
  let host = null, overlay = null, view = { door: null, step: 0 }, data = {}, SELFIE = "", SLIP = null, GATE = null, CAMPUSES = null, FIN_CODES = null;
  /* Some phones close the page to free memory while the camera or gallery is open, and reload it afterwards, which lost
     the photo. The shrunk slip is kept for this tab only (gone when it is sent or the tab closes), and a page that
     was restarted that way opens the form again at the same step with a word on what to do. */
  const SKEY = "jn-slip", PKEY = "jn-picking"; let RESTARTED = false;
  const keepSlip = b => { try { if (!b) return sessionStorage.removeItem(SKEY); const fr = new FileReader(); fr.onload = () => { try { if (SLIP === b) sessionStorage.setItem(SKEY, fr.result); } catch (e) {} }; fr.readAsDataURL(b); } catch (e) {} };
  const picking = on => { try { on ? sessionStorage.setItem(PKEY, on + ":" + Date.now()) : sessionStorage.removeItem(PKEY); } catch (e) {} };
  const bringBack = () => { try {
    const u = sessionStorage.getItem(SKEY); if (u) { const [h, d] = u.split(","), raw = atob(d), a = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); SLIP = new Blob([a], { type: (h.match(/data:([^;]+)/) || [, "image/jpeg"])[1] }); }
    SELFIE = sessionStorage.getItem("jn-self") || "";
    const [w, t] = (sessionStorage.getItem(PKEY) || "").split(":"); picking(false); RESTARTED = Date.now() - (+t || 0) < 15 * 6e4 && !(w === "slip" ? SLIP : SELFIE) ? w : false;
  } catch (e) {} };
  const saveDraft = () => { if (view.door && view.door !== "new" && view.door !== "done") store.set(DRAFT, { door: view.door, step: view.step, data: Object.fromEntries(Object.entries(data).filter(([k]) => !/selfie|slip/i.test(k))), at: Date.now() }); };
  const loadDraft = () => { const d = store.get(DRAFT); return d && Date.now() - d.at < 3 * 864e5 ? d : null; };

  function open(door, opts) {
    if (!host) {
      overlay = document.createElement("div"); overlay.className = "jn-overlay"; overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-label", "Join Sir Fazil's portal");
      overlay.innerHTML = `<div class="jn-sheet"><button class="jn-x" type="button" aria-label="Close">×</button><div class="jn-host"></div></div>`;
      document.body.appendChild(overlay);
      host = $(".jn-host", overlay);
      overlay.addEventListener("click", e => { if (e.target === overlay || e.target.closest(".jn-x")) close(); });
      addEventListener("keydown", e => { if (e.key === "Escape" && overlay.classList.contains("on")) close(); });
    }
    if (!overlay.classList.contains("on") && B()) B().push("jn", () => close(true));
    overlay.classList.add("on"); document.documentElement.classList.add("jn-lock"); sfx("open");
    start(door, opts);
  }
  /* every step of the sign-up is a step for the phone's back button too: it goes to the step before, then closes the sheet */
  const trail = [], B = () => window.XA && XA.back;
  const stepIn = v => { trail.push(v); if (B()) B().push("jn:" + trail.length, () => { const p = trail.pop(); if (p) { view = p; saveDraft(); render("back"); } }); };
  function close(fromBack) { if (!overlay || !overlay.classList.contains("on")) return; trail.length = 0; if (fromBack !== true && B()) B().drop("jn"); stopCam(); overlay.classList.remove("on"); document.documentElement.classList.remove("jn-lock"); sfx("close"); }
  function start(door, opts) {
    opts = opts || {};
    const d = !door && loadDraft();
    if (d) { view = { door: d.door, step: d.step }; data = d.data || {}; if (overlay) for (let i = 0; i < d.step; i++) stepIn({ door: d.door, step: i }); render("resume"); return; }
    data = Object.assign({}, opts.prefill || {}); view = { door: door || null, step: 0 };
    render();
  }
  function go(door, step, dir) {
    if (dir !== "back") stepIn({ door: view.door, step: view.step });
    else { let k = trail.length - 1; while (k >= 0 && !(trail[k].door === door && trail[k].step === (step || 0))) k--; if (k >= 0) { const n = trail.length - k; trail.length = k; if (B()) B().drop("jn:", n); } }
    view = { door, step: step || 0 }; saveDraft(); render(dir || "fwd"); }

  /* every screen slides in (or back), the progress bar fills, finished steps tick */
  function render(dir) {
    stopCam();
    /* the slip is kept only while the page is open: after a reload, ask for it again instead of failing at Send */
    if (view.door === "existing" && view.step >= 4 && !SLIP) view.step = 3;
    const html = view.door === "new" ? newForm() : view.door === "existing" ? existingForm() : view.door === "renew" ? renewForm() : view.door === "done" ? doneScreen() : chooser();
    host.innerHTML = `<div class="jn-pane ${reduce ? "" : "jn-anim-" + (dir === "back" ? "back" : dir === "resume" ? "fade" : "fwd")}">${html}</div>`;
    wire();
    if (!overlay && (dir === "fwd" || dir === "back")) {
      const top = host.getBoundingClientRect().top;
      if (top < 90 || top > innerHeight * .6) scrollTo({ top: scrollY + top - 96, behavior: reduce ? "auto" : "smooth" });
    }
    const f = $("input:not([type=hidden]):not([type=checkbox]):not([type=file])", host);
    if (f && !("ontouchstart" in window)) setTimeout(() => f.focus({ preventScroll: true }), reduce ? 0 : 260);
    if (dir === "resume") toast("Picked up where you left off");
  }

  const field = (name, label, attrs, extra) => `<label class="jn-f${attrs && /data-opt/.test(attrs) ? " jn-f--opt" : ""}"><span class="jn-l">${label}</span>
    <input name="${name}" value="${esc(data[name] || "")}" ${attrs || ""}><span class="jn-ok" aria-hidden="true"></span><span class="jn-err" role="alert"></span>${extra || ""}</label>`;
  /* a choice tile: small label over a big value, with a tick when picked */
  const tile = (v, on, small, big) => `<button type="button" class="jn-chip jn-tile${on ? " on" : ""}" data-v="${esc(v)}" role="radio" aria-checked="${on}"><small>${esc(small)}</small><b>${esc(big)}</b><i class="jn-tile__ok" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 6.2l2 2 4-4.4"/></svg></i></button>`;
  const head = (k, t, sub) => `<span class="jn-k">${k}</span><h3 class="jn-t">${t}</h3>${sub ? `<p class="jn-sub">${sub}</p>` : ""}`;
  const bar = (n, of) => `<div class="jn-prog" aria-label="Step ${n} of ${of}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? "on" : ""}${i === n - 1 ? " now" : ""}"></i>`).join("")}</div>`;
  /* the numbered steps along the top: done ones tick, the current one is filled, the line between them fills as you go */
  const STEPS = ["You", "Parent", "Campus", "Fee slip", "Selfie"];
  const NEW_STEPS = ["You", "Parent", "Campus", "Selfie"];
  const stepper = (n, L = STEPS) => `<ol class="jn-steps" aria-label="Step ${n + 1} of ${L.length}" style="--n:${L.length};--at:${n}">${L.map((l, i) =>
    `<li class="${i < n ? "is-done" : i === n ? "is-now" : ""}"${i === n ? ' aria-current="step"' : ""}><span class="jn-steps__d">${i < n ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 6.3l2.3 2.3 4.6-5"/></svg>' : i + 1}</span><small>${l}</small></li>`).join("")}</ol>`;

  function chooser() {
    return `${head("Mohammad Fazil Maniya", "Join the portal", "Notes, recorded lectures, timed papers and paper checking by the MFM team.")}${pendingStrip()}
      <button class="jn-door jn-door--main" type="button" data-door="new"><span class="jn-door__ic">✦</span><span><b>I'm a new student</b><small>4 short steps · we'll call you</small></span><span class="jn-door__go">→</span></button>
      <button class="jn-door" type="button" data-door="existing"><span class="jn-door__ic">🎓</span><span><b>I'm already a student of Sir Fazil</b><small>Get your portal login · 5 short steps</small></span><span class="jn-door__go">→</span></button>
      <div class="jn-links"><button class="jn-link" type="button" data-door="renew">Renew a month</button><a class="jn-link" href="/portal">Have a login? Sign in</a></div>`;
  }
  function newForm() {
    const n = Math.min(view.step || 0, 3);
    const steps = [
      () => `${head("Step 1 of 4", "About you", "Sir Fazil's team will contact you on WhatsApp.")}
        ${field("name", "Your full name", 'autocomplete="name" required maxlength="80" placeholder="e.g. Ayesha Khan"')}
        ${field("phone", "Your WhatsApp number", 'type="tel" inputmode="tel" autocomplete="tel" placeholder="03xx xxxxxxx" required')}
        ${field("email", "Email", 'type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com" required', '<button class="jn-hint" type="button" hidden></button>')}`,
      () => `${head("Step 2 of 4", "Your parent", "A second number, so the team can always reach your family.")}
        ${field("parentPhone", "Parent's WhatsApp number", 'type="tel" inputmode="tel" placeholder="A different number" required')}`,
      () => `${head("Step 3 of 4", "Where you'd like to study", "Tell us your area and we'll suggest the nearest campus.")}
        ${field("area", "Your area <em>Optional</em>", 'maxlength="60" placeholder="e.g. Gulshan, North Nazimabad, Defence" data-opt')}
        <label class="jn-f"><span class="jn-l">Campus you'd like to join</span><select name="wantCampus" class="jn-sel"><option value="">Suggest one near me</option></select><small class="jn-near" hidden></small></label>
        <label class="jn-check"><input type="checkbox" name="wantOnline"${data.wantOnline ? " checked" : ""}> I'd also like Sir Fazil's recorded lectures</label>`,
      () => `${head("Step 4 of 4", "A quick selfie", "So the team knows who they're talking to. It stays private, and you can skip it.")}
        ${selfieBox()}`
    ];
    return `<button class="jn-back" type="button" data-to="${n ? "prev" : "choose"}">← Back</button>${stepper(n, NEW_STEPS)}
      <form class="jn-form" novalidate data-form="new">${steps[n]()}
        <div class="jn-foot2"><button class="jn-go" type="submit"><span>${n < 3 ? "Next: " + NEW_STEPS[n + 1] : "Send"}</span></button></div>
      </form>`;
  }
  function existingForm() {
    const s = view.step;
    const steps = [
      () => `${head("Step 1 of 5", "About you", "Your portal login comes to this email.")}
        ${field("name", "Student's full name", 'autocomplete="name" required maxlength="80" placeholder="e.g. Ayesha Khan"')}
        ${field("phone", "Student's WhatsApp", 'type="tel" inputmode="tel" placeholder="03xx xxxxxxx" required')}
        ${field("email", "Student's email", 'type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com" required', '<button class="jn-hint" type="button" hidden></button>')}`,
      () => `${head("Step 2 of 5", "Your parent", "They get their own login to follow your marks.")}
        ${field("parentPhone", "Parent's WhatsApp", 'type="tel" inputmode="tel" placeholder="A different number" required')}
        ${field("parentName", "Parent's name <em>Optional</em>", 'maxlength="80" placeholder="e.g. Imran Khan" data-opt')}
        ${field("parentEmail", "Parent's email <em>Optional</em>", 'type="email" inputmode="email" placeholder="parent@gmail.com" data-opt')}`,
      () => `${head("Step 3 of 5", "Where you study", "Pick school, coaching or online, then your campus.")}
        <div class="jn-segw"><span class="jn-l">Where do you study with Sir?</span>
          <div class="jn-seg" role="radiogroup" aria-label="School, coaching or online">${CTYPES.map(([k, l, ic]) => `<button type="button" class="jn-seg__b${data.ctype === k ? " on" : ""}" data-ct="${k}" role="radio" aria-checked="${data.ctype === k}"><span class="jn-seg__ic" aria-hidden="true">${ic}</span><span class="jn-seg__t"><b>${l}</b><small data-ctn="${k}"></small></span></button>`).join("")}</div></div>
        <label class="jn-f jn-f--camp"${data.ctype || data.campus ? "" : " hidden"}><span class="jn-l" data-ctl>${esc(CT_LABEL[data.ctype] || "Campus")}</span><input name="campus" value="${esc(data.campus || "")}" placeholder="${esc(CT_PH[data.ctype] || "Type to search…")}" autocomplete="off" required role="combobox" aria-expanded="false" aria-autocomplete="list"><span class="jn-ok" aria-hidden="true"></span><span class="jn-err" role="alert"></span><div class="jn-pick" role="listbox" hidden></div></label>
        <div class="jn-row">
          ${field("joinCode", "Campus code", 'autocapitalize="characters" maxlength="8" placeholder="From your class"' + (data._finish && data.joinCode ? " readonly" : ""))}
          ${field("grNo", "GR / roll number", 'maxlength="30" placeholder="e.g. 536"')}
        </div>
        <div class="jn-grwarn" hidden><p>This number is already registered at this campus.</p><label><input type="checkbox" name="grAck"${data.grAck ? " checked" : ""}> It's mine, send it anyway</label></div>
        <div class="jn-chips" data-name="syllabus" role="radiogroup" aria-label="Syllabus"><span class="jn-l">Syllabus</span><div class="jn-tiles jn-tiles--4">${["2058", "0493"].map(x => tile(x, data.syllabus === x, x === "2058" ? "O Level" : "IGCSE", x)).join("")}</div><span class="jn-err" role="alert"></span></div>
        <div class="jn-chips" data-name="session" role="radiogroup" aria-label="Exam session"><span class="jn-l">Exam session</span><div class="jn-tiles jn-tiles--3">${sessions().map(x => tile(x, data.session === x, x.split(" ")[0], x.split(" ")[1] || "")).join("")}</div><span class="jn-err" role="alert"></span></div>`,
      () => `${head("Step 4 of 5", "This month's fee slip", "A photo of this month's payment: the bank or app screenshot, or the fee card page.")}
        ${slipBox()}`,
      () => `${head("Step 5 of 5", "A quick selfie", "It keeps your portal yours and stays private. If your camera doesn't work, skip it.")}
        ${selfieBox()}`
    ];
    /* opened from a "Finish your registration" email: a short reminder of what's still needed */
    const fin = data._finish ? `<p class="jn-note jn-fin">${s === 0 ? `Welcome back${data.name ? ", " + esc(String(data.name).split(" ")[0]) : ""}. We've filled in what you sent before. ` : ""}${esc(data._finish)}</p>` : "";
    return `<button class="jn-back" type="button" data-to="${s ? "prev" : "choose"}">← Back</button>${stepper(s)}
      <form class="jn-form" novalidate data-form="existing">${steps[Math.min(s, 4)]().replace(/(<\/h3>(?:<p class="jn-sub">[^<]*<\/p>)?)/, "$1" + fin)}
        <div class="jn-foot2"><button class="jn-go" type="submit"><span>${s < 4 ? "Next: " + STEPS[s + 1] : "Send"}</span></button></div></form>`;
  }
  function renewForm() {
    return `<button class="jn-back" type="button" data-to="choose">← Back</button>${head("Renew a month", "Renew your portal", "Same ID and password. Only this device stays signed in.")}
      <form class="jn-form" novalidate data-form="renew">
        <div class="jn-row">
          ${field("studentId", "Student ID", 'autocapitalize="characters" placeholder="MFM-1042" required maxlength="12"')}
          ${field("phone", "Registered WhatsApp", 'type="tel" inputmode="tel" required')}
        </div>
        ${slipBox()}
        ${selfieBox()}
        <button class="jn-go" type="submit"><span>Send</span></button>
      </form>`;
  }
  /* registration received: a number to quote, what happens next, and where the login will arrive */
  const refBox = id => id ? `<div class="jn-ref"><span>Your registration number</span><b>#${esc(String(id))}</b><button class="jn-link" type="button" data-copyref="${esc(String(id))}">Copy</button></div>` : "";
  function doneScreen() {
    const lead = data._done === "new", renew = data._done === "renew", id = data._ref;
    const mail = `<b>${esc(data.email || "your email")}</b>`;
    const steps = lead ? [["We have your details", "Nothing else to fill in."], ["The team messages you", `On WhatsApp at <b>${esc(data.phone || "")}</b>.`], ["You join your class", "They help you with the campus, timings and fee."]]
      : renew ? [["We have your slip", "Nothing else to fill in."], ["We check it", "Usually within about an hour."], ["Your portal opens again", "This device signs in by itself."]]
      : [["We have your form", "Nothing else to fill in."], ["We check your slip and details", "Usually within about an hour."], ["Your login is emailed", `To ${mail}. On busy days it can arrive the next morning. Check Spam too.`], ["Your parent gets a login", "On email or WhatsApp, soon after yours."]];
    const wa = "https://wa.me/923332488819?text=" + encodeURIComponent(`Assalam o Alaikum, I registered on the website${id ? ". My registration number is #" + id : ""}. My name is ${data.name || ""}`);
    return `<div class="jn-done"><svg class="jn-tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg>
      <h3 class="jn-t">${renew ? "Renewal received" : "Registration received"}</h3>
      <p class="jn-sub">${data.name ? "Thank you, <b>" + esc(data.name.trim().split(/\s+/)[0]) + "</b>. " : ""}You're done, please don't send the form again.</p>
      ${refBox(id)}
      <ol class="jn-next">${steps.map(([a, b], i) => `<li class="${i ? "" : "ok"}"><i aria-hidden="true">${i ? i + 1 : "✓"}</i><span><b>${a}</b><small>${b}</small></span></li>`).join("")}</ol>
      ${lead ? "" : `<p class="jn-note">If anything needs fixing, we'll email you a link to send just that one thing.</p>`}
      <button class="jn-go" type="button" data-close><span>Done</span></button>
      <a class="jn-link jn-help" href="${wa}" target="_blank" rel="noopener">Need help? Message the team</a></div>`;
  }
  /* coming back to the form while a registration is still being checked: say so, so nobody sends it twice */
  function pendingStrip() {
    const c = (store.get("xa-claims") || []).filter(x => Date.now() - x.at < 3 * 864e5).sort((a, b) => b.at - a.at)[0];
    if (!c || signedIn()) return "";
    return `<div class="jn-pend" role="status"><b>We have your ${c.k === "renew" ? "renewal" : "registration"} #${esc(String(c.q))}</b><small>It's being checked. ${c.k === "renew" ? "Your portal opens again by itself." : "Your login will come by email."} No need to send it again.</small></div>`;
  }
  /* the next three exam sessions, e.g. in December 2026: May/June 2027, Oct/Nov 2027, May/June 2028 */
  function sessions() {
    const y = new Date().getFullYear(), m = new Date().getMonth();
    let k = m < 5 ? 0 : m < 10 ? 1 : 2;      // 0 = May/June this year, 1 = Oct/Nov this year, 2 = May/June next year
    return [0, 1, 2].map(i => { const n = k + i; return (n % 2 ? "Oct/Nov " : "May/June ") + (y + Math.floor(n / 2)); });
  }

  /* ---------------------------------------------------------------- the slip: shrink, then a quick automatic look */
  function slipBox() {
    const paysSir = /direct/i.test(String(data.campus || ""));
    return `<div class="jn-up" data-up="slip">${paysSir && window.RA_CONFIG && RA_CONFIG.payCard ? RA_CONFIG.payCard('') : ''}
      <p class="jn-guide"><b>Send this month's payment:</b> the bank or app screenshot, or the fee card page showing this month's entry. <u>Not the front cover.</u></p>
      <label class="jn-drop"><input type="file" accept="image/*,application/pdf" hidden><span class="jn-drop__ic">⇪</span><span class="jn-drop__t">Upload fee slip</span><small>Photo or PDF</small></label>
      <div class="jn-prev" hidden><img alt="Your fee slip"><span class="jn-prev__pdf" hidden>PDF</span><div class="jn-gate"></div><button type="button" class="jn-link jn-redo">Choose another</button></div>
      <span class="jn-err" role="alert"></span></div>`;
  }
  async function shrink(file, max, q) {
    if (/pdf/i.test(file.type)) return file;
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
      return await new Promise(res => c.toBlob(b => res(b || file), "image/jpeg", q));
    } catch (e) { return file; }
  }
  function wireSlip(box) {
    const input = $("input[type=file]", box), drop = $(".jn-drop", box), prev = $(".jn-prev", box), gate = $(".jn-gate", box), err = $(".jn-err", box);
    const show = f => { const pdf = /pdf/i.test(f.type); drop.hidden = true; prev.hidden = false; box.classList.add("has");
      $("img", prev).hidden = pdf; $(".jn-prev__pdf", prev).hidden = !pdf; if (!pdf) $("img", prev).src = URL.createObjectURL(f); };
    /* coming back to this step: the slip already added is still here */
    if (SLIP) { show(SLIP); const g = GATE && GATE.verdict && GATE.verdict !== "payment"; gate.className = "jn-gate " + (g ? "bad" : "ok"); gate.textContent = g ? GATE.why || "Upload the correct picture first." : "Your slip is added ✓"; }
    input.addEventListener("click", () => picking("slip")); input.addEventListener("cancel", () => picking(false));
    if (RESTARTED === "slip") { RESTARTED = false; err.textContent = "Your phone restarted the page while the photo was open. Take the photo with your camera app first, then tap here and choose it from your gallery."; }
    input.addEventListener("change", async () => {
      picking(false);
      const f = input.files && input.files[0]; if (!f) return;
      if (f.size > 15e6) { input.value = ""; err.textContent = "That file is too big. Take a photo instead."; return; }
      /* some phones hand over a photo that can't be read (still in the cloud, or deleted): say so at once */
      let raw = null; try { raw = await f.arrayBuffer(); } catch (e) {}
      const mime = f.type; input.value = "";
      if (!raw || !raw.byteLength) { err.textContent = "Your phone couldn't open that photo. Take a new photo of the slip, or a screenshot of it, and add that."; sfx("error"); return; }
      await addSlip(new Blob([raw], { type: mime }));
    });
    async function addSlip(f) {
      err.textContent = ""; show(f); const pdf = /pdf/i.test(f.type);
      gate.className = "jn-gate wait"; gate.textContent = "Checking the photo…";
      SLIP = await shrink(f, 1800, .82); keepSlip(SLIP);
      const small = pdf ? f : await shrink(f, 1100, .74);
      const mine = GATE = fetch(FN + "/slip-check?a=gate", { method: "POST", body: (() => { const d = new FormData(); d.append("photo", small, pdf ? "slip.pdf" : "slip.jpg"); return d; })() })
        .then(r => r.json()).catch(() => null)
        /* the quick look couldn't run (weak internet, unusual file): never blame the student's photo for it */
        .then(j => j && j.ok ? j : { ok: true, verdict: "payment", skipped: true });
      const v = await mine; if (mine !== GATE) return;
      GATE = v;
      if (!v || v.verdict === "payment") { gate.className = "jn-gate ok"; gate.textContent = v && v.skipped ? "Photo added" : "Looks like a payment ✓"; sfx("success"); }
      else {
        gate.className = "jn-gate bad"; sfx("error");
        gate.textContent = v.verdict === "cover" ? "That's the front cover. Send the page with this month's payment."
          : v.verdict === "blank" ? "The photo is too dark or blurry. Take it again." : (v.why || "That doesn't look like a payment. Upload the correct picture.");
      }
    }
    $(".jn-redo", box).addEventListener("click", () => { SLIP = null; GATE = null; keepSlip(null); box.classList.remove("has"); prev.hidden = true; drop.hidden = false; input.click(); });
  }

  /* ---------------------------------------------------------------- the selfie (optional since 24 Dec 2026)
     Three ways, so nobody is stuck on it: the camera inside the page; the phone's own camera app, for browsers and
     apps (Instagram, Facebook…) that don't give a page the camera; or skipping it. The team can ask for one later. */
  let stream = null, SKIPPED = false, camRun = 0;
  const touch = () => matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
  const keepSelf = t => { try { t ? sessionStorage.setItem("jn-self", t) : sessionStorage.removeItem("jn-self"); } catch (e) {} };
  function selfieBox(o) {
    const skip = !(o && o.skip === false);
    return `<div class="jn-up jn-self" data-up="selfie"><span class="jn-l">Selfie${skip ? " <em>Optional</em>" : ""}</span>
      <div class="jn-cam"><video playsinline muted autoplay hidden></video><img alt="Your selfie" hidden><span class="jn-cam__face" aria-hidden="true"></span></div>
      <p class="jn-cam__s" aria-live="polite" hidden></p>
      <div class="jn-cam__a"><button type="button" class="jn-cbtn on" data-cam="start">Take selfie</button><button type="button" class="jn-cbtn on" data-cam="snap" hidden>Capture</button><button type="button" class="jn-cbtn" data-cam="again" hidden>Take again</button></div>
      <div class="jn-cam__b"><label class="jn-cbtn" data-cam="app"${touch() ? "" : " hidden"}><input type="file" accept="image/*" capture="user" class="jn-file">Use my camera app</label>${skip ? `<button type="button" class="jn-cbtn jn-skip" data-cam="skip">Skip the selfie</button>` : ""}</div>
      <span class="jn-err" role="alert"></span></div>`;
  }
  function stopCam() { camRun++; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /* the front camera first, then any camera: some phones refuse the size or the "front" wish and answer nothing else */
  async function openCam() {
    const md = navigator.mediaDevices; if (!md || !md.getUserMedia) throw { name: "Unsupported" };
    let last;
    for (const video of [{ facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } }, { facingMode: "user" }, true]) {
      try { return await md.getUserMedia({ video, audio: false }); }
      catch (e) { last = e; if (/NotAllowed|Security|NotFound|PermissionDenied/.test(e.name || "")) break; await wait(350); }
    }
    throw last;
  }
  const square = (src, w, h, flip) => { const s = Math.min(w, h), c = document.createElement("canvas"); c.width = c.height = 480; const x = c.getContext("2d");
    if (flip) { x.translate(480, 0); x.scale(-1, 1); } x.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 480, 480);
    const d = x.getImageData(0, 0, 480, 480).data; let t = 0, n = 0; for (let i = 0; i < d.length; i += 404) { t += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; n++; }
    return { url: c.toDataURL("image/jpeg", .74), light: t / n }; };
  function wireSelfie(box) {
    const v = $("video", box), img = $("img", box), say = $(".jn-cam__s", box), err = $(".jn-err", box), b = k => $(`[data-cam=${k}]`, box), file = $(".jn-file", box);
    const tell = t => { say.textContent = t || ""; say.hidden = !t; };
    const canSkip = !!b("skip");
    const orSkip = canSkip ? (touch() ? " Use your camera app below, or skip this step." : " You can skip this step.") : touch() ? " Use your camera app below." : " Open the portal on your phone to take it.";
    function idle() { v.hidden = true; box.classList.remove("live", "busy", "dark"); b("snap").hidden = true; b("start").hidden = !!SELFIE; b("again").hidden = !SELFIE; b("start").disabled = false; }
    function done(url) { stopCam(); SELFIE = url.split(",")[1] || ""; SKIPPED = false; keepSelf(SELFIE); img.src = url; img.hidden = false; tell(""); err.textContent = ""; box.classList.remove("skipped"); box.classList.add("has", "flash");
      setTimeout(() => box.classList.remove("flash"), 500); idle(); if (canSkip) b("skip").hidden = true; sfx("success"); }
    if (SELFIE) { img.src = "data:image/jpeg;base64," + SELFIE; img.hidden = false; box.classList.add("has"); idle(); if (canSkip) b("skip").hidden = true; }
    else if (SKIPPED && canSkip) skipped();
    if (RESTARTED === "selfie") { RESTARTED = false; if (!SELFIE) tell("Your phone restarted the page while the camera was open. Try Take selfie" + (canSkip ? ", or skip this step." : ".")); }
    function skipped() { SKIPPED = true; box.classList.add("skipped"); tell("Selfie skipped. You can send your form now."); b("skip").hidden = true; err.textContent = ""; }
    function failed(e) {
      idle(); const n = (e && e.name) || "";
      tell((/NotAllowed|Security|PermissionDenied/.test(n) ? "The camera is blocked here." : /NotFound|DevicesNotFound/.test(n) ? "No camera was found on this device." : /NotReadable|TrackStart|Abort/.test(n) ? "Another app is using the camera. Close it and try again." : n === "Unsupported" ? "This app doesn't let a page use the camera." : "The camera didn't start.") + orSkip);
      if (touch()) { b("app").hidden = false; box.classList.add("useapp"); }
      sfx("error");
    }
    async function startCam() {
      stopCam(); const run = camRun; err.textContent = ""; box.classList.remove("skipped"); SKIPPED = false; if (canSkip) b("skip").hidden = false;
      box.classList.add("busy"); b("start").disabled = true; tell("Starting the camera. If your phone asks, tap Allow.");
      /* some in-app browsers never answer: after a few seconds the other ways are pointed out, and the button works again */
      const slow = setTimeout(() => { if (run === camRun && !stream) { tell("Still waiting for the camera." + orSkip); b("start").disabled = false; if (touch()) box.classList.add("useapp"); } }, 7000);
      let st = null;
      try {
        st = await openCam();
        if (run !== camRun || !box.isConnected) return st.getTracks().forEach(t => t.stop());
        stream = st; v.muted = true; v.srcObject = st; v.hidden = false; img.hidden = true; box.classList.remove("has");
        Promise.resolve(v.play()).catch(() => {});            /* autoplay rules differ; the picture itself is what counts */
        for (let i = 0; i < 50 && !v.videoWidth; i++) { await wait(100); if (i === 15) Promise.resolve(v.play()).catch(() => {}); }
        if (run !== camRun) return;
        if (!v.videoWidth) throw { name: "NoPicture" };
        box.classList.remove("busy", "useapp"); box.classList.add("live"); b("start").hidden = true; b("start").disabled = false; b("snap").hidden = false; b("again").hidden = true; tell("Hold still, then tap Capture.");
        st.getTracks().forEach(t => t.addEventListener("ended", () => { if (run === camRun && stream === st) { stopCam(); failed({ name: "Abort" }); } }));
      } catch (e) { if (run !== camRun) return; stopCam(); img.hidden = !SELFIE; if (SELFIE) box.classList.add("has"); failed(e); }
      finally { clearTimeout(slow); }
    }
    b("start").addEventListener("click", startCam);
    b("again").addEventListener("click", startCam);
    b("snap").addEventListener("click", () => {
      if (!v.videoWidth) return;
      const p = square(v, v.videoWidth, v.videoHeight, true);
      if (p.light < 16) { tell("That's too dark to see you. Face a light, or check nothing covers the camera."); box.classList.add("dark"); sfx("error"); return; }
      done(p.url);
    });
    if (canSkip) b("skip").addEventListener("click", () => { stopCam(); idle(); skipped(); sfx("pop"); });
    /* the phone's own camera app */
    file.addEventListener("click", () => { stopCam(); idle(); picking("selfie"); }); file.addEventListener("cancel", () => picking(false));
    file.addEventListener("change", async () => {
      picking(false); const f = file.files && file.files[0]; if (!f) return;
      tell("Adding your photo…");
      try {
        const u = window.URL.createObjectURL(new Blob([await f.arrayBuffer()], { type: f.type || "image/jpeg" })); file.value = "";
        const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
        const p = square(im, im.naturalWidth, im.naturalHeight, false); window.URL.revokeObjectURL(u);
        if (p.light < 16) { tell("That photo is too dark to see you. Take it again facing a light" + (canSkip ? ", or skip this step." : ".")); sfx("error"); return; }
        done(p.url);
      } catch (e) { file.value = ""; tell("That photo couldn't be opened. Take it again" + (canSkip ? ", or skip this step." : ".")); sfx("error"); }
    });
  }

  /* ---------------------------------------------------------------- the campus picker (search as you type) */
  /* step 2 starts with one bar cut in three: school, coaching or online. A piece opens the list of just those campuses */
  const IC = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const CTYPES = [
    ["school", "School", IC('<path d="M3 10 12 5l9 5-9 5-9-5z"/><path d="M7 12.5V17c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5v-4.5"/>')],
    ["coaching", "Coaching", IC('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M7 9h6M7 12h4"/>')],
    ["online", "Online", IC('<rect x="3" y="5" width="18" height="11" rx="2"/><path d="M2 19h20"/><circle cx="12" cy="10.5" r="2.2"/>')]
  ];
  const CT_LABEL = { school: "Your school", coaching: "Your coaching campus", online: "Your online class" };
  const CT_PH = { school: "Type or pick your school", coaching: "Type or pick your campus", online: "Type or pick your online class" };
  const typeOf = kind => kind === "school" ? "school" : kind === "evening" ? "coaching" : "online";
  async function campuses() {
    if (CAMPUSES) return CAMPUSES;
    try { const c = JSON.parse(sessionStorage.getItem("xa-camp2") || "null"); if (c && Date.now() - c.at < 36e5) return (CAMPUSES = c.list); } catch (e) {}
    const r = await rpc("signup_campuses", {});
    CAMPUSES = Array.isArray(r) ? r : [];
    try { sessionStorage.setItem("xa-camp2", JSON.stringify({ at: Date.now(), list: CAMPUSES })); } catch (e) {}
    return CAMPUSES;
  }
  const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const campusOf = name => (CAMPUSES || []).find(c => norm(c.name) === norm(name) || (c.aliases || []).some(a => norm(a) === norm(name)));
  function wirePicker(input) {
    const list = input.parentElement.querySelector(".jn-pick"); let items = [], at = -1;
    const codeBox = $("[name=joinCode]", host).closest(".jn-f");
    const grBox = $("[name=grNo]", host).closest(".jn-f");
    /* the campus code shows for schools, coaching and online partners; the GR number only at the campuses that give one */
    const showCode = () => { const c = campusOf(input.value); codeBox.hidden = !(c && c.code); grBox.hidden = !(c && c.gr); if (grBox.hidden) { const w = $(".jn-grwarn", host); if (w) w.hidden = true; } };
    async function show() {
      const all = await campuses(), q = norm(input.value);
      const hay = c => norm(c.name + " " + (c.aliases || []).join(" ") + " " + (c.area || ""));
      items = all.filter(c => (!data.ctype || typeOf(c.kind) === data.ctype) && (!q || hay(c).includes(q) || q.split(" ").every(w => hay(c).split(" ").some(x => x.startsWith(w))))).slice(0, 14);
      at = -1;
      list.innerHTML = items.length ? items.map((c, i) => `<button type="button" role="option" class="jn-opt" data-i="${i}"><b>${esc(c.name)}</b><small>${esc([{ school: "School", evening: "Coaching", online: "Online", direct: "Online" }[c.kind], c.area].filter(Boolean).join(" · "))}</small></button>`).join("")
        : `<p class="jn-small">No campus found. Check the spelling, or pick "Online, directly with Sir Fazil".</p>`;
      list.hidden = false; input.setAttribute("aria-expanded", "true"); input.closest(".jn-f").classList.add("open");
    }
    const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.closest(".jn-f").classList.remove("open"); };
    const pick = i => { const c = items[i]; if (!c) return; input.value = c.name; data.campus = c.name; close(); input.blur(); autoCode(c); showCode(); valid(input); saveDraft(); };
    /* a finish link knows the code for their campus (or every TPC branch): it fills itself in */
    function autoCode(c) {
      if (!FIN_CODES) return;
      const ci = $("[name=joinCode]", host), names = [c.name].concat(c.aliases || []).map(norm);
      const hit = FIN_CODES.find(x => (x.names || []).some(a => names.includes(norm(a))));
      if (hit) { ci.value = hit.code; ci.readOnly = true; data.joinCode = hit.code; valid(ci); }
      else if (ci.readOnly) { ci.value = ""; ci.readOnly = false; data.joinCode = ""; }
    }
    input.addEventListener("focus", show); input.addEventListener("input", () => { show(); showCode(); });
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = Math.max(0, Math.min(items.length - 1, at + (e.key === "ArrowDown" ? 1 : -1))); $$(".jn-opt", list).forEach((b, i) => b.classList.toggle("on", i === at)); }
      if (e.key === "Enter" && !list.hidden && items.length) { e.preventDefault(); pick(at < 0 ? 0 : at); }
    });
    list.addEventListener("pointerdown", e => e.preventDefault());   // keep the field focused while the list is tapped
    list.addEventListener("click", e => { const b = e.target.closest(".jn-opt"); if (b) pick(+b.dataset.i); });
    input.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== input && !segOpen) close(); }, 180));
    /* the three-piece bar: a piece shows the campus field and opens the list of that kind */
    const seg = $(".jn-seg", host), campBox = input.closest(".jn-f");
    let segOpen = false;
    const setType = (k, openList) => {
      data.ctype = k;
      $$(".jn-seg__b", seg).forEach(b => { const on = b.dataset.ct === k; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
      $("[data-ctl]", campBox).textContent = CT_LABEL[k] || "Campus"; input.placeholder = CT_PH[k] || "Type to search…";
      const cur = campusOf(input.value);
      if (input.value && (!cur || typeOf(cur.kind) !== k)) { input.value = ""; data.campus = ""; campBox.classList.remove("good", "bad"); showCode(); }
      campBox.hidden = false; saveDraft();
      if (!openList) return;
      input.value = input.value || ""; 
      if (matchMedia("(pointer:coarse)").matches) { segOpen = true; show(); setTimeout(() => { segOpen = false; }, 400); }   // phones: list without the keyboard
      else { input.focus(); show(); }
      campBox.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };
    if (seg) seg.addEventListener("click", e => { const b = e.target.closest(".jn-seg__b"); if (b) { sfx("pop"); setType(b.dataset.ct, true); } });
    document.addEventListener("pointerdown", e => { if (!list.hidden && !campBox.contains(e.target) && !(seg && seg.contains(e.target))) close(); });
    campuses().then(all => {
      showCode();
      $$("[data-ctn]", host).forEach(sm => { const n = all.filter(c => typeOf(c.kind) === sm.dataset.ctn).length; sm.textContent = n ? `${n} ${sm.dataset.ctn === "school" ? (n === 1 ? "school" : "schools") : sm.dataset.ctn === "coaching" ? (n === 1 ? "campus" : "campuses") : (n === 1 ? "class" : "classes")}` : ""; });
      const cur = campusOf(input.value);                       // a draft, a join link or a finish link already has a campus
      if (cur && !data.ctype) setType(typeOf(cur.kind), false);
    });
  }

  /* ---------------------------------------------------------------- checks, one field at a time */
  const RULE = {
    name: v => v.trim().length >= 2 || "Enter the full name.",
    phone: v => isPhone(v) || "Enter a WhatsApp number like 0300 1234567.",
    parentPhone: v => !isPhone(v) ? "Enter the parent's WhatsApp number." : last10(v) === last10(data.phone || "") ? "The parent's number must be different from the student's." : true,
    email: v => isEmail(v) || "Enter an email like you@gmail.com.",
    parentEmail: v => !v.trim() || isEmail(v) || "Check the parent's email, or leave it empty.",
    campus: v => !!campusOf(v) || "Pick your campus from the list.",
    joinCode: v => { const c = campusOf(data.campus); return !(c && c.code) || /^[A-Z0-9]{4,8}$/i.test(v.trim()) || "Enter the campus code your class was given."; },
    grNo: v => { const c = campusOf(data.campus); return !(c && c.gr) || v.trim().length >= 1 || "Enter your GR or roll number."; },
    studentId: v => /^(mfm-?)?\d{1,6}$/i.test(v.trim()) || "Your ID looks like MFM-12."
  };
  function valid(f) {
    const r = RULE[f.name] ? RULE[f.name](f.value) : true;
    const box = f.closest(".jn-f"); if (!box) return r === true;
    box.classList.toggle("bad", r !== true); box.classList.toggle("good", r === true && !!f.value.trim());
    $(".jn-err", box).textContent = r === true ? "" : r;
    return r === true;
  }
  function wire() {
    $$("[data-door]", host).forEach(b => b.addEventListener("click", () => { sfx("pop"); go(b.dataset.door, 0); }));
    $$("[data-to]", host).forEach(b => b.addEventListener("click", () => {
      if (b.dataset.to === "choose") { store.set(DRAFT, null); go(null, 0, "back"); } else go(view.door, view.step - 1, "back");
    }));
    $$("[data-copyref]", host).forEach(b => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText("#" + b.dataset.copyref); b.textContent = "Copied"; } catch (e) { b.textContent = "Take a screenshot"; } }));
    $$("[data-close]", host).forEach(b => b.addEventListener("click", () => overlay ? close() : start(null)));
    $$(".jn-form input", host).forEach(f => {
      if (f.type === "file") return;
      f.addEventListener("input", () => { data[f.name] = f.type === "checkbox" ? f.checked : f.value; saveDraft(); if (f.closest(".jn-f.bad")) valid(f); });
      f.addEventListener("blur", () => { if (f.value) valid(f); });
    });
    $$(".jn-f input[type=email]", host).forEach(f => {
      const hint = f.parentElement.querySelector(".jn-hint"); if (!hint) return;
      const upd = () => { const h = emailHint(f.value); hint.hidden = !h; if (h) hint.textContent = "Did you mean " + h + "?"; };
      f.addEventListener("input", upd); f.addEventListener("blur", upd);
      hint.addEventListener("click", () => { f.value = emailHint(f.value) || f.value; data[f.name] = f.value; hint.hidden = true; valid(f); saveDraft(); });
    });
    $$(".jn-chips", host).forEach(g => g.addEventListener("click", e => {
      const c = e.target.closest(".jn-chip"); if (!c) return;
      $$(".jn-chip", g).forEach(x => { x.classList.toggle("on", x === c); x.setAttribute("aria-checked", x === c); }); data[g.dataset.name] = c.dataset.v; $(".jn-err", g).textContent = ""; saveDraft(); sfx("pop");
    }));
    const cin = $("input[name=campus]", host); if (cin) wirePicker(cin);
    const want = $("select[name=wantCampus]", host);
    if (want) campuses().then(all => {
      const list = (all || []).filter(c => c && c.name && c.kind !== "crash");
      want.insertAdjacentHTML("beforeend", list.map(c => `<option${data.wantCampus === c.name ? " selected" : ""}>${esc(c.name)}</option>`).join(""));
      const area = $("input[name=area]", host), near = $(".jn-near", host);
      const suggest = () => {
        const a = norm(area.value || ""); data._suggest = "";
        if (a.length < 3) { near.hidden = true; return; }
        const hit = list.find(c => c.area && (norm(c.area).includes(a) || a.includes(norm(c.area)))) || list.find(c => norm(c.name).includes(a));
        data._suggest = hit ? hit.name : "";
        near.hidden = !hit || !!want.value; if (hit) near.textContent = "Nearest to you: " + hit.name;
      };
      area.addEventListener("input", suggest); want.addEventListener("change", () => { data.wantCampus = want.value; saveDraft(); suggest(); }); suggest();
    });
    const wo = $("input[name=wantOnline]", host); if (wo) wo.addEventListener("change", () => { data.wantOnline = wo.checked; saveDraft(); });
    const gr = $("input[name=grNo]", host);
    if (gr) gr.addEventListener("blur", async () => {
      const w = $(".jn-grwarn", host); if (!gr.value.trim() || !campusOf(data.campus)) return;
      const r = window.XA && XA.grCheck ? await XA.grCheck(data.campus, gr.value) : await rpc("gr_check", { p_campus: data.campus, p_gr: gr.value });
      w.hidden = !(r && (r.taken || r === true));
    });
    $$("[data-up=slip]", host).forEach(wireSlip);
    $$("[data-up=selfie]", host).forEach(wireSelfie);
    const form = $(".jn-form", host); if (form) form.addEventListener("submit", e => { e.preventDefault(); submit(form); });
  }

  /* ---------------------------------------------------------------- sending */
  const WHY = {
    phone: "Check the WhatsApp number.", name: "Enter the full name.", email: "Enter a working email.", parent_phone: "Enter the parent's WhatsApp number.",
    same_phone: "The parent's number must be different from the student's.",
    phone_taken: "This WhatsApp number already has a student account. Sign in with your student ID instead, or message Sir's team on WhatsApp.", join_code: "That campus code isn't right. Ask your class teacher for it.",
    join_code_needed: "Enter your campus code.", gr_no: "Enter your GR or roll number.", selfie: "Take the selfie again.", campus: "Pick your campus from the list.",
    too_many: "Too many tries for now. Wait a few minutes and send again.", device_day: "This device has sent 50 sign-ups today. Try again tomorrow.",
    busy: "We're very busy right now. Send again in a few minutes.", no_match: "We couldn't find a student with that ID and number.",
    no_match_id: "We couldn't find a student with that ID and number.", pick: "Add your student ID too.", file_type: "Send a photo or a PDF of the slip.",
    too_big: "That file is too big. Take a photo instead.", gate: "Upload the correct picture first: this month's payment, not the cover.", storage: "The upload didn't finish. Check your internet and send again."
  };
  function fail(form, reason) {
    const btn = $(".jn-go", form); btn.classList.remove("busy"); btn.disabled = false; btn.style.removeProperty("--p"); $("span", btn).textContent = "Send"; sfx("error");
    const box = document.createElement("p"); box.className = "jn-fail"; box.textContent = WHY[reason] || "It didn't send. Check your internet and try again.";
    $$(".jn-fail", form).forEach(x => x.remove()); btn.before(box);
    const back = s => setTimeout(() => { go(view.door, s, "back"); toast(box.textContent); }, 900);
    if (view.door === "new" && view.step === 3) {
      if (/parent_phone|same_phone/.test(reason || "")) back(1);
      else if (/phone|email|name/.test(reason || "")) back(0);
    }
    if (view.door === "existing" && view.step === 4) {
      if (/join_code|gr_no|campus/.test(reason || "")) back(2);
      else if (/parent_phone|same_phone/.test(reason || "")) back(1);
      else if (/phone|email|name/.test(reason || "")) back(0);
    }
  }
  async function submit(form) {
    const kind = form.dataset.form;
    let ok = true;
    $$("input", form).forEach(f => { if (f.type === "file" || f.type === "checkbox") return; data[f.name] = f.value; if (!valid(f)) ok = false; });
    $$(".jn-chips", form).forEach(g => { if (!data[g.dataset.name]) { $(".jn-err", g).textContent = "Pick one."; ok = false; } });
    const wantSlip = !!$("[data-up=slip]", form), wantSelfie = !!$("[data-up=selfie]", form);
    if (wantSlip && !SLIP) { $(".jn-err", $("[data-up=slip]", form)).textContent = "Upload this month's fee slip."; ok = false; }
    if (wantSlip && SLIP && GATE && GATE.verdict && GATE.verdict !== "payment") { $(".jn-err", $("[data-up=slip]", form)).textContent = "Upload the correct picture first."; ok = false; }
    if (wantSelfie && !SELFIE && !SKIPPED) { $(".jn-err", $("[data-up=selfie]", form)).textContent = "Take a selfie, or tap Skip the selfie."; ok = false; }
    const warn = $(".jn-grwarn", form);
    if (warn && !warn.hidden && !$("[name=grAck]", form).checked) { ok = false; warn.classList.add("shake"); setTimeout(() => warn.classList.remove("shake"), 500); }
    if (!ok) { sfx("error"); form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake"); const b = $(".bad, .jn-err:not(:empty)", form); if (b) b.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); return; }
    /* the campus code is checked here, on its own step, not after the slip and the selfie */
    const codeF = $("[name=joinCode]", form);
    if (kind === "existing" && codeF && (campusOf(data.campus) || {}).code) {
      const nb = $(".jn-go", form), sp = $("span", nb), was = sp.textContent; nb.disabled = true; sp.textContent = "Checking the code…";
      const c = await Promise.race([rpc("campus_code_check", { p_campus: data.campus, p_code: codeF.value }).catch(() => null), new Promise(z => setTimeout(z, 6000))]);
      nb.disabled = false; sp.textContent = was; if (!form.isConnected) return;
      if (c && c.ok === false) { const b = codeF.closest(".jn-f"); b.classList.remove("good"); b.classList.add("bad");
        $(".jn-err", b).textContent = c.reason === "too_many" ? WHY.too_many : `That's not the code for ${data.campus}. Check the campus and the code your teacher sent.`;
        sfx("error"); b.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); return; }
    }
    if (kind === "existing" && view.step < 4) { sfx("pop"); go("existing", view.step + 1); return; }
    if (kind === "new" && view.step < 3) { sfx("pop"); go("new", view.step + 1); return; }

    const go_ = $(".jn-go", form); go_.classList.add("busy"); go_.disabled = true; $(".jn-go span", form).textContent = "Sending…";
    /* a quick automatic look still running: wait a moment for it (never more than a few seconds) */
    if (wantSlip && GATE && typeof GATE.then === "function") await Promise.race([GATE, new Promise(r => setTimeout(r, 4000))]);
    if (wantSlip && GATE && GATE.verdict && GATE.verdict !== "payment") { $(".jn-go span", form).textContent = "Send"; return fail(form, "gate"); }

    if (kind === "new") {
      const near = data.wantCampus || data._suggest || "";
    const r = await rpc("submit_query", { p: { kind: "lead", name: data.name, phone: data.phone, parent_phone: data.parentPhone, email: data.email.trim(), selfie: SELFIE, device: DEVICE,
      campus: near, note: [data.area ? "Area: " + data.area : "", near ? "Wants to join: " + near + (data.wantCampus ? "" : " (suggested)") : "", data.wantOnline ? "Also wants the online recorded course" : ""].filter(Boolean).join(" · ") } });
      if (!r || !r.ok) { $(".jn-go span", form).textContent = "Send"; return fail(form, r && r.reason); }
      data._done = "new"; data._ref = r.id; store.set(DRAFT, null); SELFIE = ""; SKIPPED = false; keepSelf(""); finish(); return;
    }
    const secret = rand(24), claim = await sha(secret);
    const fd = new FormData();
    if (kind === "existing") {
      Object.entries({ name: data.name, phone: data.phone, parentPhone: data.parentPhone, email: data.email.trim(), parentEmail: (data.parentEmail || "").trim(),
        centre: data.campus, joinCode: (data.joinCode || "").trim().toUpperCase(), grNo: (campusOf(data.campus) || {}).gr ? data.grNo : "", grKind: "gr", grAck: data.grAck ? "true" : "", parentName: (data.parentName || "").trim(),
        syllabus: data.syllabus, session: data.session, selfie: SELFIE, purpose: "reregister" }).forEach(([k, v]) => fd.append(k, v || ""));
    } else {
      Object.entries({ studentId: data.studentId.trim().toUpperCase().replace(/^(MFM-?)?/, "MFM-"), phone: data.phone, selfie: SELFIE, purpose: "renew", renewDevice: DEVICE }).forEach(([k, v]) => fd.append(k, v || ""));
    }
    fd.append("device", DEVICE); fd.append("claim", claim);
    fd.append("proof", SLIP, /pdf/i.test(SLIP.type) ? "slip.pdf" : "slip.jpg");
    const r = await new Promise(res => {
      const x = new XMLHttpRequest(); x.open("POST", FN + "/fee-slip");
      x.upload.onprogress = e => { if (e.lengthComputable) go_.style.setProperty("--p", Math.round(e.loaded / e.total * 100) + "%"); };
      x.onload = () => { try { res(JSON.parse(x.responseText)); } catch (e) { res(null); } };
      x.onerror = () => res(null); x.send(fd);
    });
    if (!r || !r.ok) { $(".jn-go span", form).textContent = "Send"; go_.style.removeProperty("--p"); return fail(form, r && r.reason); }
    const claims = (store.get("xa-claims") || []).filter(c => Date.now() - c.at < 7 * 864e5);
    claims.push({ q: r.id, s: secret, at: Date.now(), k: kind });
    store.set("xa-claims", claims);
    data._done = kind; data._ref = r.id; store.set(DRAFT, null); SELFIE = ""; SKIPPED = false; keepSelf(""); SLIP = null; GATE = null; keepSlip(null); finish();
  }
  function finish() { trail.length = 0; if (B()) B().drop("jn:"); sfx("success"); view = { door: "done", step: 0 }; render("fwd"); }

  /* ---------------------------------------------------------------- the registering device signs in by itself */
  let polls = 0;
  async function claimCheck() {
    let claims = (store.get("xa-claims") || []).filter(c => Date.now() - c.at < 7 * 864e5);
    store.set("xa-claims", claims.length ? claims : null);
    if (!claims.length || signedIn()) return;
    /* a shared phone (several students registered here) never signs anyone in by itself */
    const regs = claims.filter(c => c.k === "existing");
    const mine = claims.filter(c => c.k === "renew").concat(regs.length === 1 ? regs : []).sort((a, b) => b.at - a.at)[0];
    if (!mine) return;
    const r = await fetch(FN + "/slip-check?a=claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: mine.q, secret: mine.s }) })
      .then(x => x.json()).catch(() => null);
    if (!r) return;
    const drop = () => store.set("xa-claims", claims.filter(c => c !== mine));
    if (r.ready && r.token_hash) {
      drop();
      try { sessionStorage.setItem("xa-claim-token", r.token_hash); } catch (e) {}
      if (/^\/portal/.test(location.pathname) && window.XA_PORTAL_CLAIM) return XA_PORTAL_CLAIM();
      toast(`Your login ${r.login_id ? "(" + r.login_id + ") " : ""}is ready. Opening your portal…`, 1);
      setTimeout(() => { location.href = "/portal"; }, 1600);
      return;
    }
    if (r.state === "back") { drop(); toast("Your fee slip needs another look" + (r.note ? ": " + r.note : ". Our team will message you on WhatsApp."), 1); return; }
    if (["done", "shared", "unknown"].includes(r.state)) { drop(); return; }
    if (++polls < 30) setTimeout(claimCheck, 3 * 60e3);
  }

  /* ---------------------------------------------------------------- small toast */
  function toast(msg, long) {
    if (window.XA && XA.toast) return XA.toast(msg);
    const t = document.createElement("div"); t.className = "jn-toast"; t.textContent = msg; document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add("on"));
    setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 400); }, long ? 6000 : 3000);
  }

  /* ---------------------------------------------------------------- "Finish your registration" links
     The email link /?finish=<token>#register: the form opens filled in with what the person sent before,
     at the first step that still needs something. When it's sent, the old form closes by itself. */
  async function finishLink(token) {
    try { const u = new URL(location.href); u.searchParams.delete("finish"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {}
    const [d] = await Promise.all([rpc("query_resume", { p_token: token }), campuses()]);
    if (!d || !d.ok) {
      toast(d && d.reason === "done" ? "This registration is already finished. Sign in with the login from your email." : "This link has expired or was already used. Fill in the form below.", 1);
      return false;
    }
    FIN_CODES = Array.isArray(d.codes) ? d.codes : [];
    const syl = (String(d.syllabus || "").match(/2058|0493/) || [])[0] || "";
    const own = d.campus ? campusOf(d.campus) : null;
    const code = own ? ((FIN_CODES.find(x => (x.names || []).some(a => norm(a) === norm(own.name))) || {}).code || "") : "";
    data = { name: d.name || "", phone: d.phone || "", parentPhone: d.parent_phone || "", email: d.email || "", parentEmail: d.parent_email || "",
      campus: own ? own.name : "", joinCode: code, grNo: d.gr_no || "", syllabus: syl, session: sessions().includes(d.session) ? d.session : "" };
    const need = [];
    if (!own) need.push(d.pick ? "your TPC branch" : "your campus");
    if (!data.parentPhone) need.push("a parent's WhatsApp");
    if (!data.grNo && own && own.gr) need.push("your GR number");
    need.push("this month's fee slip");
    data._finish = "Just add " + (need.length > 1 ? need.slice(0, -1).join(", ") + " and " : "") + need[need.length - 1] + ".";
    const ok = k => RULE[k] ? RULE[k](String(data[k] || "")) === true : !!data[k];
    const step = !["name", "phone", "parentPhone", "email"].every(ok) ? 0 : !(["campus", "grNo", "joinCode"].every(ok) && data.syllabus && data.session) ? 1 : 2;
    view = { door: "existing", step }; saveDraft();
    return true;
  }

  /* ---------------------------------------------------------------- start */
  /* the portal's renewal sheet (fee.js) uses the same selfie and quick photo check */
  const quickCheck = async file => {
    const pdf = /pdf/i.test(file.type), small = pdf ? file : await shrink(file, 1100, .74);
    const d = new FormData(); d.append("photo", small, pdf ? "slip.pdf" : "slip.jpg");
    return fetch(FN + "/slip-check?a=gate", { method: "POST", body: d }).then(r => r.json()).catch(() => ({ ok: true, verdict: "payment", skipped: true }));
  };
  window.XA_JOIN = { open, close, device: DEVICE, shrink, quickCheck,
    selfie: { html: selfieBox, wire: wireSelfie, get: () => SELFIE, ready: () => !!SELFIE || SKIPPED, reset: () => { SELFIE = ""; SKIPPED = false; keepSelf(""); stopCam(); }, stop: stopCam } };
  topBar(); bellEverywhere();
  /* every "Register" link opens the panel (the home page's section embeds it instead) */
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-join], a[href='/#register'], a[href='#register']"); if (!a) return;
    const inline = document.getElementById("joinInline");
    const next = f => requestAnimationFrame(() => setTimeout(f, 0));   /* the tap paints first */
    e.preventDefault();
    if (inline) return next(() => scrollTo({ top: scrollY + inline.getBoundingClientRect().top - 96, behavior: reduce ? "auto" : "smooth" }));
    next(() => open(a.dataset.door || null));
  });
  /* the home page: the panel lives in the #register section */
  bringBack();
  const inline = document.getElementById("joinInline");
  if (inline) {
    host = inline; overlay = null;
    const p = new URLSearchParams(location.search), join = p.get("join"), code = p.get("code"), fin = (p.get("finish") || "").replace(/[^A-Za-z0-9]/g, "");
    if (fin) {
      view = { door: null, step: 0 }; render("fade");
      finishLink(fin).then(ok => {
        if (!ok) return start(null);
        render("fade");
        setTimeout(() => scrollTo({ top: scrollY + inline.getBoundingClientRect().top - 96, behavior: reduce ? "auto" : "smooth" }), 80);
      });
    }
    else if (join) { data = { campus: join, joinCode: code || "" }; view = { door: "existing", step: 0 }; render("fade"); }
    else start(null);
  } else {
    const p = new URLSearchParams(location.search), fin = (p.get("finish") || "").replace(/[^A-Za-z0-9]/g, "");
    if (fin) location.replace("/?finish=" + fin + "#register");
    else if (RESTARTED && loadDraft()) open(null);
    else if (p.get("join")) open("existing", { prefill: { campus: p.get("join"), joinCode: p.get("code") || "" } });
  }
  if (document.readyState === "complete") setTimeout(claimCheck, 1200); else addEventListener("load", () => setTimeout(claimCheck, 1200));
})();
