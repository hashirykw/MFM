/* Notifications for the student and parent portals: a bell in the top bar, a list of what
   Sir Fazil's team sent (marks, absences, lectures, announcements), live updates while the page
   is open, and alerts on the phone's lock screen once the person turns them on.
   XA_NOTIFY.start(db) after sign-in · XA_NOTIFY.stop() on sign-out. */
(function () {
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ago = d => { const s = (Date.now() - new Date(d)) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); };
  /* one icon and colour per kind, drawn the same in the bell, the pop-up and on the phone */
  const SV = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICON = {
    marks: SV('<path d="M20 6 9 17l-5-5"/>'), paper: SV('<path d="M14 3v5h5"/><path d="M19 8v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7z"/><path d="m9 14 2 2 4-4"/>'),
    attendance: SV('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/><path d="m9 15 2 2 4-4"/>'),
    absence: SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>'), late: SV('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
    lecture: SV('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor"/>'),
    announcement: SV('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/>')
  };
  const TONE = { marks: "ok", paper: "ok", attendance: "ok", absence: "bad", late: "warn", lecture: "info", announcement: "gold" };
  const LABEL = { marks: "Marks", paper: "Paper checked", attendance: "Attendance", absence: "Absence", late: "Late", lecture: "New lecture", announcement: "From Sir Fazil" };
  function css() {
    if (document.getElementById("xn-css")) return;
    const st = document.createElement("style"); st.id = "xn-css";
    st.textContent = `
.xn{position:relative;display:inline-flex}
.xn-bell{position:relative;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;border:1px solid rgba(20,26,22,.14);background:rgba(255,255,255,.75);color:#14261B;cursor:pointer;transition:transform .25s,box-shadow .25s}
.xn-bell:hover{transform:translateY(-1px);box-shadow:0 10px 20px -12px rgba(5,31,32,.5)}
.xn-bell svg{width:20px;height:20px}
.xn-bell.ring svg{animation:xnRing 1s ease}
.xn .xn-bell svg{transform:none!important;transform-origin:50% 15%}
@keyframes xnRing{20%{rotate:16deg}40%{rotate:-12deg}60%{rotate:8deg}80%{rotate:-4deg}100%{rotate:0deg}}
.xn .xn-n{font-size:11px!important;line-height:1!important}
.xn-n{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:10px;display:grid;place-items:center;background:#195739;color:#fff;font:900 11px/1 system-ui;border:2px solid #fff}
.xn-scrim{position:fixed;inset:0;z-index:199;background:rgba(10,20,14,.38);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:xnFade .25s}
.xn-scrim[hidden]{display:none}
@keyframes xnFade{from{opacity:0}}
.xn-panel{position:absolute;right:0;top:calc(100% + 12px);z-index:200;width:430px;max-height:min(72vh,600px);display:flex;flex-direction:column;border-radius:24px;overflow:hidden;
  background:#FBFAF6 linear-gradient(rgba(20,26,22,.035) 1px,transparent 1px) 0 0/22px 22px,#FBFAF6 linear-gradient(90deg,rgba(20,26,22,.035) 1px,transparent 1px) 0 0/22px 22px;background-color:#FBFAF6;color:#141A16;border:1px solid rgba(20,26,22,.08);box-shadow:0 50px 90px -30px rgba(5,31,32,.55),0 0 0 1px rgba(201,162,74,.12);animation:xnIn .38s cubic-bezier(.16,1,.3,1);font-family:"Archivo",ui-sans-serif,system-ui,sans-serif}
@keyframes xnIn{from{opacity:0;transform:translateY(-10px) scale(.98)}to{opacity:1;transform:none}}
.xn-panel[hidden]{display:none}
.xn-grab{display:none}
.xn-h{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:18px 18px 8px}
.xn-h>div{display:flex;align-items:center;gap:10px}
.xn-h>div>b{font:900 16px/1 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#141A16}
.xn-new{padding:5px 9px;border-radius:999px;background:#E3F1E8;color:#195739;font:900 9.5px/1 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif!important;letter-spacing:.1em;text-transform:uppercase}
.xn-new[hidden]{display:none}
.xn-hb{display:flex;gap:6px}
.xn-panel .xn-hb button{display:grid;place-items:center;width:36px;height:36px;padding:0!important;border-radius:12px;border:1px solid rgba(20,26,22,.1);background:#fff;color:#2C3A31;cursor:pointer;min-height:0!important;transition:background-color .2s,color .2s}
.xn-panel .xn-hb button:hover{background:#EEF4EF;color:#195739}
.xn-panel .xn-hb button svg{width:17px;height:17px}
.xn-panel .xn-hb button.sure{background:#B3261E;border-color:#B3261E;color:#fff}
.xn-f{display:flex;flex-wrap:wrap;gap:5px;padding:4px 16px 12px}
.xn-f::-webkit-scrollbar{display:none}
.xn-panel .xn-f button{flex:none;padding:7px 9px!important;border-radius:999px;border:1px solid rgba(20,26,22,.1);background:#fff;color:#4A534D;font:800 9.5px/1 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif!important;letter-spacing:.06em!important;text-transform:uppercase!important;min-height:0!important;cursor:pointer}
.xn-panel .xn-f button[aria-pressed="true"]{background:#195739;border-color:#195739;color:#fff}
.xn-push{display:grid;grid-template-columns:42px 1fr auto;gap:12px;align-items:center;margin:0 14px 8px;padding:12px;border-radius:16px;background:#fff;border:1px solid rgba(20,26,22,.1);color:#141A16}
.xn-push[hidden]{display:none}
.xn-push .xn-pi{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:#E3F1E8;color:#195739}
.xn-push .xn-pi svg{width:20px;height:20px}
.xn-push b{display:block;font:900 11.5px/1.25 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.03em}.xn-push small{display:block;margin-top:3px;font-size:12px;line-height:1.4;color:#5A635C}
.xn-panel .xn-on{border:0;border-radius:11px;height:38px;padding:0 14px!important;background:#195739;color:#fff;font:900 10px/1 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif!important;letter-spacing:.12em!important;text-transform:uppercase!important;min-height:0!important;cursor:pointer;white-space:nowrap}
.xn-list{list-style:none;margin:0;padding:2px 10px 14px;overflow:auto;overscroll-behavior:contain;display:block}
/* a small thin scrollbar for the list: no arrow buttons, no track. scrollbar-color is inherited from html, and in Chrome any
   scrollbar-color switches off the ::-webkit-scrollbar styles below, so reset it here (Firefox gets its own thin rule) */
.xn-list{scrollbar-color:auto!important;scrollbar-width:auto!important}
.xn-list::-webkit-scrollbar{width:4px!important;height:4px!important;background:transparent!important}
.xn-list::-webkit-scrollbar-track{background:transparent!important;border:0!important;box-shadow:none!important}
.xn-list::-webkit-scrollbar-thumb{background:rgba(25,87,57,.35)!important;border:0!important;border-radius:4px!important;box-shadow:none!important}
.xn-list::-webkit-scrollbar-thumb:hover{background:rgba(25,87,57,.6)!important}
.xn-list::-webkit-scrollbar-button{display:none!important;width:0!important;height:0!important}
@supports (-moz-appearance:none){.xn-list{scrollbar-width:thin!important;scrollbar-color:rgba(25,87,57,.4) transparent!important}}
.xn-sec{margin:12px 8px 8px;font:900 10px/1 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif!important;letter-spacing:.14em;text-transform:uppercase;color:#7B847E;list-style:none}
.xn-list li[data-id]{position:relative;display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:start;margin:0 0 6px;padding:12px 10px 12px 12px;border-radius:18px;background:#fff;border:1px solid rgba(20,26,22,.06);cursor:pointer;transition:transform .2s,box-shadow .2s,opacity .25s}
.xn-list li[data-id]:hover{transform:translateY(-1px);box-shadow:0 12px 24px -16px rgba(5,31,32,.35)}
.xn-list li.un{background:#fff;border-color:rgba(25,87,57,.28);box-shadow:0 8px 18px -14px rgba(25,87,57,.6)}
.xn-list li.un::before{content:"";position:absolute;right:12px;top:14px;width:8px;height:8px;border-radius:50%;background:#2E9B5F}
.xn-list li.gone{opacity:0;transform:translateX(24px)}
.xn-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center}
.xn-ic svg{width:20px;height:20px}
[data-t="ok"] .xn-ic,.xn-toast[data-t="ok"] .xn-ic{background:#E3F1E8;color:#195739}
[data-t="bad"] .xn-ic,.xn-toast[data-t="bad"] .xn-ic{background:#FBE4E2;color:#B3261E}
[data-t="warn"] .xn-ic,.xn-toast[data-t="warn"] .xn-ic{background:#FBEFD6;color:#9A6A10}
[data-t="info"] .xn-ic,.xn-toast[data-t="info"] .xn-ic{background:#E1ECF7;color:#25588F}
[data-t="gold"] .xn-ic,.xn-toast[data-t="gold"] .xn-ic{background:#F4EEDD;color:#7A5A12}
.xn-tx{min-width:0;display:grid;gap:3px}
.xn-tx em{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding-right:16px;font:900 9.5px/1.2 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif!important;letter-spacing:.12em;text-transform:uppercase;font-style:normal;color:#195739}
.xn-tx em i{font:600 11px/1.2 "Archivo",ui-sans-serif,system-ui,sans-serif;font-style:normal;letter-spacing:0;text-transform:none;color:#7B847E}
.xn-tx b{font:700 14.5px/1.3 "Archivo",ui-sans-serif,system-ui,sans-serif;color:#141A16}
.xn-tx span{font-size:13px;line-height:1.45;color:#4A534D;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.xn-tx small{display:none}
.xn-x{border:0;background:none;color:#9AA29C;font-size:18px;line-height:1;cursor:pointer;padding:2px 4px;opacity:0;transition:opacity .2s,color .2s}
.xn-x:hover{color:#B3261E}
.xn-list li:hover .xn-x,.xn-list li:focus-within .xn-x{opacity:1}
@media (hover:none){.xn-x{opacity:.55}}
.xn-empty{display:grid;justify-items:center;gap:6px;text-align:center;padding:36px 20px 40px;color:#4A534D;font-size:13.5px;line-height:1.5}
.xn-empty{font-family:"Archivo",ui-sans-serif,system-ui,sans-serif}.xn-empty i{width:58px;height:58px;border-radius:18px;display:grid;place-items:center;background:#fff;border:1px solid rgba(20,26,22,.12);color:#195739;margin-bottom:6px}
.xn-empty i svg{width:26px;height:26px}.xn-empty b{font:900 13px/1.2 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.03em;color:#141A16}
@media (max-width:640px){
  .xn-f{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;align-items:center;min-height:44px;padding-top:6px!important;padding-bottom:12px!important;box-sizing:border-box;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,#000 88%,transparent);mask:linear-gradient(90deg,#000 88%,transparent);padding-right:30px}
  .xn-f::-webkit-scrollbar{display:none}
  .xn-toast{grid-template-columns:40px 1fr auto;align-items:start}.xn-toast .xn-ic{width:40px;height:40px}.xn-toast .xn-go{align-self:center}
  .xn-list li[data-id]{grid-template-columns:40px 1fr auto;gap:10px}.xn-ic{width:40px;height:40px}
  .xn-panel{position:fixed;left:0;right:0;bottom:0;top:auto;width:auto;max-height:82vh;border-radius:26px 26px 0 0;padding-bottom:env(safe-area-inset-bottom,0);animation:xnUp .45s cubic-bezier(.16,1,.3,1)}
  .xn-grab{display:block;width:44px;height:5px;margin:10px auto 0;border-radius:3px;background:rgba(20,26,22,.18)}
  .xn-h{padding-top:12px}
}
@keyframes xnUp{from{transform:translateY(100%)}to{transform:none}}
.xn-toast{font-family:"Archivo",ui-sans-serif,system-ui,sans-serif;position:fixed;top:88px;right:24px;z-index:300;display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;width:min(390px,calc(100vw - 24px));box-sizing:border-box;padding:14px 14px 18px;border-radius:20px;overflow:hidden;
  background-color:#FBFAF6;background-image:linear-gradient(rgba(20,26,22,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(20,26,22,.045) 1px,transparent 1px);background-size:22px 22px;color:#141A16;border:1px solid rgba(20,26,22,.14);box-shadow:0 30px 60px -26px rgba(5,31,32,.5);transform:translateY(-220%);transition:transform .55s cubic-bezier(.16,1,.3,1);cursor:pointer}
.xn-toast.on{transform:none}
.xn-toast .xn-ic{width:44px;height:44px;border-radius:14px}
.xn-toast .xn-go{border:0;border-radius:11px;height:38px;padding:0 14px;background:#195739;color:#fff;font:900 9.5px/1 "Archivo Wide","Archivo",ui-sans-serif,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
.xn-toast i.xn-bar{position:absolute;left:18px;right:18px;bottom:6px;height:3px;border-radius:3px;background:#195739;transform-origin:left;animation:xnBar 6s linear forwards}
@keyframes xnBar{to{transform:scaleX(0)}}
@media (max-width:560px){.xn-toast{left:12px;right:12px;width:auto;top:74px}.xn-panel{position:fixed;left:10px;right:10px;top:70px;width:auto}}
[data-theme="dark"] .xn-panel,[data-theme="dark"] .xn-toast{background:#18221C;color:#EEF1EC;border-color:rgba(255,255,255,.1)}
[data-theme="dark"] .xn-tx span,[data-theme="dark"] .xn-tx small{color:#AEB8B1}
[data-theme="dark"] .xn-list li[data-id],[data-theme="dark"] .xn-panel .xn-hb button,[data-theme="dark"] .xn-panel .xn-f button{background:#1F2B24;border-color:rgba(255,255,255,.08);color:#EEF1EC}
[data-theme="dark"] .xn-list li.un{background:linear-gradient(90deg,rgba(217,190,124,.18),#1F2B24 70%)}
[data-theme="dark"] .xn-h>div>b,[data-theme="dark"] .xn-tx b{color:#F3F1EA}
[data-theme="dark"] .xn-bell{background:rgba(255,255,255,.06);color:#EEF1EC;border-color:rgba(255,255,255,.14)}
@media (prefers-reduced-motion:reduce){.xn-toast i.xn-bar,.xn-bell.ring svg{animation:none}}`;
    document.head.appendChild(st);
  }
  let db = null, uid = null, chan = null, rows = [], wrap = null, open = false, FILTER = "all", scrim = null, pnl = null;
  const Q = sel => (wrap && wrap.querySelector(sel)) || (pnl && pnl.querySelector(sel));

  function build() {
    if (wrap) return;
    css();
    const host = document.querySelector(".nav-actions") || document.querySelector(".top .top-r"); if (!host) return;
    wrap = document.createElement("div"); wrap.className = "xn"; wrap.innerHTML = `
      <button class="xn-bell" type="button" data-plain aria-label="Notifications" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>
        <b class="xn-n" hidden>0</b></button>
      <div class="xn-panel" role="dialog" aria-label="Notifications" hidden>
        <i class="xn-grab" aria-hidden="true"></i>
        <div class="xn-h"><div><b>Notifications</b><span class="xn-new" hidden></span></div><span class="xn-hb">
          <button class="xn-all" type="button" data-plain title="Mark all read" aria-label="Mark all read">${SV('<path d="M2 12.5 6.5 17 15 8"/><path d="m11 16 1 1 9.5-9.5"/>')}</button>
          <button class="xn-clr" type="button" data-plain title="Clear all" aria-label="Clear all">${SV('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>')}</button></span></div>
        <div class="xn-f" role="group" aria-label="Show">${[["all", "All"], ["marks", "Marks"], ["class", "Classes"], ["lecture", "Lectures"], ["sir", "News"]].map((f, i) => `<button type="button" data-plain data-f="${f[0]}" aria-pressed="${i === 0}">${f[1]}</button>`).join("")}</div>
        <div class="xn-push" hidden><span class="xn-pi">${SV('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>')}</span><div><b>Lock-screen alerts</b><small>Marks, attendance and class news, the moment they arrive.</small></div><button class="xn-on" type="button" data-plain>Turn on</button></div>
        <ul class="xn-list"></ul>
      </div>`;
    host.insertBefore(wrap, [...host.children].find(c => c.matches(".nav-cta")) || host.firstChild);
    const bell = Q(".xn-bell"), panel = Q(".xn-panel");
    scrim = document.createElement("div"); scrim.className = "xn-scrim"; scrim.hidden = true; document.body.appendChild(scrim);
    const phone = () => matchMedia("(max-width:640px)").matches;
    pnl = panel;
    /* on a phone the panel is a bottom sheet: it moves to the page itself, above the header */
    const setOpen = v => { if (v && phone() && panel.parentNode !== document.body) document.body.appendChild(panel); else if (v && !phone() && panel.parentNode !== wrap) wrap.appendChild(panel);
      open = v; panel.hidden = !v; scrim.hidden = !(v && phone()); bell.setAttribute("aria-expanded", v); document.documentElement.classList.toggle("hc-lock", v && phone()); if (v) { paint(); pushOffer(); } };
    bell.addEventListener("click", e => { e.stopPropagation(); setOpen(!open); });
    scrim.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", e => { if (open && e.key === "Escape") setOpen(false); });
    document.addEventListener("click", e => { if (open && !wrap.contains(e.target) && !panel.contains(e.target) && e.target !== scrim) setOpen(false); });
    Q(".xn-f").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; FILTER = b.dataset.f; wrap.querySelectorAll("[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b)); paint(); });
    Q(".xn-all").addEventListener("click", markAll);
    const clr = Q(".xn-clr");
    clr.addEventListener("click", async () => {
      /* two taps, so nothing is cleared by accident */
      if (!clr.classList.contains("sure")) { clr.classList.add("sure"); clr.title = "Tap again to clear all"; setTimeout(() => { clr.classList.remove("sure"); clr.title = "Clear all"; }, 2600); return; }
      clr.classList.remove("sure");
      const ids = rows.map(r => r.id); if (!ids.length) return;
      rows = []; paint();
      await db.from("notifications").delete().in("id", ids);
    });
    Q(".xn-on").addEventListener("click", () => subscribe(true));
    Q(".xn-list").addEventListener("click", e => {
      const li = e.target.closest("[data-id]"); if (!li) return;
      const n = rows.find(r => String(r.id) === li.dataset.id); if (!n) return;
      if (e.target.closest(".xn-x")) {
        e.stopPropagation(); li.classList.add("gone");
        setTimeout(() => { rows = rows.filter(r => r !== n); paint(); }, 200);
        db.from("notifications").delete().eq("id", n.id).then(({ error }) => { if (error) load(); });
        return;
      }
      read([n.id]);
      if (n.link) { const u = new URL(n.link, location.origin); if (u.pathname !== location.pathname) location.href = u.pathname + u.hash; else if (u.hash) location.hash = u.hash; }
    });
    document.body.classList.add("xn-in");
  }
  function paint() {
    if (!wrap) return;
    const unread = rows.filter(r => !r.read_at).length, n = Q(".xn-n");
    n.hidden = !unread; n.textContent = unread > 9 ? "9+" : unread;
    Q(".xn-clr").hidden = !rows.length;
    const nw = Q(".xn-new"); nw.hidden = !unread; nw.textContent = unread + " new";
    const GROUP = { marks: "marks", paper: "marks", attendance: "class", absence: "class", late: "class", lecture: "lecture", announcement: "sir" };
    const list = rows.filter(r => FILTER === "all" || (GROUP[r.kind] || "sir") === FILTER);
    const li = r => `<li class="${r.read_at ? "" : "un"}" data-id="${r.id}" data-k="${esc(r.kind)}" data-t="${TONE[r.kind] || "gold"}">
      <span class="xn-ic" aria-hidden="true">${ICON[r.kind] || ICON.announcement}</span><div class="xn-tx"><em>${LABEL[r.kind] || "Update"}<i>${ago(r.created_at)}</i></em><b>${esc(r.title)}</b>${r.body ? `<span>${esc(r.body)}</span>` : ""}</div><button class="xn-x" type="button" data-plain aria-label="Delete this notification">×</button></li>`;
    const fresh = list.filter(r => !r.read_at), old = list.filter(r => r.read_at);
    Q(".xn-list").innerHTML = list.length
      ? (fresh.length ? `<li class="xn-sec">New</li>` + fresh.map(li).join("") : "") + (old.length ? `<li class="xn-sec">Earlier</li>` + old.map(li).join("") : "")
      : `<li class="xn-empty"><i>${ICON.announcement}</i><b>${rows.length ? "Nothing here" : "You're all caught up"}</b>Marks, attendance, new lectures and Sir Fazil's news show up here.</li>`;
  }
  async function load() {
    const { data } = await db.from("notifications").select("id, kind, title, body, link, created_at, read_at").order("created_at", { ascending: false }).limit(30);
    rows = data || []; paint();
  }
  async function read(ids) {
    const now = new Date().toISOString();
    rows.forEach(r => { if (ids.includes(r.id) && !r.read_at) r.read_at = now; }); paint();
    await db.from("notifications").update({ read_at: now }).in("id", ids).is("read_at", null);
  }
  function markAll() { const ids = rows.filter(r => !r.read_at).map(r => r.id); if (ids.length) read(ids); }
  function toast(n) {
    css();
    const t = document.createElement("div"); t.className = "xn-toast"; t.setAttribute("role", "status"); t.dataset.t = TONE[n.kind] || "gold";
    t.innerHTML = `<span class="xn-ic" aria-hidden="true">${ICON[n.kind] || ICON.announcement}</span><div class="xn-tx"><em>${LABEL[n.kind] || "Update"}</em><b>${esc(n.title)}</b>${n.body ? `<span>${esc(n.body)}</span>` : ""}</div>${n.link ? `<button class="xn-go" type="button">Open</button>` : ""}<i class="xn-bar"></i>`;
    document.body.appendChild(t); requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("on")));
    const bell = wrap && Q(".xn-bell"); if (bell) { bell.classList.remove("ring"); void bell.offsetWidth; bell.classList.add("ring"); }
    if (window.XA && XA.sfx && XA.sfx.pop) XA.sfx.pop();
    const gone = () => { t.classList.remove("on"); setTimeout(() => t.remove(), 500); };
    t.addEventListener("click", () => { gone(); read([n.id]); if (n.link) { const u = new URL(n.link, location.origin); location.href = u.pathname + u.hash; } });
    setTimeout(gone, 6000);
  }

  /* ---------- lock-screen alerts (Web Push). On iPhone this works once the site is added to the home screen ---------- */
  const canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  function pushOffer() {
    const box = wrap && Q(".xn-push"); if (!box) return;
    box.hidden = !canPush() || Notification.permission !== "default";
  }
  const b64 = s => Uint8Array.from(atob((s + "===".slice((s.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  async function subscribe(ask) {
    if (!canPush() || !db) return;
    if (Notification.permission === "denied") return;
    if (Notification.permission === "default" && !ask) return;
    try {
      if (Notification.permission === "default" && (await Notification.requestPermission()) !== "granted") { pushOffer(); return; }
      const { data: key } = await db.rpc("push_public_key"); if (!key) return;
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) });
      const j = sub.toJSON();
      await db.rpc("save_push", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    } catch (e) { /* not supported in this browser, or blocked */ }
    pushOffer();
  }

  async function start(client) {
    if (!client) return; db = client;
    const { data } = await db.auth.getUser(); if (!data || !data.user) return;
    if (uid === data.user.id && chan) return;
    stop(true); uid = data.user.id; build(); await load();
    chan = db.channel("xn:" + uid).on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: "recipient_id=eq." + uid },
      p => { rows.unshift(p.new); rows = rows.slice(0, 30); paint(); toast(p.new); }).subscribe();
    subscribe(false);                     /* already allowed on this phone: keep the address up to date */
  }
  /* signing out: stop listening and stop this phone getting that person's alerts */
  async function stop(keepUi) {
    if (chan && db) { try { db.removeChannel(chan); } catch (e) {} } chan = null;
    if (!keepUi) {
      if (db && canPush()) { try { const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) await db.rpc("drop_push", { p_endpoint: sub.endpoint }); } catch (e) {} }
      if (wrap) { wrap.remove(); wrap = null; } if (scrim) { scrim.remove(); scrim = null; } if (pnl) { pnl.remove(); pnl = null; } rows = []; uid = null; document.body.classList.remove("xn-in");
    }
  }
  window.XA_NOTIFY = { start, stop };
})();
