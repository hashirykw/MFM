/* =====================================================================================
   Live classes in the student portal (Dec 2026).
   When Sir is live for this student's class, Home shows a "Live now" card; "Join the class" (or a #live link from the
   notification) opens the class full screen: the YouTube stream and the class chat side by side (stacked on phones).
   The chat updates in real time. Sir's team can close it, remove messages or mute a student; the student sees why
   they can't write. When Sir ends the class, the card goes and the class is saved under Lectures.
   portal.js calls XA_LIVE.start(DB) once the student is signed in.
   ===================================================================================== */
(function () {
  "use strict";
  if (window.XA_LIVE) return;
  let DB = null, UID = null, LIVE = null, MSGS = [], MUTED = "", chan = null, lchan = null, ov = null, sending = false;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tm = t => new Date(t).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" });
  const SAY = { muted: "Sir's team has paused your messages in this chat.", closed: "Sir has closed the chat for now.", slow: "Slow down a little: one message every few seconds.",
    ended: "This class has ended.", long: "Keep it under 300 letters.", not_allowed: "This class isn't open to your account." };

  async function start(db) {
    if (DB) return; DB = db;
    const { data } = await DB.auth.getUser(); UID = data && data.user && data.user.id; if (!UID) { DB = null; return; }
    await check();
    lchan = DB.channel("xl:" + UID).on("postgres_changes", { event: "*", schema: "public", table: "live_classes" }, () => check()).subscribe();
    addEventListener("hashchange", () => { if (location.hash === "#live" && LIVE) open(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  }

  async function check() {
    const { data } = await DB.from("live_classes").select("id,title,youtube_id,status,chat_open,chat_public,started_at,lecture_id").eq("status", "live").order("started_at", { ascending: false }).limit(1);
    const now = (data && data[0]) || null;
    if (!now) {
      if (LIVE && ov) { LIVE = { ...LIVE, status: "ended" }; paintState(); }
      LIVE = ov ? LIVE : null; banner(); return;
    }
    const changed = !LIVE || LIVE.id !== now.id;
    LIVE = now; banner();
    if (ov) { if (changed) { await loadChat(); sub(); buildOverlay(); } else paintState(); }
    if (location.hash === "#live" && !ov) open();
  }

  /* Home: a "Live now" card at the top */
  function banner() {
    const home = document.querySelector('.view[data-view="home"]'); if (!home) return;
    let b = document.getElementById("lvBanner");
    if (!LIVE || LIVE.status !== "live") { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("section"); b.id = "lvBanner"; b.className = "lvb"; home.prepend(b); }
    b.innerHTML = `<div class="lvb-t"><span class="lv-badge">Live now</span><b>${esc(LIVE.title)}</b><small>Sir Fazil started at ${tm(LIVE.started_at)}</small></div>
      <button class="lvb-go" type="button">Join the class <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>`;
    b.querySelector(".lvb-go").onclick = open;
  }

  async function open() {
    if (!LIVE) return;
    if (location.hash !== "#live") try { history.pushState(history.state, "", "#live"); } catch (e) {}
    await loadChat(); sub(); buildOverlay();
    document.documentElement.classList.add("lv-lock");
    window.XA && XA.sfx && XA.sfx.open && XA.sfx.open();
  }
  function close() {
    if (!ov) return;
    ov.remove(); ov = null; unsub(); document.documentElement.classList.remove("lv-lock");
    if (location.hash === "#live") try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}
    if (LIVE && LIVE.status !== "live") { LIVE = null; banner(); }
  }

  function buildOverlay() {
    if (!ov) { ov = document.createElement("div"); ov.className = "lvo"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov);
      ov.addEventListener("keydown", e => { if (e.key === "Escape") close(); }); }
    ov.setAttribute("aria-label", "Live class: " + LIVE.title);
    ov.innerHTML = `
      <header class="lvo-h"><span class="lv-badge" id="lvoBadge">Live</span><b>${esc(LIVE.title)}</b>
        <button class="lvo-tb" type="button" id="lvoChatT" aria-pressed="true" title="Show or hide the chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>Hide chat</span></button>
        <button class="lvo-tb" type="button" id="lvoFull" title="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Full screen</span></button>
        <button class="lvo-x" type="button" aria-label="Leave the class">✕</button></header>
      <div class="lvo-b">
        <div class="lvo-v"><iframe src="https://www.youtube-nocookie.com/embed/${esc(LIVE.youtube_id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(LIVE.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
        <section class="lvo-c" aria-label="Class chat">
          <div class="lvo-ch"><b>Ask Sir</b><small id="lvoWho"></small></div>
          <ol class="lvo-m" id="lvoMsgs" aria-live="polite"></ol>
          <p class="lvo-note" id="lvoNote" hidden></p>
          <form class="lvo-say" id="lvoSay"><input id="lvoIn" maxlength="300" placeholder="Ask Sir a question…" autocomplete="off" enterkeyhint="send"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 12 20 4l-6 16-3-7-7-1z"/></svg></button></form>
        </section>
      </div>`;
    ov.querySelector(".lvo-x").onclick = close;
    ov.querySelector("#lvoChatT").onclick = () => { const off = ov.classList.toggle("no-chat"); const b = ov.querySelector("#lvoChatT"); b.setAttribute("aria-pressed", String(!off)); b.querySelector("span").textContent = off ? "Show chat" : "Hide chat"; };
    ov.querySelector("#lvoFull").onclick = full;
    ov.querySelector("#lvoSay").addEventListener("submit", say);
    paintMsgs(); paintState();
    setTimeout(() => ov && ov.querySelector(".lvo-x").focus({ preventScroll: true }), 50);
  }

  /* full screen: the video alone fills the screen (YouTube's own full-screen button works too).
     Where a page can't go full screen (iPhone Safari), the chat and header fold away instead. */
  function full() {
    const v = ov.querySelector(".lvo-v"), req = v.requestFullscreen || v.webkitRequestFullscreen;
    if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (req) { const r = req.call(v); if (r && r.catch) r.catch(() => ov.classList.toggle("is-big")); }
    else ov.classList.toggle("is-big");
  }
  async function say(e) {
    e.preventDefault(); if (sending) return;
    const i = ov.querySelector("#lvoIn"), v = i.value.trim(); if (!v) return;
    sending = true; i.value = "";
    const { data: r, error } = await DB.rpc("live_say", { p_live: LIVE.id, p_body: v });
    sending = false;
    if (error || !r || !r.ok) { i.value = v; note(SAY[r && r.reason] || "Couldn't send. Check your internet."); if (r && r.reason === "muted") { MUTED = "yes"; paintState(); } }
    else note("");
  }
  function note(t) { const n = ov && ov.querySelector("#lvoNote"); if (n) { n.textContent = t; n.hidden = !t; } }

  function paintState() {
    if (!ov) return;
    const ended = LIVE.status !== "live", f = ov.querySelector("#lvoSay"), i = ov.querySelector("#lvoIn");
    const why = ended ? "This class has ended. It's saved under Lectures for you to watch again." : MUTED ? SAY.muted : !LIVE.chat_open ? SAY.closed : "";
    f.classList.toggle("is-off", !!why); i.disabled = !!why; f.querySelector("button").disabled = !!why;
    i.placeholder = why ? (ended ? "Class ended" : MUTED ? "You can't write in this chat" : "Chat is closed") : "Ask Sir a question…";
    note(why);
    const who = ov.querySelector("#lvoWho"); if (who) who.textContent = LIVE.chat_public ? "Everyone in the class sees this chat." : "Only Sir's team sees your questions. Their replies show here.";
    i.placeholder = why ? i.placeholder : LIVE.chat_public ? "Message the class…" : "Ask Sir a question…";
    const bd = ov.querySelector("#lvoBadge"); if (bd) { bd.textContent = ended ? "Ended" : "Live"; bd.classList.toggle("is-ended", ended); }
  }

  function paintMsgs() {
    const ol = ov && ov.querySelector("#lvoMsgs"); if (!ol) return;
    const atEnd = ol.scrollHeight - ol.scrollTop - ol.clientHeight < 80;
    const list = MSGS.filter(m => !m.deleted_at);
    ol.innerHTML = list.length ? list.map(m => `<li class="${m.staff ? "is-staff" : ""}${m.user_id === UID ? " is-me" : ""}"><b>${esc(m.user_id === UID ? "You" : m.name)}${m.staff ? ' <span class="lv-team">Sir’s team</span>' : ""}</b><span>${esc(m.body)}</span><time>${tm(m.created_at)}</time></li>`).join("")
      : `<li class="lvo-empty">${LIVE && LIVE.chat_public ? "No messages yet." : "Type a question and Sir's team will see it. Other students won't."}</li>`;
    if (atEnd) ol.scrollTop = ol.scrollHeight;
  }

  async function loadChat() {
    const [{ data: m }, { data: mu }] = await Promise.all([
      DB.from("live_chat").select("id,user_id,name,staff,body,created_at,deleted_at").eq("live_id", LIVE.id).order("id", { ascending: false }).limit(150),
      DB.from("live_mutes").select("live_id").eq("student_id", UID)]);
    MSGS = (m || []).reverse();
    MUTED = (mu || []).some(x => !x.live_id || x.live_id === LIVE.id) ? "yes" : "";
  }
  function sub() {
    unsub();
    chan = DB.channel("xlc:" + LIVE.id)
      .on("postgres_changes", { event: "*", schema: "public", table: "live_chat", filter: "live_id=eq." + LIVE.id }, p => {
        const r = p.new; if (!r || !r.id) return; const i = MSGS.findIndex(x => x.id === r.id);
        if (i >= 0) MSGS[i] = r; else { MSGS.push(r); if (MSGS.length > 300) MSGS.shift(); }
        paintMsgs();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "live_mutes", filter: "student_id=eq." + UID }, async () => {
        const { data: mu } = await DB.from("live_mutes").select("live_id").eq("student_id", UID);
        MUTED = (mu || []).some(x => !x.live_id || x.live_id === LIVE.id) ? "yes" : ""; paintState();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "live_classes", filter: "id=eq." + LIVE.id }, p => {
        if (!p.new) return; const was = LIVE.chat_public; LIVE = { ...LIVE, ...p.new }; paintState(); if (LIVE.status !== "live") banner();
        if (was !== LIVE.chat_public) loadChat().then(paintMsgs);   /* the chat was shown to or hidden from students: reload what this student may see */
      })
      .subscribe();
  }
  function unsub() { if (chan) { DB.removeChannel(chan); chan = null; } }

  window.XA_LIVE = { start, open, close, stop() { close(); if (lchan && DB) DB.removeChannel(lchan); lchan = null; DB = null; LIVE = null; banner(); } };
})();
