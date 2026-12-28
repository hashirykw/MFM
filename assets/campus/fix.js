/* /fix#t=… · a student sends only what the team asked for (ADMIN-MFM migration 0124, function fix-item) */
(function () {
  const API = "https://xgrqzlfmnkdosbaahkvn.supabase.co/functions/v1/fix-item", host = document.getElementById("fx");
  const token = (location.hash.match(/t=([a-f0-9]{64})/) || [])[1];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const GR = { gr: "GR number", roll: "Roll number", admission: "Admission number", student_id: "School ID" };
  function sessions() {
    const d = new Date(), out = []; let y = d.getFullYear(), s = d.getMonth() < 5 ? 0 : d.getMonth() < 10 ? 1 : (y++, 0);
    while (out.length < 3) { out.push((s ? "Oct/Nov " : "May/June ") + y); if (s) y++; s = 1 - s; } return out;
  }
  const text = (k, type, label, hint, extra) => `<div data-k="${k}"><label for="f-${k}">${label}</label><input id="f-${k}" name="${k}" type="${type}" ${extra || ""} required>${hint ? `<span class="fx-h">${hint}</span>` : ""}<span class="fx-e" role="alert"></span></div>`;
  const pick = (k, label, title, sub, attr, hint) => `<div data-k="${k}"><span class="fx-l">${label}</span><label class="fx-up"><span class="fx-th">${CAM}</span><span><b>${title}</b><small>${sub}</small></span><input type="file" aria-label="${label}" ${attr}></label>${hint ? `<span class="fx-h">${hint}</span>` : ""}<span class="fx-e" role="alert"></span></div>`;
  const BOX = {
    slip: () => pick("slip", "This month's fee slip or fee card", "Take a photo or choose one", "Photo, screenshot or PDF", 'accept="image/*,application/pdf"', "Fee card: open it and show the page with this month's line and signature, not the cover."),
    selfie: () => pick("selfie", "A clear selfie", "Take a selfie", "Just you, in good light", 'accept="image/*" capture="user"'),
    name: () => text("name", "text", "Your full name", "", 'autocomplete="name" maxlength="80"'),
    phone: () => text("phone", "tel", "Your WhatsApp number", "", 'autocomplete="tel" inputmode="tel" placeholder="03XX XXXXXXX" maxlength="18"'),
    email: () => text("email", "email", "Your email address", "", 'autocomplete="email" inputmode="email" maxlength="120"'),
    parent_phone: () => text("parent_phone", "tel", "Your parent's WhatsApp number", "It must be different from yours.", 'inputmode="tel" placeholder="03XX XXXXXXX" maxlength="18"'),
    parent_email: () => text("parent_email", "email", "Your parent's email address", "", 'inputmode="email" maxlength="120"'),
    gr_no: f => text("gr_no", "text", "Your " + (GR[f.gr_kind] || GR.gr), "It's on your fee card or campus ID.", 'maxlength="30" autocapitalize="characters"'),
    session: () => `<div data-k="session"><label for="f-session">Your exam session</label><select id="f-session" name="session" required><option value="">Choose one</option>${sessions().map(s => `<option>${s}</option>`).join("")}</select><span class="fx-e" role="alert"></span></div>`
  };
  const WHY = { slip: "Add a photo of the slip.", selfie: "Take the selfie again.", name: "Write your full name.", phone: "Check the number: it needs 11 digits.", email: "Check the email address.", parent_phone: "Check the number: it needs 11 digits.",
    parent_email: "Check the email address.", gr_no: "Write the number.", session: "Choose your exam session.", file_type: "That file isn't a photo or PDF. Try a screenshot.", too_big: "That file is too big. Try a screenshot.",
    phone_taken: "This number already has a student account. Use your own number.", same_phone: "Your number and your parent's number must be different.",
    too_many: "Too many tries. Please wait an hour, or WhatsApp the team.", network: "It didn't go through. Check your internet and tap Send again.", server: "Something went wrong. Tap Send again, or WhatsApp the team." };
  const AT = { file_type: "slip", too_big: "slip", phone_taken: "phone", same_phone: "parent_phone" };
  const END = { done: ["Already received", "You've already sent this. There's nothing more to do."], replaced: ["There's a newer link", "The team sent you a newer link. Please open the latest message."],
    expired: ["This link has ended", "Links stop after 14 days. Ask the team for a new one."], unknown: ["This link isn't complete", "Open it again from the button in your email or WhatsApp message."], network: ["No connection", "Check your internet, then try again."] };
  function end(k) { const [h, p] = END[k] || END.unknown; host.innerHTML = `<section class="fx-card"><h1>${h}</h1><p class="fx-lead">${p}</p>${k === "network" ? '<a class="fx-btn" href="">Try again</a>' : k === "done" ? '<a class="fx-btn" href="/portal">Open my portal</a>' : '<a class="fx-btn" href="https://wa.me/923332488819">WhatsApp the team</a>'}</section>`;
    const again = k === "network" && host.querySelector("a"); if (again) again.onclick = e => { e.preventDefault(); location.reload(); }; }
  async function shrink(f, side, q, cap) {
    if (!/^image\//.test(f.type) || !window.createImageBitmap) return f;
    try {
      const bmp = await createImageBitmap(f, { imageOrientation: "from-image" }); let out = null;
      for (let s = side, i = 0; i < 5; i++, s *= .78, q -= .06) {
        const k = Math.min(1, s / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
        out = await new Promise(r => c.toBlob(r, "image/jpeg", q)); if (!cap || (out && out.size <= cap)) break;
      }
      return out || f;
    } catch (e) { return f; }
  }
  const b64 = b => new Promise((r, j) => { const x = new FileReader(); x.onload = () => r(String(x.result).split(",")[1] || ""); x.onerror = j; x.readAsDataURL(b); });
  function show(f) {
    const items = f.items.filter(k => BOX[k]), one = items.length === 1, files = {};
    host.innerHTML = `<section class="fx-card"><h1>${f.first ? esc(f.first) + ", " : ""}${one ? "one thing to send again" : items.length + " things to send again"}</h1>
      <p class="fx-lead">Everything else you sent is saved. You don't need to fill in the form again.</p>${f.note ? `<p class="fx-note"><b>From the team:</b> ${esc(f.note)}</p>` : ""}
      <form novalidate>${items.map(k => BOX[k](f)).join("")}<p class="fx-msg" role="alert"></p><button type="submit"><span>Send</span><i></i></button></form></section>`;
    const form = host.querySelector("form"), btn = form.querySelector("button"), msg = form.querySelector(".fx-msg"), box = k => form.querySelector(`[data-k="${k}"]`);
    const bad = (k, why) => { const b = box(k); if (!b) return void (msg.textContent = why); b.classList.add("bad"); b.querySelector(".fx-e").textContent = why; };
    form.addEventListener("input", e => { const b = e.target.closest("[data-k]"); if (b) b.classList.remove("bad"); msg.textContent = ""; });
    form.querySelectorAll("input[type=file]").forEach(inp => inp.addEventListener("change", () => {
      const file = inp.files[0], b = inp.closest("[data-k]"), up = inp.closest(".fx-up"), th = up.querySelector(".fx-th"); if (!file) return;
      files[b.dataset.k] = file; up.classList.add("has"); up.querySelector("b").textContent = file.name || "Photo ready"; up.querySelector("small").textContent = "Ready to send · tap to change";
      if (/^image\//.test(file.type)) { th.innerHTML = ""; th.style.backgroundImage = `url("${URL.createObjectURL(file)}")`; } else { th.style.backgroundImage = ""; th.textContent = "PDF"; }
    }));
    form.addEventListener("submit", async e => {
      e.preventDefault(); if (btn.disabled) return; msg.textContent = "";
      form.querySelectorAll(".bad").forEach(b => b.classList.remove("bad"));
      const v = k => { const i = form.querySelector(`[name="${k}"]`); return i ? i.value.trim() : ""; }, dig = k => v(k).replace(/\D/g, "").length;
      items.forEach(k => { if (k === "slip" || k === "selfie" ? !files[k] : /phone/.test(k) ? dig(k) < 10 : /email/.test(k) ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v(k)) : v(k).length < (k === "name" ? 2 : 1)) bad(k, WHY[k]); });
      const first = form.querySelector(".bad"); if (first) { first.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      btn.disabled = true; btn.firstChild.textContent = "Sending…"; const bar = btn.querySelector("i"), prog = n => { bar.style.transform = `scaleX(${n})`; }; prog(.06);
      let why = "server";
      try {
        const d = new FormData(); d.append("t", token);
        items.forEach(k => { if (k !== "slip" && k !== "selfie") d.append(k, v(k)); });
        if (files.slip) { const s = await shrink(files.slip, 1800, .8); d.append("proof", s, "slip"); }
        if (files.selfie) d.append("selfie", await b64(await shrink(files.selfie, 720, .8, 100000)));
        const r = await new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open("POST", API); x.timeout = 90000; x.upload.onprogress = p => p.lengthComputable && prog(.06 + .86 * p.loaded / p.total);
          x.onload = () => { try { res(JSON.parse(x.responseText)); } catch (y) { rej(y); } }; x.onerror = x.ontimeout = () => { why = "network"; rej(new Error("network")); }; x.send(d); });
        if (r.ok) { prog(1); const slip = items.includes("slip");
          host.innerHTML = `<section class="fx-card"><div class="fx-tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h1>Received, thank you</h1><p class="fx-lead">${slip ? "Sir Fazil's team will check your slip and get back to you by email or WhatsApp." : "It's saved. Sir Fazil's team has been told."} You can close this page.</p></section>`; scrollTo(0, 0); return; }
        why = r.reason || "server"; if (END[why] && why !== "network") return end(why);
      } catch (x) {}
      btn.disabled = false; btn.firstChild.textContent = "Send"; prog(0); const at = AT[why] || why; bad(box(at) ? at : why === "same_phone" ? "phone" : "", WHY[why] || WHY.server);
    });
  }
  if (!token) return end("unknown");
  fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ a: "open", t: token }) }).then(r => r.json())
    .then(f => f.ok && f.state === "open" ? show(f) : end(f.state || f.reason)).catch(() => end("network"));
})();
