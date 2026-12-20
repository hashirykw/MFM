/* Paper Checking page */
(function () {
  /* sample script comments */
  const comments = [
    ["Clear cause", "The Battle of Yamama is the right starting point, with the date. This is why Umar was worried, so the account opens well."],
    ["Name the materials", "Say what Zayd collected from: parchment, bones, palm stalks and the memories of the Companions, with each verse checked by two witnesses. That detail moves part (a) up a level."],
    ["Good detail", "Who kept the sheets, and in what order, is exactly the kind of accurate detail examiners reward."],
    ["Who raised the alarm?", "Name Hudhayfa ibn al-Yaman, who noticed the differences during the campaigns in Armenia and Azerbaijan and told Uthman."],
    ["Well explained", "Hafsa's copy, the Quraysh dialect, copies sent to the main cities and the others burned: the full sequence, in the right order."],
    ["Develop part (b)", "This is a fair point, but it needs a reason and an example. Explain why one text matters (no disputes over the words of Allah) and give an example from Muslim life today."]
  ];
  const box = document.getElementById("comment");
  function show(b) {
    document.querySelectorAll(".hl.on").forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    const c = comments[+b.dataset.c]; if (!c) return;
    box.innerHTML = `<b>${c[0]}</b><span>${c[1]}</span>`;
    XA.sfx.pop();
  }
  document.querySelectorAll(".hl").forEach(b => {
    b.addEventListener("click", () => show(b));
    b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(b); } });
  });

  /* journey: the line fills and steps light up as the section scrolls through */
  const jr = document.getElementById("journey");
  if (jr) {
    const steps = [...jr.querySelectorAll(".j-step")];
    const upd = () => {
      const r = jr.getBoundingClientRect(), vh = innerHeight;
      const p = XA.reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (r.height * 0.85)));
      jr.style.setProperty("--prog", p.toFixed(3));
      steps.forEach((s, i) => { const on = p >= i / steps.length - 0.02; if (on && !s.classList.contains("on")) XA.sfx.tick(); s.classList.toggle("on", on); });
    };
    upd(); addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd);
  }

  /* tabs */
  const tabs = document.querySelectorAll(".tabs [role=tab], .ai-tabs [role=tab]");   /* .ai-tabs: the sample result on /paper-checker */
  tabs.forEach(t => t.addEventListener("click", () => {
    tabs.forEach(x => { x.setAttribute("aria-selected", x === t); x.setAttribute("aria-pressed", x === t); });
    document.querySelectorAll(".tab-panel").forEach(p => p.hidden = p.dataset.p !== t.dataset.t);
  }));

  /* sign in: the same student account as the portal (signing in on one page signs in on both,
     and it stays signed in until Sign out). */
  const DB = window.XA_DB;
  let AIQ = null, pollT = 0; // this month's Paper checks for the signed-in student
  const shell = document.getElementById("wsShell"), ws = document.getElementById("ws"), lede = document.getElementById("wsLede");
  /* inside the portal's frame: links that leave the checker open in the whole window, not the frame */
  if (document.documentElement.classList.contains("embed")) document.addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if (a && !a.getAttribute("href").startsWith("#")) a.target = "_top";
  }, true);
  function student() { try { return JSON.parse(localStorage.getItem("xa-student")); } catch (e) { return null; } }
  const DEVICE = (() => {   /* this phone or laptop's own ID, kept in storage and a cookie so it survives either being cleared */
    const ok = v => typeof v === "string" && /^d-[0-9a-f]{16,64}$/.test(v);
    let d = null; try { d = localStorage.getItem("xa-device"); } catch (e) {}
    if (!ok(d)) d = (document.cookie.match(/(?:^|; )xa_dev=(d-[0-9a-f]{16,64})/) || [])[1];
    if (!ok(d)) { const a = new Uint8Array(16); crypto.getRandomValues(a); d = "d-" + [...a].map(b => b.toString(16).padStart(2, "0")).join(""); }
    try { localStorage.setItem("xa-device", d); } catch (e) {}
    try { document.cookie = "xa_dev=" + d + "; max-age=157680000; path=/; SameSite=Lax; Secure"; } catch (e) {}
    return d;
  })();
  function setSignedIn(s) {
    shell.classList.toggle("locked", !s);
    ws.classList.toggle("on", !!s);   // the page style keeps the form faded and untappable until this is set
    ws.setAttribute("aria-hidden", !s);
    lede.innerHTML = s ? `Signed in as <span class="signed-chip">${String(s.name).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])} · ${String(s.id).replace(/[^A-Za-z0-9-]/g, "")}</span> <button class="so-btn" type="button" id="so" data-plain aria-label="Sign out of the portal"><span class="so-i" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/></svg></span>Sign out</button>` : "Sign in with the student ID Sir Fazil's team sent you to start checking.";
    const so = document.getElementById("so");
    if (so) so.addEventListener("click", async () => {
      try { localStorage.removeItem("xa-student"); } catch (e) {} setSignedIn(null);
      if (window.XA_NOTIFY) await XA_NOTIFY.stop();
      if (DB) { try { await DB.auth.signOut({ scope: "local" }); } catch (e) {} }
    });
    setTimeout(() => aiRefresh(s), 0);
    if (s) setTimeout(() => { loadClasswork(); loadPick(); }, 0);
  }
  /* opening the page: a saved session is checked with the database; offline it stays signed in */
  (async () => {
    const saved = student();
    if (saved && saved.demo) { try { localStorage.removeItem("xa-student"); } catch (e) {} return setSignedIn(null); }   /* an old preview session */
    let ses = null; if (DB) { try { ses = (await DB.auth.getSession()).data.session; } catch (e) {} }
    if (!ses) { try { localStorage.removeItem("xa-student"); } catch (e) {} return setSignedIn(null); }
    if (saved) setSignedIn(saved);
    const { data: me, error } = await DB.rpc("touch_session");
    if (error) return;
    if (!me || !me.ok || me.role !== "student" || !(me.status === "active" || me.status === "fee_due")) { try { localStorage.removeItem("xa-student"); } catch (e) {} await DB.auth.signOut({ scope: "local" }); return setSignedIn(null); }
    const s = { id: me.login_id, name: me.name };
    try { localStorage.setItem("xa-student", JSON.stringify(s)); } catch (e) {}
    setSignedIn(s); feeLock(me.status === "fee_due"); window.XA_NOTIFY && XA_NOTIFY.start(DB);
  })();
  /* fee due: the student stays signed in, but the workspace locks until the fee slip is approved in the portal */
  function feeLock(on) {
    const ws0 = document.getElementById("workspace"); if (!ws0) return;
    let b = document.getElementById("feeLock");
    document.body.classList.toggle("fee-due", !!on); ws0.toggleAttribute("inert", !!on);
    if (on && !b) {
      ws0.insertAdjacentHTML("beforebegin", `<div class="fee-lockbox fee-lockbox--ai" id="feeLock"><span class="fee-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></span><h3>Paper checking is locked</h3><p>Your fee for this month is pending. Upload your fee slip in the portal; it opens as soon as Sir Fazil's team approves it.</p><a class="btn btn-ember" href="/portal#fee" target="_top">Upload fee slip</a></div>`);
    } else if (!on && b) b.remove();
  }
  function signIn(s) { try { localStorage.setItem("xa-student", JSON.stringify(s)); } catch (e) {} XA.closeModal(document.getElementById("signin")); setSignedIn(s); document.getElementById("workspace").scrollIntoView({ behavior: XA.reduce ? "auto" : "smooth" }); }
  const siForm = document.getElementById("siForm"), siPw = document.getElementById("si-pw").closest(".field"), siErr = siPw.querySelector(".err"), SI_ERR = siErr.textContent;
  document.getElementById("si-pw").addEventListener("input", () => { siErr.textContent = SI_ERR; });
  const siFail = m => { siErr.textContent = m; siPw.classList.add("invalid"); XA.sfx.error(); };
  XA.form(siForm, { id: v => /^(mfm-?)?\d+$/i.test(v.trim()), pw: v => v.length >= 4 }, async f => {
    if (!DB) return siFail("Sign-in isn't available right now. Check your internet and try again.");
    const id = f.id.trim().toUpperCase().replace(/^(MFM-?)?/, "MFM-");
    const typedPw = (x => /^mfm-2058-[a-z0-9]{4}-[a-z0-9]{4}$/i.test(x) ? x.toUpperCase() : x.replace(/^mfm-2058-/i, "MFM-2058-"))(String(f.pw).trim()), loginEmail = id.toLowerCase() + "@" + window.XA_LOGIN_DOMAIN;
    let { error } = await DB.auth.signInWithPassword({ email: loginEmail, password: typedPw });
    /* a second password also works (e.g. an older one sent on WhatsApp): the server swaps it in and we try once more */
    if (error && /invalid|credentials/i.test(error.message)) { const { data: alt } = await DB.rpc("login_alt", { p_login: id, p_pw: typedPw }); if (alt === true) ({ error } = await DB.auth.signInWithPassword({ email: loginEmail, password: typedPw })); }
    if (error) return siFail(/invalid|credentials/i.test(error.message) ? "That ID and password don't match." : "Couldn't sign in. Check your internet and try again.");
    const { data: me } = await DB.rpc("touch_session");
    const stOk = me && (me.status === "active" || me.status === "fee_due");
    if (!me || !me.ok || me.role !== "student" || !stOk) { await DB.auth.signOut({ scope: "local" }); return siFail(me && !stOk ? "This account is paused. Message Sir Fazil's team." : "This is not a student login."); }
    const { data: dv } = await DB.rpc("register_device", { p_device: DEVICE, p_label: (navigator.userAgent.match(/iPhone|iPad|Android|Mac|Windows/) || ["Device"])[0] });
    if (dv && !dv.ok) { await DB.auth.signOut({ scope: "local" }); return siFail(dv.reason === "device_limit" ? `This ID is already signed in on ${dv.max || 2} devices. Ask Sir Fazil's team on WhatsApp to add this one or reset your devices.` : "Couldn't sign in on this device. Try again, or ask Sir Fazil's team on WhatsApp."); }
    siForm.reset(); signIn({ id: me.login_id, name: me.name }); feeLock(me.status === "fee_due"); window.XA_NOTIFY && XA_NOTIFY.start(DB);
  });
  document.getElementById("heroOpen").addEventListener("click", e => { if (!student()) { e.preventDefault(); XA.openModal("signin"); } });

  /* ---------------------------------------------------------------- workspace */
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const text = $("w-text"), wc = $("wc"), task = $("w-task"), qno = $("w-qno"), maxIn = $("w-max"), qText = $("w-q"), qPages = $("w-qpages");
  const targets = { p1q1: "a short paragraph per passage", p2q1: "a short paragraph per Hadith", p1a: "250 to 350", p2a: "250 to 350",
    p1b: "80 to 120", p2b: "80 to 120", p1full: "330 to 470", p2full: "330 to 470" };
  const via = () => document.querySelector("input[name=via]:checked").value;
  function count() {
    const n = (text.value.trim().match(/\S+/g) || []).length, t = targets[task.value];
    wc.textContent = `${n} word${n === 1 ? "" : "s"}${t ? " · aim for " + t : ""}`; return n;
  }
  /* marks: filled in from the task (Sir's usual totals); the student can change it */
  let maxTouched = false;
  function taskChanged() {
    const d = task.options[task.selectedIndex].dataset.max;
    if (!maxTouched) maxIn.value = d || "";
    maxIn.placeholder = d ? "e.g. " + d : "e.g. 6";
    count();
  }
  maxIn.addEventListener("input", () => { maxTouched = maxIn.value !== ""; $("maxBox").classList.remove("invalid"); });
  task.addEventListener("change", () => { $("taskBox").classList.remove("invalid"); taskChanged(); });
  text.addEventListener("input", () => { count(); draft(); });
  qText.addEventListener("input", () => { $("qBox").classList.remove("invalid"); draft(); });
  qPages.addEventListener("change", () => { $("qBox").classList.remove("invalid"); qText.placeholder = qPages.checked ? "Optional: you can still type the question here too" : "Type or paste the question exactly as it's written. For a summary or comprehension, include the instructions."; renderPages(); });
  /* drafts stay on this phone until they're sent, so nothing is lost if the page closes */
  function draft() { try { localStorage.setItem("xa-draft2", JSON.stringify({ q: qText.value, a: text.value })); } catch (e) {} }
  try {
    const old = localStorage.getItem("xa-draft"); if (old && !text.value) { text.value = old; localStorage.removeItem("xa-draft"); }
    const d = JSON.parse(localStorage.getItem("xa-draft2") || "null"); if (d) { if (!qText.value) qText.value = d.q || ""; if (!text.value) text.value = d.a || ""; }
  } catch (e) {}
  taskChanged();
  document.querySelectorAll("input[name=via]").forEach(r => r.addEventListener("change", () => {
    const photo = via() === "photo";
    $("typeBox").hidden = photo; $("photoBox").hidden = !photo; qPages.closest(".tick").hidden = !photo;
    qPages.checked = photo;   /* practice: the question is written at the top of the first page, the answer below it */
  }));
  /* Dec 2026: answers are handwritten only (photos or a PDF), so the pages picker is always open */
  qPages.closest(".tick").hidden = via() !== "photo"; if (via() === "photo") qPages.checked = true;
  $("typeBox").hidden = via() === "photo"; $("photoBox").hidden = via() !== "photo";

  /* ---- pages: camera one at a time, or several from the gallery / files, PDFs too. Up to 10. ---- */
  const MAX_PAGES = 5, PAGES = [];   /* Sir's rule: one answer is at most 5 photos (or a PDF of up to 5 pages) */   // { file, url, pdf, n }
  const pagesEl = $("pages"), pc = $("pageCount");
  const total = () => PAGES.reduce((a, p) => a + (p.n || 1), 0);
  async function pdfPages(file) {
    try {
      const b = new Uint8Array(await file.arrayBuffer()); let s = "";
      for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      const m = s.match(/\/Type\s*\/Page(?![a-z])/g); return m ? m.length : 0;   // 0: can't tell (compressed)
    } catch (e) { return 0; }
  }
  async function addFiles(list) {
    let msg = "";
    for (const f of [...list]) {
      const pdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
      if (!pdf && !/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)) { msg = `"${f.name}" isn't a photo or PDF.`; continue; }
      if (PAGES.length >= MAX_PAGES || total() >= MAX_PAGES) { msg = `That's the limit of ${MAX_PAGES} pages for one answer.`; break; }
      if (pdf && f.size > 9.5 * 1024 * 1024) { msg = `"${f.name}" is over 9 MB. Save it smaller, or send photos instead.`; continue; }
      const n = pdf ? await pdfPages(f) : 1;
      if (pdf && n && total() + n > MAX_PAGES) { msg = `"${f.name}" has ${n} pages. One answer can have up to ${MAX_PAGES} pages in total.`; continue; }
      const pg = { file: f, pdf, n: pdf ? (n || 1) : 1, url: pdf ? "" : URL.createObjectURL(f) };
      PAGES.push(pg);
      if (!pdf) quality(pg).then(w => { if (w && PAGES.includes(pg)) { pg.warn = w; blurOk = false; renderPages(); } });
    }
    renderPages(msg); XA.sfx && XA.sfx.pop && XA.sfx.pop();
  }
  /* a quick look at each photo on the phone itself (nothing is uploaded for this): too dark, or too
     blurry to read? Sharpness = how much neighbouring pixels differ (variance of the Laplacian). */
  let blurOk = false;
  function quality(pg) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => {
        try {
          const k = Math.min(1, 520 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(8, Math.round(img.naturalWidth * k)), h = Math.max(8, Math.round(img.naturalHeight * k));
          const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true });
          x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
          let sum = 0; for (let i = 0; i < w * h; i++) { g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; sum += g[i]; }
          const mean = sum / (w * h); let n = 0, m = 0, m2 = 0;
          for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) { const i = y * w + xx, L = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; n++; const dl = L - m; m += dl / n; m2 += dl * (L - m); }
          const v = m2 / Math.max(1, n - 1);
          res(mean < 55 ? "dark" : v < 45 ? "blurry" : null);
        } catch (e) { res(null); }
      };
      img.onerror = () => res(null);
      img.src = pg.url;
    });
  }
  function renderPages(msg) {
    let k = 0;
    pagesEl.innerHTML = PAGES.map((p, i) => {
      const first = k + 1; k += p.n || 1;
      const lab = p.pdf ? (p.n > 1 ? `Pages ${first}–${k}` : `Page ${first}`) : `Page ${first}`;
      return `<li class="pg"><div class="pg-th${p.pdf ? " pdf" : ""}"${p.pdf ? "" : ` style="background-image:url('${p.url}')"`} role="img" aria-label="${esc(lab)}">${p.pdf ? `PDF<small>${esc(p.file.name.slice(0, 40))}</small>` : ""}</div>
        ${i === 0 && qPages.checked ? `<span class="pg-q">Question</span>` : ""}${p.warn ? `<span class="pg-w">${p.warn === "dark" ? "Too dark?" : "Blurry?"}</span>` : ""}
        <span class="pg-n">${lab}</span>
        <span class="pg-a"><button type="button" data-mv="-1" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="Move ${esc(lab)} earlier">←</button><button type="button" data-mv="1" data-i="${i}" ${i === PAGES.length - 1 ? "disabled" : ""} aria-label="Move ${esc(lab)} later">→</button><button type="button" class="del" data-del="${i}" aria-label="Remove ${esc(lab)}">✕</button></span></li>`;
    }).join("");
    const t = total();
    $("photoBox").querySelector(".pick").classList.toggle("full", t >= MAX_PAGES);
    pc.textContent = msg || (t ? `${t} of ${MAX_PAGES} pages${t < MAX_PAGES ? " · add more with the buttons above" : ""}. Use the arrows to put them in order.` : "Flat page, good light, one photo per page, in order.");
    pc.classList.toggle("bad", !!msg);
  }
  pagesEl.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.del != null) { const [p] = PAGES.splice(+b.dataset.del, 1); if (p && p.url) URL.revokeObjectURL(p.url); }
    else { const i = +b.dataset.i, j = i + +b.dataset.mv; if (j >= 0 && j < PAGES.length) [PAGES[i], PAGES[j]] = [PAGES[j], PAGES[i]]; }
    renderPages();
  });
  ["w-cam", "w-files"].forEach(id => $(id).addEventListener("change", e => { const f = e.target.files; if (f && f.length) addFiles(f); e.target.value = ""; }));
  function clearPages() { PAGES.forEach(p => p.url && URL.revokeObjectURL(p.url)); PAGES.length = 0; renderPages(); }

  const result = $("result");
  /* photos become a sharp 1600 px JPEG before upload: quick on mobile data, easy to read, keeps
     each check cheap. iPhone HEIC photos are converted too (the checker can't read HEIC). */
  function shrink(file) {
    return new Promise(res => {
      const odd = !/^image\/(jpeg|png|webp)$/.test(file.type);
      /* always resized to 1600px on the long side: clear for handwriting, and keeps each check cheap */
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => res(b || (odd ? null : file)), "image/jpeg", .85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(odd ? null : file); };
      img.src = url;
    });
  }
  const taskLabel = () => task.options[task.selectedIndex].text.replace(/\s*\(.*\)$/, "");

  /* everything the checker needs, checked before anything is uploaded */
  function check() {
    const photo = via() === "photo", max = Number(maxIn.value), q = qText.value.trim();
    let bad = null;
    if (!task.value) { $("taskBox").classList.add("invalid"); bad = task._xbtn || task; }
    if (!(max >= 1 && max <= 100)) { $("maxBox").classList.add("invalid"); bad = bad || maxIn; }
    if (!q && !(photo && qPages.checked)) {
      $("qErr").textContent = photo ? "Add the question, or tick the box and include it as the first page." : "Add the question so the MFM team knows what you were asked.";
      $("qBox").classList.add("invalid"); bad = bad || qText;
    }
    if (!photo && count() < 20) { wc.textContent = "Write at least a paragraph before checking."; bad = bad || text; }
    if (photo && !PAGES.length) { pc.textContent = "Add at least one page: take a photo, or choose from your gallery or files."; pc.classList.add("bad"); bad = bad || $("w-files").closest(".pick-btn"); }
    if (!bad && photo && PAGES.some(p => p.warn) && !blurOk) {
      const ns = PAGES.map((p, i) => p.warn ? i + 1 : 0).filter(Boolean);
      pc.textContent = `Page ${ns.join(", ")} ${ns.length > 1 ? "look" : "looks"} ${PAGES.find(p => p.warn).warn === "dark" ? "too dark" : "blurry"} to read well. Retake ${ns.length > 1 ? "them" : "it"} flat, in good light, or press Check my answer again to send anyway.`;
      pc.classList.add("bad"); blurOk = true; bad = $("photoBox");
    }
    if (bad) { (bad.focus ? bad : text).focus({ preventScroll: true }); bad.scrollIntoView({ block: "center", behavior: XA.reduce ? "auto" : "smooth" }); XA.sfx.error && XA.sfx.error(); }
    return !bad;
  }

  /* a real student's answer: pages to storage, then one row in submissions */
  async function sendReal(photo, test) {
    const btn = $("wSubmit"); btn.disabled = true;
    const label = taskLabel(), n = PAGES.length;
    result.hidden = false; result.innerHTML = `<h3>Sending your ${esc(label.toLowerCase())}</h3><ol class="steps-run"><li class="now">${photo ? `Uploading your pages (<span id="upN">0</span> of ${n})` : "Saving your answer"}</li><li>Sending it to the MFM team</li></ol>`;
    const paths = [];
    try {
      const { data: u } = await DB.auth.getUser(); if (!u || !u.user) throw new Error("signed out");
      await aiQuota();
      if (!test && !AS && AIQ && AIQ.on && AIQ.used >= AIQ.limit) throw new Error("ai_limit");
      if (photo) {
        const stamp = Date.now();
        for (let i = 0; i < PAGES.length; i++) {
          const p = PAGES[i], blob = p.pdf ? p.file : await shrink(p.file);
          if (!blob) throw new Error("photo_format");
          const type = p.pdf ? "application/pdf" : (blob.type || "image/jpeg"), ext = p.pdf ? "pdf" : type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
          const path = `${u.user.id}/${stamp}-${String(i + 1).padStart(2, "0")}.${ext}`;
          const { error } = await DB.storage.from("papers").upload(path, blob, { contentType: type, upsert: false });
          if (error) throw error; paths.push(path);
          const c = document.getElementById("upN"); if (c) c.textContent = i + 1;
        }
      }
      const lis = result.querySelectorAll("li"); lis[0].className = "done"; lis[1].className = "now";
      const q = qText.value.trim(), no = qno.value.trim();
      const row = { student_id: u.user.id, mode: test ? "test" : "practice",
        paper: (label + (no ? " · " + no : "")).slice(0, 160), task: task.value, question_no: no || null, max_marks: Number(maxIn.value),
        question: q || null, question_in_pages: photo && qPages.checked, answer_text: photo ? null : text.value.trim().slice(0, 20000), image_paths: paths, mock_id: MOCK && !AS ? MOCK.id : null, to_sir: TO_SIR && test && !MOCK && !AS, speed: !test && !MOCK && !AS ? ((document.querySelector("input[name=speed]:checked") || {}).value === "quick" ? "quick" : "reviewed") : null, lecture_id: AS ? AS.id : null };
      // both parts in one upload: the same pages go in as one row per part, each marked on its own
      const { error } = await DB.from("submissions").insert(AS && AS.both ? AS.both.map(x => ({ ...row, lecture_id: x.id, both_parts: true })) : row);
      if (error) throw error;
      lis[1].className = "done";
      const ai = AIQ && AIQ.on, wasMock = MOCK, wasSir = TO_SIR, wasAs = AS; TO_SIR = false;
      if (wasAs) { asClear(true); loadPick(); result.insertAdjacentHTML("beforeend", `<p><span class="status wait">${wasAs.both ? "Both parts sent" : "Sent"}</span></p><p>Your <b>${h((wasAs.both || [wasAs]).map(x => String(x.title).split(" · ").slice(-1)[0]).join(" + "))}</b> is checked in the next batch, within 24–48 hours${wasAs.release === "sir" ? ", then Sir Fazil approves your marks" : ""}. You'll get a notification when your marks are in, and they show on the Assignments page of your portal.</p><p><a class="btn btn-sm" href="#mine">See my checks</a> <a class="btn btn-sm btn-line" href="/portal#assignments">My assignments</a></p>`);
        aiRefresh(student(), true); text.value = ""; qText.value = ""; qno.value = ""; qPages.checked = !$("photoBox").hidden; maxTouched = false; taskChanged(); clearPages();
        try { localStorage.removeItem("xa-draft2"); } catch (e) {} XA.sfx.success && XA.sfx.success(); btn.disabled = false; return; }
      if (wasSir) { result.insertAdjacentHTML("beforeend", `<p><span class="status wait">Sent to Sir Fazil</span></p><p>Your test went straight to Sir Fazil. He checks it himself, and you'll get a notification when your marks are in.</p><p><a class="btn btn-sm" href="#mine">See my checks</a></p>`);
        aiRefresh(student(), true); text.value = ""; qText.value = ""; qno.value = ""; qPages.checked = !$("photoBox").hidden; maxTouched = false; taskChanged(); clearPages();
        try { localStorage.removeItem("xa-draft2"); } catch (e) {} XA.sfx.success && XA.sfx.success(); btn.disabled = false; return; }
      if (wasMock) { useMock(null); loadMocks(); }
      result.insertAdjacentHTML("beforeend", wasMock ? `<p><span class="status wait">Mock sent</span></p><p>Your ${h(wasMock.title)} answer is checked by the MFM team, then Sir Fazil approves your marks. You'll get a notification.</p><p><a class="btn btn-sm" href="#mine">See my checks</a></p>` : ai
        ? `<p><span class="status ${test || AIQ.practice_batch ? "wait" : "ok"}">${test ? "Sent to your teacher" : AIQ.practice_batch ? "Back within 24–48 hours" : "Checking now"}</span></p><p>${test ? "Your campus teacher approves it, then it's checked by the MFM team with your class. Your teacher reviews the marks and releases them to everyone together, and you'll get a notification." : (AIQ.practice_batch ? "It comes back to you within 24–48 hours. Your result shows under Your recent checks, with a notification." : "Your result shows under Your recent checks in a minute or two, with a notification when it's ready.")}</p><p><a class="btn btn-sm" href="#mine">See my checks</a></p>`
        : `<p><span class="status ${test ? "wait" : "ok"}">With Sir Fazil for marking</span></p><p>${test ? "Your test answer is with Sir Fazil. Your marks appear once he approves them, and you'll get a notification." : "Your answer is with Sir Fazil's team. Marks and comments appear under Your recent checks, with a notification when they're ready."}</p><p><a class="btn btn-sm" href="#mine">See my checks</a></p>`);
      aiRefresh(student(), true);
      text.value = ""; qText.value = ""; qno.value = ""; qPages.checked = !$("photoBox").hidden; maxTouched = false; taskChanged(); clearPages();
      try { localStorage.removeItem("xa-draft2"); } catch (e) {}
      XA.sfx.success && XA.sfx.success();
    } catch (e) {
      if (paths.length) { try { await DB.storage.from("papers").remove(paths); } catch (x) {} }
      const m = String((e && (e.message || e.hint)) || "");
      result.insertAdjacentHTML("beforeend", `<p><span class="status wait">Not sent</span></p><p>${
        /ai_limit/.test(m) ? `You've used your ${AIQ ? AIQ.limit : 10} paper checks this month. Ask Sir Fazil if you need more.`
        : /test_limit/.test(m) ? `You've sent your ${AIQ && AIQ.test_limit > 1 ? AIQ.test_limit + " tests" : "test"} for this month. The next one opens on the 1st, or ask Sir Fazil.`
        : /ai_full/.test(m) ? "The checker is full for this month. Send it as practice, or ask Sir Fazil; it opens again on the 1st."
        : /mock_closed/.test(m) ? "This mock is closed now. Ask Sir Fazil if you still need to send it."
        : /mock_done/.test(m) ? "You've already sent this mock."
        : /assignment_done/.test(m) ? "You've already sent this assignment. Your marks show on the Assignments page of your portal."
        : /assignment_closed/.test(m) ? "The due date has passed and Sir Fazil has closed this assignment."
        : /assignment_gone/.test(m) ? "This assignment isn't open for you any more."
        : /ai_off/.test(m) ? "The checker is paused for an upgrade, so tests can't be sent right now. Try again a little later."
        : /question_missing/.test(m) ? "Add the question first, then send it again."
        : /photo_format/.test(m) ? "One of your photos is in a format the team can't read. Take it again with the camera button, or send a screenshot of it."
        : /too_many_pages/.test(m) ? `One answer can have up to ${MAX_PAGES} pages.`
        : /signed out/.test(m) ? "You're signed out. Sign in again and send it."
        : /exceeded|too large|payload/i.test(m) ? "One of the files is too big. Send photos instead, or a smaller PDF."
        : /unchecked_limit/.test(m) ? "You've already sent a test to Sir Fazil unchecked this month. Ask him in class, or wait for the 1st."
        : "It didn't go through. Check your internet and try again; your answer is still here."}</p>${/test_limit|ai_full/.test(m) ? overHtml() : ""}`);
      TO_SIR = false;
      if (/ai_limit|test_limit|ai_full|ai_off|mock_|unchecked/.test(m)) aiRefresh(student());
      XA.sfx.error && XA.sfx.error();
    }
    btn.disabled = false;
  }
  $("wSubmit").addEventListener("click", () => {
    if (PAUSED || !check()) return;
    const photo = via() === "photo", test = document.querySelector("input[name=mode]:checked").value === "test";
    const me = student();
    if (me && DB) return sendReal(photo, test);
    XA.openModal && XA.openModal("signin");
  });

  /* ---- paused: when Sir switches the paper checking off, the page says so (everyone sees it) ---- */
  let PAUSED = false;
  function setPaused(p) {
    PAUSED = p;
    $("paused").hidden = !p; $("wsPaused").hidden = !p;
    document.body.classList.toggle("ai-paused", p);
    const btn = $("wSubmit");
    if (p) btn.disabled = true; else btn.disabled = !!(AIQ && AIQ.on && AIQ.used >= AIQ.limit);
    if (p) $("wQuota").hidden = true;
    hint();
  }
  (async () => {
    if (!DB) return;
    try { const { data } = await DB.rpc("ai_status"); if (data && typeof data.on === "boolean") setPaused(!data.on); } catch (e) {}
  })();
  /* ---- Paper checks: this month's allowance and the student's recent results ---- */
  const h = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  async function aiQuota() {
    try { const { data } = await DB.rpc("my_ai_quota"); AIQ = data && data.ok ? data : null; } catch (e) { AIQ = null; }
    const q = $("wQuota"), btn = $("wSubmit");
    if (AIQ) setPaused(!AIQ.on);
    if (!AIQ || PAUSED) { q.hidden = true; $("wAsk").hidden = true; btn.disabled = PAUSED; return; }
    const left = Math.max(0, AIQ.limit - AIQ.used), used = Math.min(AIQ.used, AIQ.limit);
    const tl = AIQ.test_limit ?? 0, tu = Math.min(AIQ.tests_used ?? 0, tl), tleft = Math.max(0, tl - tu);
    q.hidden = false; q.className = "quota" + (AIQ.on && left === 0 ? " out" : "");
    /* "5 + 1": one circle per practice check, a plus, then one square per test; filled = used */
    const course = AIQ.period === "course", big = AIQ.limit > 24;
    const per = course ? `until your exam${AIQ.until ? " (" + new Date(AIQ.until).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) + ")" : ""}` : "this month";
    /* a section buyer: what a little more opens */
    const owned = Array.isArray(AIQ.sections) ? AIQ.sections : [], price = set => { const a = set.filter(x => x[0] === "1").length, b = set.filter(x => x[0] === "2").length; const v = (a === 4 ? 11000 : a * 3000) + (b === 4 ? 11000 : b * 3000); return a + b === 8 ? Math.min(v, 20000) : v; };
    const rs = n => "Rs " + n.toLocaleString("en-PK");
    const up = course && owned.length && owned.length < 8 ? (() => {
      const all = ["1.1", "1.2", "1.3", "1.4", "2.1", "2.2", "2.3", "2.4"], mine = price(owned), p1 = owned.some(x => x[0] === "1"), paper = p1 ? "1" : "2";
      const withPaper = [...new Set(owned.concat(all.filter(x => x[0] === paper)))], toPaper = price(withPaper) - mine, toAll = 20000 - mine;
      return `<span class="q-up">${toPaper > 0 && withPaper.length < 8 ? `Pay <b>${rs(toPaper)}</b> more for the whole of Paper ${paper} · ` : ""}<b>${rs(toAll)}</b> more for the full course (100 checks). <a href="/#sections">Add sections</a></span>`;
    })() : "";
    const dots = big ? `<span class="q-bar" role="img" aria-label="${used} of ${AIQ.limit} checks used"><i style="width:${Math.round(used / Math.max(1, AIQ.limit) * 100)}%"></i></span>` : `<span class="q-dots" role="img" aria-label="${used} of ${AIQ.limit} practice checks${tl ? ` and ${tu} of ${tl} tests` : ""} used this month">${Array.from({ length: AIQ.limit }, (_, i) => `<i class="${i < used ? "on" : ""}" style="--i:${i}"></i>`).join("")}${tl ? `<span class="q-plus" aria-hidden="true">+</span>${Array.from({ length: tl }, (_, i) => `<i class="q-test${i < tu ? " on" : ""}" style="--i:${AIQ.limit + i}"></i>`).join("")}` : ""}</span>`;
    loadAsk(); loadMocks();
    q.innerHTML = !AIQ.on ? "Answers go to Sir Fazil's team to mark."
      : `<span class="q-top"><b>${left === 0 ? "No practice checks left" : `${left} of ${AIQ.limit} practice checks left`}${tl ? ` + ${tleft} ${tleft === 1 ? "test" : "tests"}` : ""}</b><small>${per}</small></span>${dots}
         <span class="q-note">${left === 0 ? (course ? "You've used your checks. Add more sections for more checks, or ask Sir Fazil below." : "Your checks come back on the 1st. Need more before then? Ask Sir Fazil below.")
           : AIQ.room === false ? "Your answers this month go to Sir Fazil's team to mark."
           : big ? "Answers sent back for a missing question don't use one." : "Circles are practice checks, squares are tests. Answers sent back for a missing question don't use one."}</span>${up}`;
    hint();
  }

  /* ---- classwork from a class in the portal: /paper-checker?cw=<lesson> fills in Sir Fazil's question, the task
     and the marks; the student adds their answer. It's a practice check, so it uses one of their practice checks. ---- */
  let CW = null, cwTried = false, AS = null;
  function asClear(keepUrl) {
    AS = null; const bar = document.getElementById("cwBar"); if (bar) bar.hidden = true;
    qText.readOnly = false; maxIn.readOnly = false; ws.classList.remove("is-asg"); document.querySelectorAll(".aq-go.on").forEach(b => b.classList.remove("on"));
    const sb = $("wSubmit"), hn = $("wHint"); if (sb.dataset.label) sb.textContent = sb.dataset.label; if (hn.dataset.label) hn.textContent = hn.dataset.label;
    if (!keepUrl) { qText.value = ""; qno.value = ""; maxTouched = false; taskChanged(); }
    try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) {}
  }
  async function loadAssignment(id, idB) {
    const get = async x => { try { return (await DB.rpc("lecture_extras", { p_lecture: x })).data; } catch (e) { return null; } };
    const [r, rb] = await Promise.all([get(id), idB ? get(idB) : null]);
    let bar = document.getElementById("cwBar");
    if (!bar) { bar = document.createElement("div"); bar.id = "cwBar"; bar.className = "cw-bar"; $("wMocks").before(bar); }
    const stop = (t, s) => { bar.innerHTML = `<span class="cw-bar__k">Assignment</span><div><b>${t}</b><span>${s}</span></div><button class="link-btn" type="button" id="cwOff">Back</button>`; bar.hidden = false; $("cwOff").addEventListener("click", () => asClear()); };
    for (const x of idB ? [r, rb] : [r]) {
      if (!x || !x.ok || x.kind !== "assignment") return stop("This question isn't open for you", "Open it again from the Assignments page of your portal.");
      if (x.mine) return stop(`${h(x.title)}: already sent`, x.mine.state === "marked" ? `Your marks: ${+x.mine.marks}/${x.mine.max}.` : "It's being checked; you'll get a notification.");
      if (!x.open) return stop(`${h(x.title)} is closed`, "The due date has passed.");
    }
    AS = r; AS.both = idB ? [r, rb] : null; if (MOCK) useMock(null);
    const p = document.querySelector("input[name=mode][value=practice]"); if (p) { p.checked = true; p.dispatchEvent(new Event("change", { bubbles: true })); }
    if (r.task && [...task.options].some(o => o.value === r.task)) { task.value = r.task; task.dispatchEvent(new Event("change")); if (task._x) task._x.sync(); }
    maxIn.value = r.max; maxTouched = true; maxIn.readOnly = true;
    qText.value = r.classwork || ""; qText.readOnly = true; qno.value = ("Assignment · " + r.title).slice(0, 40);
    const all = AS.both || [r], name = x => String(x.title).split(" · ").slice(-1)[0], tot = all.reduce((t, x) => t + +x.max, 0);
    const late = r.due && new Date(r.due) < new Date();
    const due = r.due ? (late ? "Past the due date: it will be marked late." : "Due " + new Date(r.due).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + ".") : "";
    bar.innerHTML = `<span class="cw-bar__k">${AS.both ? "Both parts" : "Uploading"}</span>
      <div><b>${h(all.map(name).join(" + "))} · ${tot} marks</b>
        ${all.map(x => `<q class="cw-bar__q">${h(x.classwork || "")}</q>`).join("")}
        <span class="cw-bar__n">${AS.both ? "Put both answers in one PDF or one set of photos, part (a) first, then part (b)." : "Add clear photos or a PDF of your answer."} Up to 5 pages. ${due}</span></div>
      <button class="link-btn" type="button" id="cwOff">Back</button>`;
    bar.hidden = false;
    $("cwOff").addEventListener("click", () => { asClear(); const pk = document.getElementById("asgPick"); if (pk) pk.scrollIntoView({ block: "start", behavior: XA.reduce ? "auto" : "smooth" }); });
    // only the question, the upload and the send button: the rest of the form is hidden
    ws.classList.add("is-asg");
    const ph = document.querySelector("input[name=via][value=photo]"); if (ph && !ph.checked) { ph.checked = true; ph.dispatchEvent(new Event("change", { bubbles: true })); }
    $("wSubmit").dataset.label = $("wSubmit").dataset.label || $("wSubmit").textContent; $("wSubmit").textContent = AS.both ? "Send both parts" : "Send " + name(r);
    $("wHint").dataset.label = $("wHint").dataset.label || $("wHint").textContent; $("wHint").textContent = "Checked in the next batch. You'll get a notification when your marks are in.";
    setTimeout(() => bar.scrollIntoView({ block: "start", behavior: XA.reduce ? "auto" : "smooth" }), 200);
  }
  /* ---- the assignment picker: every assignment as cards, one question per card; Part (a) and Part (b)
     of the same question sit side by side, so the student picks one and only adds the photos ---- */
  async function loadPick() {
    const box = document.getElementById("asgPick"); if (!box || !DB) return;
    let d = null; try { d = (await DB.rpc("assignment_student")).data; } catch (e) {}
    const L = d && d.ok ? (d.list || []) : [];
    if (!L.length) { box.hidden = true; return; }
    const sets = new Map(), SET = new Map((d.sets || []).map(x => [x.id, x]));
    L.forEach(r => { const k = r.set_id || r.id; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(r); });
    const lab = r => r.set_id ? String(r.title).split(" · ").slice(1).join(" · ") || r.title : r.title;
    const isB = r => /^B/.test(r.part || "") || /b$/.test(r.task || "");
    const tail = /\s*\(\s*[ab]\s*\)\s*$/i;
    const base = r => tail.test(lab(r)) ? lab(r).replace(tail, "").trim().toLowerCase() : "#" + r.id;
    const pn = r => isB(r) ? "Part (b)" : "Part (a)";
    const IC_UP = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>`;
    const IC_OK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
    const IC_WAIT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`;
    const stTxt = r => r.state === "marked" ? `${+r.marks}/${+r.max}` : r.state === "returned" ? "Returned" : r.state === "incomplete" ? "Needs a fix" : r.missed ? "Missed" : "Being checked";
    const btn = r => r.state === "todo" && !r.missed
      ? `<button class="aq-go" type="button" data-asg="${h(r.id)}"><span class="aq-go__i">${IC_UP}</span><span class="aq-go__t"><b>Upload ${pn(r)}</b><small>${+r.max} marks</small></span></button>`
      : `<div class="aq-go aq-go--done aq-go--${r.state === "marked" ? "ok" : r.missed ? "bad" : "wait"}"><span class="aq-go__i">${r.state === "marked" ? IC_OK : IC_WAIT}</span><span class="aq-go__t"><b>${pn(r)}</b><small>${stTxt(r)}</small></span></div>`;
    const dueTxt = d => new Date(d).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    let out = "";
    for (const [k, rows] of sets) {
      const S = SET.get(k), head = S ? S.title : rows[0].title, sent = rows.filter(r => r.state !== "todo").length;
      const groups = new Map(); rows.forEach(r => { const g = rows.length > 1 ? base(r) : "#" + r.id; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); });
      const cards = [...groups.values()].map(g => { g.sort((a, b) => isB(a) - isB(b)); const nm = S ? (lab(g[0]).replace(tail, "") || lab(g[0])) : "Q";
        return `<article class="aq${g.every(r => r.state !== "todo") ? " aq--done" : ""}"><header class="aq-h"><span class="aq-n">${h(nm)}</span><span class="aq-m">${g.map(pn).join(" + ")}<b>${g.reduce((t, r) => t + +r.max, 0)} marks</b></span></header>
          <div class="aq-qs">${g.map(r => `<p class="aq-q"><i>${isB(r) ? "b" : "a"}</i><span>${h(String(r.q || "").replace(/^\s*Q?\d+\s*\(\s*[ab]\s*\)\s*/i, ""))}</span></p>`).join("")}</div>
          <div class="aq-btns">${g.map(btn).join("")}</div>${g.length === 2 && g.every(r => r.state === "todo" && !r.missed) ? `<button class="aq-both" type="button" data-asg="${h(g[0].id)}" data-asg-b="${h(g[1].id)}">${IC_UP}<span>Both parts together <small>one PDF or one set of photos</small></span></button>` : ""}</article>`; }).join("");
      const max = S ? +S.max : +rows[0].max, pct = Math.round(sent / rows.length * 100);
      out += `<section class="aset"><header class="aset-h"><div class="aset-t"><span class="aset-k">Assignment</span><h3>${h(head)}</h3>
          <div class="aset-meta"><span><b>${max}</b> marks</span>${S && +S.ontime_max ? `<span>+${+S.ontime_max} for sending every part on time</span>` : ""}${rows[0].due ? `<span>Due ${dueTxt(rows[0].due)}</span>` : ""}${S && S.marked ? `<span class="aset-sc"><b>${+S.marks}/${max}</b> so far</span>` : ""}</div></div>
        <div class="aset-prog" role="img" aria-label="${sent} of ${rows.length} parts sent"><span><b>${sent}</b>/${rows.length} sent</span><i><u style="width:${pct}%"></u></i></div></header>
        <div class="aq-row">${cards}</div></section>`;
    }
    box.innerHTML = `<div class="asg-pick__h"><b>Your assignments</b><span>Pick a question and add the photos of your answer. Sir's question and the marks are filled in for you.</span></div>` + out;
    box.hidden = false;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-asg]"); if (!b) return;
    document.querySelectorAll(".aq-go.on,.aq-both.on").forEach(x => x.classList.remove("on")); b.classList.add("on");
    loadAssignment(b.dataset.asg, b.dataset.asgB || null);
  });

  async function loadClasswork() {
    if (cwTried || !DB) return; cwTried = true;
    let id = "", aid = ""; try { const u = new URLSearchParams(location.search); id = u.get("cw") || ""; aid = u.get("as") || ""; } catch (e) {}
    if (/^[0-9a-f-]{36}$/i.test(aid)) return loadAssignment(aid);
    if (!/^[0-9a-f-]{36}$/i.test(id)) return;
    let r = null; try { r = (await DB.rpc("lecture_extras", { p_lecture: id })).data; } catch (e) {}
    if (!r || !r.ok || !r.classwork || MOCK) return;
    CW = r;
    const p = document.querySelector("input[name=mode][value=practice]"); if (p) { p.checked = true; p.dispatchEvent(new Event("change", { bubbles: true })); }
    if (r.task && [...task.options].some(o => o.value === r.task)) { task.value = r.task; task.dispatchEvent(new Event("change")); if (task._x) task._x.sync(); }
    if (r.max) { maxIn.value = r.max; maxTouched = true; }
    qText.value = r.classwork; qno.value = ("Classwork · " + r.title).slice(0, 40);
    let bar = document.getElementById("cwBar");
    if (!bar) { bar = document.createElement("div"); bar.id = "cwBar"; bar.className = "cw-bar"; $("wMocks").before(bar); }
    bar.innerHTML = `<span class="cw-bar__k">Classwork</span><div><b>${h(r.title)}</b><span>Sir Fazil's question and the marks are filled in from your class. Add your answer below and check it.</span></div><button class="link-btn" type="button" id="cwOff">Clear</button>`;
    bar.hidden = false;
    $("cwOff").addEventListener("click", () => { CW = null; bar.hidden = true; qText.value = ""; qno.value = ""; maxTouched = false; taskChanged();
      try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) {} });
    setTimeout(() => $("w-q").scrollIntoView({ block: "center", behavior: XA.reduce ? "auto" : "smooth" }), 350);
  }

  /* ---- Sir Fazil's mocks for this student's campus: upload the answer once; it goes to Sir after the Paper checks it ---- */
  let MOCKS = [], MOCK = null;
  const MOCK_ST = { received: "Received · Sir Fazil checks them together", queued: "Being checked, back with your class", marking: "Being checked", ai_done: "With Sir Fazil", pending_review: "With Sir Fazil", approved: "Marked", returned: "Returned with comments", incomplete: "Needs one more thing" };
  async function loadMocks() {
    try { const { data } = await DB.rpc("my_mocks"); MOCKS = Array.isArray(data) ? data : []; } catch (e) { MOCKS = []; }
    if (MOCK && !MOCKS.some(m => m.id === MOCK.id && !m.done)) useMock(null);
    drawMocks();
  }
  function drawMocks() {
    const box = $("wMocks");
    if (!MOCKS.length || PAUSED) { box.hidden = true; return; }
    const tname = v => { const o = [...task.options].find(o => o.value === v); return o ? o.text.replace(/\s*\(.*\)$/, "") : v; };
    box.innerHTML = `<b class="mocks-h">Mocks from Sir Fazil</b>${MOCKS.map(m => `
      <div class="mock${MOCK && MOCK.id === m.id ? " on" : ""}"><div><b>${h(m.title)}</b><span>${h(tname(m.task))} · ${h(m.max)} marks${m.closes ? ` · upload by ${h(dShort(new Date(new Date(m.closes) - 1)))}` : ""}</span></div>
        ${m.done ? `<span class="status ${m.status === "approved" ? "ok" : "wait"}">${h(MOCK_ST[m.status] || "Sent")}</span>`
          : MOCK && MOCK.id === m.id ? `<button class="link-btn" type="button" data-mock-off>Cancel</button>` : `<button class="btn btn-sm" type="button" data-mock="${h(m.id)}">Upload my mock</button>`}</div>`).join("")}
      ${MOCK ? `<p class="mocks-note">The question and marks are filled in for you. Add your answer below and send it: the MFM team checks it and Sir Fazil approves your marks.</p>` : ""}`;
    box.hidden = false;
  }
  function useMock(m) {
    MOCK = m;
    const modes = document.querySelectorAll("input[name=mode]");
    if (m) {
      task.value = m.task; task.dispatchEvent(new Event("change")); maxIn.value = m.max; maxTouched = true; qText.value = m.question || ""; qno.value = "";
      const t = document.querySelector("input[name=mode][value=test]"); if (t) t.checked = true;
    }
    modes.forEach(r => r.disabled = !!m); [task, maxIn, qText].forEach(el => el.readOnly = !!m); task.disabled = !!m; if (task._x) task._x.sync();
    document.getElementById("ws").classList.toggle("mock-on", !!m);
    drawMocks(); hint();
  }
  $("wMocks").addEventListener("click", e => {
    const b = e.target.closest("[data-mock]"); if (b) { useMock(MOCKS.find(m => m.id === b.dataset.mock)); $("w-q").scrollIntoView({ block: "center", behavior: XA.reduce ? "auto" : "smooth" }); return; }
    if (e.target.closest("[data-mock-off]")) { useMock(null); qText.value = ""; maxTouched = false; taskChanged(); }
  });

  /* ---- asking Sir Fazil for more checks this month: how many, why, and (optional) a photo of the timetable or date sheet ---- */
  let REQ = null, askOpen = false, askP = 3, askT = 0, askFile = null;
  async function loadAsk() {
    try { const { data } = await DB.rpc("my_check_requests"); REQ = Array.isArray(data) ? data : []; } catch (e) { REQ = []; }
    drawAsk();
  }
  const dShort = d => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const nChecks = (p, t) => [p ? `${p} practice ${p === 1 ? "check" : "checks"}` : "", t ? `${t} ${t === 1 ? "test" : "tests"}` : ""].filter(Boolean).join(" + ");
  function drawAsk() {
    const box = $("wAsk");
    if (!AIQ || !AIQ.on || PAUSED || !REQ) { box.hidden = true; return; }
    const pend = REQ.find(r => r.state === "pending"), last = REQ.find(r => r.state !== "pending" && Date.now() - new Date(r.decided_at) < 10 * 864e5);
    const out = AIQ.used >= AIQ.limit;
    let html = "";
    if (pend) html += `<p class="ask-st wait"><b>Request sent ${h(dShort(pend.at))}</b><span>You asked Sir Fazil for ${h(nChecks(pend.practice, pend.tests))}. You'll get a notification when he answers.</span></p>`;
    else if (last) html += last.state === "granted"
      ? `<p class="ask-st ok"><b>Sir Fazil gave you ${h(nChecks(last.granted_practice, last.granted_tests))}</b><span>For this month only.${last.note ? " " + h(last.note) : ""}</span></p>`
      : `<p class="ask-st no"><b>Sir Fazil couldn't add more checks this month</b>${last.note ? `<span>${h(last.note)}</span>` : ""}</p>`;
    if (!pend) html += askOpen ? `
      <div class="ask-f">
        <b class="ask-h">Ask Sir Fazil for more checks</b>
        <div class="ask-n">
          <div><span>Practice checks</span><div class="ask-step"><button type="button" data-ap="-1" aria-label="One fewer">−</button><b>${askP}</b><button type="button" data-ap="1" aria-label="One more">+</button></div></div>
          <div><span>Tests</span><div class="ask-step"><button type="button" data-at="-1" aria-label="One fewer">−</button><b>${askT}</b><button type="button" data-at="1" aria-label="One more">+</button></div></div>
        </div>
        <div class="field"><label for="askWhy">Why do you need them?</label><textarea id="askWhy" rows="3" maxlength="600" placeholder="For example: my mocks start on 20 November and I want to practise two answers a week."></textarea></div>
        <div class="field"><span class="label">Timetable or date sheet <small>(optional, a photo helps)</small></span>
          <label class="pick-btn ask-file"><input type="file" id="askFile" accept="image/*,application/pdf,.pdf"><span>${askFile ? h(askFile.name) : "Add a photo or PDF"}</span></label></div>
        <p class="ask-err" id="askErr" hidden></p>
        <div class="ask-go"><button class="btn btn-sm" type="button" id="askSend">Send to Sir Fazil</button><button class="link-btn" type="button" id="askClose">Cancel</button></div>
        <small class="muted">Sir Fazil decides himself. Extra checks are for this month only.</small>
      </div>` : `<button class="ask-open${out ? " hot" : ""}" type="button" id="askOpen">Need more checks this month? <b>Ask Sir Fazil</b></button>`;
    box.innerHTML = html; box.hidden = !html;
  }
  document.addEventListener("click", e => { if (!e.target.closest("[data-askmore]")) return; askOpen = true; drawAsk(); const w = $("wAsk"); if (!w.hidden) { w.scrollIntoView({ block: "center", behavior: XA.reduce ? "auto" : "smooth" }); const t = $("askWhy"); if (t) t.focus({ preventScroll: true }); } });
  $("wAsk").addEventListener("click", async e => {
    if (e.target.closest("#askOpen")) { askOpen = true; drawAsk(); $("askWhy").focus(); return; }
    if (e.target.closest("#askClose")) { askOpen = false; askFile = null; drawAsk(); return; }
    const ap = e.target.closest("[data-ap]"), at = e.target.closest("[data-at]");
    if (ap || at) { const why = $("askWhy").value; if (ap) askP = Math.max(0, Math.min(10, askP + +ap.dataset.ap)); else askT = Math.max(0, Math.min(2, askT + +at.dataset.at)); drawAsk(); $("askWhy").value = why; return; }
    if (!e.target.closest("#askSend")) return;
    const why = $("askWhy").value.trim(), err = $("askErr"), go = $("askSend");
    const bad = askP + askT === 0 ? "Choose how many checks you need." : why.length < 10 ? "Tell Sir Fazil in a sentence why you need them." : "";
    if (bad) { err.textContent = bad; err.hidden = false; return; }
    go.disabled = true; go.textContent = "Sending…"; err.hidden = true;
    let path = null;
    try {
      const { data: u } = await DB.auth.getUser(); if (!u || !u.user) throw new Error("signed out");
      if (askFile) {
        const f = askFile.type === "application/pdf" ? askFile : await shrink(askFile);
        if (!f) throw new Error("photo_format");
        if (f.size > 9.5e6) throw new Error("too large");
        path = `${u.user.id}/request-${Date.now()}.${askFile.type === "application/pdf" ? "pdf" : "jpg"}`;
        const { error } = await DB.storage.from("papers").upload(path, f, { contentType: askFile.type === "application/pdf" ? "application/pdf" : "image/jpeg", upsert: false });
        if (error) throw error;
      }
      const { data, error } = await DB.rpc("request_checks", { p_practice: askP, p_tests: askT, p_reason: why, p_file: path });
      if (error || !data || !data.ok) throw new Error((data && data.reason) || "failed");
      askOpen = false; askFile = null; XA.sfx && XA.sfx.success && XA.sfx.success(); loadAsk();
    } catch (x) {
      const m = String((x && x.message) || "");
      err.textContent = m === "pending" ? "You already have a request with Sir Fazil." : m === "too_many" ? "You've asked 3 times this month. Speak to Sir Fazil in class."
        : /photo_format/.test(m) ? "That photo can't be read. Send a JPG or PNG, or a screenshot." : /too large/.test(m) ? "That file is too big. Send a photo instead."
        : /signed out/.test(m) ? "You're signed out. Sign in again." : "It didn't go through. Check your internet and try again.";
      err.hidden = false; go.disabled = false; go.textContent = "Send to Sir Fazil";
    }
  });
  $("wAsk").addEventListener("change", e => { if (e.target.id === "askFile" && e.target.files[0]) { askFile = e.target.files[0]; const why = $("askWhy").value; drawAsk(); $("askWhy").value = why; } });

  /* this month's test is used (or the month's money): first ask Sir for another test; only then, and at most a
     few times a month, send it to him unchecked. Both are small, so they're used only when really needed. */
  let TO_SIR = false;
  function overHtml() {
    const n = AIQ && AIQ.unchecked_left ? AIQ.unchecked_left : 0;
    return `<p class="over"><button type="button" class="over-a" data-askmore data-asktest>Ask Sir Fazil for another test</button>${n ? `<span class="over-or">or</span><button type="button" class="over-b" data-tosir>send this one to him unchecked</button><small>${n} left this month · he checks it himself</small>` : ""}</p>`;
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-asktest]")) { askP = 0; askT = 1; }
    const b = e.target.closest("[data-tosir]"); if (!b) return;
    if (!check()) return;
    TO_SIR = true; const t = document.querySelector("input[name=mode][value=test]"); if (t) t.checked = true;
    sendReal(via() === "photo", true);
  }, true);
  function hint() {
    const test = document.querySelector("input[name=mode]:checked").value === "test", ai = !AIQ || AIQ.on;
    $("wHint").textContent = PAUSED ? "The checker is paused for an upgrade." : MOCK ? "Your mock is checked by the MFM team, then Sir Fazil approves the marks before you see them."
      : test ? "Tests are checked by the MFM team, then Sir Fazil approves the marks before you see them."
      : ai ? ((document.querySelector("input[name=speed]:checked") || {}).value === "quick" ? "Instant check through our trained AI, usually back in about 30 minutes. You'll get a notification." : "Checked by an experienced team within 24 hours. You'll get a notification.") : "Practice answers come back once Sir Fazil's team marks them.";
    const sb = $("speedBox"); if (sb) sb.hidden = test || !!MOCK || !ai;
    if (MOCK && AIQ && AIQ.on && !PAUSED) { $("wSubmit").disabled = false; return; }
    if (AIQ && AIQ.on && !PAUSED) $("wSubmit").disabled = test ? (AIQ.test_limit != null && (AIQ.tests_used ?? 0) >= AIQ.test_limit) : AIQ.used >= AIQ.limit;
    const over = test && !MOCK && AIQ && AIQ.on && !PAUSED && AIQ.test_limit != null && (AIQ.tests_used ?? 0) >= AIQ.test_limit;
    if (over) $("wHint").textContent = "You've sent this month's test. The next one opens on the 1st.";
    let ov = $("wOver"); if (!ov) { ov = document.createElement("div"); ov.id = "wOver"; $("wSubmit").closest(".ws-foot").insertAdjacentElement("afterend", ov); }
    ov.innerHTML = over ? overHtml() : "";
  }
  document.querySelectorAll("input[name=mode],input[name=speed]").forEach(r => r.addEventListener("change", hint));
  const STATE = { awaiting_ta: ["Pending", "wait"], queued: ["Being checked", "wait"], marking: ["Being checked", "wait"], pending_review: ["With Sir Fazil", "wait"], ai_done: ["Waiting for Sir Fazil", "wait"],
    approved: ["Checked", "ok"], returned: ["Returned with comments", "ok"], incomplete: ["Needs one more thing", "wait"] };
  /* a test goes through the campus teacher: Pending → Approved → Checked → Released */
  const STAGES = [["pending", "Pending"], ["approved", "Approved"], ["checked", "Checked"], ["released", "Released"]];
  const STAGE_NOTE = { pending: "Waiting for your campus teacher to approve it for checking.",
    approved: "Approved. It's checked by the MFM team with your class, within 24–48 hours.",
    checked: "Checked. Your teacher is reviewing the marks and releases them with your class." };
  function track(stage) {
    const at = STAGES.findIndex(x => x[0] === stage);
    return `<ol class="chk-track" aria-label="Where your test is">${STAGES.map(([k, t], i) => `<li class="${i < at ? "done" : i === at ? "now" : ""}"${i === at ? ' aria-current="step"' : ""}><i></i><span>${t}</span></li>`).join("")}</ol>`;
  }
  function card(c) {
    if (c.stage === "sent_back") c = { ...c, status: "returned" };
    const st = c.stage && STAGES.some(x => x[0] === c.stage) ? [STAGES.find(x => x[0] === c.stage)[1], c.stage === "released" ? "ok" : "wait"] : STATE[c.status] || ["With Sir Fazil", "wait"], f = c.feedback || {}, done = c.marks != null;
    const when = new Date(c.at).toLocaleDateString(undefined, { day: "numeric", month: "short" });
    const pts = (f.points || []).map(p => `<li class="pt ${p.kind === "good" ? "good" : "fix"}"><b>${h(p.title)}</b>${p.quote ? `<q>${h(p.quote)}</q>` : ""}<span>${h(p.comment)}</span></li>`).join("");
    if (c.mode === "practice" && c.speed === "reviewed" && (c.status === "ai_done" || c.status === "pending_review")) st[0] = "With an MFM examiner";
    const back = c.speed === "reviewed" ? "With an experienced MFM examiner. It usually comes back within 24 hours, with a notification." : "Back to you within 24–48 hours. You'll get a notification.";
    const wait = c.stage && STAGE_NOTE[c.stage] ? STAGE_NOTE[c.stage] : c.mode === "practice" && c.speed === "reviewed" && (c.status === "ai_done" || c.status === "pending_review") ? "An experienced MFM examiner is checking it. It usually comes back within 24 hours."
      : c.status === "queued" ? (c.mode === "test" ? "Being checked. It comes back to you with everyone in your class." : back)
      : c.status === "marking" ? "This usually takes a minute or two."
      : c.status === "ai_done" ? "Checked. Sir Fazil approves test marks before you see them."
      : c.mode === "test" ? "Your marks show here once Sir Fazil approves them." : "Sir Fazil's team will mark this and you'll get a notification.";
    return `<article class="chk glass glass-paper">
      <header><div><b>${h(c.paper || "Answer")}</b><span class="muted">${c.mode === "test" ? "Test" : "Practice"} · ${h(when)}${c.pages ? ` · ${c.pages} file${c.pages > 1 ? "s" : ""}` : ""}</span></div>
        ${done ? `<span class="chk-mark">${h(c.marks)}${c.max != null ? `<small>/${h(c.max)}</small>` : ""}</span>` : c.status === "returned" ? `<span class="status ok">${st[0]}</span>` : `<span class="status ${st[1]}">${st[0]}</span>`}</header>
      ${c.status === "incomplete" ? `<p class="chk-fix">${h(c.reason || "Add the question and send it again.")}</p><p class="muted">This didn't use one of your checks.</p><p><a class="btn btn-sm" href="#workspace">Send it again</a></p>`
      : done || c.status === "returned" ? `${f.band ? `<p class="chk-band">${/band|level/i.test(f.band) ? "" : "Band "}${h(f.band)}</p>` : ""}${f.summary ? `<p>${h(f.summary)}</p>` : ""}
      ${c.comment ? `<p class="chk-sir"><b>Sir Fazil:</b> ${h(c.comment)}</p>` : ""}
      ${pts ? `<ul class="chk-pts">${pts}</ul>` : ""}
      ${(f.next_steps || []).length ? `<div class="chk-next"><b>Next time</b><ol>${f.next_steps.map(x => `<li>${h(x)}</li>`).join("")}</ol></div>` : ""}
      ${c.model_answer ? `<details><summary>Model answer</summary><div class="chk-model">${h(c.model_answer)}</div></details>` : ""}
      ${f.transcript ? `<details><summary>Parts the team couldn't read</summary><div class="chk-model">${h(f.transcript)}</div></details>` : ""}
      ${c.lite ? `<p class="chk-lite">Checked with the quick checker this time, to keep this month's checking within budget. <button type="button" class="chk-lite-a" data-askmore>Ask Sir Fazil for more</button></p>` : ""}
      ${!c.by_ai && c.mode === "practice" && c.status === "approved" ? `<p class="chk-ai"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>Checked by an experienced MFM examiner</p>` : ""}${c.by_ai && c.mode === "practice" && c.speed ? `<p class="chk-ai"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>Checked by the MFM team</p>` : ""}${c.by_ai && c.mode === "test" ? `<p class="chk-ai"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>Checked by the MFM team for Sir Fazil's standard</p>` : ""}`
      : `<p class="muted">${wait}</p>${c.comment ? `<p class="chk-sir"><b>Sir Fazil:</b> ${h(c.comment)}</p>` : ""}`}
      ${c.stage && c.stage !== "sent_back" ? track(c.stage) : ""}
      ${c.stage === "sent_back" ? `<p class="chk-fix">${h(c.reason || "Your teacher sent this back.")}</p><p class="muted">This didn't use your test for the month. Send it again when it's ready.</p>` : ""}
    </article>`;
  }
  /* the checked papers: one short row each; tapping a row opens that paper on its own, with a Back button,
     so the whole list doesn't take up the page (the phone's back button closes it too) */
  let MINE = [], OPEN = null;
  const keyOf = c => String(c.id || (c.at + "|" + (c.paper || "")));
  function rowOf(c) {
    const cc = c.stage === "sent_back" ? { ...c, status: "returned" } : c;
    const st = cc.stage && STAGES.some(x => x[0] === cc.stage) ? [STAGES.find(x => x[0] === cc.stage)[1], cc.stage === "released" ? "ok" : "wait"] : STATE[cc.status] || ["With Sir Fazil", "wait"];
    if (cc.mode === "practice" && cc.speed === "reviewed" && (cc.status === "ai_done" || cc.status === "pending_review")) st[0] = "With an MFM examiner";
    const when = new Date(cc.at).toLocaleDateString(undefined, { day: "numeric", month: "short" });
    const right = cc.marks != null ? `<span class="chk-row__m">${h(cc.marks)}${cc.max != null ? `<small>/${h(cc.max)}</small>` : ""}</span>` : `<span class="status ${st[1]}">${cc.status === "returned" ? "Returned" : st[0]}</span>`;
    return `<button type="button" class="chk-row" data-k="${h(keyOf(c))}"><span class="chk-row__t"><b>${h(String(cc.paper || "Answer").replace(/^(Practice|Test) · /, ""))}</b><small>${cc.mode === "test" ? "Test" : "Practice"} · ${h(when)}${cc.pages ? ` · ${cc.pages} file${cc.pages > 1 ? "s" : ""}` : ""}</small></span>${right}<i class="chk-row__go" aria-hidden="true"></i></button>`;
  }
  function drawMine() {
    const list = $("mineList"); if (!list) return;
    const c = OPEN && MINE.find(x => keyOf(x) === OPEN);
    if (OPEN && !c) OPEN = null;
    list.classList.toggle("is-open", !!c);
    list.innerHTML = c ? `<div class="chk-one"><button type="button" class="chk-back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>All checked papers</button>${card(c)}</div>`
      : MINE.length ? MINE.map(rowOf).join("") : `<p class="muted">Nothing checked yet. Send an answer above and it shows here.</p>`;
  }
  function openMine(k) {
    OPEN = k; drawMine();
    try { history.pushState({ xaMine: 1 }, ""); } catch (e) {}
    $("mine").scrollIntoView({ block: "start", behavior: XA.reduce ? "auto" : "smooth" });
  }
  function closeMine(fromBack) {
    if (!OPEN) return; const k = OPEN; OPEN = null; drawMine();
    if (!fromBack && history.state && history.state.xaMine) { try { history.back(); } catch (e) {} }
    const b = document.querySelector(`#mineList .chk-row[data-k="${CSS.escape(k)}"]`); if (b) { b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); }
  }
  document.addEventListener("click", e => {
    const r = e.target.closest("#mineList .chk-row"); if (r) { openMine(r.dataset.k); return; }
    if (e.target.closest("#mineList .chk-back")) closeMine(false);
  });
  addEventListener("popstate", () => { if (OPEN) closeMine(true); });
  /* the list refreshes on its own: every 20 s while an answer is being checked, every minute while
     one is with Sir (for half an hour), and whenever the student comes back to the page */
  async function aiRefresh(s, poll) {
    const sec = $("mine"), list = $("mineList");
    clearTimeout(pollT);
    if (!s || !DB) { sec.hidden = true; $("wQuota").hidden = true; $("wSubmit").disabled = PAUSED; return; }
    await aiQuota();
    let rows = [];
    try { const { data, error } = await DB.rpc("my_checks"); if (!error && Array.isArray(data)) rows = data; } catch (e) {}
    sec.hidden = false;
    MINE = rows; drawMine();
    if (location.hash === "#mine" && !poll) sec.scrollIntoView({ block: "start" });
    const n = typeof poll === "number" ? poll : 0;
    const busy = rows.some(r => r.status === "marking"), waiting = rows.some(r => r.status === "pending_review" || r.status === "ai_done" || r.status === "awaiting_ta" || r.stage === "approved");
    if ((busy || poll === true) && n < 30) pollT = setTimeout(() => student() && aiRefresh(student(), n + 1), 20000);
    else if (waiting && n < 30) pollT = setTimeout(() => student() && aiRefresh(student(), n + 1), 60000);
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && student()) aiRefresh(student(), 0); });
  addEventListener("hashchange", () => { if (location.hash === "#mine" && student()) aiRefresh(student()); });
})();
