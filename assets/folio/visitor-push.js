/* =====================================================================================
   Alerts for website visitors (Dec 2026). Anyone who isn't signed in can allow alerts once: a crash course
   reminder the day before it starts, workshops, and Sir Fazil's news. Asked politely with our own card (on the
   first visit and later ones, never more than once every 3 days), then the browser's own question. The phone is
   saved with visitor_push_save; Sir sends from the admin panel. Signed-in students use their portal bell.
   ===================================================================================== */
(function () {
  if (window.MFM_ALERTS) return;
  var DB = "https://xgrqzlfmnkdosbaahkvn.supabase.co", KEY = "sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX";
  var ok = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && (location.protocol === "https:" || location.hostname === "localhost");
  var get = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var signedIn = function () { try { return !!localStorage.getItem(window.XA_DB_KEY || "mfm-auth"); } catch (e) { return false; } };
  var rpc = function (fn, body) { return fetch(DB + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  var b64 = function (s) { return Uint8Array.from(atob((s + "===".slice((s.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/")), function (c) { return c.charCodeAt(0); }); };
  var card = null;

  function css() {
    if (document.getElementById("vp-css")) return;
    var st = document.createElement("style"); st.id = "vp-css";
    st.textContent = ""
      + ".vp{position:fixed;right:18px;bottom:110px;z-index:115;width:min(380px,calc(100% - 24px));box-sizing:border-box;padding:18px 18px 16px;border-radius:22px;color:#F6F3EA;"
      + "background:radial-gradient(120% 140% at 100% 0%,rgba(217,190,124,.28),transparent 55%),linear-gradient(160deg,#1C4A35 0%,#12301F 70%,#0E2418 100%);"
      + "border:1px solid rgba(217,190,124,.45);box-shadow:0 30px 60px -24px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.08);"
      + "transform:translateY(24px) scale(.98);opacity:0;transition:transform .55s cubic-bezier(.16,1,.3,1),opacity .4s;font-family:'Archivo',ui-sans-serif,system-ui,sans-serif}"
      + ".vp.on{transform:none;opacity:1}"
      + ".vp::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.09) 45%,transparent 60%);background-size:250% 100%;animation:vpShine 5s ease-in-out infinite}"
      + "@keyframes vpShine{0%,60%{background-position:120% 0}100%{background-position:-120% 0}}"
      + ".vp-top{display:flex;gap:14px;align-items:flex-start}"
      + ".vp-bell{flex:none;width:50px;height:50px;border-radius:16px;display:grid;place-items:center;background:linear-gradient(145deg,#E7CB86,#B9902F);color:#14261B;box-shadow:0 10px 22px -10px rgba(217,190,124,.9)}"
      + ".vp-bell svg{width:24px;height:24px;transform-origin:50% 10%;animation:vpRing 3.2s ease-in-out 1s infinite}"
      + "@keyframes vpRing{0%,70%,100%{transform:rotate(0)}74%{transform:rotate(14deg)}78%{transform:rotate(-12deg)}82%{transform:rotate(8deg)}86%{transform:rotate(-5deg)}90%{transform:rotate(0)}}"
      + ".vp small{display:block;font:800 .62rem/1 'Archivo Wide','Archivo',ui-sans-serif,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#D9BE7C}"
      + ".vp h4{margin:6px 0 4px;font:900 1rem/1.15 'Archivo Wide','Archivo',ui-sans-serif,system-ui,sans-serif;letter-spacing:.01em;text-transform:uppercase;color:#fff}"
      + ".vp p{margin:0;font-size:.86rem;line-height:1.5;color:rgba(246,243,234,.78)}"
      + ".vp-chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 14px}"
      + ".vp-chips span{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);font-size:.74rem;color:#F6F3EA}"
      + ".vp-chips i{width:6px;height:6px;border-radius:50%;background:#D9BE7C;font-style:normal}"
      + ".vp-b{display:flex;gap:10px;align-items:center}"
      + ".vp-go{flex:1;border:0;cursor:pointer;padding:13px 16px;border-radius:14px;background:linear-gradient(180deg,#E7CB86,#C9A24A);color:#14261B;font:900 .74rem/1 'Archivo Wide','Archivo',ui-sans-serif,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;box-shadow:0 12px 24px -12px rgba(217,190,124,.9)}"
      + ".vp-go:hover{filter:brightness(1.05)}"
      + ".vp-no{border:0;background:none;color:rgba(246,243,234,.7);cursor:pointer;font:600 .84rem/1 inherit;padding:12px 6px}"
      + ".vp-x{position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:10px;border:0;background:rgba(255,255,255,.07);color:#F6F3EA;cursor:pointer;font-size:1.05rem;line-height:1}"
      + ".vp-done{display:flex;gap:12px;align-items:center}"
      + ".vp-tick{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#D9BE7C;color:#14261B;font-weight:900;animation:vpPop .5s cubic-bezier(.16,1,.3,1)}"
      + "@keyframes vpPop{0%{transform:scale(.4)}100%{transform:scale(1)}}"
      + "@media (max-width:560px){.vp{right:12px;left:12px;width:auto;bottom:96px}}"
      + "@media (prefers-reduced-motion:reduce){.vp::before,.vp-bell svg{animation:none}}";
    document.head.appendChild(st);
  }
  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';

  function show(force) {
    if (card || signedIn() || !ok || Notification.permission !== "default") return;
    var later = get("mfm-alerts-later"); if (!force && later && Date.now() - later < 3 * 864e5) return;
    css();
    card = document.createElement("div"); card.className = "vp"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Crash course alerts");
    card.innerHTML = '<button class="vp-x" type="button" aria-label="Close">×</button><div class="vp-top"><span class="vp-bell">' + BELL + '</span><div><small>Free alerts</small>'
      + '<h4>Never miss a crash course</h4><p>A reminder the day before Sir Fazil’s crash courses and workshops start, plus free notes and results news. Nothing else.</p></div></div>'
      + '<div class="vp-chips"><span><i></i>Crash courses</span><span><i></i>Workshops</span><span><i></i>Free notes</span></div>'
      + '<div class="vp-b"><button class="vp-go" type="button">Turn on alerts</button><button class="vp-no" type="button">Not now</button></div>';
    document.body.appendChild(card);
    requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add("on"); }); });
    var later = function () { set("mfm-alerts-later", Date.now()); hide(); };
    card.querySelector(".vp-x").addEventListener("click", later);
    card.querySelector(".vp-no").addEventListener("click", later);
    card.querySelector(".vp-go").addEventListener("click", function () { allow(true); });
  }
  function hide() { if (!card) return; var c = card; card = null; c.classList.remove("on"); setTimeout(function () { c.remove(); }, 450); }
  function thanks() {
    if (!card) return;
    card.innerHTML = '<div class="vp-done"><span class="vp-tick">✓</span><div><small>You’re in</small><h4>Alerts are on</h4><p>We’ll tell you the day before the next crash course. Turn them off any time in your browser.</p></div></div>';
    setTimeout(hide, 4200);
  }
  function reg() { return navigator.serviceWorker.getRegistration().then(function (r) { return r || navigator.serviceWorker.register("/sw.js"); }).then(function () { return navigator.serviceWorker.ready; }); }
  function allow(ask) {
    var go = function () {
      return Promise.all([reg(), rpc("push_public_key")]).then(function (a) {
        var r = a[0], key = a[1]; if (!key) throw new Error("no key");
        return r.pushManager.getSubscription().then(function (s) { return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) }); });
      }).then(function (sub) {
        var j = sub.toJSON();
        return rpc("visitor_push_save", { p: { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 150) } });
      }).then(function () { set("mfm-alerts", Date.now()); if (ask) thanks(); }).catch(function () { if (ask) hide(); });
    };
    if (Notification.permission === "granted") return go();
    if (!ask) return;
    Notification.requestPermission().then(function (p) { if (p === "granted") go(); else { set("mfm-alerts-later", Date.now()); hide(); } });
  }
  function init() {
    if (!ok) return;
    var visits = (get("mfm-visits") || 0) + 1; set("mfm-visits", visits);
    if (Notification.permission === "granted" && !signedIn()) { allow(false); return; }      /* keep this phone's address fresh */
    var later = get("mfm-alerts-later");
    if (later && Date.now() - later < 3 * 864e5) return;
    var fired = false, fire = function () { if (fired) return; fired = true; removeEventListener("scroll", onScroll); show(); };
    var onScroll = function () { if (scrollY > innerHeight * 1.2) fire(); };
    addEventListener("scroll", onScroll, { passive: true });
    setTimeout(fire, visits > 1 ? 6000 : 12000);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
  window.MFM_ALERTS = { show: function () { show(true); }, allow: allow };
})();
