/* =========================================================================
   Portal FX · Sir Fazil's student portal (Dec 2026)
   The moments that make the portal feel like his folio rather than a template:
   1. "The seal": on sign-in (once per visit) a gold ring draws round the MFM mark, the seal
      stamps, the salaam and the student's name write in, and the folio opens on the portal.
   2. Section changes turn like pages: the new section's blocks settle in one after another.
   3. A gold bookmark ribbon slides to the section you're on in the sidebar.
   4. The numbers on Home count up; the student's name gets Sir Fazil's gold underline.
   5. Cards catch a soft light under the pointer, like paper under a desk lamp.
   Sounds come from Sir Fazil's own set (window.MFMSound: harp, bells, seal stamp, page turn)
   and follow his sound switch. Everything respects "reduce motion" and can be skipped.
   ========================================================================= */
(function () {
  "use strict";
  const doc = document, body = doc.body, dash = doc.getElementById("dash") || doc.getElementById("paDash");   /* the parent portal uses the same shell */
  if (!dash) return;
  /* the site footer steps aside in the portal, so its Nexlyr bar closes every section instead, at the same size */
  { const nx = doc.querySelector(".foot .nxb"), main = dash.querySelector(".dash-main");
    if (nx && main) { const w = doc.createElement("div"); w.className = "ps-nx"; w.append(nx.cloneNode(true));
      const keep = () => { if (main.lastElementChild !== w) main.append(w); };
      keep(); new MutationObserver(keep).observe(main, { childList: true }); } }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const S = n => { const m = window.MFMSound; if (m && m.on && m[n]) try { m[n](); } catch (e) {} };
  const $ = (s, r) => (r || doc).querySelector(s), $$ = (s, r) => Array.from((r || doc).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------------------------------------------------------- 1. the seal (intro) */
  const SEEN = "mfm-portal-seal";
  const seen = () => { try { return sessionStorage.getItem(SEEN) === "1"; } catch (e) { return false; } };
  const mark = () => { try { sessionStorage.setItem(SEEN, "1"); } catch (e) {} };
  let sealing = false;

  function seal() {
    if (sealing || seen() || reduce) { settle(); return; }
    sealing = true; mark();
    const name = ($("#meName") || {}).textContent || "";
    const first = name.trim().split(/\s+/)[0] || "";
    const meta = ($("#meMeta") || {}).textContent || "";
    const hour = new Date().getHours(), part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const el = doc.createElement("div");
    el.className = "fx-seal"; el.setAttribute("role", "status"); el.setAttribute("aria-label", "Opening your portal");
    const word = "Assalam o Alaikum".split("").map((c, i) => `<i style="--i:${i}">${c === " " ? "&nbsp;" : esc(c)}</i>`).join("");
    el.innerHTML = `
      <div class="fx-leaf fx-leaf--l" aria-hidden="true"></div><div class="fx-leaf fx-leaf--r" aria-hidden="true"></div>
      <div class="fx-seal__in">
        <div class="fx-mark">
          <svg class="fx-ring" viewBox="0 0 120 120" aria-hidden="true">
            <circle class="fx-ring__track" cx="60" cy="60" r="54"/>
            <circle class="fx-ring__draw" cx="60" cy="60" r="54" pathLength="1"/>
            <g class="fx-ring__ticks">${Array.from({ length: 24 }, (_, i) => `<line x1="60" y1="2" x2="60" y2="${i % 6 ? 6 : 9}" transform="rotate(${i * 15} 60 60)"/>`).join("")}</g>
          </svg>
          <img src="/mfm-logo.webp?v=3" alt="" width="84" height="84">
        </div>
        <p class="fx-kick">${part}${first ? ", " + esc(first) : ""}</p>
        <h2 class="fx-word" aria-hidden="true">${word}</h2>
        <p class="fx-meta">${meta ? esc(meta) + " · " : ""}Mohammad Fazil Maniya · Islamiyat</p>
        <span class="fx-skip">Tap to skip</span>
      </div>`;
    body.appendChild(el);
    doc.documentElement.classList.add("fx-sealing");
    let done = false, timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const finish = () => {
      if (done) return; done = true; timers.forEach(clearTimeout);
      el.classList.add("is-open"); S("page");
      setTimeout(() => { el.remove(); doc.documentElement.classList.remove("fx-sealing"); sealing = false; }, 760);
      settle(true);
    };
    requestAnimationFrame(() => el.classList.add("is-on"));
    at(80, () => S("whoosh"));
    at(820, () => { el.classList.add("is-stamped"); S("stamp"); });
    at(1150, () => S("chime"));
    at(2350, finish);
    el.addEventListener("click", finish);
    addEventListener("keydown", function k(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { removeEventListener("keydown", k); finish(); } });
  }

  /* after the seal (or straight away): the shell settles in */
  function settle(fromSeal) {
    if (reduce) { ribbon(); return; }
    dash.classList.remove("fx-enter"); void dash.offsetWidth; dash.classList.add("fx-enter");
    $$(".dash-nav .dn, .dash-side .me, .ps-foot > *", dash).forEach((n, i) => n.style.setProperty("--fx-d", (fromSeal ? 120 : 0) + i * 32 + "ms"));
    turn($(".view:not([hidden])", dash), fromSeal ? 220 : 60);
    setTimeout(ribbon, 30);
    count(fromSeal ? 520 : 200);
    setTimeout(() => dash.classList.remove("fx-enter"), 1600);
  }

  /* ---------------------------------------------------------------- 2. sections turn like pages */
  function turn(view, delay) {
    if (!view || reduce) return;
    const kids = Array.from(view.children).filter(n => !n.hidden && n.offsetParent !== null);
    const blocks = kids.length === 1 && kids[0].children.length > 1 && /grid|list|topics|lb|shelf/.test(kids[0].className) ? Array.from(kids[0].children) : kids;
    blocks.slice(0, 14).forEach((n, i) => {
      n.classList.remove("fx-rise"); void n.offsetWidth;
      n.style.setProperty("--fx-d", (delay || 0) + i * 55 + "ms"); n.classList.add("fx-rise");
      setTimeout(() => n.classList.remove("fx-rise"), (delay || 0) + i * 55 + 900);
    });
  }
  let lastView = dash.dataset.view || "home";
  new MutationObserver(() => {
    const v = dash.dataset.view;
    if (!v || v === lastView) return;
    lastView = v; S("page");
    turn($(`.view[data-view="${v}"]`, dash), 0);
    ribbon();
    if (v === "home") count(120);
    const top = $(".dash-top", dash); if (top && v === "home" && !reduce) { top.classList.remove("fx-rise"); void top.offsetWidth; top.classList.add("fx-rise"); }
  }).observe(dash, { attributes: true, attributeFilter: ["data-view"] });

  /* ---------------------------------------------------------------- 3. the bookmark ribbon */
  const nav = $(".dash-nav", dash);
  let rib = null;
  function ribbon() {
    if (!nav || innerWidth < 1000) { if (rib) rib.style.opacity = "0"; return; }
    if (!rib) { rib = doc.createElement("span"); rib.className = "fx-ribbon"; rib.setAttribute("aria-hidden", "true"); }
    if (!rib.isConnected) nav.appendChild(rib);
    const on = $('.dn[aria-current="page"]', nav);
    if (!on || on.offsetParent === null) { rib.style.opacity = "0"; return; }
    rib.style.opacity = "1";
    rib.style.transform = `translateY(${on.offsetTop + 8}px)`;
    rib.style.height = Math.max(24, on.offsetHeight - 16) + "px";
  }
  addEventListener("resize", ribbon);
  if (nav) new MutationObserver(ribbon).observe(nav, { attributes: true, childList: true, subtree: true, attributeFilter: ["aria-current"] });

  /* ---------------------------------------------------------------- 4. numbers count up; the name gets the gold underline */
  function count(delay) {
    if (reduce) return;
    $$(".ps-st b", dash).forEach((b, i) => {
      const raw = b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild : null;
      if (!raw) return;
      const m = raw.textContent.match(/^(#?)(\d+)$/); if (!m) return;
      const end = +m[2], pre = m[1]; if (!end) return;
      raw.textContent = pre + "0";
      const t0 = performance.now() + (delay || 0) + i * 90, dur = 900;
      const step = now => {
        const p = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
        raw.textContent = pre + Math.round(end * e);
        if (p < 1) requestAnimationFrame(step); else raw.textContent = pre + end;
      };
      requestAnimationFrame(step);
    });
  }
  const hello = doc.getElementById("hello");
  if (hello) {
    const dress = () => {
      if (hello.querySelector("em")) return;
      const t = hello.textContent, k = t.lastIndexOf(", ");
      if (k < 0) return;
      hello.innerHTML = `${esc(t.slice(0, k + 1))} <em class="fx-name">${esc(t.slice(k + 2))}</em>`;
    };
    dress(); new MutationObserver(dress).observe(hello, { childList: true, characterData: true, subtree: true });
  }

  /* ---------------------------------------------------------------- 5. lamp light on cards */
  if (fine && !reduce) {
    dash.addEventListener("pointermove", e => {
      const c = e.target.closest(".card, .dn, .me"); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      c.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    }, { passive: true });
  }

  /* ---------------------------------------------------------------- when it runs */
  const isIn = () => body.classList.contains("portal-in") && !dash.hidden;
  let was = false;
  const check = () => {
    const now = isIn();
    if (now && !was) setTimeout(seal, 60);   /* give portal.js a moment to fill in the name */
    if (!now && was) { try { sessionStorage.removeItem(SEEN); } catch (e) {} }   /* signed out: the next sign-in gets the seal again */
    was = now;
  };
  new MutationObserver(check).observe(body, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(check).observe(dash, { attributes: true, attributeFilter: ["hidden"] });
  check();
})();
