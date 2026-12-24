/* Student Portal: everything shown comes from the signed-in student's own records */
(function () {
  const auth = document.getElementById("auth"), dash = document.getElementById("dash");
  const get = () => { try { return JSON.parse(localStorage.getItem("xa-student")); } catch (e) { return null; } };
  const set = s => { try { s ? localStorage.setItem("xa-student", JSON.stringify(s)) : localStorage.removeItem("xa-student"); } catch (e) {} };

  /* Lecture videos never live in this file or in the page. A signed-in student's lecture list comes
     from the database without any video ids (my_lectures), and one video id at a time comes back from
     get_lecture only while that student is signed in, active and on that syllabus. A copied link
     or a signed-out browser gets nothing to play. */
  const DB = window.XA_DB;
  const D = {
    wait: [], skills: [], ann: [],
    /* Topics in syllabus order. Notes and lectures are grouped and sorted by these, in this order */
    topics: [
      ["passages", "Paper 1", "15 Passages of the Holy Qur’an", "Qur'anic passages"],
      ["quran", "Paper 1", "History & Importance of the Qur’an", "History and importance of the Qur'an"],
      ["seerah", "Paper 1", "The Life of the Holy Prophet ﷺ", "Life of the Prophet"],
      ["community", "Paper 1", "The First Islamic Community", "The first Islamic community"],
      ["hadiths", "Paper 2", "20 Hadiths of the Holy Prophet ﷺ", "The Hadiths"],
      ["hadith-hist", "Paper 2", "History & Importance of Hadith", "History and importance of the Hadith"],
      ["caliphs", "Paper 2", "The 4 Rightly Guided Caliphs", "The Rightly Guided Caliphs"],
      ["faith", "Paper 2", "Articles of Faith, Jihad & Pillars of Islam", "Articles of Faith and Pillars of Islam"]
    ],
    /* sample notes are not shown: every note comes from Sir Fazil's own uploads (lectures / notes) */
    notes: [],
    /* [topic, title, length, % watched, lecture id]: the signed-in student's own list (loadLectures) */
    lectures: [],
    papers: [],
    profile: { syllabus: "", campus: "", batch: "", joined: "", phone: "", devices: "" },
    /* class position after each approved test (1 = top) */
    positions: [],
    results: []
  };

  /* ---------- stages, rank and leaderboard ---------- */
  const STAGES = [["Starter", 0, "#8A7F76"], ["Bronze", 50, "#B0703A"], ["Silver", 60, "#8E9AA6"], ["Gold", 70, "#D69A12"], ["Platinum", 80, "#4C7FA8"], ["Diamond", 90, "#6E4FD8"]];
  const stageOf = pct => { let i = 0; STAGES.forEach((st, k) => { if (pct >= st[1]) i = k; }); return i; };
  const myAvg = () => { if (REAL && REAL.avg != null) return +REAL.avg; const d = D.results.filter(r => r[2] != null && r[3]); return d.length ? d.reduce((a, r) => a + r[2], 0) / d.length / 50 * 100 : 0; };
  const hasMarks = () => D.results.some(r => r[2] != null && r[3]);
  let REAL = null;               /* the signed-in student's progress from the database (null until it loads) */
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const lbHidden = () => { try { return localStorage.getItem("xa-lb-hide") === "1"; } catch (e) { return false; } };
  function board(scope, s) {
    if (REAL) {
      const list = (REAL.board || []).filter(p => scope === "all" || p.campus_id === REAL.campus_id).map(p => ({ ...p, name: p.me ? s.name : p.name, campus: p.campus || "Online", trend: 0 }));
      list.forEach((p, i) => p.pos = i + 1);
      return { list, me: list.find(p => p.me) || { pos: 0, me: true, name: s.name, avg: 0, campus: REAL.campus } };
    }
    const me = { me: true, pos: 1, name: s.name, campus: D.profile.campus, avg: +myAvg().toFixed(1), trend: 0 };
    return { list: [me], me };
  }
  const posTxt = n => !n ? "–" : n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");
  function renderRank(s) {
    if (!hasMarks()) {
      const none = `<p class="muted">Your class position appears here after Sir Fazil approves your first test.</p>`;
      document.getElementById("rankMini").innerHTML = `<b class="rk-big">–</b><span class="muted">in Sir Fazil's class</span><small>After your first approved test</small>`;
      document.getElementById("rankHero").innerHTML = `<span class="card-k">Your position</span>${none}`;
      document.getElementById("stageCard").innerHTML = `<span class="card-k">Your stage</span><p class="muted">Stages start after your first approved test.</p>`;
      document.getElementById("posChart").innerHTML = ""; document.getElementById("lbList").innerHTML = `<li class="lb-gap">The leaderboard fills up as tests are approved.</li>`;
      return;
    }
    const avg = myAvg(), si = stageOf(avg), st = STAGES[si], nx = STAGES[si + 1];
    const all = board("all", s), mine = board("campus", s), P = D.positions.length ? D.positions : [all.me.pos], moved = P.length > 1 ? P[P.length - 2] - P[P.length - 1] : 0;
    const pill = `<span class="stage-pill" style="--sc:${st[2]}"><i></i>${st[0]} stage</span>`;
    document.getElementById("rankMini").innerHTML = `<b class="rk-big">${all.me.pos ? "#" + all.me.pos : "–"}</b><span class="muted">in Sir Fazil's class</span>${pill}<small class="${moved >= 0 ? "up" : "down"}">${moved > 0 ? "▲ Up " + moved + " places" : moved < 0 ? "▼ Down " + -moved + " places" : "Same place"} since the last test</small>`;
    document.getElementById("rankHero").innerHTML = `<span class="card-k">Your position</span>
      <div class="rk-row"><div class="rk-cell"><b class="rk-big">${posTxt(all.me.pos)}</b><small>among all of Sir Fazil's students</small></div>
      <div class="rk-cell"><b class="rk-big">${posTxt(mine.me.pos)}</b><small>at ${esc(D.profile.campus)}</small></div>
      <div class="rk-cell"><b class="rk-big">${Math.round(avg)}%</b><small>your average</small></div></div>
      <p class="rk-move ${moved >= 0 ? "up" : "down"}">${moved > 0 ? `▲ You climbed ${moved} places after ${esc(D.results.filter(r => r[3]).slice(-1)[0][0])}.` : moved < 0 ? `▼ You dropped ${-moved} places. One strong test pulls you back up.` : "You held your place."}</p>`;
    const span = nx ? nx[1] - st[1] : 10, into = Math.min(100, (avg - st[1]) / span * 100);
    document.getElementById("stageCard").innerHTML = `<span class="card-k">Your stage</span>
      <div class="stages">${STAGES.map((x, k) => `<span class="stg${k === si ? " on" : k < si ? " done" : ""}" style="--sc:${x[2]}"><i></i><b>${x[0]}</b><small>${x[1]}%+</small></span>`).join("")}</div>
      ${nx ? `<div class="stg-bar"><i style="--w:${into.toFixed(0)}%;--sc:${st[2]}"></i></div><p class="muted">${(nx[1] - avg).toFixed(1)}% more to reach <b style="color:${nx[2]}">${nx[0]}</b>. Average ${Math.ceil(nx[1])}% or more in your next tests to move up.</p>` : `<p class="muted">Top stage. Keep it here.</p>`}`;
    posChart(); renderBoard(document.querySelector("#lbFilters .pill.on").dataset.f, s);
  }
  function renderBoard(scope, s) {
    const { list, me } = board(scope, s), hide = lbHidden();
    /* never show the whole list or the last place, so the class size can't be worked out:
       the top 5, plus the students just above and below you */
    const keep = new Set([0, 1, 2, 3, 4, me.pos - 2, me.pos - 1, me.pos].filter(i => i >= 0 && i < list.length && (i < list.length - 1 || list[i].me)));
    const idx = [...keep].sort((a, b) => a - b);
    let rows = [];
    idx.forEach((i, k) => { if (k && i - idx[k - 1] > 1) rows.push({ gap: true }); rows.push(list[i]); });
    rows.push({ gap: true });
    const medal = n => n <= 3 ? `<span class="medal m${n}">${n}</span>` : `<span class="lb-n">${n}</span>`;
    document.getElementById("lbList").innerHTML = rows.map(p => p.gap ? `<li class="lb-gap" aria-hidden="true">···</li>` :
      `<li class="lb-row${p.me ? " me" : ""}">${medal(p.pos)}<span class="avatar avatar-sm${p.me ? " me-av" : ""}">${esc(p.name.trim()[0])}</span><span class="lb-who"><b>${p.me ? "You" + (hide ? " (hidden from others)" : "") : esc(p.name)}</b><small>${esc(p.campus)}</small></span><span class="lb-avg">${Math.round(p.avg)}%</span><span class="tr ${p.trend > 0 ? "up" : p.trend < 0 ? "down" : ""}" aria-label="${p.trend > 0 ? "moving up" : p.trend < 0 ? "moving down" : "steady"}">${p.trend > 0 ? "▲" : p.trend < 0 ? "▼" : "–"}</span></li>`).join("");
    paintAvatars(s);
  }
  function posChart() {
    if (D.positions.length < 2) { document.getElementById("posChart").innerHTML = `<p class="muted">Your position line starts after your second approved test.</p>`; return; }
    const done = D.results.filter(r => r[3]), P = D.positions, narrow = innerWidth < 600, W = narrow ? 340 : 640, H = 200, px = 34, py = 26;
    const max = Math.max(...P) + 2, x = i => px + i * ((W - px * 2) / (P.length - 1)), y = v => py + (v - 1) / (max - 1) * (H - py * 2);
    const line = P.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const dots = P.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === P.length - 1 ? 7 : 5}" fill="${i === P.length - 1 ? "#195739" : "#141A16"}"/><text x="${x(i)}" y="${y(v) - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#141A16">${posTxt(v)}</text><text x="${x(i)}" y="${H - 4}" text-anchor="middle" font-size="10.5" fill="#5C655F">${done[i] ? done[i][1] : ""}</text>`).join("");
    document.getElementById("posChart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Class position from ${posTxt(P[0])} to ${posTxt(P[P.length - 1])}" font-family="Onest, sans-serif"><text x="4" y="${py + 4}" font-size="10" fill="#5C655F">1st</text><path d="${line}" fill="none" stroke="#195739" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>`;
  }

  /* ---------- profile and photo (saved on this device until the backend stores it) ---------- */
  const photoKey = s => "xa-photo:" + s.id;
  const getPhoto = s => { try { return localStorage.getItem(photoKey(s)); } catch (e) { return null; } };
  function paintAvatars(s) {
    const ph = getPhoto(s), letter = s.name.trim()[0].toUpperCase();
    document.querySelectorAll("#avatar, #profAvatar, .me-av").forEach(el => {
      el.classList.toggle("has-photo", !!ph);
      el.style.backgroundImage = ph ? `url("${ph}")` : "";
      el.textContent = ph ? "" : letter;
    });
    const del = document.getElementById("photoDel"); if (del) del.hidden = !ph;
  }
  /* My login: the ID and the password made for this student, to copy any time (my_login, only ever their own) */
  let ML = null;
  async function loadMyLogin() {
    const box = document.getElementById("myLogin"); if (!box || !DB) return;
    const { data: r } = await Promise.resolve(DB.rpc("my_login")).catch(() => ({ data: null })); if (!r || !r.ok) { box.hidden = true; return; }
    ML = r; box.hidden = false;
    document.getElementById("mlId").textContent = r.login_id;
    const pw = document.getElementById("mlPw"); pw.dataset.hidden = "1"; pw.textContent = r.password ? "••••••••••••" : "Ask Sir Fazil's team for a new one";
    document.getElementById("mlShow").hidden = !r.password; box.querySelector('[data-copy="mlPw"]').hidden = !r.password;
    const u = document.getElementById("mlUntil");
    if (r.paid_until) { const end = new Date(Date.parse(r.paid_until) + (r.grace || 0) * 864e5); u.hidden = false; u.textContent = "Your portal is open until " + end.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) + "."; } else u.hidden = true;
    const rt = document.getElementById("mlRetake"); rt.hidden = !r.selfie_retake;
    if (r.selfie_retake && window.XA_JOIN) { const h = document.getElementById("mlSelf"); XA_JOIN.selfie.reset(); h.innerHTML = XA_JOIN.selfie.html({ skip: false }); XA_JOIN.selfie.wire(h.firstElementChild); }
  }
  document.addEventListener("click", async e => {
    const c = e.target.closest("[data-copy]");
    if (c && ML) { const t = c.dataset.copy === "mlId" ? ML.login_id : ML.password; if (!t) return;
      try { await navigator.clipboard.writeText(t); c.textContent = "Copied"; XA.sfx.success && XA.sfx.success(); setTimeout(() => { c.textContent = "Copy"; }, 1600); } catch (x) {} return; }
    if (e.target.closest("#mlShow") && ML) { const pw = document.getElementById("mlPw"), b = document.getElementById("mlShow"); const hid = pw.dataset.hidden === "1";
      pw.textContent = hid ? ML.password : "••••••••••••"; pw.dataset.hidden = hid ? "0" : "1"; b.textContent = hid ? "Hide" : "Show"; return; }
    if (e.target.closest("#mlSend") && window.XA_JOIN) { const sf = XA_JOIN.selfie.get(); if (!sf) return;
      const { data: r } = await DB.rpc("selfie_retake", { p_selfie: sf }); if (r && r.ok) { XA_JOIN.selfie.reset(); document.getElementById("mlRetake").innerHTML = "<p><b>Thank you.</b> Your new selfie was sent.</p>"; } }
  });
  function renderProfile(s) {
    loadMyLogin();
    const avg = myAvg(), st = STAGES[stageOf(avg)], all = board("all", s), done = D.results.filter(r => r[3] && r[2] != null);
    document.getElementById("profName").textContent = s.name;
    document.getElementById("profMeta").textContent = `${s.id} · ${D.profile.syllabus}`;
    const sp = document.getElementById("profStage"); sp.style.setProperty("--sc", st[2]); sp.innerHTML = `<i></i>${st[0]} stage`;
    { const last = done.length ? done[done.length - 1][2] : null, ps = document.getElementById("psStats"), ms = document.getElementById("meStage");
      if (ps) ps.innerHTML = [
        ["Average", done.length ? Math.round(avg) + "<small>%</small>" : "–", done.length ? `across ${done.length} approved test${done.length > 1 ? "s" : ""}` : "after your first approved test"],
        ["Position", done.length && all.me.pos ? "#" + all.me.pos : "–", done.length && all.me.pos ? `${st[0]} stage` : "in Sir Fazil's class"],
        ["Latest test", last != null ? Math.round(last * 2) + "<small>%</small>" : "–", last != null ? "approved by Sir Fazil" : "nothing marked yet"],
        ["Waiting", String(D.wait.length), D.wait.length ? "with the MFM team" : "nothing waiting"]
      ].map(x => `<div class="ps-st"><span>${x[0]}</span><b>${x[1]}</b><small>${esc(x[2])}</small></div>`).join("");
      if (ms) { ms.textContent = done.length ? st[0] : ""; ms.hidden = !done.length; } }
    document.getElementById("profStats").innerHTML = [[done.length, "tests marked"], [done.length ? Math.round(avg) + "%" : "–", "average"], [done.length ? Math.round(Math.max(...done.map(r => r[2])) * 2) + "%" : "–", "best mark"], [done.length && all.me.pos ? "#" + all.me.pos : "–", "class position"]].map(x => `<div class="card pst"><b>${x[0]}</b><small>${x[1]}</small></div>`).join("");
    const P = D.profile;
    document.getElementById("profDl").innerHTML = [["Student ID", s.id], ["Syllabus", P.syllabus], ["Campus", P.campus], ["Batch", P.batch], ["WhatsApp", P.phone], ["Joined", P.joined], ["Signed in on", P.devices]].map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join("");
    document.getElementById("lbShow").checked = REAL ? !REAL.board_hidden : !lbHidden();
    renderParentCode(s);
    paintAvatars(s);
  }

  /* parent access: parents sign in at /parent with their own ID (made by Sir Fazil's team) */
  function renderParentCode(s) {
    const box = document.getElementById("paCardBody"); if (!box) return;
    if (REAL) {
      const ids = REAL.parents || [];
      box.innerHTML = ids.length ? `<p class="muted pac-note">Your parents sign in at <a href="/parent">mohammadfazilmaniya.com/parent</a> with their own ID. Sir Fazil's team sent them the password. They see your attendance, approved marks and position, and can't change anything.</p>
        <div class="pac-row">${ids.map(i => `<b class="pac-code">${esc(i)}</b>`).join("")}</div>`
        : `<p class="muted pac-note">Your parent's login is made when Sir Fazil's team adds their phone number. Ask them on WhatsApp if your parents haven't got one.</p>`;
      return;
    }
    box.innerHTML = `<p class="muted pac-note">Your parent's login is made when Sir Fazil's team adds their phone number. Ask them on WhatsApp if your parents haven't got one.</p>`;
  }
  function render(s) {
    document.getElementById("meName").textContent = s.name;
    document.getElementById("meMeta").innerHTML = `${esc(s.id)}<span class="me-syl"> · ${esc(SYL[s.syllabus] || "O Level 2058")}</span>`;
    paintAvatars(s); renderRank(s); renderProfile(s);
    const h = new Date().getHours();
    document.getElementById("hello").textContent = `${h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}, ${s.name.split(" ")[0]}`;
    document.getElementById("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    document.getElementById("waitList").innerHTML = D.wait.length ? D.wait.map(w => `<li><span>${esc(w[0])}</span><span>${esc(w[1])}</span></li>`).join("") : `<li><span class="muted">Nothing waiting for Sir Fazil.</span></li>`;
    document.getElementById("rings").innerHTML = D.skills.length ? D.skills.map(k => `<div class="ring2"><i style="--p:${k[1]}"><b>${k[1]}</b></i>${k[0]}</div>`).join("") : `<p class="muted">Skill scores appear once your papers are marked.</p>`;
    const c = D.lectures.find(l => l[3] > 0 && l[3] < 95) || D.lectures.find(l => !l[3]) || D.lectures[0];
    document.getElementById("contBox").innerHTML = c ? `<div class="cont-row"><span class="thumb"><span class="play"></span></span><div style="display:grid;gap:6px;flex:1"><b>${esc(c[1])}</b><small class="muted">${esc(topicName(c[0]))}${c[2] ? " · " + esc(c[2]) : ""}</small><div class="prog"><i style="--w:${c[3]}%"></i></div></div></div>` : `<p class="muted">Sir Fazil's recorded lectures appear here as soon as he adds them.</p>`;
    document.getElementById("annList").innerHTML = D.ann.length ? D.ann.map(a => `<li><b>${esc(a[0])}</b><small>${esc(a[1] || "")}</small></li>`).join("") : `<li><small>No announcements yet.</small></li>`;
    renderNotes("all"); renderLectures();
    document.getElementById("paperList").innerHTML = REAL ? (D.papers.length ? D.papers.map(p => `<div class="card prow"><div><b>${esc(p[0])}</b><small>${esc(p[1])}</small></div><a class="btn btn-line btn-sm" href="${p[2]}">${p[3]}</a></div>`).join("") : `<div class="card prow"><div><b>No papers yet</b><small>Write or photograph an answer in Paper Checking and the MFM team marks it.</small></div><a class="btn btn-sm" href="/paper-checker">Open Paper Checking</a></div>`) : D.papers.map(p => `<div class="card prow"><div><b>${p[0]}</b><small>${p[1].startsWith("Done") ? p[1] : "Assigned by Sir Fazil"}</small></div>${p[1].startsWith("Done") ? `<a class="btn btn-line btn-sm" href="${p[2]}">Review</a>` : `<span class="due">${p[1]}</span><a class="btn btn-sm" href="${p[2]}">Start</a>`}</div>`).join("");
    chart(); table(); progChart(); drawMistakes();
  }
  const topicName = id => (D.topics.find(t => t[0] === id) || [, , ""])[2];
  /* one block per topic, in syllabus order; f = "all" | "Paper 1" | "Paper 2" */
  function byTopic(items, f, card, unit) {
    let n = 0;
    return D.topics.map(([id, paper, name]) => {
      const list = items.map((x, i) => [x, i]).filter(([x]) => x[0] === id);
      if (!list.length) return "";
      n++;
      if (f !== "all" && paper !== f) return "";
      return `<section class="topic" aria-label="${esc(name)}"><header class="topic-h"><span class="topic-n">${String(n).padStart(2, "0")}</span><div><h3>${esc(name)}</h3><small>${paper} · ${list.length} ${unit}${list.length > 1 ? "s" : ""}</small></div></header><div class="topic-row${list.length > 1 ? " swipe-m" : ""}">${list.map(([x, i], k) => card(x, i, k)).join("")}</div></section>`;
    }).join("");
  }
  /* the Notes tab lists Sir's real class notes: every class (video or notes-only) that has files attached.
     Each opens the same secure viewer as "Notes for this class" in the player (lecture_extras + 10-minute links). */
  function renderNotes(f) {
    const real = D.lectures.map((l, i) => [l, i]).filter(([l]) => (l[6] || 0) > 0 || l[5] === "notes");
    const grid = document.getElementById("noteGrid");
    const cnh = document.getElementById("classNotesH"), hasBooks = (window.XA_BOOKS || []).length > 0;
    if (cnh) cnh.hidden = !real.length;
    if (!real.length) {
      grid.innerHTML = hasBooks ? "" : `<p class="muted notes-empty">${get() ? "Sir Fazil's class notes will appear here as soon as they're added to your classes." : "Sign in to see Sir Fazil's class notes."}</p>`;
      return;
    }
    grid.innerHTML = byTopic(real.map(([l, i]) => [l[0], l, i]), f,
      ([, l, i]) => `<button class="card note" data-lnote="${esc(l[4])}"><span class="tag">${l[5] === "notes" ? "Class notes" : "Lecture " + lecNo(l, i)}</span><h3>${esc(lecTitle(l))}</h3><p>${l[6] ? `${l[6]} ${l[6] === 1 ? "file" : "files"} · opens here` : "Class notes · opens here"}</p></button>`, "note");
  }
  /* the lectures: one numbered list in Sir's order (1, 2, 3…), each with its topic beside it, filtered by topic
     chips or by searching ("letter" finds every letter lecture). A video and a notes-only class sit in the same list. */
  let LQ = "";
  const lecNo = (l, k) => {
    /* a lecture's number is its place in its own section (1, 2, 3…); an assignment keeps the number in its title */
    if (l[5] !== "assignment") { const n = D.lectures.filter(x => x[5] !== "assignment" && x[0] === l[0]).indexOf(l); if (n >= 0) return n + 1; }
    const m = /^\s*(\d{1,4})\s*[.)\-–:]\s*/.exec(l[1]); return m ? +m[1] : k + 1; };
  /* assignments live in their own tab, so the Lectures tab lists and counts only lectures and class notes */
  const isLec = l => l[5] !== "assignment";
  const lecTitle = l => l[1].replace(/^\s*\d{1,4}\s*[.)\-–:]\s*/, "") || l[1];
  /* Paper 1 | Paper 2, then that paper's four sections as cards. Anything outside the eight sections
     (live class recordings, class activity) gets a third tab, only when there is some. */
  let LPAPER = null, LSEC = null;
  const paperOf = id => (D.topics.find(t => t[0] === id) || [, "Other"])[1];
  const hm = m => m >= 60 ? Math.floor(m / 60) + "h" + (m % 60 ? " " + m % 60 + "m" : "") : m + "m";
  const lecMins = ls => ls.reduce((a, l) => a + (l[5] === "video" ? parseInt(l[2], 10) || 0 : 0), 0);
  /* the last few seconds are often a goodbye screen: 95% watched counts as finished */
  const lecDone = l => l[3] >= 95;
  const lecPct = ls => ls.length ? Math.round(ls.reduce((a, l) => a + (lecDone(l) ? 100 : l[3]), 0) / ls.length) : 0;
  const lecNext = ls => ls.find(l => l[3] > 0 && !lecDone(l)) || ls.find(l => !l[3]);
  const secLabel = id => { const p = paperOf(id), k = D.topics.filter(t => t[1] === p).findIndex(t => t[0] === id) + 1; return p === "Other" ? "More" : `${p} · Section ${k}`; };
  function lecPick(sec) { LSEC = sec; LPAPER = paperOf(sec); }
  function lecChips() {
    const LS = D.lectures.filter(isLec), box = document.getElementById("lecFilters");
    const of = id => LS.filter(l => l[0] === id);
    if (!LS.length) { box.innerHTML = ""; return; }
    if (!LSEC || !of(LSEC).length) lecPick((lecNext(LS) || LS[0])[0]);
    const papers = ["Paper 1", "Paper 2"].concat(LS.some(l => paperOf(l[0]) === "Other") ? ["Other"] : []);
    box.innerHTML = `<div class="lx-papers" role="group" aria-label="Paper">${papers.map(p => { const ls = LS.filter(l => paperOf(l[0]) === p);
        return `<button type="button" class="lx-paper" data-paper="${p}" aria-pressed="${p === LPAPER}"><b>${p === "Other" ? "More" : p}</b><span>${ls.length} ${ls.length === 1 ? "lecture" : "lectures"}${lecMins(ls) ? " · " + hm(lecMins(ls)) : ""}</span></button>`; }).join("")}</div>
      <div class="lx-secs" role="group" aria-label="${LPAPER === "Other" ? "More lectures" : LPAPER + " sections"}">${D.topics.filter(t => t[1] === LPAPER && (LPAPER !== "Other" || of(t[0]).length)).map(([id, , name], k) => {
        const ls = of(id), done = ls.filter(lecDone).length, pct = lecPct(ls);
        return `<button type="button" class="lx-sec" data-sec="${esc(id)}" aria-pressed="${id === LSEC}"${ls.length ? "" : " disabled"}>
          <span class="lx-sec-n" aria-hidden="true">${k + 1}</span>
          <span class="lx-sec-m"><small>${LPAPER === "Other" ? "Extra" : "Section " + (k + 1)}</small><b>${esc(name)}</b>
            <span class="lx-sec-c">${ls.length ? `${ls.length} ${ls.length === 1 ? "lecture" : "lectures"}${lecMins(ls) ? " · " + hm(lecMins(ls)) : ""}` : "Not in your lectures yet"}${pct ? ` · ${pct}% watched` : ""}</span></span>
          <span class="lx-bar" role="img" aria-label="${pct}% watched, ${done} of ${ls.length} finished"><i style="width:${pct}%"></i></span></button>`; }).join("")}</div>`;
  }
  /* ---------- assignments: Sir's assignment, done on paper, photographed and sent from the paper checking ---------- */
  const A_ST = { todo: ["To do", "todo"], checking: ["Sent · being checked", "wait"], waiting: ["Checked · Sir Fazil is approving", "wait"], marked: ["Marked", "ok"], returned: ["Returned", "bad"], incomplete: ["Needs one more thing", "bad"] };
  const dueWhen = t => { if (!t) return ""; const d = new Date(t), h = (d - Date.now()) / 3600000;
    const txt = d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    return h < 0 ? `was due ${txt}` : h < 24 ? `due in ${Math.max(1, Math.round(h))} h` : h < 72 ? `due ${d.toLocaleDateString("en-GB", { weekday: "long" })}` : `due ${txt}`; };
  const aState = l => l[13] || "todo", aOverdue = l => l[12] && new Date(l[12]) < new Date();
  function asgRow(l, i, n) {
    const st = aState(l), s = A_ST[st] || [st, ""], pct = l[14] != null && l[15] ? Math.round(l[14] / l[15] * 100) : null;
    const closed = st === "todo" && aOverdue(l) && !l[17];
    return `<button class="lec lrow lrow--asg lrow--a-${s[1]}${closed ? " lrow--closed" : ""}" data-l="${i}" style="--d:${Math.min(i, 12) * 28}ms">
      <span class="lrow__n">${n != null ? String(n).padStart(2, "0") : "A"}</span>
      <span class="lrow__m"><b>${esc(lecTitle(l))}</b><small>Assignment · out of ${l[15] ?? "?"}${l[12] ? " · " + dueWhen(l[12]) : ""}</small>
        <span class="lec-chips"><span class="lec-chip lec-chip--asg">Assignment</span><span class="a-chip a-chip--${closed || (st === "todo" && aOverdue(l)) ? "bad" : s[1]}">${closed ? "Missed · closed" : st === "todo" && aOverdue(l) ? "Overdue · send it now" : st === "marked" ? `${+l[14]}/${l[15]} · ${pct}%` : s[0]}</span>${l[16] ? '<span class="a-chip a-chip--bad">Late</span>' : ""}</span></span>
      <span class="lrow__t">${esc(topicName(l[0]))}</span>
      <span class="lrow__go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="m9 13 2 2 4-4"/></svg></span></button>`;
  }
  let A_REP = null;
  async function renderAssignments() {
    const list = document.getElementById("asgList"), hero = document.getElementById("asgHero"); if (!list) return;
    const as = D.lectures.map((l, i) => [l, i]).filter(([l]) => l[5] === "assignment");
    const todo = as.filter(([l]) => aState(l) === "todo" && !(aOverdue(l) && !l[17]));
    const nb = document.getElementById("asgN"); if (nb) { nb.textContent = todo.length; nb.hidden = !todo.length; }
    const order = ([a], [b]) => { const r = x => aState(x) === "todo" ? 0 : ["checking", "waiting", "incomplete", "returned"].includes(aState(x)) ? 1 : 2;
      return (r(a) - r(b)) || ((a[12] ? new Date(a[12]) : 9e15) - (b[12] ? new Date(b[12]) : 9e15)) || (b[8] - a[8]); };
    list.innerHTML = as.length ? as.sort(order).map(([l, i]) => asgRow(l, i, lecNo(l, i))).join("")
      : `<p class="muted">No assignments yet. When Sir Fazil sets one, it shows here and you get a notification.</p>`;
    if (!as.length) { hero.hidden = true; return; }
    if (DB) { try { const { data } = await DB.rpc("assignment_student"); if (data && data.ok) A_REP = data; } catch (e) {} }
    const marked = (A_REP ? A_REP.list : []).filter(x => x.pct != null), avg = marked.length ? Math.round(marked.reduce((a, x) => a + x.pct, 0) / marked.length) : null;
    const cls = marked.filter(x => x.class_pct != null), cavg = cls.length ? Math.round(cls.reduce((a, x) => a + x.class_pct, 0) / cls.length) : null;
    const sent = as.filter(([l]) => aState(l) !== "todo").length, next = todo.slice().sort(order)[0];
    hero.hidden = false;
    hero.innerHTML = `<div class="lh-ring" style="--p:${as.length ? Math.round(sent * 100 / as.length) : 0}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="lh-ring__v" cx="22" cy="22" r="19" pathLength="100"/></svg><b>${sent}<small>/${as.length}</small></b></div>
      <div class="lh-m"><span class="lh-k">Your assignments</span><b>${avg != null ? `Average ${avg}%` : sent ? "Marks on the way" : "Nothing sent yet"}</b>
        <span class="lh-stats"><span><i>${sent}</i> sent</span><span><i>${todo.length}</i> to do</span>${cavg != null ? `<span><i>${cavg}%</i> class average</span>` : ""}${avg != null && cavg != null ? `<span class="${avg >= cavg ? "a-up" : "a-dn"}"><i>${avg >= cavg ? "+" : ""}${avg - cavg}</i> vs class</span>` : ""}</span></div>
      ${next ? `<button class="lh-go" type="button" data-asgo="${next[1]}"><span>Next to do</span><b>${esc(lecTitle(next[0]))}${next[0][12] ? " · " + dueWhen(next[0][12]) : ""}</b></button>` : ""}`;
  }
  document.getElementById("asgList") && document.getElementById("asgList").addEventListener("click", e => { const b = e.target.closest(".lrow"); if (b) openLesson(D.lectures[+b.dataset.l][4]); });
  document.getElementById("asgHero") && document.getElementById("asgHero").addEventListener("click", e => { const b = e.target.closest("[data-asgo]"); if (b) openLesson(D.lectures[+b.dataset.asgo][4]); });
  function renderLectures() {
    lecChips();
    const q = LQ.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
    const LS = D.lectures.filter(isLec);
    document.getElementById("lecFilters").hidden = !!words.length || !LS.length;      /* a search looks through every section */
    const rows = D.lectures.map((l, i) => [l, i, isLec(l) ? lecNo(l, i) : 0])
      .filter(([l]) => isLec(l) && (words.length ? words.every(w => (l[1] + " " + topicName(l[0]) + " " + secLabel(l[0])).toLowerCase().includes(w)) : l[0] === LSEC));
    const ext = l => (l[6] ? `<span class="lec-chip">${l[6]} ${l[6] === 1 ? "note" : "notes"}</span>` : "") + (l[7] ? `<span class="lec-chip lec-chip--cw">Classwork</span>` : "");
    const total = LS.length;
    const hero = document.getElementById("lecHero");
    if (hero) {
      const vids = LS.filter(l => l[5] === "video"), seen = LS.filter(lecDone).length;
      const mins = vids.reduce((a, l) => a + (parseInt(l[2], 10) || 0), 0), pct = lecPct(LS);
      const next = lecNext(LS);
      hero.hidden = !total;
      hero.innerHTML = total ? `<div class="lh-ring" style="--p:${pct}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="lh-ring__v" cx="22" cy="22" r="19" pathLength="100"/></svg><b>${pct}<small>%</small></b></div>
        <div class="lh-m"><span class="lh-k">Sir Fazil's lectures</span><b>${seen} of ${total} done</b>
          <span class="lh-stats"><span><i>${total}</i> ${total === 1 ? "lecture" : "lectures"}</span>${mins ? `<span><i>${mins >= 60 ? Math.floor(mins / 60) + "h " + (mins % 60) + "m" : mins + "m"}</i> of video</span>` : ""}${(t => `<span><i>${t}</i> ${t === 1 ? "topic" : "topics"}</span>`)(new Set(LS.map(l => l[0])).size)}</span></div>
        ${next ? `<button class="lh-go" type="button" data-l="${D.lectures.indexOf(next)}"><span>${next[3] > 0 ? "Continue" : seen ? "Up next" : "Start here"}</span><b>${esc(lecTitle(next))}</b></button>` : ""}` : "";
    }
    document.getElementById("lecCount").innerHTML = !total ? "" : words.length ? `${rows.length} of ${total} lectures match`
      : `<span>${esc(secLabel(LSEC))}</span><b>${esc(topicName(LSEC))}</b>`;
    document.getElementById("lecGrid").innerHTML = !total
      ? `<p class="muted">No recorded lectures yet. Sir Fazil adds each class here after it's taught.</p>`
      : !rows.length ? `<div class="lec-none"><b>No lectures match${q ? ` "${esc(LQ.trim())}"` : ""}</b><span>Try another word, or clear the search to see every section.</span></div>`
      : rows.map(([l, i, n]) => { if (l[5] === "assignment") return asgRow(l, i, n); const notes = l[5] === "notes", done = lecDone(l);
        return `<button class="lec lrow${notes ? " lrow--notes" : ""}${done ? " lrow--done" : ""}" data-l="${i}" style="--d:${Math.min(n, 12) * 24}ms">
          <span class="lrow__n">${String(n).padStart(2, "0")}</span>
          <span class="lrow__m"><b>${esc(lecTitle(l))}</b><small>${notes ? "Class notes" : esc(l[2] || "Lecture")}${done ? ` · <em>${notes ? "Opened" : "Watched"}</em>` : ""}${l[10] ? ` · <span class="lrow__me">You: ${l[10]}/5</span>` : ""}</small>${l[6] || l[7] ? `<span class="lec-chips">${ext(l)}</span>` : ""}</span>
          ${words.length ? `<span class="lrow__t">${esc(secLabel(l[0]))}</span>` : ""}
          <span class="lrow__go" aria-hidden="true">${notes ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>` : done ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>` : `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`}</span>
          ${l[3] && !notes ? `<span class="lrow__pc" role="img" aria-label="${l[3]}% watched"><i><u style="width:${l[3]}%"></u></i><b>${l[3]}%</b></span>` : ""}</button>`; }).join("");
  }
  document.getElementById("lecHero") && document.getElementById("lecHero").addEventListener("click", e => {
    const b = e.target.closest(".lh-go"); if (!b) return;
    const row = document.querySelector(`#lecGrid .lrow[data-l="${b.dataset.l}"]`);
    if (row) return row.click();
    LQ = ""; if (lecQ) lecQ.value = ""; lecPick(D.lectures[+b.dataset.l][0]); renderLectures();
    const r = document.querySelector(`#lecGrid .lrow[data-l="${b.dataset.l}"]`); if (r) r.click();
  });
  const lecQ = document.getElementById("lecQ");
  if (lecQ) lecQ.addEventListener("input", () => { LQ = lecQ.value; renderLectures(); });
  document.getElementById("lecFilters").addEventListener("click", e => {
    const p = e.target.closest("[data-paper]"), c = e.target.closest("[data-sec]"); if (!p && !c) return;
    const was = LSEC; mark("lectures");
    if (c) lecPick(c.dataset.sec);
    else { const ls = D.lectures.filter(l => isLec(l) && paperOf(l[0]) === p.dataset.paper), n = lecNext(ls) || ls[0];
      if (!n) return; lecPick(n[0]); }
    try { XA.sfx.tap(); } catch (err) {}
    if (LSEC !== was) mark("lectures", true);      /* each lecture section is a step of its own */
    renderLectures();
    const again = document.querySelector(c ? `#lecFilters [data-sec="${c.dataset.sec}"]` : `#lecFilters [data-paper="${p.dataset.paper}"]`); if (again) again.focus({ preventScroll: true });
    if (c && innerWidth < 760) document.getElementById("lecCount").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  });
  function chart() {
    if (!D.results.some(r => r[2] != null)) { document.getElementById("chart").innerHTML = `<p class="muted">Your marks chart starts with your first approved test.</p>`; return; }
    const narrow = innerWidth < 600, done = D.results.filter(r => r[2] != null), W = narrow ? 340 : 640, H = narrow ? 230 : 240, P = narrow ? 28 : 34, bw = (W - P * 2) / done.length;
    let bars = "";
    done.forEach((r, i) => {
      const h = (r[2] / 50) * (H - P * 2), x = P + i * bw + bw * .2, y = H - P - h;
      bars += `<rect x="${x}" y="${y}" width="${bw * .6}" height="${h}" rx="8" fill="${i === done.length - 1 ? "#195739" : "#141A16"}"/><text x="${x + bw * .3}" y="${y - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="#141A16">${Math.round(r[2] * 2)}%</text><text x="${x + bw * .3}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#5C655F">${r[1]}</text>`;
    });
    const grid = [0, 25, 50].map(v => { const y = H - P - (v / 50) * (H - P * 2); return `<line x1="${P}" x2="${W - P}" y1="${y}" y2="${y}" stroke="rgba(20,26,22,.1)"/><text x="${P - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#5C655F">${v * 2}%</text>`; }).join("");
    document.getElementById("chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Your approved test marks, as a percentage" font-family="Onest, sans-serif">${grid}${bars}</svg>`;
  }
  function table() {
    document.querySelector("#resTable tbody").innerHTML = !D.results.length ? `<tr><td colspan="4" class="muted">Nothing marked yet.</td></tr>` : D.results.map(r => {
      const marked = r[7] != null ? r[7] : r[3], mark = r[4] != null ? r[4] + (r[5] != null ? "/" + r[5] : "") : r[2] != null ? r[2] + "/50" : "–";
      return `<tr><td>${esc(r[0])}${r[8] === "practice" ? ` <span class="muted">(practice)</span>` : ""}</td><td>${esc(r[1])}</td><td>${marked ? mark : "–"}</td><td><span class="st ${marked ? "ok" : "wait"}">${marked ? (r[6] === "returned" ? "Returned" : "Approved") : "With Sir Fazil"}</span></td></tr>`; }).join("");
  }


  /* ---------- progress: every marked answer as a % of its marks, by kind of task ---------- */
  const GROUPS = [["q1", "Q1 passages & Hadiths", ["p1q1", "p2q1"]], ["a", "Part (a) knowledge", ["p1a", "p2a"]],
    ["b", "Part (b) understanding", ["p1b", "p2b"]], ["full", "Whole questions", ["p1full", "p2full"]]];
  const groupOf = t => (GROUPS.find(g => g[2].includes(t)) || [null])[0];
  const marked = () => (REAL && REAL.results || []).filter(r => r.marks != null && +r.max > 0)
    .map(r => ({ pct: Math.round(+r.marks / +r.max * 1000) / 10, at: r.at, paper: r.paper, mode: r.mode, g: groupOf(r.task) }))
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  const avg = xs => xs.length ? xs.reduce((a, x) => a + x.pct, 0) / xs.length : null;
  function skills() {
    const all = marked();
    return GROUPS.map(([id, name]) => { const xs = all.filter(x => x.g === id).slice(-5); return xs.length ? [name, Math.round(avg(xs))] : null; }).filter(Boolean);
  }
  let progF = "all";
  function progChart() {
    const box = document.getElementById("progChart"), figs = document.getElementById("progFigs"), fl = document.getElementById("progFilters");
    if (!box) return;
    const all = marked(), have = GROUPS.filter(g => all.some(x => x.g === g[0]));
    fl.innerHTML = all.length ? [["all", "All"], ["test", "Tests"]].concat(have.map(g => [g[0], g[1]])).map(([k, t]) => `<button class="pill${progF === k ? " on" : ""}" data-pf="${k}" type="button">${esc(t)}</button>`).join("") : "";
    const xs = all.filter(x => progF === "all" || (progF === "test" ? x.mode === "test" : x.g === progF));
    if (!xs.length) { figs.innerHTML = ""; box.innerHTML = `<p class="muted">${all.length ? "Nothing marked of this kind yet." : "Your progress line starts with your first marked answer."}</p>`; return; }
    const n = Math.min(3, Math.floor(xs.length / 2) || 1), first = avg(xs.slice(0, n)), last = avg(xs.slice(-n)), diff = last - first, best = Math.max(...xs.map(x => x.pct));
    figs.innerHTML = [[Math.round(last) + "%", xs.length > 1 ? `Average of your last ${n}` : "Your mark"],
      ...(xs.length > 1 ? [[(diff >= 0 ? "+" : "−") + Math.abs(Math.round(diff)) + " pts", `Since your first ${n} (${Math.round(first)}%)`]] : []),
      [Math.round(best) + "%", "Your best"], [xs.length, xs.length === 1 ? "Answer marked" : "Answers marked"]]
      .map(([v, l], i) => `<div class="pf${i === 1 ? (diff >= 0 ? " up" : " down") : ""}"><b>${esc(String(v))}</b><span>${esc(l)}</span></div>`).join("");
    const narrow = innerWidth < 600, W = narrow ? 340 : 760, H = narrow ? 200 : 210, L = 30, R = 14, T = 16, B = 26;
    const X = i => xs.length === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (xs.length - 1), Y = v => T + (100 - v) / 100 * (H - T - B);
    const pts = xs.map((x, i) => [X(i), Y(x.pct)]), line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = xs.length > 1 ? `${line} L${pts[pts.length - 1][0].toFixed(1)} ${H - B} L${pts[0][0].toFixed(1)} ${H - B} Z` : "";
    const grid = [0, 50, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="pc-g"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="pc-t">${v}</text>`).join("");
    const step = Math.max(1, Math.ceil(xs.length / (narrow ? 4 : 7)));
    const labels = xs.map((x, i) => i % step === 0 || i === xs.length - 1 ? `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" class="pc-t">${esc(fmtD(x.at))}</text>` : "").join("");
    const dots = xs.map((x, i) => `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="${i === xs.length - 1 ? 5.5 : 3.5}" class="pc-d${x.mode === "test" ? " pc-test" : ""}${i === xs.length - 1 ? " pc-last" : ""}"><title>${esc(x.paper)} · ${fmtD(x.at)} · ${x.pct}%${x.mode === "test" ? " (test)" : ""}</title></circle>`).join("");
    box.innerHTML = `<svg class="pc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your marks over time: latest ${Math.round(xs[xs.length - 1].pct)}%, average of the last ${n} ${Math.round(last)}%">${grid}${area ? `<path d="${area}" class="pc-a"/>` : ""}<path d="${line}" class="pc-l"/>${dots}${labels}</svg>
      <p class="muted pc-key"><i class="pc-k1"></i>Test <i class="pc-k2"></i>Practice · each dot is one marked answer, as a % of its marks</p>`;
  }
  document.getElementById("progFilters").addEventListener("click", e => { const b = e.target.closest("[data-pf]"); if (!b) return; progF = b.dataset.pf; progChart(); });

  /* ---------- top 3 mistakes, counted from the checker's own list of errors in the last 10 marked answers ---------- */
  /* the checker's mistake kinds for Islamiyat (ai-mark: kind enum); any new kind falls back to a readable name */
  const MIST = { wrong_fact: ["Wrong facts", "A name, date, place or event is wrong. Check them against Sir's notes."],
    missing_detail: ["Missing details", "An important event or point is left out. Cover every point Sir's notes give for this question."],
    no_names_dates: ["Names and dates", "Say who, when and where: names of the companions, the year (AH) and the place."],
    out_of_order: ["Order of events", "Tell the events in the order they happened."],
    no_evidence: ["Qur'an and Hadith evidence", "Back your point with a verse or a Hadith where one fits."],
    history_in_b: ["Part (b): story instead of meaning", "In part (b), don't retell the story. Explain why it matters."],
    no_example_today: ["Examples from today", "Where the question asks, give an example from a Muslim's life today."],
    not_developed: ["Points not explained", "Don't just state a point: explain it in a sentence or two."],
    off_question: ["Off the question", "Keep to what the question asks."],
    other: ["Other slips", "Read your answer once more before you send it."] };
  const mistName = k => MIST[k] || [String(k || "").replace(/_/g, " ").replace(/^./, c => c.toUpperCase()), ""];
  let MISTAKES = null;
  async function loadMistakes() {
    if (!DB) return;
    try { const { data } = await DB.rpc("student_mistakes"); if (data && data.ok) { MISTAKES = data; drawMistakes(); } } catch (e) {}
  }
  function drawMistakes() {
    const m = MISTAKES, top = m ? (m.kinds || []).filter(k => k.kind !== "other").slice(0, 3) : [];
    const max = Math.max(1, ...top.map(k => k.n));
    const html = !m ? `<p class="muted">Loading…</p>` : !top.length ? `<p class="muted">${m.checks ? "No repeated mistakes in your recent answers. Keep it up!" : "Shows after your next checked answer: the MFM team notes every mistake it finds."}</p>`
      : `<ol class="mist-l">${top.map((k, i) => { const t = mistName(k.kind); return `<li><span class="mist-n">${i + 1}</span><div><b>${esc(t[0])}</b><small>${esc(t[1])}</small><span class="mist-bar"><i style="width:${k.n / max * 100}%"></i></span></div><em><b>${k.n}</b>${k.n === 1 ? "time" : "times"}<small>in ${k.answers} of ${m.checks}</small></em></li>`; }).join("")}</ol>
        <p class="muted mist-note">From your last ${m.checks} checked ${m.checks === 1 ? "answer" : "answers"}.</p>`;
    document.querySelectorAll("[data-mist]").forEach(el => el.innerHTML = html);
  }

  /* ---------- the checker, inside the portal (the same page as /paper-checker, without its header and footer) ---------- */
  let chkF = null;
  function openChecker() {
    if (FEE) return feeLockChecker();
    if (chkF) return;
    chkF = document.createElement("iframe");
    chkF.className = "chk-frame"; chkF.title = "paper checking"; chkF.src = "/paper-checker?embed=1";
    chkF.addEventListener("load", () => {
      const l = document.getElementById("chkLoad"); if (l) l.remove();
      let doc = null; try { doc = chkF.contentDocument; } catch (e) {}
      if (!doc || !doc.body) return;
      const fit = () => { const h = doc.body.scrollHeight; if (h) chkF.style.height = Math.max(420, h) + "px"; };
      fit(); try { new ResizeObserver(fit).observe(doc.body); } catch (e) { setInterval(fit, 1200); }
      /* light / dark follows the portal */
      const theme = () => { const t = document.documentElement.getAttribute("data-theme"); if (t) doc.documentElement.setAttribute("data-theme", t); else doc.documentElement.removeAttribute("data-theme"); };
      theme(); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    });
    document.getElementById("chkWrap").appendChild(chkF);
  }

  /* ---------- fee due: the student stays signed in; lectures and the paper checking lock until the team approves
     a fee slip sent from here (fee.js). The card sits under the greeting; the portal re-checks every 90 s ---------- */
  let FEE = null, feeT = null;
  const feeOpen = () => window.XA_FEE && XA_FEE.open({ who: "student", onSent: () => feeRefresh(true) });
  function feeLockChecker() {
    const w = document.getElementById("chkWrap"); if (!w) return;
    let b = document.getElementById("feeLockbox");
    if (FEE) {
      if (chkF) { chkF.remove(); chkF = null; }
      const l = document.getElementById("chkLoad"); if (l) l.remove();
      if (!b) { w.insertAdjacentHTML("afterbegin", `<div class="fee-lockbox" id="feeLockbox"><span class="fee-ic">${XA_FEE.LOCK}</span><h3>Paper checking is locked</h3><p>Your fee for ${esc(FEE.month)} is pending. ${FEE.sent ? "Your slip is with Sir Fazil's team; this opens as soon as it's approved." : "Upload your fee slip and it opens as soon as Sir Fazil's team approves it."}</p><button class="btn btn-ember" type="button" data-fee-open>${FEE.sent ? "Send a different slip" : "Upload fee slip"}</button></div>`); }
    } else if (b) { b.remove(); if (curView === "checker") openChecker(); }
  }
  async function feeRefresh(quiet) {
    if (!window.XA_FEE || !get()) return;
    const st = await XA_FEE.state(); if (!st) return;            /* offline: leave things as they are */
    const was = !!FEE; FEE = st.due ? st : null;
    document.body.classList.toggle("fee-due", !!FEE);
    const old = document.getElementById("feeCard"); if (old) old.remove();
    if (FEE) { const top = document.querySelector("#dash .dash-top"); if (top) top.insertAdjacentHTML("afterend", XA_FEE.card(FEE, { who: "student" })); }
    const lb = document.getElementById("feeLockbox"); if (lb) lb.remove();
    feeLockChecker(); if (was && !FEE && curView === "checker") openChecker();
    clearInterval(feeT); if (FEE) feeT = setInterval(() => { if (!document.hidden) feeRefresh(true); }, 90e3);
    if (was && !FEE) { try { XA.sfx.success(); } catch (e) {} const n = document.getElementById("hello"); if (n) n.insertAdjacentHTML("afterend", '<p class="fee-ok" id="feeOk">Your fee is confirmed. Lectures and paper checking are open again.</p>'); setTimeout(() => { const o = document.getElementById("feeOk"); if (o) o.remove(); }, 9000); loadLectures(); }
    if (FEE && !quiet && location.hash === "#fee") feeOpen();
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-fee-open]")) { e.preventDefault(); return feeOpen(); }
    /* while the fee is due, lectures (and anything that plays one) open the slip upload instead */
    if (FEE && e.target.closest("#dash .lrow, #contBox a, #contBox button, #lecHero a, #lecHero button")) { e.preventDefault(); e.stopPropagation(); feeOpen(); }
  }, true);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && FEE) feeRefresh(true); });

  /* ---------- achievements: a small celebration when something new is reached ---------- */
  const ACH_ICON = { stage: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z", test: "M9 12l2 2 4-4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", best: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z",
    rank: "M4 20V10M10 20V4M16 20v-7M22 20H2", check: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" };
  function achievements() {
    const out = [], res = (REAL && REAL.results) || [], tests = res.filter(r => r.mode === "test" && r.status === "approved" && r.marks != null);
    if (res.length) out.push({ k: "first", t: "First answer marked", d: "Your journey has started.", i: "check" });
    [[1, "First test marked"], [5, "5 tests marked"], [10, "10 tests marked"], [25, "25 tests marked"]].forEach(([n, t]) => { if (tests.length >= n) out.push({ k: "tests" + n, t, d: n === 1 ? "Your first test is on the board." : "Practice is paying off.", i: "test" }); });
    if (tests.length && REAL.avg != null) { const st = stageOf(+REAL.avg); for (let i = 1; i <= st; i++) out.push({ k: "stage" + i, t: STAGES[i][0] + " stage", d: `Your average is ${Math.round(+REAL.avg)}%.`, i: "stage", c: STAGES[i][2] }); }
    if (REAL && REAL.position) { [[10, "Top 10"], [3, "Top 3"], [1, "Number 1"]].forEach(([n, t]) => { if (REAL.position <= n) out.push({ k: "top" + n, t: t + " of Sir Fazil's students", d: `You're ${posTxt(REAL.position)} overall.`, i: "rank" }); }); }
    const best = Math.max(0, ...tests.map(r => +r.marks50 || 0));
    if (tests.length >= 2 && best > 0) out.push({ k: "best" + best, t: "New personal best", d: `${Math.round(best * 2)}% in a test.`, i: "best", pb: true });
    return out;
  }
  function celebrate(s, signedIn) {
    if (!REAL) return;
    const key = "xa-ach:" + s.id, list = achievements();
    let seen = null; try { seen = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    const fresh = seen ? list.filter(a => !seen.includes(a.k)) : list.filter(a => !a.pb).slice(-1);
    try { localStorage.setItem(key, JSON.stringify(list.map(a => a.k))); } catch (e) {}
    const show = fresh.filter(a => !a.pb || seen).slice(-3);
    if (!show.length && signedIn) {
      const st = REAL.avg != null && list.some(a => a.i === "test") ? STAGES[stageOf(+REAL.avg)] : null;
      show.push({ welcome: true, t: `Welcome back, ${s.name.split(" ")[0]}`, d: st ? `${st[0]} stage · ${Math.round(+REAL.avg)}% average` : "Let's get some answers checked.", i: "stage", c: st ? st[2] : null });
    }
    show.forEach((a, n) => setTimeout(() => toastAch(a), n * 2600));
  }
  function toastAch(a) {
    const el = document.createElement("div");
    el.className = "ach" + (a.welcome ? " ach-hi" : ""); el.setAttribute("role", "status");
    el.innerHTML = `<div class="ach-card"${a.c ? ` style="--ac:${a.c}"` : ""}><span class="ach-rays" aria-hidden="true"></span><span class="ach-medal" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ACH_ICON[a.i] || ACH_ICON.stage}"/></svg></span>
      <span class="ach-tx"><small>${a.welcome ? "Signed in" : "Achievement unlocked"}</small><b>${esc(a.t)}</b><span>${esc(a.d)}</span></span>${a.welcome ? "" : `<span class="ach-bits" aria-hidden="true">${"<i></i>".repeat(12)}</span>`}</div>`;
    document.body.appendChild(el);
    if (!a.welcome && XA.sfx && XA.sfx.success) XA.sfx.success();
    const bye = () => { el.classList.add("out"); setTimeout(() => el.remove(), 500); };
    el.addEventListener("click", bye); setTimeout(bye, a.welcome ? 2600 : 3800);
  }

  /* ---- Checked papers: every checked answer, with a report of Sir Fazil's skills at the top ---- */
  let CK = null, CK_F = "all";
  const CK_SKILLS = [
    { k: "Details", part: "a", kinds: ["missing_detail", "no_names_dates"], tip: "Who, when, where: names, dates, places" },
    { k: "Correct facts", part: "a", kinds: ["wrong_fact"], tip: "Every fact accurate" },
    { k: "Relevant", part: "*", kinds: ["off_question"], tip: "Everything answers this question" },
    { k: "References", part: "a", kinds: ["no_evidence"], tip: "A verse or Hadith where it fits" },
    { k: "Well sequenced", part: "a", kinds: ["out_of_order"], tip: "Events in the right order" },
    { k: "Reasons", part: "b", kinds: ["not_developed", "history_in_b"], tip: "Why it matters, not more history" },
    { k: "Examples", part: "b", kinds: ["no_example_today"], tip: "Real examples from life today" }];
  const ckPart = r => /b$/.test(r.task || "") ? "b" : /a$|q1$/.test(r.task || "") ? "a" : /full/.test(r.task || "") ? "ab" : "a";
  const ckPct = r => r.marks != null && +r.max ? Math.round(+r.marks / +r.max * 100) : null;
  const ckLevel = r => { const m = String(r.band || "").match(/Level\s*(\d)/i); return m ? +m[1] : null; };
  async function loadChecked() {
    if (!DB) return;
    try { const { data } = await DB.rpc("student_checked"); if (data && data.ok) CK = data.list || []; } catch (e) {}
    drawChecked();
  }
  function drawChecked() {
    const rep = document.getElementById("ckReport"), list = document.getElementById("ckList"); if (!rep || !list) return;
    const L = CK || [], marked = L.filter(r => ckPct(r) != null);
    if (!L.length) { rep.innerHTML = `<div class="cpk-none"><b>No checked papers yet</b><span>Send an answer from the paper checker. Once it's checked and approved, it shows here with your marks, your level and what to fix.</span><a class="btn btn-primary" href="/paper-checker">Send an answer</a></div>`; list.innerHTML = ""; return; }
    const pcts = marked.map(ckPct), avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null, best = pcts.length ? Math.max(...pcts) : null;
    const last = marked[0], prev = marked[1], delta = last && prev ? ckPct(last) - ckPct(prev) : null;
    // skills: the share of papers (of the right part) with no mistake of that kind
    const sk = CK_SKILLS.map(s => { const pool = marked.filter(r => s.part === "*" || ckPart(r).includes(s.part)); if (!pool.length) return { ...s, v: null, n: 0 };
      const bad = pool.filter(r => (r.kinds || []).some(x => s.kinds.includes(x.kind))).length; return { ...s, v: Math.round((pool.length - bad) / pool.length * 100), n: pool.length }; });
    const lv = [4, 3, 2, 1].map(n => ({ n, c: marked.filter(r => ckLevel(r) === n).length })), lvMax = Math.max(1, ...lv.map(x => x.c));
    // trend: oldest to newest
    const tr = marked.slice(0, 12).reverse(), W = 320, H = 92, P = 8;
    const xs = i => tr.length < 2 ? W / 2 : P + i * (W - 2 * P) / (tr.length - 1), ys = v => H - P - v / 100 * (H - 2 * P);
    const line = tr.map((r, i) => `${i ? "L" : "M"}${xs(i).toFixed(1)} ${ys(ckPct(r)).toFixed(1)}`).join(" ");
    const area = tr.length > 1 ? `${line} L${xs(tr.length - 1).toFixed(1)} ${H - P} L${xs(0).toFixed(1)} ${H - P} Z` : "";
    const weak = sk.filter(s => s.v != null).sort((a, b) => a.v - b.v)[0];
    rep.innerHTML = `<div class="cpk-figs">
        <div class="cpk-fig"><span>Papers checked</span><b>${L.length}</b><small>${marked.length} with marks</small></div>
        <div class="cpk-fig"><span>Average</span><b>${avg != null ? avg + "%" : "–"}</b><small>across all your marks</small></div>
        <div class="cpk-fig"><span>Best</span><b>${best != null ? best + "%" : "–"}</b><small>your top paper</small></div>
        <div class="cpk-fig"><span>Latest</span><b>${last ? ckPct(last) + "%" : "–"}</b><small>${delta == null ? "your newest paper" : delta === 0 ? "same as the one before" : `<em class="${delta > 0 ? "up" : "down"}">${delta > 0 ? "▲" : "▼"} ${Math.abs(delta)}</em> on the one before`}</small></div></div>
      <div class="cpk-panels">
        <article class="cpk-panel cpk-skills"><header><b>Sir Fazil's checklist</b><small>How often your answers get each one right</small></header>
          ${sk.map(s => `<div class="cpk-sk${s.v == null ? " cpk-sk--na" : ""}"><div class="cpk-sk__t"><b>${s.k}</b><small>${s.tip}</small></div><div class="cpk-sk__b"><i style="width:${s.v ?? 0}%" class="${s.v == null ? "" : s.v >= 75 ? "hi" : s.v >= 50 ? "mid" : "lo"}"></i></div><span>${s.v == null ? "–" : s.v + "%"}</span></div>`).join("")}
          ${weak && weak.v < 75 ? `<p class="cpk-tip"><b>Work on next:</b> ${weak.k.toLowerCase()}. ${weak.tip}.</p>` : ""}</article>
        <div class="cpk-side">
          <article class="cpk-panel cpk-trend"><header><b>Your marks over time</b><small>The last ${tr.length} ${tr.length === 1 ? "paper" : "papers"}, in %</small></header>
            <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Marks over time">${[25, 50, 75].map(g => `<line x1="${P}" x2="${W - P}" y1="${ys(g)}" y2="${ys(g)}" class="g"/>`).join("")}${area ? `<path d="${area}" class="a"/>` : ""}<path d="${line}" class="l"/>${tr.map((r, i) => `<circle cx="${xs(i).toFixed(1)}" cy="${ys(ckPct(r)).toFixed(1)}" r="3.4"><title>${esc(r.paper)}: ${ckPct(r)}%</title></circle>`).join("")}</svg></article>
          <article class="cpk-panel cpk-lv"><header><b>Your levels</b><small>Which level your answers reach</small></header>
            ${lv.map(x => `<div class="cpk-lvr"><span>Level ${x.n}</span><div><i style="width:${x.c / lvMax * 100}%"></i></div><b>${x.c}</b></div>`).join("")}</article>
        </div></div>`;
    const F = CK_F === "all" ? L : L.filter(r => CK_F === "assignment" ? r.assignment : CK_F === "test" ? r.mode === "test" : r.mode === "practice" && !r.assignment);
    list.innerHTML = F.length ? F.map(r => { const p = ckPct(r), fixes = (r.points || []).filter(x => x.kind === "fix"), goods = (r.points || []).filter(x => x.kind === "good");
      return `<details class="cpk-c"><summary>
          <div class="cpk-c__m${p == null ? " na" : p >= 75 ? " hi" : p >= 50 ? " mid" : " lo"}"><b>${r.marks != null ? +r.marks : "–"}</b><small>/${+r.max || "–"}</small></div>
          <div class="cpk-c__t"><b>${esc(String(r.paper || "").replace(/^Assignment · /, ""))}</b><span>${new Date(r.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · ${r.assignment ? "Assignment" : r.mode === "test" ? "Test" : "Practice"}${r.band ? " · " + esc(r.band) : ""}${r.late ? " · late" : ""}</span>
            ${fixes.length ? `<ul class="cpk-c__fx">${fixes.slice(0, 3).map(x => `<li>${esc(x.title)}</li>`).join("")}</ul>` : r.state === "returned" ? `<ul class="cpk-c__fx"><li>${esc(r.why || "Sent back with comments")}</li></ul>` : ""}</div>
          <span class="cpk-c__o" aria-hidden="true"></span></summary>
        <div class="cpk-c__d">${r.summary ? `<p>${esc(r.summary)}</p>` : ""}${r.comment ? `<p class="cpk-c__sir"><b>Sir Fazil:</b> ${esc(r.comment)}</p>` : ""}
          ${goods.length ? `<h4>What earned marks</h4><ul class="good">${goods.map(x => `<li><b>${esc(x.title)}</b> ${esc(x.comment || "")}</li>`).join("")}</ul>` : ""}
          ${fixes.length ? `<h4>What to fix</h4><ul class="fix">${fixes.map(x => `<li><b>${esc(x.title)}</b> ${esc(x.comment || "")}</li>`).join("")}</ul>` : ""}
          ${(r.errors || []).length ? `<h4>Facts to correct</h4><ul class="err">${r.errors.slice(0, 12).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          ${(r.next || []).length ? `<h4>Next time</h4><ol>${r.next.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}</div></details>`; }).join("")
      : `<p class="cpk-empty">Nothing here yet.</p>`;
  }
  document.getElementById("ckFilter")?.addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; CK_F = b.dataset.f;
    document.querySelectorAll("#ckFilter [data-f]").forEach(x => x.classList.toggle("on", x === b)); drawChecked(); });

  /* view switching */
  /* each portal tab is a history step, so the phone's back button returns to the last tab, not off the site */
  let curView = null;
  addEventListener("popstate", e => {
    if (dash.hidden) return;
    const st = e.state || {}, h = viewInHash();
    if (st.xaView) { if (st.sec && D.topics.some(t => t[0] === st.sec)) { lecPick(st.sec); renderLectures(); } go(st.xaView, true); }
    /* a link to a section (a tapped notification) opens that section; anything else stays where the student is */
    else if (h && h !== curView) { go(h, true); mark(h); }
    else if (curView) mark(curView);
  });
  const VIEWS = ["home", "checker", "notes", "lectures", "live", "assignments", "papers", "rank", "profile", "checked"];
  const viewInHash = () => { const h = location.hash.slice(1), v = VIEW_OF[h] || h; return VIEWS.includes(v) ? v : null; };
  /* every step carries its section, its lecture section and how many steps deep it is */
  const mark = (v, push) => { try { const n = (history.state && history.state.xaN) || 0, st = { xaView: v, xaN: push ? n + 1 : n }; if (v === "lectures" && LSEC) st.sec = LSEC; push ? history.pushState(st, "", location.pathname) : history.replaceState(st, ""); } catch (e) {} };
  /* reloading, or coming back from another page: the section the student was in, not Home */
  const lastView = () => {
    let t = "navigate"; try { t = performance.getEntriesByType("navigation")[0].type; } catch (e) {}
    if (t !== "reload" && t !== "back_forward") return null;
    const st = history.state || {}; if (st.sec) lecPick(st.sec);
    let v = st.xaView; if (!v) try { v = sessionStorage.getItem("mfm-view"); } catch (e) {}
    return VIEWS.includes(v) ? v : null;
  };
  const viewY = {};
  /* one tab, two parts: Notes & workbooks, and Checked (checked papers + test results) */
  const VIEW_OF = { books: "notes", results: "checked" }, PARTS = { notes: ["notes", "books"], checked: ["checked", "results"] };
  function go(v, fromBack) {
    v = VIEW_OF[v] || v;
    if (curView && v !== curView) viewY[curView] = Math.round(scrollY);
    if (!fromBack && v !== curView) mark(v, curView !== null);
    try { sessionStorage.setItem("mfm-view", v); } catch (e) {}
    const prevView = curView; curView = v; dash.dataset.view = v;
    document.querySelectorAll(".dn").forEach(b => { if (b.dataset.v === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    { const nb = document.querySelector(`.dn[data-v="${v}"]`), t = document.getElementById("psTitle"), sb = document.getElementById("psSub");
      if (t) t.textContent = nb ? (nb.querySelector(".dn-t, .dn-l") || nb).textContent.trim() : (v === "profile" ? "Your profile" : v);
      if (sb) sb.textContent = nb ? ((nb.querySelector(".dn-sub") || {}).textContent || "") : (v === "profile" ? "Details, photo and devices" : ""); }
    { const parts = PARTS[v] || [v]; document.querySelectorAll(".view").forEach(x => x.hidden = !parts.includes(x.dataset.view)); }
    if (v === "checked") { chart(); progChart(); }
    if (v === "rank") posChart();
    if (v === "checked") loadChecked();
    if (v === "checker") openChecker();
    else if (prevView === "checker") { loadProgress(); loadMistakes(); }
    if (fromBack && prevView !== v) scrollTo({ top: viewY[v] || 0, behavior: "instant" });
    else if (!fromBack && innerWidth < 1000) scrollTo({ top: 0, behavior: XA.reduce ? "auto" : "smooth" });
    dispatchEvent(new Event("xa:step"));
  }
  document.querySelectorAll(".dn").forEach(b => b.addEventListener("click", () => go(b.dataset.v)));
  /* phone bar: the four main sections stay in the bar, the rest open from More */
  { const mo = document.getElementById("dnMore"), sh = document.getElementById("dnSheet"), sc = document.getElementById("dnScrim");
    const set = o => { sh.hidden = !o; sc.hidden = !o; mo.setAttribute("aria-expanded", o ? "true" : "false"); };
    if (mo && sh && sc) {
      mo.addEventListener("click", () => set(sh.hidden)); sc.addEventListener("click", () => set(false));
      document.getElementById("dnClose").addEventListener("click", () => set(false));
      sh.querySelectorAll(".dns").forEach(b => b.addEventListener("click", () => set(false)));
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !sh.hidden) { set(false); mo.focus(); } });
    } }
  document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); go(g.dataset.go); } });
  [["noteFilters", f => renderNotes(f)]].forEach(([id, fn]) =>
    document.getElementById(id).addEventListener("click", e => {
      const b = e.target.closest(".pill"); if (!b) return;
      document.querySelectorAll(`#${id} .pill`).forEach(p => p.classList.toggle("on", p === b)); fn(b.dataset.f);
    }));

  /* note reader: no download button, watermarked with the student ID */
  const NOTE = `<h4>1. Select</h4><p>Read the question twice and underline exactly what it asks for. Highlight only the points that answer it.</p>
    <h4>2. Condense</h4><p>Cut examples, repetition and description. Keep the idea, lose the decoration.</p>
    <h4>3. Connect</h4><p>Join points with linking words like <i>however</i>, <i>as a result</i> and <i>in addition</i>, so it reads as one paragraph, not a list.</p>
    <h4>4. Own words</h4><p>Change the wording where you can. Long copied phrases lose marks for language.</p>
    <h4>5. Count</h4><p>Stay within the word limit. Anything past it is not marked.</p>`;
  document.getElementById("noteGrid").addEventListener("click", e => {
    const real = e.target.closest("[data-lnote]"); if (real) return openLesson(real.dataset.lnote);
    const b = e.target.closest(".note[data-n]"); if (!b) return;
    const n = D.notes[+b.dataset.n], s = get() || { id: "MFM" };
    const wm = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='140'><text x='10' y='80' transform='rotate(-24 110 70)' font-family='sans-serif' font-size='16' fill='#141A16'>${s.id} · Mohammad Fazil Maniya</text></svg>`)}")`;
    document.getElementById("readerBody").innerHTML = `<span class="wm" style="--wm:${wm.replace(/"/g, "'")}"></span><span class="card-k">${topicName(n[0])} notes</span><h2 id="rd-title">${n[1]}</h2><p class="muted">${n[2]}</p>${NOTE}`;
    XA.openModal("reader");
  });
  document.getElementById("reader").addEventListener("contextmenu", e => e.preventDefault());
  document.getElementById("lecGrid").addEventListener("click", e => {
    const b = e.target.closest(".lrow, .lec"); if (!b) return; const l = D.lectures[+b.dataset.l];
    if (l[5] !== "video") return openLesson(l[4]);
    document.getElementById("pl-title").textContent = l[1];
    document.getElementById("plMeta").innerHTML = lecMeta(topicName(l[0]), l[2]);
    const px = document.getElementById("plExtra");
    px.hidden = !(l[6] || l[7]);
    px.innerHTML = (l[6] ? `<button class="btn btn-line btn-sm" type="button" data-lnotes="${esc(l[4])}">Notes for this class (${l[6]})</button>` : "")
      + (l[7] ? `<a class="btn btn-sm" href="/paper-checker?cw=${encodeURIComponent(l[4])}">Check your classwork now</a>` : "");
    const pr = document.getElementById("plRate"); pr.innerHTML = rateBox(l[4]); plRateShow(false);
    openLecture(l[4]);
  });

  /* ---------- "how well did you understand it?": 1 to 5 and a remark, for every lecture and class.
     Sir sees the marks and remarks in the panel; the student can change theirs any time. ---------- */
  const RATE_W = ["", "Lost", "Shaky", "Okay", "Good", "Clear"];
  function rateBox(lid) {
    const l = D.lectures.find(x => x[4] === lid) || [], st = l[10] || 0, rm = l[11] || "";
    return `<div class="rate__in" data-rate="${esc(lid)}" data-s="${st}"><b class="rate__q">How well did you understand this class?</b>
      <div class="rate__row" role="radiogroup" aria-label="Your understanding, 1 to 5">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="rate__b${n <= st ? " on" : ""}${n === st ? " cur" : ""}" data-n="${n}" role="radio" aria-checked="${n === st}" aria-label="${n} out of 5: ${RATE_W[n]}"><i>${n}</i><small>${RATE_W[n]}</small></button>`).join("")}</div>
      <div class="rate__more"${st ? "" : " hidden"}><textarea maxlength="600" rows="2" placeholder="Anything Sir Fazil should know? e.g. which part was confusing (optional)">${esc(rm)}</textarea>
        <div class="rate__acts"><span class="rate__msg" aria-live="polite">${st ? `Saved: ${st}/5` : ""}</span><button class="btn btn-sm" type="button" data-rsave>${st ? "Update" : "Send to Sir"}</button></div></div></div>`;
  }
  async function rateSave(box, n) {
    const lid = box.dataset.rate, ta = box.querySelector("textarea"), msg = box.querySelector(".rate__msg"), btn = box.querySelector("[data-rsave]");
    if (!DB || !n) return;
    btn.disabled = true; msg.textContent = "Saving…";
    const { data, error } = await DB.rpc("lecture_rate", { p_lecture: lid, p_stars: n, p_remark: ta.value });
    btn.disabled = false;
    if (error || !data || !data.ok) { msg.textContent = data && data.reason === "too_many" ? "Too many changes, try again later" : "Couldn't save. Check your internet"; return; }
    const l = D.lectures.find(x => x[4] === lid); if (l) { l[10] = data.stars; l[11] = data.remark || ""; }
    msg.textContent = `Saved: ${data.stars}/5. Thank you`; btn.textContent = "Update"; XA.sfx && XA.sfx.success && XA.sfx.success();
    renderLectures();
  }
  document.addEventListener("click", e => {
    const box = e.target.closest(".rate__in"); if (!box) return;
    const b = e.target.closest(".rate__b");
    if (b) {
      const n = +b.dataset.n; box.dataset.s = n;
      box.querySelectorAll(".rate__b").forEach(x => { const k = +x.dataset.n; x.classList.toggle("on", k <= n); x.classList.toggle("cur", k === n); x.setAttribute("aria-checked", k === n); });
      const more = box.querySelector(".rate__more"); const first = more.hidden; more.hidden = false;
      if (first) rateSave(box, n); else box.querySelector(".rate__msg").textContent = "Tap Update to save";
      return;
    }
    if (e.target.closest("[data-rsave]")) rateSave(box, +box.dataset.s);
  });

  /* ---------- class notes and classwork: the files come from the private "notes" store through links that
     work for 10 minutes, only for a signed-in student of that course ---------- */
  document.getElementById("plExtra").addEventListener("click", e => {
    const b = e.target.closest("[data-lnotes]"); if (!b) return;
    XA.closeModal(document.getElementById("player")); closeVideo(); openLesson(b.dataset.lnotes);
  });
  const LSWHY = { no_student: "You're signed out. Sign in with your student ID to open these notes.", paused: "Your account is paused. Message Sir Fazil's team on WhatsApp to have it reopened.",
    wrong_syllabus: "These notes are for a different course.", no_lecture: "These notes aren't available any more." };
  async function openLesson(lid) {
    const body = document.getElementById("lessonBody");
    body.innerHTML = `<div class="ls-load"><span class="ls-spin"></span>Opening the class notes…</div>`;
    XA.openModal("lesson");
    if (!DB) { body.innerHTML = `<p class="ls-err">${LSWHY.no_student}</p>`; return; }
    const { data: r, error } = await DB.rpc("lecture_extras", { p_lecture: lid });
    if (error || !r || !r.ok) { body.innerHTML = `<p class="ls-err">${LSWHY[r && r.reason] || "The notes couldn't load. Check your internet and open them again."}</p>`; return; }
    const notes = Array.isArray(r.notes) ? r.notes : [];
    LSNOTES = notes;
    const s = get() || { id: "MFM" };
    const wm = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='140'><text x='10' y='80' transform='rotate(-24 110 70)' font-family='sans-serif' font-size='16' fill='#141A16'>${s.id} · Mohammad Fazil Maniya</text></svg>`)}")`;
    const pics = notes.filter(n => !/pdf/i.test(n.type || n.name)), pdfs = notes.filter(n => /pdf/i.test(n.type || n.name));
    body.innerHTML = `<span class="card-k">${r.kind === "assignment" ? "Assignment · " + esc(r.topic || "") : esc(r.topic || "Class notes")}</span><h2 id="ls-title">${esc(r.title)}</h2>
      ${notes.length ? `<p class="muted ls-sub">${notes.length} ${notes.length === 1 ? "file" : "files"} from Sir Fazil${r.kind === "assignment" ? "" : "'s class"}</p>` : ""}
      ${pdfs.length ? `<div class="ls-pdfs">${pdfs.map(n => `<button class="ls-pdf" type="button" data-npdf="${notes.indexOf(n)}"><span class="ls-pdf__i">PDF</span><span class="ls-pdf__n">${esc(n.name.replace(/\.pdf$/i, ""))}<small>Read here · protected with your ID</small></span><span class="ls-pdf__go" aria-hidden="true">›</span></button>`).join("")}</div>` : ""}
      ${pics.length ? `<div class="ls-pics"><span class="wm" style="--wm:${wm.replace(/"/g, "'")}"></span>${pics.map(n => `<figure class="ls-pic" data-npic="${notes.indexOf(n)}"><div class="ls-pic__c"><span class="ls-spin"></span></div><figcaption>${esc(n.name)}</figcaption></figure>`).join("")}</div>` : ""}
      ${r.kind === "assignment" ? asgBlock(r) : ""}
      ${r.classwork && r.kind !== "assignment" ? `<section class="ls-cw"><span class="ls-cw__k">Classwork</span><p class="ls-cw__q">${esc(r.classwork).replace(/\n/g, "<br>")}</p>
        <a class="btn ls-cw__go" href="/paper-checker?cw=${encodeURIComponent(r.id)}">Check your classwork now</a>
        <small class="muted">Write it or take photos of your answer: the MFM team checks it and sends it back within 24–48 hours. It uses one of your practice checks.</small></section>` : ""}
      ${!notes.length && !r.classwork ? `<p class="muted">Nothing has been added to this class yet.</p>` : ""}
      <div class="rate">${rateBox(r.id)}</div>`;
    drawPics(body);
    const i = D.lectures.findIndex(x => x[4] === lid);
    if (i >= 0 && r.kind === "assignment" && r.mine) { const L = D.lectures[i]; L[13] = r.mine.state; L[14] = r.mine.marks ?? null; L[16] = !!r.mine.late; renderAssignments(); }
    if (i >= 0 && r.kind === "notes" && !D.lectures[i][3]) { D.lectures[i][3] = 100; renderLectures(); }
  }
  document.getElementById("lesson").addEventListener("contextmenu", e => e.preventDefault());
  /* note files are fetched with the student's own session and shown only inside the portal: a PDF opens in the
     protected reader, a photo is drawn onto a canvas with the student's ID painted into it. Never a link or a file. */
  let LSNOTES = [];
  const noteBytes = async n => {
    const { data, error } = await DB.storage.from("notes").download(n.path);
    if (error || !data) throw error || new Error("no file");
    return new Uint8Array(await data.arrayBuffer());
  };
  document.getElementById("lessonBody").addEventListener("click", e => {
    const b = e.target.closest("[data-npdf]"); if (!b || !window.XA_READER) return;
    const n = LSNOTES[+b.dataset.npdf]; if (!n) return;
    XA_READER.openPdf({ id: n.path, title: n.name.replace(/\.pdf$/i, ""), load: () => noteBytes(n) });
  });
  function picMark(ctx, w, h) {
    const s = get() || {}, t = `${s.id || "MFM"}${s.name ? " · " + s.name : ""} · ${new Date().toLocaleDateString("en-GB")}`;
    const fs = Math.max(13, Math.round(w / 30)), tw = fs * 4, R = Math.hypot(w, h);
    ctx.save(); ctx.font = `700 ${fs}px Onest, Arial, sans-serif`; ctx.fillStyle = "rgba(20,26,22,.1)"; ctx.textBaseline = "middle";
    const step = ctx.measureText(t).width + tw; ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 7);
    let row = 0; for (let y = -R; y < R; y += fs * 6, row++) for (let x = -R + (row % 2 ? step / 2 : 0); x < R; x += step) ctx.fillText(t, x, y);
    ctx.restore();
  }
  async function drawPics(root) {
    for (const f of root.querySelectorAll("[data-npic]")) {
      const n = LSNOTES[+f.dataset.npic], box = f.querySelector(".ls-pic__c");
      try {
        const bmp = await createImageBitmap(new Blob([await noteBytes(n)]));
        const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
        const ctx = c.getContext("2d"); ctx.drawImage(bmp, 0, 0); bmp.close && bmp.close(); picMark(ctx, c.width, c.height);
        box.replaceChildren(c);
      } catch (x) { box.innerHTML = `<p class="ls-err">This photo couldn't load. Close the notes and open them again.</p>`; }
    }
  }
  function asgBlock(r) {
    const m = r.mine, due = r.due ? `<span class="as-due${new Date(r.due) < new Date() ? " as-due--past" : ""}">${dueWhen(r.due).replace(/^./, c => c.toUpperCase())}${r.extended ? " · you were given more time" : ""}</span>` : "";
    const q = `<p class="ls-cw__q">${esc(r.classwork || "").replace(/\n/g, "<br>")}</p>`;
    if (!m && !r.open) return `<section class="ls-cw as-box"><span class="ls-cw__k">Assignment · out of ${r.max}</span>${q}${due}<p class="as-msg as-msg--bad">The due date has passed and Sir Fazil has closed this assignment.</p></section>`;
    if (!m) return `<section class="ls-cw as-box"><span class="ls-cw__k">Assignment · out of ${r.max}</span>${q}${due}
      <a class="btn ls-cw__go" href="/paper-checker?as=${encodeURIComponent(r.id)}">Send your answer</a>
      <small class="muted">Do it on paper, then take clear photos of every page. It's checked in the next batch, within 24–48 hours${r.release === "sir" ? ", then Sir Fazil approves your marks" : ""}. You can send it once; it doesn't use your practice checks.${r.due && new Date(r.due) < new Date() ? " It will be marked as late." : ""}</small></section>`;
    const st = A_ST[m.state] || [m.state, ""], pct = m.marks != null && m.max ? Math.round(m.marks / m.max * 100) : null;
    return `<section class="ls-cw as-box"><span class="ls-cw__k">Assignment · out of ${r.max}</span>${q}${due}
      <div class="as-res as-res--${st[1]}">${m.state === "marked" ? `<b>${+m.marks}<small>/${m.max}</small></b><span>${pct}%${m.late ? " · sent late" : ""}</span>` : `<b class="as-res__t">${st[0]}</b><span>${m.state === "checking" ? "Back within 24–48 hours, with a notification." : m.state === "waiting" ? "You'll get a notification when your marks are approved." : m.late ? "Sent late." : ""}</span>`}</div>
      <a class="btn btn-line ls-cw__go" href="/paper-checker#mine">See the full feedback</a></section>`;
  }

  /* The address bar only ever shows /portal?l=<lecture number>. That number is useless on its own:
     the video comes back from get_lecture only for the signed-in student it belongs to. */
  const LKEY = "l", lecInUrl = () => { try { return new URLSearchParams(location.search).get(LKEY); } catch (e) { return null; } };
  const setLecUrl = id => { try { history.replaceState(history.state, "", id ? `/portal?${LKEY}=${encodeURIComponent(id)}` : "/portal" + location.hash); } catch (e) {} };
  const LECWHY = {
    no_student: "You're signed out. Sign in with your student ID to watch this lecture.",
    paused: "Your account is paused. Message Sir Fazil's team on WhatsApp to have it reopened.",
    fee_due: "Your fee for this month is pending. Upload your fee slip in the portal and lectures open as soon as it's approved.",
    wrong_syllabus: "This lecture is for a different syllabus.",
    no_lecture: "This lecture isn't available any more.",
    device: "This phone isn't registered for your ID. Sign out and sign in again, or ask Sir Fazil's team to reset your devices.",
    too_many: "Too many lectures opened in the last hour. Try again a little later.",
    net: "The lecture couldn't load. Check your internet and open it again."
  };
  function lecFail(why) {
    closeVideo();
    $("screen").classList.add("has-video"); vpState("vp-paused");
    vpEl.classList.add("tap-through", "vp-error"); $("vpHint").textContent = LECWHY[why] || LECWHY.net;
  }
  /* get_lecture sends the video id scrambled with a fresh random key each time, so the network
     tab shows noise rather than a YouTube link; it is unscrambled only here, straight into the player */
  function unveil(v) {
    try {
      const b = atob(String(v).replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(String(v).length / 4) * 4, "="));
      let o = ""; for (let i = 12; i < b.length; i++) o += String.fromCharCode(b.charCodeAt(i) ^ b.charCodeAt((i - 12) % 12));
      return /^[A-Za-z0-9_-]{6,20}$/.test(o) ? o : "";
    } catch (e) { return ""; }
  }
  /* Live classes → "Watch again": the saved recording, in the lecture player */
  document.addEventListener("click", e => { const b = e.target.closest("[data-live-lec]"); if (!b) return;
    const l = D.lectures.find(x => x[4] === b.dataset.liveLec); XA.sfx.tap();
    ["plExtra", "plRate"].forEach(i => { const n = document.getElementById(i); if (n) n.hidden = true; });
    if (l) document.getElementById("pl-title").textContent = lecTitle(l);
    openLecture(b.dataset.liveLec); });
  /* the name can end in an Arabic sign, which pulls the minutes into it: <bdi> keeps the two apart */
  const lecMeta = (topic, mins) => `<bdi>${esc(topic)}</bdi>${mins ? ` <span>· ${esc(mins)}</span>` : ""}`;
  async function openLecture(lid) {
    if (FEE) return feeOpen();
    player.classList.remove("is-max"); vpEl && vpEl.classList.remove("is-fs");
    XA.openModal("player");
    if (!lid || !DB) return lecFail("net");
    setLecUrl(lid); lpOpen(lid);
    lecFail("net"); $("vpHint").textContent = "Loading the lecture…"; vpState("vp-loading");
    let r;
    try {
      const { data: ses } = await DB.auth.getSession();
      if (!ses || !ses.session) return lecFail("no_student");
      const { data, error } = await DB.rpc("get_lecture", { p_lecture: lid, p_device: DEVICE });
      if (error) return lecFail(/permission|JWT|401|42501/i.test(error.message + error.code) ? "no_student" : "net");
      r = data;
    } catch (e) { return lecFail("net"); }
    if (!player.classList.contains("open")) return;
    if (!r || !r.ok) return lecFail(r && r.reason);
    $("pl-title").textContent = r.title;
    $("plMeta").innerHTML = lecMeta(r.topic, r.minutes ? r.minutes + " min" : "");
    LIVE = { id: r.student_id, name: r.name };
    vStart();
    lpSync(lid);
    openVideo(unveil(r.v));
    r = null;                                  /* let go of the id as soon as the player has it */
  }
  let LIVE = null;

  /* lecture player: the student's ID drifts around the video the whole time it is open,
     so a screen recording always carries who recorded it */
  const vwm = document.getElementById("vwm"), screen = document.getElementById("screen"), player = document.getElementById("player");
  let vRaf = 0, vx = 30, vy = 30, dx = .7, dy = .55;
  function vStep() {
    const W = screen.clientWidth - vwm.offsetWidth, H = screen.clientHeight - vwm.offsetHeight;
    vx += dx; vy += dy;
    if (vx <= 0 || vx >= W) { dx = -dx * (0.85 + Math.random() * .3); vx = Math.max(0, Math.min(W, vx)); }
    if (vy <= 0 || vy >= H) { dy = -dy * (0.85 + Math.random() * .3); vy = Math.max(0, Math.min(H, vy)); }
    dx = Math.sign(dx) * Math.min(1.1, Math.max(.45, Math.abs(dx))); dy = Math.sign(dy) * Math.min(1, Math.max(.4, Math.abs(dy)));
    vwm.style.transform = `translate(${vx}px,${vy}px)`;
    vRaf = requestAnimationFrame(vStep);
  }
  function vStart() {
    const s = LIVE || get() || { id: "MFM", name: "" };
    vwm.textContent = `${s.id}${s.name && s.name !== "Student" ? " · " + s.name : ""}`;
    vx = Math.random() * 120 + 10; vy = Math.random() * 80 + 10;
    cancelAnimationFrame(vRaf); vRaf = requestAnimationFrame(vStep);
  }
  new MutationObserver(() => { if (player.classList.contains("open")) vStart(); else { cancelAnimationFrame(vRaf); closeVideo(); LP = null; LIVE = null; if (lecInUrl()) setLecUrl(null); const fe = document.fullscreenElement || document.webkitFullscreenElement; if (fe) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} } try { window.screen.orientation.unlock(); } catch (e) {} } })
    .observe(player, { attributes: true, attributeFilter: ["class"] });

  /* notes and lectures black out when the app goes to the background, the window loses focus,
     or a screenshot shortcut is pressed. Browsers can't block a phone's own screenshot buttons,
     so the ID watermark stays on as well */
  const guarded = () => document.querySelectorAll("#reader.open, #player.open, #bookReader.open, #lesson.open");
  let shT = 0;
  function shield(on, ms) {
    clearTimeout(shT);
    document.querySelectorAll("#reader, #player, #bookReader, #lesson").forEach(m => { if (!on && m.dataset.sticky) return; m.classList.toggle("shielded", on); });
    if (on && ms) shT = setTimeout(() => { if (document.hasFocus() && !document.hidden) shield(false); }, ms);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) shield(true); else if (document.hasFocus()) shield(false); });
  addEventListener("blur", () => setTimeout(() => { const a = document.activeElement; if (a && a.tagName === "IFRAME" && a.closest("#player")) return; shield(true); }, 0));
  addEventListener("focus", () => setTimeout(() => shield(false), 250));
  addEventListener("pagehide", () => shield(true));
  addEventListener("beforeprint", () => shield(true));
  addEventListener("afterprint", () => shield(false, 400));
  addEventListener("keydown", e => {
    if (!guarded().length) return;
    const k = (e.key || "").toLowerCase();
    const snap = k === "printscreen" || k === "snapshot" || (e.metaKey && e.shiftKey && ["3", "4", "5", "s"].includes(k)) || (e.ctrlKey && e.shiftKey && k === "s") || (e.metaKey && k === "p") || (e.ctrlKey && k === "p");
    if (!snap) return;
    e.preventDefault(); shield(true, 2500);
    if (k === "printscreen" && navigator.clipboard) navigator.clipboard.writeText("").catch(() => {});
  }, true);
  addEventListener("keyup", e => { if ((e.key || "").toLowerCase() === "printscreen" && guarded().length) { shield(true, 2500); if (navigator.clipboard) navigator.clipboard.writeText("").catch(() => {}); } }, true);
  document.querySelectorAll(".shield").forEach(sh => sh.addEventListener("click", e => { e.stopPropagation(); if (document.hidden) return; const m = sh.closest(".modal"); if (m) delete m.dataset.sticky; shield(false); }));
  document.addEventListener("copy", e => { if (guarded().length) e.preventDefault(); });
  document.addEventListener("dragstart", e => { if (e.target.closest && e.target.closest("#reader, #player, #bookReader, #lesson")) e.preventDefault(); });

  document.getElementById("meBtn").addEventListener("click", () => go("profile"));
  /* the ID chip in the site's top bar (and in the phone menu) opens the same profile while in the portal */
  document.addEventListener("click", e => { const m = e.target.closest(".top .jn-me, .jn-fme"); if (!m || dash.hidden) return; e.preventDefault(); if (document.documentElement.classList.contains("menu-open")) dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); go("profile"); }, true);
  document.getElementById("lbFilters").addEventListener("click", e => {
    const b = e.target.closest(".pill"); if (!b) return;
    document.querySelectorAll("#lbFilters .pill").forEach(p => p.classList.toggle("on", p === b)); renderBoard(b.dataset.f, get());
  });
  document.getElementById("lbShow").addEventListener("change", e => {
    const box = e.target, hide = !box.checked;
    if (REAL && DB) {
      REAL.board_hidden = hide;
      /* keep this device's saved copy in step too, or a reload shows the old switch until the database answers */
      try { const k = cacheKey(REAL.id), c = JSON.parse(localStorage.getItem(k) || "null"); if (c) { c.board_hidden = hide; localStorage.setItem(k, JSON.stringify(c)); } } catch (er) {}
      DB.rpc("set_board_hidden", { p_hidden: hide }).then(({ error }) => {
        if (!error) return;
        box.checked = hide; REAL.board_hidden = !hide;
        try { localStorage.setItem("xa-lb-hide", !hide ? "1" : "0"); } catch (er) {}
        XA.toast && XA.toast("Couldn't save that. Check your internet and try again.");
      });
    }
    try { localStorage.setItem("xa-lb-hide", e.target.checked ? "0" : "1"); } catch (er) {}
    renderBoard(document.querySelector("#lbFilters .pill.on").dataset.f, get());
  });
  const photoMsg = t => { const m = document.getElementById("photoMsg"); m.textContent = t; clearTimeout(m._t); m._t = setTimeout(() => m.textContent = "", 4000); };
  document.getElementById("photoIn").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0], s = get(); e.target.value = "";
    if (!f || !s) return;
    if (!/^image\//.test(f.type)) { XA.sfx.error(); return photoMsg("Pick a photo (JPG or PNG)."); }
    if (f.size > 15 * 1024 * 1024) { XA.sfx.error(); return photoMsg("That photo is too big. Pick one under 15 MB."); }
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      /* square crop from the centre, shrunk to 320 px so it loads instantly */
      const n = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement("canvas"); c.width = c.height = 320;
      c.getContext("2d").drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, 320, 320);
      URL.revokeObjectURL(url);
      try { localStorage.setItem(photoKey(s), c.toDataURL("image/jpeg", .86)); XA.sfx.success(); photoMsg("Profile photo updated."); }
      catch (er) { XA.sfx.error(); photoMsg("Couldn't save the photo on this phone. Try a smaller one."); }
      paintAvatars(s);
    };
    img.onerror = () => { URL.revokeObjectURL(url); XA.sfx.error(); photoMsg("That file couldn't be opened. Try another photo."); };
    img.src = url;
  });
  document.getElementById("photoDel").addEventListener("click", () => { const s = get(); if (!s) return; try { localStorage.removeItem(photoKey(s)); } catch (e) {} paintAvatars(s); photoMsg("Photo removed."); });

  /* password show / hide */
  const pwEye = document.getElementById("pwEye"), pwIn = document.getElementById("l-pw");
  pwEye.addEventListener("click", () => {
    const show = pwIn.type === "password";
    pwIn.type = show ? "text" : "password";
    pwEye.classList.toggle("on", show); pwEye.setAttribute("aria-pressed", show); pwEye.setAttribute("aria-label", show ? "Hide password" : "Show password");
    pwIn.focus({ preventScroll: true });
    const n = pwIn.value.length; try { pwIn.setSelectionRange(n, n); } catch (e) {}
  });

  /* ---------- lecture player: YouTube plays underneath, but every tap lands on our own controls,
     so there is no title link, YouTube logo, share button or "watch on YouTube" for students to reach ---------- */
  let ytReady = null, yp = null, vpTick = 0, vpHideT = 0, vpStartT = 0;
  const vpEl = document.getElementById("vp"), $ = id => document.getElementById(id);
  const tfmt = t => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0"); };
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise((res, rej) => {
      if (window.YT && YT.Player) return res();
      const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); };
      const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; sc.onerror = () => { ytReady = null; rej(); }; document.head.appendChild(sc);
    });
    return ytReady;
  }
  const vpState = c => { ["vp-playing", "vp-paused", "vp-ended", "vp-loading"].forEach(k => vpEl.classList.toggle(k, k === c)); };
  function vpShow() { vpEl.classList.add("vp-ui"); clearTimeout(vpHideT); vpHideT = setTimeout(() => { if (vpEl.classList.contains("vp-playing")) vpEl.classList.remove("vp-ui"); }, 3000); }
  function openVideo(id) {
    closeVideo();
    const scr = $("screen"), fit = document.createElement("div"), mount = document.createElement("div"); fit.className = "yt-fit"; fit.id = "ytFit"; mount.id = "ytMount"; fit.append(mount); scr.prepend(fit);
    scr.classList.add("has-video"); vpEl.classList.remove("tap-through"); vpEl.classList.add("vp-first"); vpState("vp-loading"); vpShow();
    $("vpCur").textContent = "0:00"; $("vpDur").textContent = "0:00"; $("vpSeek").value = 0; $("vpSpeed").textContent = "1x";
    loadYT().then(() => {
      if (!player.classList.contains("open")) return;
      yp = new YT.Player(mount, {
        videoId: id, host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, fs: 0, disablekb: 1, iv_load_policy: 3, cc_load_policy: 0, showinfo: 0, origin: location.origin },
        events: {
          onReady: e => { e.target.playVideo(); vpStartT = setTimeout(() => { if (yp && ![1, 3].includes(yp.getPlayerState())) { vpEl.classList.remove("vp-first"); vpEl.classList.add("tap-through"); vpState("vp-paused"); } }, 1800); },
          /* 100: removed or private; 101/150/153: embedding switched off or the video is age-restricted (18+) */
          onError: e => { closeVideo(); $("screen").classList.add("has-video"); vpState("vp-paused"); vpEl.classList.add("tap-through", "vp-error");
            $("vpHint").textContent = e.data === 100 ? "This lecture was taken down. Ask Sir Fazil's team on WhatsApp." : "This lecture can't play right now. Sir Fazil's team is fixing it."; },
          onStateChange: e => {
            const st = e.data;
            if (st === 1) { vpEl.classList.remove("tap-through"); vpState("vp-playing"); vpShow(); lpResume(); setTimeout(() => vpEl.classList.remove("vp-first"), 1100); }
            else if (st === 2) { vpState("vp-paused"); vpEl.classList.add("vp-ui"); lpSave(); }
            else if (st === 0) { vpState("vp-ended"); vpEl.classList.add("vp-ui"); lpSave(); if (player.classList.contains("is-max")) exitFs(); plRateShow(true); }
            else if (st === 3) vpState("vp-loading");
          }
        }
      });
      const f = mount.tagName === "IFRAME" ? mount : scr.querySelector("iframe"); if (f) f.setAttribute("tabindex", "-1");
      vpTick = setInterval(() => {
        if (!yp || !yp.getDuration) return;
        const d = yp.getDuration() || 0, c = yp.getCurrentTime() || 0;
        lpTick(c, d);
        $("vpDur").textContent = tfmt(d); if (!vpEl.classList.contains("seeking")) { $("vpCur").textContent = tfmt(c); $("vpSeek").value = d ? Math.round(c / d * 1000) : 0; }
        $("vpSeek").style.setProperty("--p", (d ? c / d * 100 : 0) + "%");
      }, 250);
    }).catch(() => { vpState("vp-paused"); $("vpHint").textContent = "The lecture couldn't load. Check your internet and open it again."; vpEl.classList.add("tap-through", "vp-error"); });
  }
  function closeVideo() {
    lpSave();
    clearInterval(vpTick); clearTimeout(vpStartT); clearTimeout(vpHideT);
    try { if (yp && yp.destroy) yp.destroy(); } catch (e) {}
    yp = null; const m = $("ytFit"); if (m) m.remove(); $("screen").querySelectorAll("iframe").forEach(f => f.remove());
    vpEl.classList.remove("vp-error", "tap-through", "vp-first"); $("vpHint").textContent = "Tap the video to start";
  }
  /* ---------- how much of a lecture was really watched ----------
     100 marks, one per 1% of the video. A mark is set once half of that 1% has actually played, so skipping
     ahead doesn't count. Kept on this device per student, and in their account when the database has
     lecture_progress (ADMIN-MFM migration 0118). */
  let LP = null, lpLast = null, lpAt = 0, lpNoDb = false;
  const lpKey = () => "mfm-lp:" + ((get() || {}).id || "x");
  function lpAll() { try { return JSON.parse(localStorage.getItem(lpKey()) || "{}") || {}; } catch (e) { return {}; } }
  function lpPct(lid) { return (String((lpAll()[lid] || {}).s || "").match(/1/g) || []).length; }
  function lpOpen(lid) { const o = lpAll()[lid] || {}; LP = { id: lid, seen: Array.from({ length: 100 }, (_, i) => (o.s || "")[i] === "1" ? 1 : 0), part: new Array(100).fill(0), pos: o.p || 0, resume: o.p || 0, dirty: false }; lpLast = null; lpAt = Date.now(); lpDraw(); }
  function lpDraw() {
    if (!LP) return; const n = LP.seen.reduce((a, b) => a + b, 0);
    $("plPct").textContent = n + "%"; $("plBar").style.width = n + "%"; $("plProg").setAttribute("aria-label", n + "% of this lecture watched");
    $("vpSeen").style.background = `linear-gradient(90deg,${LP.seen.map((v, i) => `${v ? "var(--vp-seen)" : "transparent"} ${i}% ${i + 1}%`).join(",")})`;
    const l = D.lectures.find(x => x[4] === LP.id); if (l && n > l[3]) l[3] = n;
  }
  function lpTick(c, d) {
    if (!LP || !d || !yp || yp.getPlayerState() !== 1) { lpLast = null; return; }
    const step = lpLast == null ? 0 : c - lpLast; lpLast = c; LP.pos = Math.floor(c);
    if (step > 0 && step < 3) {                      /* ordinary playing (also at 2x), not a jump */
      const k = Math.min(99, Math.floor(c / d * 100)); LP.part[k] += step;
      if (!LP.seen[k] && LP.part[k] >= d / 100 * .5) { LP.seen[k] = 1; LP.dirty = true; lpDraw(); }
    }
    if (Date.now() - lpAt > 20000) lpSave();
  }
  function lpSave() {
    if (!LP || (!LP.dirty && LP.pos === LP.resume)) return;
    const all = lpAll(), s = LP.seen.join(""); all[LP.id] = { s, p: LP.pos }; lpAt = Date.now(); LP.dirty = false; LP.resume = LP.pos;
    try { localStorage.setItem(lpKey(), JSON.stringify(all)); } catch (e) {}
    if (DB && !lpNoDb) DB.rpc("lecture_progress", { p_lecture: LP.id, p_seen: s, p_pos: LP.pos }).then(({ error }) => { if (error && /PGRST202|42883/.test(error.code || "")) lpNoDb = true; }, () => {});
    renderLectures();
  }
  /* what this student watched on their other device joins what is on this one */
  async function lpSync(lid) {
    if (!DB || lpNoDb) return;
    try {
      const { data, error } = await DB.rpc("lecture_progress", { p_lecture: lid });
      if (error) { if (/PGRST202|42883/.test(error.code || "")) lpNoDb = true; return; }
      if (!data || !data.ok || !LP || LP.id !== lid) return;
      LP.seen = LP.seen.map((v, i) => v || (data.seen || "")[i] === "1" ? 1 : 0); if (!LP.resume && data.pos) LP.resume = data.pos; lpDraw();
    } catch (e) {}
  }
  function lpResume() {
    if (!LP || LP.done) return; LP.done = true;
    const d = yp.getDuration() || 0; if (LP.resume > 15 && LP.resume < d - 20) { yp.seekTo(LP.resume, true); lpLast = null; }
  }
  addEventListener("pagehide", lpSave); document.addEventListener("visibilitychange", () => { if (document.hidden) lpSave(); });
  /* "how well did you understand it" stays folded away until the student opens it or the lecture ends */
  function plRateShow(on) { const b = $("plRateBtn"), x = $("plRate"); x.hidden = !on; b.setAttribute("aria-expanded", on); if (on) x.scrollIntoView({ block: "nearest" }); }
  $("plRateBtn").addEventListener("click", () => plRateShow($("plRate").hidden));
  /* full screen covers the whole player (video, moving ID, controls, close button), so the ID never disappears */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  /* true full screen where the browser allows it (laptops, Android); otherwise (iPhone) the player fills the window */
  const canFs = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  function enterFs() {
    const box = $("playerBox"), fs = box.requestFullscreen || box.webkitRequestFullscreen;
    player.classList.add("is-max"); vpEl.classList.add("is-fs");
    if (!fs) return;
    try { const r = fs.call(box); if (r && r.then) r.then(() => { try { window.screen.orientation.lock("landscape").catch(() => {}); } catch (e) {} }).catch(() => {}); } catch (e) {}
  }
  function exitFs() {
    player.classList.remove("is-max"); vpEl.classList.remove("is-fs");
    if (!fsEl()) return; try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} try { window.screen.orientation.unlock(); } catch (e) {}
  }
  /* leaving true full screen with Esc or the phone's back gesture returns to the small window */
  const fsSync = () => { if (canFs && !fsEl()) { player.classList.remove("is-max"); vpEl.classList.remove("is-fs"); } else if (fsEl()) { player.classList.add("is-max"); vpEl.classList.add("is-fs"); } };
  document.addEventListener("fullscreenchange", fsSync); document.addEventListener("webkitfullscreenchange", fsSync);
  $("vpFs").addEventListener("click", () => { player.classList.contains("is-max") ? exitFs() : enterFs(); vpShow(); });
  const toggle = () => { if (!yp || !yp.getPlayerState) return; const st = yp.getPlayerState(); st === 1 || st === 3 ? yp.pauseVideo() : yp.playVideo(); };
  $("vpCover").addEventListener("click", () => { if (!vpEl.classList.contains("vp-ui")) return vpShow(); toggle(); vpShow(); });
  $("vpBig").addEventListener("click", () => { toggle(); vpShow(); });
  $("vpPlay").addEventListener("click", () => { toggle(); vpShow(); });
  $("vpBack").addEventListener("click", () => { if (yp) yp.seekTo(Math.max(0, yp.getCurrentTime() - 10), true); vpShow(); });
  $("vpFwd").addEventListener("click", () => { if (yp) yp.seekTo(Math.min((yp.getDuration() || 1) - 1, yp.getCurrentTime() + 10), true); vpShow(); });
  vpEl.addEventListener("pointermove", e => { if (e.pointerType === "mouse") vpShow(); });
  addEventListener("keydown", e => {
    if (!player.classList.contains("open") || !yp || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return;
    const id = { " ": "vpPlay", k: "vpPlay", ArrowLeft: "vpBack", ArrowRight: "vpFwd", f: "vpFs", m: "vpMute" }[e.key]; if (!id) return; e.preventDefault(); $(id).click();
  });
  $("vpReplay").addEventListener("click", () => { if (yp) { yp.seekTo(0, true); yp.playVideo(); } });
  const seek = $("vpSeek");
  seek.addEventListener("input", () => { vpEl.classList.add("seeking"); vpShow(); if (yp) $("vpCur").textContent = tfmt(seek.value / 1000 * (yp.getDuration() || 0)); });
  seek.addEventListener("change", () => { vpEl.classList.remove("seeking"); if (yp) yp.seekTo(seek.value / 1000 * (yp.getDuration() || 0), true); });
  const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
  $("vpSpeed").addEventListener("click", e => { if (!yp) return; const cur = yp.getPlaybackRate ? yp.getPlaybackRate() : 1, n = SPEEDS[(SPEEDS.indexOf(cur) + 1) % SPEEDS.length]; yp.setPlaybackRate(n); e.currentTarget.textContent = n + "x"; vpShow(); });
  $("vpMute").addEventListener("click", () => { if (!yp) return; const m = !vpEl.classList.contains("muted"); m ? yp.mute() : yp.unMute(); vpEl.classList.toggle("muted", m); vpShow(); });
  vpEl.addEventListener("contextmenu", e => e.preventDefault());
  player.addEventListener("contextmenu", e => e.preventDefault());
  /* while a lecture is open, the keys that open the browser's inspector or page source do nothing */
  addEventListener("keydown", e => {
    if (!player.classList.contains("open")) return;
    const k = (e.key || "").toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (k === "f12" || (mod && (e.shiftKey || e.altKey) && ["i", "j", "c", "k"].includes(k)) || (mod && ["u", "s"].includes(k))) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---------- sign in / out (accounts live in the database) ---------- */
  const SYL = { "2058": "O Level 2058", "0493": "IGCSE 0493" };
  const BASE_TOPICS = D.topics.slice();
  function show(s) {
    auth.hidden = !!s; dash.hidden = !s; document.body.classList.toggle("portal-in", !!s);
    if (s) {
      if (!REAL) {
        Object.assign(D, EMPTY()); D.lectures = []; 
        try { const c = JSON.parse(localStorage.getItem(cacheKey(s.id))); if (c && c.ok) useProgress(c); } catch (e) {}
      }
      attendanceCard();
      render(s); curView = null; go(lastView() || viewInHash() || "home");
      loadLectures(); feeRefresh();
      const want = lecInUrl(); if (want) openLecture(want);
    }
  }
  /* this phone or laptop's own ID, kept forever on this device (counts towards the student's device limit) */
  const DEVICE = (() => {   /* this phone or laptop's own ID, kept in storage and a cookie so it survives either being cleared */
    const ok = v => typeof v === "string" && /^d-[0-9a-f]{16,64}$/.test(v);
    let d = null; try { d = localStorage.getItem("xa-device"); } catch (e) {}
    if (!ok(d)) d = (document.cookie.match(/(?:^|; )xa_dev=(d-[0-9a-f]{16,64})/) || [])[1];
    if (!ok(d)) { const a = new Uint8Array(16); crypto.getRandomValues(a); d = "d-" + [...a].map(b => b.toString(16).padStart(2, "0")).join(""); }
    try { localStorage.setItem("xa-device", d); } catch (e) {}
    try { document.cookie = "xa_dev=" + d + "; max-age=157680000; path=/; SameSite=Lax; Secure"; } catch (e) {}
    return d;
  })();
  const deviceLabel = () => { const u = navigator.userAgent; const os = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Mac/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : "Device"; const br = /Edg\//.test(u) ? "Edge" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : /Firefox\//.test(u) ? "Firefox" : ""; return (os + (br ? " · " + br : "")).slice(0, 80); };
  async function registerDevice() {
    const { data, error } = await DB.rpc("register_device", { p_device: DEVICE, p_label: deviceLabel() });
    if (error) return { ok: true };                 /* network trouble: don't lock a student out */
    return data || { ok: true };
  }
  const fmtD = d => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  /* blank until the student's own records arrive (or this device's last copy) */
  const EMPTY = () => ({ results: [], positions: [], wait: [], skills: [], ann: [], papers: [], profile: { syllabus: "", campus: "", batch: "", joined: "", phone: "", devices: "" } });
  const cacheKey = id => "xa-progress:" + id;
  function useProgress(p) {
    REAL = p;
    /* [paper, date, marks out of 50 (approved tests only: these count for the average and position),
        counts?, marks, out of, status, marked? (anything approved or returned, practice too)] */
    D.results = (p.results || []).map(r => [r.paper, fmtD(r.at), r.mode === "test" && r.status === "approved" ? +r.marks50 : null, r.status === "approved" && r.mode === "test" ? 1 : 0, r.marks, r.max, r.status, 1, r.mode])
      .concat((p.waiting || []).map(w => [w.paper, fmtD(w.at), null, 0, null, null, "waiting", 0, w.mode]));
    D.positions = p.positions || [];
    D.wait = (p.waiting || []).map(w => [w.paper, w.mode === "test" ? "Test" : "Practice"]);
    D.skills = skills();
    D.ann = (p.announcements || []).map(a => [a.title, a.body]);
    D.papers = (p.waiting || []).map(w => [w.paper, "With Sir Fazil for marking", "/paper-checker", "Check another"])
      .concat((p.results || []).slice(-3).reverse().map(r => [r.paper, (r.status === "approved" ? "Marked · " + r.marks + "/" + r.max : "Returned with comments"), "/portal#results", "See result"]));
    D.profile = { syllabus: SYL[p.syllabus] ? SYL_LONG[p.syllabus] : "Syllabus not set", campus: p.campus || "Not set", batch: p.session ? "Exam session: " + p.session : (p.campus || ""),
      joined: p.joined ? new Date(p.joined).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "", phone: p.phone ? p.phone.replace(/^(\+?\d{4})\d+(\d{3})$/, "$1 ••• $2") : "",
      devices: `${p.devices} of ${p.max_devices} device${p.max_devices > 1 ? "s" : ""}` };
  }
  async function loadProgress() {
    if (!DB) return;
    const { data: p } = await DB.rpc("student_progress");
    if (!p || !p.ok) return;
    try { localStorage.setItem(cacheKey(p.id), JSON.stringify(p)); } catch (e) {}
    useProgress(p);
    const s = get(); if (s) { render(s); attendanceCard(); celebrate(s, JUST_IN); JUST_IN = false; }
    if (/\(branch not set\)$/.test(p.campus || "")) branchCheck();
  }
  /* ---------- an academy that now has branches (The Professionals Core): the student picks theirs once and
     sends a fresh fee slip. They move to that branch straight away; the slip goes to that branch's team ---------- */
  const BP_LATER = "xa-bp-later";
  let BP = null;
  async function branchCheck(force) {
    const box = document.getElementById("branchPick"); if (!box || !DB) return;
    if (!force) { try { if (Date.now() - +(localStorage.getItem(BP_LATER) || 0) < 6 * 3600e3) return; } catch (e) {} }
    const { data } = await DB.rpc("branch_options");
    if (!data || !data.need || !(data.branches || []).length) return;
    BP = data;
    const brand = data.brand || "Your academy";
    const short = { "The Professionals Core": "TPC" }[brand] || brand;
    document.getElementById("bpTitle").textContent = "Pick your branch";
    document.getElementById("bpLede").textContent = `${brand} now has a separate class for each branch. Pick yours and add a photo of your fee card or transfer slip, so your branch's team can confirm it.`;
    document.getElementById("bpBranches").innerHTML = data.branches.map(b => {
      const own = b.label !== b.name;                  /* "Bahadurabad" for TPC's own branches; TCR keeps its full name */
      const title = own ? b.label : (b.area || b.name), sub = own ? `${short} · ${b.area || b.label}` : b.name.replace(/^The Classroom \(TCR\) \/ TPC? /, "TCR / TPC ");
      return `<label class="bp-br"><input type="radio" name="bpBranch" value="${esc(b.id)}" data-name="${esc(b.name)}"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg><b>${esc(title)}</b><small>${esc(sub)}</small></span></label>`;
    }).join("");
    document.getElementById("bpForm").hidden = false; document.getElementById("bpDone").hidden = true; box.querySelector(".bp-box").classList.remove("is-done"); document.getElementById("bpLater").hidden = false;
    XA.openModal("branchPick");
  }
  (function () {
    const f = document.getElementById("bpForm"); if (!f) return;
    const msg = document.getElementById("bpMsg"), go = document.getElementById("bpGo"), bar = f.querySelector(".bp-prog i"), file = document.getElementById("bp-file");
    const field = el => el.closest(".field");
    const say = t => { msg.textContent = t; msg.hidden = !t; };
    f.addEventListener("change", e => { if (e.target.name === "bpBranch") field(e.target).classList.remove("invalid"); });
    document.getElementById("bpLater").addEventListener("click", () => { try { localStorage.setItem(BP_LATER, String(Date.now())); } catch (e) {} XA.closeModal(document.getElementById("branchPick")); });
    document.getElementById("bpClose").addEventListener("click", () => XA.closeModal(document.getElementById("branchPick")));
    f.addEventListener("submit", async e => {
      e.preventDefault(); say("");
      const br = f.querySelector("input[name=bpBranch]:checked"), pf = file.files && file.files[0];
      if (!br) field(document.getElementById("bpBranches")).classList.add("invalid");
      if (!pf) field(file).classList.add("invalid");
      if (!br || !pf) { if (XA.sfx) XA.sfx.error && XA.sfx.error(); return; }
      go.disabled = true; go.textContent = "Uploading your slip…"; f.classList.add("sending"); bar.style.width = "8%";
      try {
        const { data: u } = await DB.auth.getUser(); const uid = u && u.user && u.user.id; if (!uid) throw new Error("signin");
        const img = await XA_SLIP.shrink(pf); bar.style.width = "40%";
        const ext = img.type === "application/pdf" ? "pdf" : img.type === "image/png" ? "png" : img.type === "image/webp" ? "webp" : img.type === "image/heic" ? "heic" : "jpg";
        if (img.size > 6 * 1024 * 1024) throw new Error("too_big");
        const path = `branch/${uid}/${Date.now()}.${ext}`;
        const { error: ue } = await DB.storage.from("slips").upload(path, img, { contentType: img.type || "image/jpeg", upsert: false });
        if (ue) throw new Error(/mime|type/i.test(ue.message) ? "file_type" : /size|large/i.test(ue.message) ? "too_big" : "network");
        bar.style.width = "80%"; go.textContent = "Saving your branch…";
        const { data, error } = await DB.rpc("branch_pick", { p: { campus: br.value, slip: path, kind: f.querySelector("input[name=bpType]:checked").value, ref: document.getElementById("bp-ref").value.trim() } });
        if (error || !data || !data.ok) throw new Error(data && data.reason === "not_needed" ? "done" : "server");
        bar.style.width = "100%";
        document.getElementById("bpDoneName").textContent = data.campus;
        f.hidden = true; document.getElementById("bpLater").hidden = true; document.getElementById("bpDone").hidden = false; f.closest(".bp-box").classList.add("is-done"); f.closest(".bp-box").scrollTop = 0;
        if (XA.sfx && XA.sfx.pop) XA.sfx.pop();
        try { localStorage.removeItem(BP_LATER); } catch (er) {}
        loadProgress();
      } catch (er) {
        const k = er && er.message;
        say(k === "done" ? "Your branch is already set. Close this and carry on." : k === "too_big" ? "That file is too big. Try a screenshot or a smaller photo."
          : k === "file_type" ? "That file isn't a photo or PDF. Take a photo of the slip and try again." : k === "signin" ? "You've been signed out. Sign in again, then pick your branch."
          : "That didn't go through. Check your internet and try again.");
      } finally { go.disabled = false; go.textContent = "Save my branch"; f.classList.remove("sending"); setTimeout(() => { bar.style.width = "0"; }, 600); }
    });
  })();
  let JUST_IN = false;       /* true right after the student signs in with the form */
  const SYL_LONG = { "2058": "O Level Islamiyat 2058", "0493": "IGCSE Islamiyat 0493" };
  /* attendance: the marked days only, with the 3-in-a-row alert if one went to the parents */
  function attendanceCard() {
    let el = document.getElementById("attCard");
    const host = document.getElementById("annList") && document.getElementById("annList").closest(".card");
    if (!REAL || !host) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("article"); el.id = "attCard"; el.className = "card att-card"; host.parentNode.insertBefore(el, host); }
    const a = REAL.attendance || [], last30 = a.filter(x => (Date.now() - new Date(x.d)) / 864e5 <= 30);
    const cnt = k => last30.filter(x => x.s === k).length;
    el.innerHTML = `<span class="card-k">Attendance</span>
      ${a.length ? `<div class="att-sum"><span><b>${cnt("present")}</b>present</span><span><b>${cnt("late")}</b>late</span><span class="${cnt("absent") ? "bad" : ""}"><b>${cnt("absent")}</b>absent</span><small>last 30 days</small></div>
      <div class="att-dots">${a.slice(0, 20).reverse().map(x => `<i class="${x.s}" title="${fmtD(x.d)}: ${x.s}"></i>`).join("")}</div>
      ${(REAL.alerts || []).length ? `<p class="att-alert">3 classes missed in a row up to ${fmtD(REAL.alerts[0])}. Your parents were told.</p>` : ""}`
      : `<p class="muted">Your attendance shows here once your campus starts marking it.</p>`}`;
  }

  /* the student's real list: titles only, grouped under Sir's topics */
  async function loadLectures() {
    if (!DB) return;
    let { data, error } = await DB.rpc("my_lessons");
    if (error || !Array.isArray(data)) ({ data, error } = await DB.rpc("my_lectures"));
    if (error || !data) return;
    const topics = BASE_TOPICS.slice(), low = x => String(x || "").trim().toLowerCase(), find = name => topics.find(t => low(t[2]) === low(name) || low(t[3]) === low(name));  /* t[3]: the older name, for lectures saved before Dec 2026 */
    D.lectures = data.map(l => {
      let t = find(l.topic); if (!t) { t = ["t" + topics.length, "Other", String(l.topic).trim()]; topics.push(t); }
      return [t[0], l.title, l.minutes ? l.minutes + " min" : "", (l.kind || "video") === "video" ? Math.max(l.pct || 0, lpPct(l.id)) : l.watched ? 100 : 0, l.id, l.kind || "video", l.notes || 0, !!l.classwork, l.sort ?? 0, l.at || "", l.stars || 0, l.remark || "",
        l.due || null, l.a || null, l.marks ?? null, l.max ?? null, !!l.late, l.late_ok !== false];
    });
    // Sir's order: the order he added them in (his numbering), not grouped by topic
    D.lectures.sort((a, b) => (a[8] - b[8]) || String(a[9]).localeCompare(String(b[9])));
    D.topics = topics; renderAssignments();
    renderLectures();
    const nf = document.querySelector("#noteFilters .pill.on"); renderNotes(nf ? nf.dataset.f : "all");
    const s = get(); if (s) render(s);
  }
  const loginForm = document.getElementById("loginForm"), pwField = document.getElementById("l-pw").closest(".field"), pwErr = pwField.querySelector(".err"), PW_ERR = pwErr.textContent;
  document.getElementById("l-pw").addEventListener("input", () => { pwErr.textContent = PW_ERR; });
  function loginFail(msg) { pwErr.textContent = msg; pwField.classList.add("invalid"); XA.sfx.error(); loginForm.classList.remove("sending"); }
  /* who is this signed-in person? only an active student gets the portal */
  async function whoAmI() {
    const { data: me, error } = await DB.rpc("touch_session");
    if (error || !me || !me.ok) return null;
    const stOk = me.status === "active" || me.status === "fee_due";      /* fee due: stays signed in, lectures and the checker lock */
    if (me.role !== "student" || !stOk) return { refused: !stOk ? "paused" : "role" };
    const { data: st } = await DB.from("students").select("syllabus").eq("id", (await DB.auth.getUser()).data.user.id).maybeSingle();
    return { id: me.login_id, name: me.name, syllabus: st && st.syllabus, due: me.status === "fee_due" };
  }
  XA.form(loginForm, { id: v => /^(mfm-?)?\d+$/i.test(v.trim()), pw: v => v.length >= 4 }, async f => {
    if (!DB) return loginFail("Sign-in isn't available right now. Check your internet and try again.");
    const id = f.id.trim().toUpperCase().replace(/^(MFM-?)?/, "MFM-");
    loginForm.classList.add("sending");
    const typedPw = (x => /^mfm-2058-[a-z0-9]{4}-[a-z0-9]{4}$/i.test(x) ? x.toUpperCase() : x.replace(/^mfm-2058-/i, "MFM-2058-"))(String(f.pw).trim()), loginEmail = id.toLowerCase() + "@" + window.XA_LOGIN_DOMAIN;
    let { error } = await DB.auth.signInWithPassword({ email: loginEmail, password: typedPw });
    /* a second password also works (e.g. an older one sent on WhatsApp): the server swaps it in and we try once more */
    if (error && /invalid|credentials/i.test(error.message)) { const { data: alt } = await DB.rpc("login_alt", { p_login: id, p_pw: typedPw }); if (alt === true) ({ error } = await DB.auth.signInWithPassword({ email: loginEmail, password: typedPw })); }
    if (error) return loginFail(/invalid|credentials/i.test(error.message) ? "That ID and password don't match. Check both and try again." : /banned|ban/i.test(error.message) ? "This account is paused. Message Sir Fazil's team on WhatsApp." : "Couldn't sign in. Check your internet and try again.");
    const s = await whoAmI();
    if (!s || s.refused) { await DB.auth.signOut({ scope: "local" }); return loginFail(s && s.refused === "paused" ? "This account is paused. Message Sir Fazil's team on WhatsApp." : "This is not a student login. Parents sign in at /parent."); }
    const dv = await registerDevice();
    if (!dv.ok) { await DB.auth.signOut({ scope: "local" }); return loginFail(dv.reason === "device_limit" ? `This ID is already signed in on ${dv.max} device${dv.max > 1 ? "s" : ""}. Ask Sir Fazil's team on WhatsApp to add this one or reset your devices.` : "Couldn't sign in on this device. Try again."); }
    loginForm.classList.remove("sending"); loginForm.reset();
    set(s); JUST_IN = true; show(s); loadProgress(); loadMistakes(); window.XA_NOTIFY && XA_NOTIFY.start(DB); window.XA_LIVE && XA_LIVE.start(DB);
  });
  /* demo IDs (config.js → demoLogins): one tap fills the form and signs in. Demo accounts see a preview of the books */
  (function demoButtons() {
    const list = ((window.RA_CONFIG || {}).demoLogins || []).filter(d => d && d.id && d.pw), box = document.getElementById("authDemo");
    if (!box || !list.length) return;
    const row = document.getElementById("authDemoRow");
    row.innerHTML = list.map((d, i) => `<button class="btn btn-line btn-sm ad-btn" type="button" data-i="${i}"><b>${esc(d.label || "Demo")}</b><small>${esc(d.id)}</small></button>`).join("");
    box.hidden = false;
    row.addEventListener("click", e => {
      const b = e.target.closest(".ad-btn"); if (!b) return;
      const d = list[+b.dataset.i];
      loginForm.querySelector("[name=id]").value = d.id; loginForm.querySelector("[name=pw]").value = d.pw;
      loginForm.requestSubmit ? loginForm.requestSubmit() : loginForm.dispatchEvent(new Event("submit", { cancelable: true }));
    });
  })();
  const so = document.getElementById("signOut"), soB = so.querySelector("b"), soS = so.querySelector("small"); let soT = null;
  /* sign out lives in the site's top bar, next to sound, theme and the menu (shown only while signed in) */
  { const tr = document.querySelector(".top .top-r"), mb = document.getElementById("menuBtn"); if (tr) tr.insertBefore(so, mb && mb.parentNode === tr ? mb : null); }
  function soReset() { so.classList.remove("confirm"); soB.textContent = "Sign out"; soS.textContent = "On this device"; }
  so.addEventListener("click", () => {
    /* first tap asks, second tap signs out, so nobody gets logged out by a stray tap */
    if (!so.classList.contains("confirm")) { so.classList.add("confirm"); soB.textContent = "Tap again"; soS.textContent = "to sign out"; XA.sfx.pop(); clearTimeout(soT); soT = setTimeout(soReset, 3500); return; }
    clearTimeout(soT); soReset(); signOutHere(); scrollTo(0, 0); XA.sfx.close();
  });
  /* the same two-tap sign out at the bottom of the sidebar */
  { const sd = document.getElementById("sideOut"); if (sd) { const b = sd.querySelector("b"), m = sd.querySelector("small"); let t = null;
    const rs = () => { sd.classList.remove("confirm"); b.textContent = "Sign out"; m.textContent = "On this device"; };
    sd.addEventListener("click", () => {
      if (!sd.classList.contains("confirm")) { sd.classList.add("confirm"); b.textContent = "Tap again"; m.textContent = "to sign out"; XA.sfx.pop(); clearTimeout(t); t = setTimeout(rs, 3500); return; }
      clearTimeout(t); rs(); signOutHere(); scrollTo(0, 0); XA.sfx.close(); }); } }
  /* signing out ends the session on this device: from here on get_lecture answers nothing, so a
     copied /portal?l=… link or a reopened tab can't play a lecture until a student signs in again */
  async function signOutHere(why) {
    try { sessionStorage.removeItem("mfm-view"); } catch (e) {}
    XA.closeModal && XA.closeModal(player); closeVideo(); LIVE = null; setLecUrl(null);
    const was = get(); try { if (was) localStorage.removeItem(cacheKey(was.id)); } catch (e) {}
    set(null); show(null); REAL = null; MISTAKES = null; Object.assign(D, EMPTY());
    FEE = null; clearInterval(feeT); document.body.classList.remove("fee-due"); { const c = document.getElementById("feeCard"); if (c) c.remove(); }
    if (chkF) { chkF.remove(); chkF = null; }
    if (window.XA_NOTIFY) await XA_NOTIFY.stop();
    if (DB) { try { await DB.auth.signOut({ scope: "local" }); } catch (e) {} }
    if (why) { const n = document.getElementById("authNote"); if (n) { n.hidden = false; n.textContent = why; } }
    D.lectures = []; D.topics = BASE_TOPICS.slice();
  }
  /* opening the portal: a real student is checked with the database before anything is shown */
  (async function boot() {
    let saved = get();
    if (saved && saved.demo) { set(null); saved = null; }   /* an old preview session from before launch */
    let ses = null;
    /* the device that registered (or renewed) gets a one-time sign-in once Sir's team or the AI approves it (join.js) */
    /* "Portal" in Sir's panel: /portal#xa00=<one-time token> signs this browser in as MFM-00, Sir's own account */
    const xa00 = (location.hash.match(/^#xa00=([A-Za-z0-9_-]{20,200})$/) || [])[1];
    if (xa00) {
      try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}
      if (DB) { try { await DB.auth.signOut({ scope: "local" }); set(null); saved = null; await DB.auth.verifyOtp({ token_hash: xa00, type: "magiclink" }); } catch (e) {} }
    }
    let claimTok = null; try { claimTok = sessionStorage.getItem("xa-claim-token"); sessionStorage.removeItem("xa-claim-token"); } catch (e) {}
    if (DB && claimTok) { try { await DB.auth.signOut({ scope: "local" }); await DB.auth.verifyOtp({ token_hash: claimTok, type: "magiclink" }); } catch (e) {} }
    if (DB) { try { ses = (await DB.auth.getSession()).data.session; } catch (e) {} }
    if (!ses) {
      set(null); show(null);
      if (lecInUrl()) { const n = document.getElementById("authNote"); if (n) { n.hidden = false; n.textContent = "Sign in with your student ID to watch this lecture."; } }
      return;
    }
    if (saved) show(saved);                   /* paint straight away from this device's copy, then confirm */
    const s = await whoAmI().catch(() => null);
    if (!s) return;                           /* offline or a hiccup: stay signed in, try again next open */
    if (s.refused) return signOutHere(s.refused === "paused" ? "This account is paused. Message Sir Fazil's team on WhatsApp." : "");
    const dv = await registerDevice();
    if (!dv.ok && (dv.reason === "signed_out" || dv.reason === "renewed_elsewhere")) return signOutHere("Your month was renewed on another device, so this one was signed out. Sign in again with your ID and password.");
    if (!dv.ok) return signOutHere(dv.reason === "device_limit" ? `This ID is already used on ${dv.max} device${dv.max > 1 ? "s" : ""}. Ask Sir Fazil's team to add this one or reset your devices.` : "");
    set(s); if (!saved || saved.id !== s.id) show(s); else { render(s); loadLectures(); feeRefresh(); }
    loadProgress(); loadMistakes(); window.XA_NOTIFY && XA_NOTIFY.start(DB); window.XA_LIVE && XA_LIVE.start(DB);
    xa00Bar(s);
  })();
  /* MFM-00 (Sir's own account, opened from the panel): switch the syllabus and campus to see what any student sees */
  async function xa00Bar(s) {
    if (!DB || !s || s.id !== "MFM-00" || document.getElementById("xa00Bar")) return;
    const bar = document.createElement("div"); bar.id = "xa00Bar"; bar.className = "xa00";
    bar.innerHTML = `<span class="xa00__i" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></span>
      <span class="xa00__t"><b>Sir's view</b><small>MFM-00 · see the portal as any student</small></span>
      <div class="field xa00-f"><span>Syllabus</span><select data-k="syl" aria-label="Syllabus">${["2058", "0493"].map(v => `<option${v === s.syllabus ? " selected" : ""}>${v}</option>`).join("")}</select></div>
      <div class="field xa00-f xa00-f--c"><span>Campus</span><select data-k="campus" aria-label="Campus"><option value="">…</option></select></div>`;
    (dash.querySelector(".dash-main") || dash).prepend(bar);   /* top of the main column, lined up with the cards */
    XA.refreshSelects();   /* the site's own themed dropdowns, like everywhere else */
    const [{ data: list }, { data: me }] = await Promise.all([DB.rpc("signup_campuses"), DB.rpc("student_progress")]);
    const cur = me && me.campus;
    const sel = bar.querySelector("[data-k=campus]");
    sel.innerHTML = (cur && !(list || []).some(c => c.name === cur) ? `<option selected>${esc(cur)}</option>` : "")
      + (list || []).map(c => `<option${c.name === cur ? " selected" : ""}>${esc(c.name)}</option>`).join("");
    bar.addEventListener("change", async () => {
      bar.classList.add("busy");
      const { data } = await DB.rpc("demo_switch", { p_syllabus: bar.querySelector("[data-k=syl]").value, p_campus: sel.value || null });
      if (data && data.ok) { set(null); location.reload(); } else { bar.classList.remove("busy"); }
    });
  }
  /* Sir pausing or deleting the account, or the session expiring, signs this device out too */
  window.XA_PORTAL_CLAIM = () => location.reload();
  if (DB) DB.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT" && get()) { set(null); show(null); } });

  /* ---------- already at a campus: send a fee card / transfer slip (upload handled by slip.js) ---------- */
  const vf = document.getElementById("verifyForm");
  if (vf && window.XA_SLIP) {
    const G = XA.FORM_GROUPS, CAMPUSES = G[0][1].concat(G[1][1], ["Online, directly with Sir Fazil"], G[2][1], ["Other"]);
    const cs = document.getElementById("v-campus");
    CAMPUSES.forEach(n => { const o = document.createElement("option"); o.textContent = n; cs.appendChild(o); });
    const bar = vf.querySelector(".v-progress i");
    XA.form(vf, {
      name: v => v.trim().length > 1, phone: XA.isPhone, campus: v => !!v, syllabus: v => !!v,
      proof: () => XA_SLIP.hasFile(vf)
    }, () => {
      const data = new FormData(vf);
      const fx = window.XA_FX;
      vf.classList.add("sending"); if (fx) fx.start(vf, "upload");
      XA_SLIP.send(data, p => { bar.style.width = p + "%"; if (fx) fx.progress(vf, p); }).then(() => fx ? fx.done(vf, "Slip sent") : null).then(() => {
        vf.classList.remove("sending"); vf.classList.add("sent");
        document.getElementById("vDoneNum").textContent = data.get("phone");
        vf.scrollIntoView({ behavior: XA.reduce ? "auto" : "smooth", block: "center" });
      }).catch(er => { vf.classList.remove("sending", "fx-busy"); const sb = vf.querySelector("[type=submit]"); if (sb) { sb.classList.remove("fx-on", "fx-go", "fx-ok"); sb.disabled = false; } const b = document.getElementById("dropBox"); b.classList.add("invalid"); b.querySelector(".err").textContent = XA_SLIP.message(er); XA.sfx.error(); });
    });
    document.getElementById("verifyAgain").addEventListener("click", () => {
      vf.reset(); vf.classList.remove("sent"); bar.style.width = "0%";
      vf.querySelectorAll(".field.invalid").forEach(f => f.classList.remove("invalid"));
    });
  }
})();
