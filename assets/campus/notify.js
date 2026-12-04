/* Notifications for the student and parent portals: a bell in the top bar, a list of what
   Sir Fazil's team sent (marks, absences, lectures, announcements), live updates while the page
   is open, and alerts on the phone's lock screen once the person turns them on.
   XA_NOTIFY.start(db) after sign-in · XA_NOTIFY.stop() on sign-out. */
(function () {
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ago = d => { const s = (Date.now() - new Date(d)) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); };
  const ICON = { absence: "!", attendance: "✓", late: "◷", marks: "✓", paper: "✓", lecture: "▶", announcement: "✦" };
  let db = null, uid = null, chan = null, rows = [], wrap = null, open = false;

  function build() {
    if (wrap) return;
    const host = document.querySelector(".nav-actions"); if (!host) return;
    wrap = document.createElement("div"); wrap.className = "xn"; wrap.innerHTML = `
      <button class="xn-bell" type="button" data-plain aria-label="Notifications" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>
        <b class="xn-n" hidden>0</b></button>
      <div class="xn-panel glass" role="dialog" aria-label="Notifications" hidden>
        <div class="xn-h"><b>Notifications</b><span class="xn-hb"><button class="xn-all" type="button" data-plain>Mark all read</button><button class="xn-clr" type="button" data-plain>Clear all</button></span></div>
        <div class="xn-push" hidden><span>Get these on your phone's lock screen too.</span><button class="xn-on" type="button" data-plain>Turn on</button></div>
        <ul class="xn-list"></ul>
      </div>`;
    host.insertBefore(wrap, host.querySelector(".nav-cta") || host.firstChild);
    const bell = wrap.querySelector(".xn-bell"), panel = wrap.querySelector(".xn-panel");
    bell.addEventListener("click", e => { e.stopPropagation(); open = !open; panel.hidden = !open; bell.setAttribute("aria-expanded", open); if (open) { paint(); pushOffer(); } });
    document.addEventListener("click", e => { if (open && !wrap.contains(e.target)) { open = false; panel.hidden = true; bell.setAttribute("aria-expanded", false); } });
    wrap.querySelector(".xn-all").addEventListener("click", markAll);
    const clr = wrap.querySelector(".xn-clr");
    clr.addEventListener("click", async () => {
      /* two taps, so nothing is cleared by accident */
      if (!clr.classList.contains("sure")) { clr.classList.add("sure"); clr.textContent = "Tap again to clear"; setTimeout(() => { clr.classList.remove("sure"); clr.textContent = "Clear all"; }, 2600); return; }
      clr.classList.remove("sure"); clr.textContent = "Clear all";
      const ids = rows.map(r => r.id); if (!ids.length) return;
      rows = []; paint();
      await db.from("notifications").delete().in("id", ids);
    });
    wrap.querySelector(".xn-on").addEventListener("click", () => subscribe(true));
    wrap.querySelector(".xn-list").addEventListener("click", e => {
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
    const unread = rows.filter(r => !r.read_at).length, n = wrap.querySelector(".xn-n");
    n.hidden = !unread; n.textContent = unread > 9 ? "9+" : unread;
    wrap.querySelector(".xn-clr").hidden = !rows.length;
    wrap.querySelector(".xn-list").innerHTML = rows.length ? rows.map(r => `<li class="${r.read_at ? "" : "un"}" data-id="${r.id}" data-k="${esc(r.kind)}">
      <i aria-hidden="true">${ICON[r.kind] || "•"}</i><div><b>${esc(r.title)}</b>${r.body ? `<span>${esc(r.body)}</span>` : ""}<small>${ago(r.created_at)}</small></div><button class="xn-x" type="button" data-plain aria-label="Delete this notification"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`).join("")
      : `<li class="xn-empty">Nothing yet. Marks, attendance, new lectures and announcements show up here.</li>`;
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
    const t = document.createElement("div"); t.className = "xn-toast glass"; t.setAttribute("role", "status");
    t.innerHTML = `<i aria-hidden="true">${ICON[n.kind] || "•"}</i><div><b>${esc(n.title)}</b>${n.body ? `<span>${esc(n.body)}</span>` : ""}</div>`;
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add("on"));
    if (window.XA && XA.sfx && XA.sfx.pop) XA.sfx.pop();
    setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 400); }, 5200);
  }

  /* ---------- lock-screen alerts (Web Push). On iPhone this works once the site is added to the home screen ---------- */
  const canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  function pushOffer() {
    const box = wrap && wrap.querySelector(".xn-push"); if (!box) return;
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
      if (wrap) { wrap.remove(); wrap = null; } rows = []; uid = null; document.body.classList.remove("xn-in");
    }
  }
  window.XA_NOTIFY = { start, stop };
})();
