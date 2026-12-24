/* Mohammad Fazil Maniya · fee due: the student (or their parent) stays signed in, sees that the fee is pending,
   and uploads a fee card or transfer slip (photo or PDF) right here. The campus team approves it in the admin
   panel and the portal unlocks by itself. Shared by /portal and /parent. Needs XA_DB and slip.js (XA_SLIP).
   XA_FEE.state(student?)          -> { due, sent:{at,month}|null, month, last } or null
   XA_FEE.card(state, opts)        -> HTML for the in-page card (opts: who 'student'|'parent', name, student)
   XA_FEE.open(opts)               -> opens the upload sheet (opts: student, name, who, onSent) */
(function () {
  if (window.XA_FEE) return;
  const DB = window.XA_DB;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sfx = k => { try { XA.sfx[k](); } catch (e) {} };
  const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  const CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const when = iso => { const d = new Date(iso), m = (Date.now() - d) / 6e4; return m < 2 ? "just now" : m < 60 ? Math.round(m) + " minutes ago" : m < 1440 ? Math.round(m / 60) + " hours ago" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); };
  const months = () => { const out = [], d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1);
    for (let i = 0; i < 3; i++) { out.push(d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })); d.setMonth(d.getMonth() + 1); } return out; };

  async function state(student) {
    if (!DB) return null;
    try { const { data, error } = await DB.rpc("fee_state", student ? { p_student: student } : {}); return !error && data && data.ok ? data : null; } catch (e) { return null; }
  }

  function card(st, o) {
    if (!st || !st.due) return "";
    const kid = o.who === "parent" ? esc((o.name || "").split(" ")[0]) : "";
    if (st.sent) return `<article class="fee-card is-sent" id="feeCard" data-fee-student="${esc(o.student || "")}">
      <span class="fee-ic">${CLOCK}</span>
      <div class="fee-tx"><span class="fee-k">Slip sent · waiting for approval</span>
        <h3>${kid ? kid + "'s" : "Your"} slip for ${esc(st.sent.month || st.month)} is with Sir Fazil's team.</h3>
        <p>Sent ${esc(when(st.sent.at))}. ${o.who === "parent" ? "Their portal" : "Your lectures and paper checking"} unlock${o.who === "parent" ? "s" : ""} the moment it's approved. You'll get a notification.</p></div>
      <button class="btn btn-line fee-go" type="button" data-fee-open>Send a different slip</button></article>`;
    return `<article class="fee-card" id="feeCard" data-fee-student="${esc(o.student || "")}">
      <span class="fee-ic">${LOCK}</span>
      <div class="fee-tx"><span class="fee-k">Fee pending · ${esc(st.month)}</span>
        <h3>${kid ? kid + "'s lectures and paper checking are locked." : "Your lectures and paper checking are locked."}</h3>
        <p>Upload a photo or PDF of the fee card or transfer slip. Once Sir Fazil's team approves it, ${kid ? kid + "'s" : "your"} portal unlocks straight away. ${o.who === "parent" ? "" : "You stay signed in."}</p></div>
      <button class="btn btn-ember fee-go" type="button" data-fee-open>Upload fee slip</button></article>`;
  }

  /* ---------- the upload sheet (built once, reused) ---------- */
  let M = null, CUR = null;
  function build() {
    if (M) return M;
    const el = document.createElement("div");
    el.className = "modal promo bp fee-modal"; el.id = "feeModal"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "feeTitle");
    el.innerHTML = `<div class="modal-box promo-box bp-box" tabindex="-1" data-autofocus>
      <button class="modal-close" type="button" aria-label="Close" data-fee-x>×</button>
      <span class="xcoin promo-mascot" aria-hidden="true"></span>
      <span class="promo-tag"><span class="dot"></span>Renew in a minute</span>
      <h3 id="feeTitle">Upload your fee slip</h3>
      <p id="feeLede">A photo or PDF of the fee card or transfer slip. Sir Fazil's team checks it and your portal unlocks.</p>
      <form class="bp-form" id="feeForm" novalidate>
        <div class="field full"><label for="fee-month">Fee for</label><select id="fee-month"></select></div>
        ${(window.RA_CONFIG && RA_CONFIG.payCard) ? RA_CONFIG.payCard('') : ''}
        <p class="jn-guide fee-guide"><b>Send this month's payment:</b> the bank or app screenshot, or the fee card page showing this month's entry. <u>Not the front cover.</u></p>
        <div class="field full">
          <span class="label" id="fee-drop-lb">Photo, screenshot or PDF</span>
          <label class="drop" for="fee-file" aria-describedby="fee-drop-lb">
            <input id="fee-file" name="proof" type="file" accept="image/*,application/pdf" required>
            <span class="drop-empty">
              <span class="drop-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg></span>
              <b>Tap to upload or take a photo</b><small>Photo, screenshot or PDF</small></span>
            <span class="drop-file" hidden><span class="drop-thumb"></span><span class="drop-meta"><b></b><small></small></span><span class="drop-x" aria-hidden="true">Change</span></span>
          </label>
          <span class="err">Add a photo or PDF of the fee card or transfer slip.</span>
          <div class="jn-gate fee-gate" hidden></div>
        </div>
        <div class="field full fee-self" id="feeSelf"></div>
        <div class="field full"><label for="fee-ref">Transaction ID or roll number <small>(optional)</small></label><input id="fee-ref" maxlength="80" placeholder="Helps the team find your payment faster"></div>
        <p class="bp-msg" id="feeMsg" role="alert" hidden></p>
        <button class="btn btn-ember bp-go" type="submit" id="feeGo">Send for approval</button>
        <div class="v-progress bp-prog" aria-hidden="true"><i></i></div>
      </form>
      <div class="bp-done" id="feeDone" role="status" hidden>
        <span class="bp-tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg></span>
        <h3>Slip sent</h3>
        <p id="feeDoneTx">It's checked within about an hour. The portal unlocks as soon as it's approved, and you'll get a notification. Only this device stays signed in.</p>
        <button class="btn btn-ember" type="button" data-fee-x>Done</button>
      </div></div>`;
    document.body.appendChild(el); M = el;
    if (window.XA_SLIP && XA_SLIP.enhance) XA_SLIP.enhance(el.querySelector(".drop"));
    el.addEventListener("click", e => { if (e.target.closest("[data-fee-x]")) close(); });
    const f = el.querySelector("#feeForm"), msg = el.querySelector("#feeMsg"), go = el.querySelector("#feeGo"), bar = f.querySelector(".bp-prog i"), file = el.querySelector("#fee-file");
    const say = t => { msg.textContent = t; msg.hidden = !t; };
    /* the quick AI look the moment the slip is picked: a cover or a blank photo is turned back in seconds */
    const gateEl = el.querySelector(".fee-gate"); let GATE = null;
    file.addEventListener("change", async () => {
      const pf = file.files && file.files[0]; GATE = null; if (!pf || !window.XA_JOIN) { gateEl.hidden = true; return; }
      gateEl.hidden = false; gateEl.className = "jn-gate fee-gate wait"; gateEl.textContent = "Checking the photo…";
      const mine = GATE = XA_JOIN.quickCheck(pf); const v = await mine; if (mine !== GATE) return; GATE = v;
      if (!v || v.verdict === "payment") { gateEl.className = "jn-gate fee-gate ok"; gateEl.textContent = v && v.skipped ? "Photo added" : "Looks like a payment ✓"; }
      else { gateEl.className = "jn-gate fee-gate bad"; gateEl.textContent = v.verdict === "cover" ? "That's the front cover. Send the page with this month's payment." : v.verdict === "blank" ? "The photo is too dark or blurry. Take it again." : (v.why || "That doesn't look like a payment. Upload the correct picture."); }
    });
    f.addEventListener("submit", async e => {
      e.preventDefault(); say("");
      const pf = file.files && file.files[0];
      if (!pf) { file.closest(".field").classList.add("invalid"); sfx("error"); return; }
      if (GATE && typeof GATE.then === "function") GATE = await Promise.race([GATE, new Promise(r => setTimeout(() => r(null), 4000))]);
      if (GATE && GATE.verdict && GATE.verdict !== "payment") { say("Upload the correct picture first: this month's payment, not the cover."); sfx("error"); return; }
      const needSelfie = CUR.who !== "parent" && window.XA_JOIN;
      if (needSelfie && !XA_JOIN.selfie.ready()) { say("Take a selfie, or tap Skip the selfie."); sfx("error"); return; }
      go.disabled = true; go.textContent = "Uploading…"; f.classList.add("sending"); bar.style.width = "8%";
      try {
        const { data: u } = await DB.auth.getUser(); const uid = u && u.user && u.user.id; if (!uid) throw new Error("signin");
        const img = window.XA_SLIP && XA_SLIP.shrink ? await XA_SLIP.shrink(pf) : pf; bar.style.width = "40%";
        if (!/^(image\/|application\/pdf)/.test(img.type || "")) throw new Error("file_type");
        if (img.size > 6 * 1024 * 1024) throw new Error("too_big");
        const ext = img.type === "application/pdf" ? "pdf" : img.type === "image/png" ? "png" : img.type === "image/webp" ? "webp" : img.type === "image/heic" ? "heic" : "jpg";
        const path = `renew/${uid}/${Date.now()}.${ext}`;
        const { error: ue } = await DB.storage.from("slips").upload(path, img, { contentType: img.type || "image/jpeg", upsert: false });
        if (ue) throw new Error(/mime|type/i.test(ue.message) ? "file_type" : /size|large/i.test(ue.message) ? "too_big" : "network");
        bar.style.width = "80%"; go.textContent = "Sending…";
        const { data, error } = await DB.rpc("fee_slip_send", { p: { student: CUR.student || "", path, month: el.querySelector("#fee-month").value,
          kind: "Fee slip", ref: el.querySelector("#fee-ref").value.trim(),
          selfie: window.XA_JOIN ? XA_JOIN.selfie.get() : "", device: window.XA_JOIN ? XA_JOIN.device : "" } });
        if (error || !data || !data.ok) throw new Error(data && data.reason || "server");
        bar.style.width = "100%";
        f.hidden = true; el.querySelector("#feeDone").hidden = false; el.querySelector(".bp-box").classList.add("is-done");
        sfx("pop");
        if (window.XA_JOIN) XA_JOIN.selfie.reset();
        if (CUR.onSent) CUR.onSent();
      } catch (er) {
        const k = er && er.message;
        say(k === "selfie" ? "Take the live selfie, then send again." : k === "too_big" ? "That file is too big. Try a screenshot or a smaller photo." : k === "file_type" ? "That isn't a photo or PDF. Take a photo of the slip and try again."
          : k === "signin" ? "You've been signed out. Sign in again, then upload the slip." : k === "too_many" ? "Too many tries in an hour. Wait a little, or message Sir Fazil's team on WhatsApp."
          : k === "not_allowed" ? "This login can't send a slip for this student." : "That didn't go through. Check your internet and try again.");
        sfx("error");
      } finally { go.disabled = false; go.textContent = "Send for approval"; f.classList.remove("sending"); setTimeout(() => { bar.style.width = "0"; }, 600); }
    });
    return el;
  }
  function open(o) {
    const el = build(); CUR = o || {};
    const kid = CUR.who === "parent" && CUR.name ? CUR.name.split(" ")[0] : "";
    el.querySelector("#feeTitle").textContent = kid ? `Upload ${kid}'s fee slip` : "Upload your fee slip";
    el.querySelector("#feeLede").textContent = `A photo or PDF of the fee card or transfer slip. Sir Fazil's team checks it and ${kid ? kid + "'s" : "your"} portal unlocks.`;
    const sel = el.querySelector("#fee-month"), ms = months(), now = ms[1];
    sel.innerHTML = ms.map(m => `<option${m === (CUR.month || now) ? " selected" : ""}>${esc(m)}</option>`).join("");
    const f = el.querySelector("#feeForm"); f.reset(); f.hidden = false; sel.value = CUR.month || now;
    el.querySelector("#feeDone").hidden = true; el.querySelector(".bp-box").classList.remove("is-done");
    el.querySelector("#feeMsg").hidden = true; f.querySelectorAll(".field.invalid").forEach(x => x.classList.remove("invalid"));
    const d = el.querySelector(".drop"); d.classList.remove("has"); const fl = d.querySelector(".drop-file"); if (fl) fl.hidden = true;
    el.querySelector(".fee-gate").hidden = true;
    /* students renewing take a live selfie; only this device stays signed in after approval */
    const sb = el.querySelector("#feeSelf");
    if (CUR.who !== "parent" && window.XA_JOIN) { XA_JOIN.selfie.reset(); sb.innerHTML = XA_JOIN.selfie.html(); XA_JOIN.selfie.wire(sb.firstElementChild); sb.hidden = false; }
    else { sb.innerHTML = ""; sb.hidden = true; }
    if (window.XA && XA.openModal) XA.openModal("feeModal"); else el.classList.add("open");
  }
  function close() { if (!M) return; if (window.XA_JOIN) XA_JOIN.selfie.stop(); if (window.XA && XA.closeModal) XA.closeModal(M); else M.classList.remove("open"); }

  window.XA_FEE = { state, card, open, close, LOCK };
})();
