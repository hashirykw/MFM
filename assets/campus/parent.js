/* Parent access. A parent signs in with their own ID (P-1234) and password from Sir Fazil's team and
   stays signed in on this phone until they sign out. Their children are the ones Sir Fazil linked to
   them; everything is read-only and comes from the database. */
(function () {
  const $ = id => document.getElementById(id);
  const auth = $("paAuth"), dash = $("paDash"), main = $("paMain"), kidsEl = $("paKids");
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const sfx = k => (XA.sfx && XA.sfx[k] ? XA.sfx[k]() : 0);
  const motion = !XA.reduce && !!Element.prototype.animate;
  /* the site's top bar stays on screen while signed in: the sidebar and section bar sit just under it */
  { const top = document.querySelector(".top"), set = () => top && document.documentElement.style.setProperty("--ptop", Math.round(top.getBoundingClientRect().height) + "px");
    set(); if (top && window.ResizeObserver) new ResizeObserver(set).observe(top); addEventListener("resize", set); }

  /* the signed-in parent's children, keyed by student ID */
  const KIDS = {};

  /* ---------- stages: same as the student portal ---------- */
  const STAGES = [["Starter", 0, "#8A7F76"], ["Bronze", 50, "#B0703A"], ["Silver", 60, "#8E9AA6"], ["Gold", 70, "#D69A12"], ["Platinum", 80, "#4C7FA8"], ["Diamond", 90, "#6E4FD8"]];
  const stageOf = pct => { let i = 0; STAGES.forEach((st, k) => { if (pct >= st[1]) i = k; }); return i; };
  const done = k => k.results.filter(r => r[2] != null && r[3]);
  const avg = k => { if (k.avgPct != null) return +k.avgPct; const d = done(k); return d.length ? d.reduce((a, r) => a + r[2], 0) / d.length / 50 * 100 : 0; };
  const lastPos = k => k.positions.length ? k.positions[k.positions.length - 1] : null;
  const posTxt = n => n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");
  const first = k => k.name.split(" ")[0];
  const moved = k => { const P = k.positions; return P.length > 1 ? P[P.length - 2] - P[P.length - 1] : 0; };
  const DB = window.XA_DB;
  const fmtD = d => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  const SYL_LONG = { "2058": "O Level Islamiyat 2058", "0493": "IGCSE Islamiyat 0493" };
  const COLORS = ["#195739", "#5E6B78", "#1F8A5B", "#B0703A", "#6E4FD8"];
  /* a child from the database, in the same shape the dashboard draws */
  function kidFrom(p, i) {
    const tests = (p.results || []).filter(r => r.mode === "test");
    const appr = tests.filter(r => r.status === "approved");
    return { real: true, id: p.id, sid: p.sid, fee: p.fee, name: p.name, code: p.syllabus || "–", syllabus: SYL_LONG[p.syllabus] || "Syllabus not set", campus: p.campus || "Campus not set", short: p.campus || "",
      batch: p.session ? "Exam session: " + p.session : "", classes: [], color: COLORS[i % COLORS.length],
      results: appr.map(r => [r.paper, fmtD(r.at), +r.marks50, 1]).concat((p.waiting || []).filter(w => w.mode === "test").map(w => [w.paper, fmtD(w.at), null, 0])),
      raw: appr, positions: p.positions || [], campusPos: p.campus_position, avgPct: p.avg, skills: skillsOf(p.results || []), reports: p.reports || [], joined: p.joined,
      feedback: (appr.slice().reverse().find(r => r.comment) || {}).comment || "",
      attendance: p.attendance || [], alerts: p.alerts || [], activity: p.activity || null, assignments: p.assignments || [], live: p.live || null, ann: (p.announcements || []).map(a => [a.title, a.body || ""]) };
  }

  /* average % by kind of task over the last 5 marked answers of each kind (practice and tests) */
  const GROUPS = [["q1", "Q1 passages & Hadiths", ["p1q1", "p2q1"]], ["a", "Part (a) knowledge", ["p1a", "p2a"]],
    ["b", "Part (b) understanding", ["p1b", "p2b"]], ["full", "Whole questions", ["p1full", "p2full"]]];
  const GNAME = { q1: "Q1 passages & Hadiths", a: "Part (a) knowledge", b: "Part (b) understanding", full: "Whole questions" };
  function skillsOf(res) {
    const m = res.filter(r => r.marks != null && +r.max > 0).sort((a, b) => new Date(a.at) - new Date(b.at));
    return GROUPS.map(([, name, ts]) => { const xs = m.filter(r => ts.includes(r.task)).slice(-5); return xs.length ? [name, Math.round(xs.reduce((a, r) => a + r.marks / r.max * 100, 0) / xs.length)] : null; }).filter(Boolean);
  }
  const MIST = { tense: "Tenses", verb_form: "Verb forms", agreement: "Subject–verb agreement", article: "Articles (a, an, the)", preposition: "Prepositions",
    spelling: "Spelling", punctuation: "Punctuation", run_on: "Run-on sentences", capitals: "Capital letters", word_choice: "Word choice" };
  const dRange = (a, b) => `${new Date(a).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${new Date(b).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;

  /* ---------- the progress report: figures for one period, compared with the period before ---------- */
  function reportHTML(k, i) {
    const fn = esc(first(k));
    if (!k.reports.length) return `<article class="card pa-wide pa-rep" id="report"><span class="card-k">Progress report</span>
      <p class="muted">${fn}'s first progress report arrives about a month after joining${k.joined ? ` (joined ${new Date(k.joined).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })})` : ""}, then every few weeks. You'll get a notification each time.</p></article>`;
    const R = k.reports[Math.min(i, k.reports.length - 1)], d = R.data || {}, diff = d.avg != null && d.prev_avg != null ? d.avg - d.prev_avg : null;
    const att = (d.att_present || 0) + (d.att_late || 0) + (d.att_absent || 0), attPct = att ? Math.round(((d.att_present || 0) + (d.att_late || 0)) / att * 100) : null;
    const pm = d.position && d.position_before ? d.position_before - d.position : 0;
    const tile = (v, l, cls = "") => `<div class="rp-t${cls}"><b>${v}</b><span>${l}</span></div>`;
    const tiles = [
      tile(d.answers || 0, `answers marked<br><small>${d.practice || 0} practice · ${d.tests_n || 0} ${d.tests_n === 1 ? "test" : "tests"}</small>`),
      tile(d.avg != null ? Math.round(d.avg) + "%" : "–", `average mark${diff != null ? `<br><small class="${diff >= 0 ? "up" : "down"}">${diff >= 0 ? "▲ +" : "▼ "}${Math.abs(Math.round(diff))} pts from ${Math.round(d.prev_avg)}%</small>` : d.avg != null ? "<br><small>first period</small>" : ""}`),
      tile(d.best != null ? Math.round(d.best) + "%" : "–", "best mark"),
      tile(d.position ? posTxt(d.position) : "–", `class position${d.of ? ` of ${d.of}` : ""}${pm ? `<br><small class="${pm > 0 ? "up" : "down"}">${pm > 0 ? "▲ up " + pm : "▼ down " + -pm} from ${posTxt(d.position_before)}</small>` : ""}`),
      tile(attPct != null ? attPct + "%" : "–", att ? `attendance<br><small>${d.att_present || 0} present · ${d.att_late || 0} late · ${d.att_absent || 0} absent</small>` : "attendance<br><small>not marked</small>", attPct != null && attPct < 75 ? " bad" : ""),
      tile(d.checks_used || 0, "Paper checks used"),
      ...(d.assignments && d.assignments.set ? [tile(`${d.assignments.sent}/${d.assignments.set}`, `assignments sent<br><small>${d.assignments.missed ? `<b class="down">${d.assignments.missed} missed</b>` : "none missed"}${d.assignments.late ? ` · ${d.assignments.late} late` : ""}${d.assignments.avg != null ? ` · average ${d.assignments.avg}%` : ""}</small>`, d.assignments.missed ? " rp-t--bad" : "")] : []),
      ...(d.activity ? [tile(mins(d.activity.minutes), `on the website<br><small>${d.activity.days || 0} days active${d.activity_prev_min ? ` · ${mins(d.activity_prev_min)} the period before` : ""}</small>`)] : [])].join("");
    const ar = d.activity && d.activity.areas || [], amax = Math.max(1, ...ar.map(a => +a.minutes));
    const timeBars = ar.length ? `<div class="rp-sec"><span class="rp-h">Where the time went</span><div class="rp-bars">${ar.map(a => `
        <div class="rp-bar"><span class="rp-bn">${esc(AREA[a.area] || a.area)}</span><span class="rp-bt"><i style="width:${Math.max(3, a.minutes / amax * 100)}%"></i></span><b>${mins(a.minutes)}</b></div>`).join("")}</div></div>` : "";
    const tests = d.tests || [], tmax = 100;
    const testBars = tests.length ? `<div class="rp-sec"><span class="rp-h">Tests in this period</span><div class="rp-bars">${tests.map(t => `
        <div class="rp-bar"><span class="rp-bn">${esc(t.paper)}<small>${fmtD(t.at)}</small></span><span class="rp-bt"><i style="width:${Math.max(2, t.pct / tmax * 100)}%"></i></span><b>${t.marks}/${t.max}<small>${Math.round(t.pct)}%</small></b></div>`).join("")}</div></div>` : "";
    const tasks = d.by_task || [];
    const taskBars = tasks.length ? `<div class="rp-sec"><span class="rp-h">Average by kind of task</span><div class="rp-bars">${tasks.map(t => `
        <div class="rp-bar"><span class="rp-bn">${esc(GNAME[t.g] || t.g)}<small>${t.n} ${t.n === 1 ? "answer" : "answers"}</small></span><span class="rp-bt"><i style="width:${Math.max(2, t.avg)}%"></i></span><b>${t.avg}%</b></div>`).join("")}</div></div>` : "";
    const AL = d.assignments && d.assignments.list || [];
    const asgBars = AL.length ? `<div class="rp-sec"><span class="rp-h">Assignments in this period</span><div class="rp-bars">${AL.map(a => `
        <div class="rp-bar"><span class="rp-bn">${esc(a.title)}<small>${a.due ? "due " + fmtD(a.due) : ""}${a.late ? " · sent late" : ""}</small></span>${a.pct != null ? `<span class="rp-bt"><i style="width:${Math.max(2, a.pct)}%"></i></span><b>${a.pct}%</b>` : `<span class="rp-st${a.missed ? " rp-st--bad" : ""}">${a.missed ? "Missed" : a.sent ? "Being marked" : "Not sent yet"}</span>`}</div>`).join("")}</div></div>` : "";
    const mk = d.mistakes || [], mmax = Math.max(1, ...mk.map(m => m.n));
    const mistakes = mk.length ? `<div class="rp-sec"><span class="rp-h">Most common mistakes</span><div class="rp-bars">${mk.map((m, j) => `
        <div class="rp-bar rp-mk"><span class="rp-bn"><em>${j + 1}</em>${esc(MIST[m.kind] || m.kind)}<small>in ${m.answers} of ${d.answers} answers</small></span><span class="rp-bt"><i style="width:${m.n / mmax * 100}%"></i></span><b>${m.n}<small>times</small></b></div>`).join("")}</div></div>` : "";
    return `<article class="card pa-wide pa-rep" id="report" style="scroll-margin-top:96px">
      <div class="rp-top"><div><span class="card-k">Progress report</span><h3>${dRange(R.from, R.to)}</h3></div>
        ${k.reports.length > 1 ? `<label class="rp-pick"><span class="sr-only">Earlier reports</span><select data-rep>${k.reports.map((x, j) => `<option value="${j}"${x === R ? " selected" : ""}>${dRange(x.from, x.to)}</option>`).join("")}</select></label>` : ""}</div>
      <div class="rp-tiles">${tiles}</div>
      ${d.answers ? "" : `<p class="muted">${fn} sent no answers for marking in this period.</p>`}
      <div class="rp-grid">${testBars}${asgBars}${taskBars}${mistakes}${timeBars}</div>
      ${d.comment ? `<blockquote class="pa-fb"><span>Sir Fazil's latest comment</span>${esc(d.comment)}</blockquote>` : ""}
      <p class="muted pa-small">Every figure comes from ${fn}'s marked answers and the campus attendance register for these dates. Changes compare with the ${d.weeks || 4} weeks before.</p>
    </article>`;
  }
  /* what the child gets in their student portal (shown at the foot of each child's page) */
  function portalGives(fn) {
    const items = [["Paper checking", "Typed or photographed answers marked against the Cambridge criteria, with comments and a model answer"],
      ["Tests checked before Sir", "Every test is checked by the MFM team, then Sir Fazil approves the marks"], ["Recorded lectures", "Each class, to watch again"],
      ["Notes and handbooks", "Sir Fazil's notes by topic and his books, page for page"], ["Past papers", "With mark schemes and examiner reports"],
      ["Progress line", "Every marked answer, with the change since the start"], ["Top 3 mistakes", "Counted from their own answers, with how to fix each"],
      ["Class position and stages", "From Starter to Diamond, on the average of approved tests"]];
    return `<article class="card pa-wide pa-gets"><span class="card-k">What ${fn} gets in the student portal</span>
      <ul>${items.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ul></article>`;
  }

  /* next class, in Karachi time */
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const fmt = t => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return h + (m ? ":" + String(m).padStart(2, "0") : "") + " " + ap; };
  function nextClass(k) {
    const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000), day = (d.getDay() + 6) % 7 + 1, now = d.getHours() * 60 + d.getMinutes();
    for (let i = 0; i < 8; i++) {
      const dd = (day - 1 + i) % 7 + 1;
      const c = k.classes.filter(c => c[0] === dd && (i > 0 || (+c[1].slice(0, 2) * 60 + +c[1].slice(3)) > now)).sort()[0];
      if (c) return `${i === 0 ? "Today" : i === 1 ? "Tomorrow" : DAYS[dd - 1]}, ${fmt(c[1])}`;
    }
    return k.batch;
  }

  /* ---------- this phone's state: the signed-in parent's children ---------- */
  const load = () => { try { const s = JSON.parse(localStorage.getItem("xa-parent")); return s && Array.isArray(s.codes) ? s : null; } catch (e) { return null; } };
  const save = s => { try { s ? localStorage.setItem("xa-parent", JSON.stringify(s)) : localStorage.removeItem("xa-parent"); } catch (e) {} };
  let state = load();
  if (state && state.real) { try { const c = JSON.parse(localStorage.getItem("xa-parent-kids")); if (c) c.forEach((p, i) => { KIDS[p.id] = kidFrom(p, i); }); } catch (e) {} }

  /* ---------- sidebar: one tab per child ---------- */
  function renderKids() {
    const n = state.codes.length;
    $("paCount").textContent = n + (n === 1 ? " child" : " children");
    kidsEl.innerHTML = state.codes.map(c => {
      const k = KIDS[c], on = c === state.cur, mv = moved(k), pos = lastPos(k);
      return `<button type="button" class="pa-kid${on ? " on" : ""}" data-c="${c}" aria-pressed="${on}" style="--kc:${k.color}">
        <span class="pa-kav" aria-hidden="true">${esc(k.name[0])}</span>
        <span class="pa-kt"><b>${esc(first(k))}</b><small>${k.fee && k.fee.due ? '<i class="pa-feedot">Fee due</i> · ' : ""}${k.code} · ${esc(k.short)}</small></span>
        ${pos ? `<span class="pa-kpos"><b>${posTxt(pos)}</b>${mv ? `<small class="${mv > 0 ? "up" : "down"}">${mv > 0 ? "▲" + mv : "▼" + -mv}</small>` : ""}</span>` : ""}
      </button>`;
    }).join("");
    $("paAdd").hidden = false;
  }
  kidsEl.addEventListener("click", e => { const b = e.target.closest(".pa-kid"); if (b) pick(b.dataset.c); });
  kidsEl.addEventListener("keydown", e => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return; e.preventDefault();
    const i = state.codes.indexOf(state.cur), d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1, c = state.codes[(i + d + state.codes.length) % state.codes.length];
    pick(c); const b = kidsEl.querySelector(`[data-c="${c}"]`); b && b.focus();
  });

  /* ---------- the selected child ---------- */
  function marksChart(k) {
    if (!k.results.some(r => r[2] != null)) return `<p class="muted">The marks chart starts with ${esc(first(k))}'s first approved test.</p>`;
    const narrow = innerWidth < 600, d = k.results.filter(r => r[2] != null), W = narrow ? 340 : 640, H = narrow ? 220 : 230, P = narrow ? 36 : 42, bw = (W - P * 2) / d.length;
    const bars = d.map((r, i) => {
      const h = (r[2] / 50) * (H - P * 2), x = P + i * bw + bw * .2, y = H - P - h, last = i === d.length - 1;
      return `<rect x="${x}" y="${y}" width="${bw * .6}" height="${h}" rx="8" fill="${last ? "#195739" : "#141A16"}"/><text x="${x + bw * .3}" y="${y - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="#141A16">${Math.round(r[2] * 2)}%</text><text x="${x + bw * .3}" y="${H - P + 16}" text-anchor="middle" font-size="10.5" fill="#5C655F">${r[1]}</text>`;
    }).join("");
    const grid = [0, 25, 50].map(v => { const y = H - P - (v / 50) * (H - P * 2); return `<line x1="${P}" x2="${W - P}" y1="${y}" y2="${y}" stroke="rgba(20,26,22,.1)"/><text x="${P - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#5C655F">${v * 2}%</text>`; }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(first(k))}'s test marks from ${d[0][2]} to ${d[d.length - 1][2]} %" font-family="Archivo, sans-serif">${grid}${bars}</svg>`;
  }
  function posChart(k) {
    if (k.positions.length < 2) return `<p class="muted">The position line starts after ${esc(first(k))}'s second approved test.</p>`;
    const d = done(k), P = k.positions, narrow = innerWidth < 600, W = narrow ? 340 : 640, H = 200, px = 34, py = 26;
    const max = Math.max(...P) + 2, x = i => px + i * ((W - px * 2) / Math.max(1, P.length - 1)), y = v => py + (v - 1) / (max - 1) * (H - py * 2);
    const line = P.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const dots = P.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === P.length - 1 ? 7 : 5}" fill="${i === P.length - 1 ? "#195739" : "#141A16"}"/><text x="${x(i)}" y="${y(v) - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#141A16">${posTxt(v)}</text><text x="${x(i)}" y="${H - 4}" text-anchor="middle" font-size="10.5" fill="#5C655F">${d[i] ? d[i][1] : ""}</text>`).join("");
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Class position from ${posTxt(P[0])} to ${posTxt(P[P.length - 1])}" font-family="Archivo, sans-serif"><text x="4" y="${py + 4}" font-size="10" fill="#5C655F">1st</text><path d="${line}" fill="none" stroke="#195739" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>`;
  }
  function childHTML(c) {
    const k = KIDS[c], a = avg(k), si = stageOf(a), st = STAGES[si], nx = STAGES[si + 1], d = done(k), last = d[d.length - 1], mv = moved(k), fn = esc(first(k));
    const pos = lastPos(k), wait = k.results.filter(r => !r[3]), marked = d.length > 0;
    const span = nx ? nx[1] - st[1] : 10, into = Math.min(100, (a - st[1]) / span * 100);
    const wa = `https://wa.me/${XA.WA}?text=${encodeURIComponent(`Assalam o Alaikum, I'm ${k.name}'s parent (${k.id}). I'd like to ask about ${first(k)}'s progress.`)}`;
    const ov = [
      window.XA_FEE && k.fee ? XA_FEE.card(k.fee, { who: "parent", name: k.name, student: k.sid }) : "",
      !marked ? `<article class="card rank-hero pa-rank"><span class="card-k">Class position</span><p class="muted">${fn}'s position appears after Sir Fazil approves the first test.</p></article>
        <article class="card pa-latest"><span class="card-k">Latest approved result</span><p class="muted">No approved results yet. You'll get a notification when marks are in.</p></article>` : `
        <article class="card rank-hero pa-rank"><span class="card-k">Class position</span>
          <div class="rk-row"><div class="rk-cell"><b class="rk-big">${pos ? posTxt(pos) : "–"}</b><small>among all of Sir Fazil's students</small></div>
          <div class="rk-cell"><b class="rk-big">${k.campusPos ? posTxt(k.campusPos) : "–"}</b><small>${k.campus.startsWith("Online") ? "in the online section" : "at " + esc(k.short)}</small></div>
          <div class="rk-cell"><b class="rk-big">${Math.round(a)}%</b><small>average of approved tests</small></div></div>
          <p class="rk-move ${mv >= 0 ? "up" : "down"}">${mv > 0 ? `▲ ${fn} climbed ${mv} place${mv > 1 ? "s" : ""} after ${esc(last[0])}.` : mv < 0 ? `▼ ${fn} dropped ${-mv} place${-mv > 1 ? "s" : ""} after ${esc(last[0])}.` : `${fn} held the same place after ${esc(last[0])}.`}</p>
        </article>
        <article class="card pa-latest"><span class="card-k">Latest approved result</span>
          <div class="pa-mark"><b>${k.real && k.raw.length ? k.raw[k.raw.length - 1].marks : last[2]}<small>/${k.real && k.raw.length ? k.raw[k.raw.length - 1].max : 50}</small></b><span><strong>${esc(last[0])}</strong><small>${last[1]} · approved by Sir Fazil</small></span></div>
          ${k.feedback ? `<blockquote class="pa-fb"><span>Sir Fazil's comment</span>${esc(k.feedback)}</blockquote>` : ""}
        </article>`,
      nextCard(k, fn, wa),
      `<article class="card wait"><span class="card-k">Waiting for Sir Fazil</span>${wait.length ? `<ul class="mini">${wait.map(w => `<li><span>${esc(w[0])}</span><span>${w[1]}</span></li>`).join("")}</ul><p class="muted pa-small">Marks appear here once Sir Fazil approves them.</p>` : `<p class="muted pa-small">Nothing waiting. Every test so far is approved.</p>`}</article>`,
      !marked ? "" : `<article class="card stage-card pa-wide"><span class="card-k">Stage</span>
          <div class="stages">${STAGES.map((x, i) => `<span class="stg${i === si ? " on" : i < si ? " done" : ""}" style="--sc:${x[2]}"><i></i><b>${x[0]}</b><small>${x[1]}%+</small></span>`).join("")}</div>
          ${nx ? `<div class="stg-bar"><i style="--w:${into.toFixed(0)}%;--sc:${st[2]}"></i></div><p class="muted">${fn} is in <b style="color:${st[2]}">${st[0]}</b>, ${(nx[1] - a).toFixed(1)}% from <b style="color:${nx[2]}">${nx[0]}</b>.</p>` : `<p class="muted">${fn} is in the top stage.</p>`}
        </article>`].join("");
    const marks = [
      k.skills.length ? `<article class="card skills pa-wide"><span class="card-k">Skills</span><div class="rings">${k.skills.map(s => `<div class="ring2"><i style="--p:${s[1]}"><b>${s[1]}</b></i>${s[0]}</div>`).join("")}</div></article>` : "",
      `<article class="card chart-card pa-wide"><span class="card-k">Test marks (%)</span>${marksChart(k)}</article>`,
      `<article class="card pa-wide"><span class="card-k">Class position after each test</span>${posChart(k)}</article>`,
      `<div class="table-wrap scroll-x pa-wide"><table class="results"><thead><tr><th>Test</th><th>Date</th><th>Mark</th><th>Status</th></tr></thead><tbody>
          ${!k.results.length ? `<tr><td colspan="4" class="muted">No tests marked yet.</td></tr>` : ""}${k.results.map((r, i) => `<tr><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2] == null || !r[3] ? "–" : (k.real && k.raw[i] ? k.raw[i].marks + "/" + k.raw[i].max : Math.round(r[2] * 2) + "%")}</td><td><span class="st ${r[3] ? "ok" : "wait"}">${r[3] ? "Approved" : "With Sir Fazil"}</span></td></tr>`).join("")}
        </tbody></table></div>`].join("");
    const ann = k.real ? (k.ann.length ? k.ann : [["No announcements yet", ""]]) : [];
    const msgs = `<article class="card news pa-wide"><span class="card-k">Announcements</span><ul class="ann">${ann.map(x => `<li><b>${esc(x[0])}</b><small>${esc(x[1])}</small></li>`).join("")}</ul></article>
        <article class="card pa-wide pa-help">
          <div><span class="card-k">Questions about ${fn}?</span><p class="muted">Sir Fazil's team answers on WhatsApp. Your message already says who you are.</p></div>
          <div class="pa-help-a"><a class="btn btn-sm" href="${wa}" target="_blank" rel="noopener">Message Sir Fazil's team</a>
          ${k.real ? "" : `<button class="btn btn-line btn-sm" type="button" data-remove="${c}" data-plain>Remove ${fn} from this phone</button>`}</div>
        </article>
        ${portalGives(fn)}`;
    const asg = asgCard(k), live = k.live && window.XA_LIVE && XA_LIVE.html ? XA_LIVE.html(k.live, first(k)) : "";
    SECS = [["home", "Overview", `${first(k)}'s week at a glance`, ov], ["marks", "Marks", "Tests, skills and position", marks],
      ["reports", "Reports", "Progress, period by period", reportHTML(k, k.repI || 0), k.reports.length], ["attendance", "Attendance", "Classes and time online", attCard(k) + actCard(k)],
      ...(asg ? [["assignments", "Assignments", "Sent, missed and marked", asg, (k.assignments || []).length]] : []),
      ...(live ? [["live", "Live classes", "What's on and what's next", live, k.live.now ? "Live" : 0]] : []),
      ["messages", "Messages", "News and Sir Fazil's team", msgs, k.real ? k.ann.length : 0]];
    if (!SECS.some(t => t[0] === tab)) tab = "home";
    const at = k.attendance.filter(x => (Date.now() - new Date(x.d)) / 864e5 <= 30), here = at.filter(x => x.s !== "absent").length, lr = k.raw[k.raw.length - 1];
    const stats = [["Average", marked ? Math.round(a) + "<small>%</small>" : "–", marked ? `across ${d.length} approved test${d.length > 1 ? "s" : ""}` : "after the first approved test"],
      ["Position", pos ? "#" + pos : "–", pos ? "in Sir Fazil's class" : "after the first approved test"],
      ["Latest test", lr ? Math.round(lr.marks / lr.max * 100) + "<small>%</small>" : "–", lr ? "approved by Sir Fazil" : "nothing marked yet"],
      ["Attendance", at.length ? Math.round(here / at.length * 100) + "<small>%</small>" : "–", at.length ? "last 30 days" : "not marked yet"]];
    dash.dataset.view = tab;
    return `
      <div class="ps-bar"><div class="ps-bar-t"><b id="paTitle"></b><small id="paSub"></small></div>
        <div class="ps-bar-r"><span class="pa-who"><b>${fn}</b><small>${esc(k.id)}</small></span><span class="ps-av" aria-hidden="true"><span class="me-av">${esc(k.name[0])}</span></span></div></div>
      <div class="dash-top">
        <div class="ps-hi"><p class="ps-kick">${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h2 class="dash-hello"><em class="fx-name">${fn}'s</em> progress</h2><p class="ps-lede">${esc(k.syllabus)} · ${esc(k.campus)}</p></div>
        <div class="ps-stats" aria-label="${fn}'s numbers">${stats.map(x => `<div class="ps-st"><span>${x[0]}</span><b>${x[1]}</b><small>${esc(x[2])}</small></div>`).join("")}</div>
      </div>
      ${SECS.map(([id, label, , html]) => `<section class="view pa-pane" data-view="${id}" aria-label="${label}"${id === tab ? "" : " hidden"}>${id === "live" ? html : `<div class="home-grid pa-grid">${html}</div>`}</section>`).join("")}`;
  }
  /* the next live class when one is planned; otherwise where class times come from */
  function nextCard(k, fn, wa) {
    const n = k.live && !k.live.now && (k.live.next || []).find(x => new Date(x.starts_at).getTime() + (x.minutes || 60) * 60e3 > Date.now()), now = k.live && k.live.now, set = k.classes.length ? nextClass(k) : "";
    if (now || n) return `<article class="card next pa-next"><span class="card-k">${now ? "Live now" : "Next live class"}</span><h3>${esc((now || n).title)}</h3><p>${now ? `${fn} can join from the student portal.` : esc(XA_LIVE.when(n.starts_at)) + (n.minutes ? ` · ${n.minutes} min` : "")}</p>
          <button class="btn btn-bone btn-sm" type="button" data-go="live">See live classes</button></article>`;
    return `<article class="card next pa-next"><span class="card-k">Classes</span><h3>${set ? esc(set) : esc(k.campus)}</h3><p>${k.batch ? esc(k.batch) + ". " : ""}Ask Sir Fazil's team for ${fn}'s class days and times.</p>
          <a class="btn btn-bone btn-sm" href="${wa}" target="_blank" rel="noopener">Message the team</a></article>`;
  }

  /* ---------- sections: the same numbered sidebar as the student portal (a bar with More on phones) ---------- */
  const IC = p => `<span class="dn-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  const ICON = { home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', marks: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    reports: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', attendance: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="m9 15 2 2 4-4"/>',
    assignments: '<path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="m9 13 2 2 4-4"/>', live: '<circle cx="12" cy="12" r="2.5"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14"/>',
    messages: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>' };
  const MORE = '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>';
  const navEl = $("paNav"), sheet = $("paSheet"), scrim = $("paScrim");
  let SECS = [], navKey = "";
  const setSheet = o => { sheet.hidden = !o; scrim.hidden = !o; const m = $("paMore"); if (m) m.setAttribute("aria-expanded", o ? "true" : "false"); };
  function renderNav() {
    const bar = ["home", "marks", "attendance", "live", "reports"].filter(i => SECS.some(s => s[0] === i)).slice(0, 4);   /* phones: these four, the rest under More */
    const key = JSON.stringify(SECS.map(s => [s[0], s[4] || 0]));
    if (key !== navKey) {
      navKey = key;
      const tag = (id, n) => n ? `<b class="dn-n${id === "live" ? " lv-n" : ""}">${n}</b>` : "";
      navEl.innerHTML = `<span class="dn-g">Progress</span>` + SECS.map(([id, label, , , n], i) => `<button class="dn${bar.includes(id) ? "" : " pa-inmore"}" type="button" data-v="${id}"><i class="dn-no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</i>${IC(ICON[id])}<span class="dn-tx"><span class="dn-t">${label}</span></span>${tag(id, n)}</button>`).join("")
        + `<button class="dn-mo" type="button" id="paMore" aria-expanded="false" aria-controls="paSheet">${IC(MORE)}<span class="dn-tx"><span class="dn-t">More</span></span></button>`;
      $("paSheetG").innerHTML = SECS.filter(s => !bar.includes(s[0])).map(([id, label, subt]) => `<button class="dn dns" type="button" data-v="${id}">${IC(ICON[id])}<span class="dns-tx"><b>${label}</b><small>${esc(subt)}</small></span></button>`).join("");
    }
    const s = SECS.find(x => x[0] === tab);
    dash.querySelectorAll(".dash-side .dn").forEach(b => { if (b.dataset.v === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (s && $("paTitle")) { $("paTitle").textContent = s[1]; $("paSub").textContent = s[2]; }
  }
  /* one section at a time, remembered for this visit */
  let tab = (() => { try { return sessionStorage.getItem("pa-tab") || "home"; } catch (e) { return "home"; } })();
  function setTab(id) {
    if (!SECS.some(s => s[0] === id)) return;
    tab = id; try { sessionStorage.setItem("pa-tab", id); } catch (e) {}
    main.querySelectorAll(".pa-pane").forEach(p => { p.hidden = p.dataset.view !== id; });
    dash.dataset.view = id; renderNav();
    scrollTo({ top: 0, behavior: motion && innerWidth < 1000 ? "smooth" : "auto" });
    sfx("tap");
  }
  dash.addEventListener("click", e => {
    if (e.target.closest("#paMore")) return setSheet(sheet.hidden);
    const b = e.target.closest(".dn[data-v], [data-go]"); if (b) { setSheet(false); setTab(b.dataset.v || b.dataset.go); }
  });
  scrim.addEventListener("click", () => setSheet(false)); $("paSheetX").addEventListener("click", () => setSheet(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !sheet.hidden) { setSheet(false); $("paMore").focus(); } });

  /* attendance: only the classes the campus marked; a red note if the 3-in-a-row alert went out */
  /* time on the website: the last 7 days, live */
  const AREA = { lectures: "Watching lectures", books: "Reading notes and books", papers: "Past papers", practice: "Timed practice",
    ai_checker: "Paper checking", portal: "Portal", website: "Sir Fazil's website" };
  const mins = m => { m = Math.round(+m || 0); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`; };
  /* Sir Fazil's assignments: sent or not, marks, and the class average beside each */
  function asgCard(k) {
    const L = k.assignments || []; if (!k.real || !L.length) return "";
    const fn = esc(first(k)), m = L.filter(x => x.pct != null), avgP = m.length ? Math.round(m.reduce((a, x) => a + x.pct, 0) / m.length) : null;
    const cl = m.filter(x => x.class_pct != null), cavg = cl.length ? Math.round(cl.reduce((a, x) => a + x.class_pct, 0) / cl.length) : null;
    const sent = L.filter(x => x.state !== "todo").length, over = L.filter(x => x.missed).length;
    const ST = { todo: "Not sent yet", checking: "Being checked", waiting: "Waiting for Sir's approval", marked: "Marked", returned: "Returned", incomplete: "Needs one more thing" };
    const fd = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    return `<article class="card pa-wide pa-asg"><span class="card-k">Assignments from Sir Fazil</span>
      <div class="pa-asg__top"><div><b>${sent}<small>/${L.length}</small></b><span>sent</span></div><div><b>${avgP != null ? avgP + "%" : "–"}</b><span>${fn}'s average</span></div><div><b>${cavg != null ? cavg + "%" : "–"}</b><span>class average</span></div>${over ? `<div class="pa-asg__late"><b>${over}</b><span>past the due date, not sent</span></div>` : ""}</div>
      <ul class="pa-asg__list">${L.slice().reverse().slice(0, 8).map(x => `<li><span class="pa-asg__m"><b>${esc(x.title)}</b><small>${x.due ? "Due " + fd(x.due) : "No due date"}${x.late ? " · sent late" : ""}</small></span>
        ${x.pct != null ? `<span class="pa-asg__bar"><i style="width:${x.pct}%"></i>${x.class_pct != null ? `<em style="left:${x.class_pct}%" title="Class average ${x.class_pct}%"></em>` : ""}</span><b class="pa-asg__p">${+x.marks}/${x.max}</b>`
          : `<span class="pa-asg__st pa-asg__st--${x.missed ? "todo" : x.state}">${x.missed ? "Missed the due date" : ST[x.state] || x.state}</span>`}</li>`).join("")}</ul>
      <p class="muted pa-asg__note">The thin mark on each bar is the class average.</p></article>`;
  }
  function actCard(k) {
    if (!k.real) return "";
    const A = k.activity, w = A && A.week ? A.week : null, fn = esc(first(k));
    if (!w || !(+w.minutes > 0)) return `<article class="card pa-wide pa-act" id="activity" style="scroll-margin-top:96px"><span class="card-k">Time on the website · last 7 days</span>
      <p class="muted">${fn} hasn't used the portal in the last 7 days. Time spent watching lectures, reading notes and books, doing past papers and using the paper checking shows here.</p></article>`;
    const days = {}; (A.by_day || []).forEach(d => { days[d.day] = +d.minutes; });
    const today = new Date(Date.now() + 5 * 3600e3), cols = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(today - i * 864e5), key = d.toISOString().slice(0, 10); cols.push([d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }), days[key] || 0]); }
    const top = Math.max(1, ...cols.map(c => c[1])), prev = +A.prev_week_min || 0, diff = +w.minutes - prev;
    const ar = w.areas || [], amax = Math.max(1, ...ar.map(a => +a.minutes));
    return `<article class="card pa-wide pa-act" id="activity" style="scroll-margin-top:96px"><span class="card-k">Time on the website · last 7 days</span>
      <div class="act-sum"><span><b>${mins(w.minutes)}</b>in 7 days</span><span><b>${w.days}<small>/7</small></b>days active</span><span><b>${mins(A.today_min)}</b>today</span>
        ${prev ? `<small class="${diff >= 0 ? "up" : "down"}">${diff >= 0 ? "▲" : "▼"} ${mins(Math.abs(diff))} ${diff >= 0 ? "more" : "less"} than the week before</small>` : ""}</div>
      <div class="act-days" aria-label="Minutes each day">${cols.map(c => `<span><i style="height:${Math.max(c[1] ? 6 : 2, c[1] / top * 100)}%" title="${c[1]} min"></i><small>${c[0]}</small></span>`).join("")}</div>
      <div class="rp-bars">${ar.map(a => `<div class="rp-bar"><span class="rp-bn">${esc(AREA[a.area] || a.area)}</span><span class="rp-bt"><i style="width:${Math.max(3, a.minutes / amax * 100)}%"></i></span><b>${mins(a.minutes)}</b></div>`).join("")}</div>
      <p class="muted pa-small">Counted only while ${fn} is signed in and using the page, not when it's just left open.</p></article>`;
  }
  function attCard(k) {
    if (!k.real) return "";
    const a = k.attendance, last30 = a.filter(x => (Date.now() - new Date(x.d)) / 864e5 <= 30), cnt = t => last30.filter(x => x.s === t).length;
    return `<article class="card pa-wide pa-att" id="attendance" style="scroll-margin-top:96px"><span class="card-k">Attendance</span>${a.length ? `
      <div class="att-sum"><span><b>${cnt("present")}</b>present</span><span><b>${cnt("late")}</b>late</span><span class="${cnt("absent") ? "bad" : ""}"><b>${cnt("absent")}</b>absent</span><small>last 30 days</small></div>
      <div class="att-dots">${a.slice(0, 24).reverse().map(x => `<i class="${x.s}" title="${fmtD(x.d)}: ${x.s}"></i>`).join("")}</div>
      ${k.alerts.length ? `<p class="att-alert">${esc(first(k))} missed 3 classes in a row up to ${fmtD(k.alerts[0])}. Please contact Sir Fazil's team if anything is wrong.</p>` : ""}`
      : `<p class="muted">Attendance shows here once ${esc(first(k))}'s campus starts marking it. Days that aren't marked never count as absent.</p>`}</article>`;
  }
  function pick(c, quiet) {
    if (!state || !state.codes.includes(c)) return;
    const from = state.codes.indexOf(state.cur), to = state.codes.indexOf(c), same = c === state.cur && main.innerHTML;
    state.cur = c; save(state); renderKids();
    if (same && !quiet) return;
    const html = childHTML(c);
    if (quiet || !motion || !main.innerHTML) { main.innerHTML = html; renderNav(); return; }
    const dir = to >= from ? 1 : -1; sfx("swap");
    const token = main._t = (main._t || 0) + 1;
    main.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${-dir * 10}px)` }], { duration: 150, easing: "cubic-bezier(.5,0,.9,.4)", fill: "forwards" }).finished.then(() => {
      if (token !== main._t) return;
      main.innerHTML = html; renderNav(); main.getAnimations().forEach(x => x.cancel());
      main.querySelectorAll(".dash-top, .pa-pane:not([hidden]) .pa-grid > *, .pa-pane:not([hidden]) .lvp > *").forEach((el, i) => el.animate([{ opacity: 0, transform: `translateY(${dir * 18}px) scale(.99)` }, { opacity: 1, transform: "none" }], { duration: 440, delay: Math.min(i, 8) * 45, easing: "cubic-bezier(.18,.9,.25,1.1)", fill: "backwards" }));
    });
    if (innerWidth < 1000 && !quiet) scrollTo({ top: 0, behavior: motion ? "smooth" : "auto" });
  }

  /* ---------- fee due: the parent can send the child's fee slip from here (fee.js) ---------- */
  main.addEventListener("click", e => {
    const b = e.target.closest("[data-fee-open]"); if (!b || !window.XA_FEE || !state) return;
    const k = KIDS[state.cur]; if (!k || !k.sid) return;
    XA_FEE.open({ who: "parent", name: k.name, student: k.sid, onSent: async () => { if (await loadKids()) { renderKids(); pick(state.cur, true); } } });
  });

  /* ---------- sign in, sign out ---------- */
  function show() {
    const on = !!(state && state.codes.length && state.codes.every(c => KIDS[c]));
    auth.hidden = on; dash.hidden = !on; document.body.classList.toggle("portal-in", on);
    if (on) { if (!state.codes.includes(state.cur)) state.cur = state.codes[0]; main.innerHTML = ""; pick(state.cur, true); }
  }
  /* the signed-in parent's children, fresh from the database (cached on this phone for an instant open next time) */
  async function loadKids() {
    const { data: kids, error } = await DB.rpc("my_children");
    if (error) return false;
    const list = [];
    for (const k of kids || []) {
      const [{ data: p }, { data: reps }, { data: act }, { data: asg }, { data: fee }, { data: lv }] = await Promise.all([DB.rpc("student_progress", { p_student: k.student_id }), DB.rpc("student_reports", { p_student: k.student_id }),
        DB.rpc("student_activity_summary", { p_student: k.student_id }), DB.rpc("assignment_student", { p_student: k.student_id }),
        DB.rpc("fee_state", { p_student: k.student_id }).then(r => r, () => ({ data: null })),
        DB.rpc("live_for_child", { p_student: k.student_id }).then(r => r, () => ({ data: null }))]);
      if (p && p.ok) { p.reports = Array.isArray(reps) ? reps : []; p.activity = act && act.ok ? act : null; p.assignments = asg && asg.ok ? asg.list : [];
        p.sid = k.student_id; p.fee = fee && fee.ok ? fee : null; p.live = lv && lv.ok ? { now: lv.now, next: lv.next || [], past: lv.past || [] } : null; list.push(p); }
    }
    Object.keys(KIDS).forEach(c => { if (KIDS[c].real) delete KIDS[c]; });
    list.forEach((p, i) => { KIDS[p.id] = kidFrom(p, i); });
    try { localStorage.setItem("xa-parent-kids", JSON.stringify(list)); } catch (e) {}
    const cur = state && state.real && list.some(p => p.id === state.cur) ? state.cur : (list[0] || {}).id;
    state = { real: true, codes: list.map(p => p.id), cur }; save(state);
    return true;
  }
  const idIn = $("pa-id"), pwIn = $("pa-pw"), err1 = $("paErr"), PW_ERR = err1.textContent, pwBox = pwIn.closest(".field");
  pwIn.addEventListener("input", () => { err1.textContent = PW_ERR; });
  idIn.addEventListener("input", () => { const v = idIn.value.toUpperCase().replace(/\s+/g, ""); if (idIn.value !== v) idIn.value = v; });
  const fail = m => { err1.textContent = m; pwBox.classList.add("invalid"); sfx("error"); };
  XA.form($("paForm"), { id: v => /^p-?\d+$/i.test(v.trim()), pw: v => v.length >= 4 }, async f => {
    if (!DB) return fail("Sign-in isn't available right now. Check your internet and try again.");
    const id = f.id.trim().toUpperCase().replace(/^P-?/, "P-");
    const typedPw = (x => /^mfm-2058-[a-z0-9]{4}-[a-z0-9]{4}$/i.test(x) ? x.toUpperCase() : x.replace(/^mfm-2058-/i, "MFM-2058-"))(String(f.pw).trim()), loginEmail = id.toLowerCase() + "@" + window.XA_LOGIN_DOMAIN;
    let { error } = await DB.auth.signInWithPassword({ email: loginEmail, password: typedPw });
    /* a second password also works (e.g. an older one sent on WhatsApp): the server swaps it in and we try once more */
    if (error && /invalid|credentials/i.test(error.message)) { const { data: alt } = await DB.rpc("login_alt", { p_login: id, p_pw: typedPw }); if (alt === true) ({ error } = await DB.auth.signInWithPassword({ email: loginEmail, password: typedPw })); }
    if (error) return fail(/invalid|credentials/i.test(error.message) ? "That ID and password don't match. Check both and try again." : /ban/i.test(error.message) ? "This login is paused. Message Sir Fazil's team on WhatsApp." : "Couldn't sign in. Check your internet and try again.");
    const { data: me } = await DB.rpc("touch_session");
    if (!me || !me.ok || me.role !== "parent" || me.status !== "active") { await DB.auth.signOut({ scope: "local" }); return fail(me && me.role === "student" ? "That's a student ID. Students sign in at /portal." : "This login can't open parent access."); }
    if (!(await loadKids()) || !state.codes.length) { await DB.auth.signOut({ scope: "local" }); state = null; save(null); return fail("No children are linked to this login yet. Ask Sir Fazil's team on WhatsApp."); }
    $("paForm").reset(); show(); scrollTo(0, 0); window.XA_NOTIFY && XA_NOTIFY.start(DB);
  });
  /* ---------- add another child: the parent types the child's student ID; it links only if the child
     was registered with this parent's number (checked in the database, 10 tries an hour) ---------- */
  const addM = $("paAddModal"), addF = $("paAddForm"), addIn = $("pa-kid"), addErr = $("paErr2"), ADD_ERR = addErr.textContent, addWa = $("paAddWa");
  const addLead = $("paAddLead"), LEAD = addLead.textContent;
  addIn.addEventListener("input", () => { const v = addIn.value.toUpperCase().replace(/\s+/g, ""); if (addIn.value !== v) addIn.value = v; addErr.textContent = ADD_ERR; });
  const addFail = (m, wa) => {
    addErr.textContent = m; addIn.closest(".field").classList.add("invalid"); addIn.setAttribute("aria-invalid", "true"); sfx("error");
    if (wa) { addWa.href = "https://wa.me/" + XA.WA + "?text=" + encodeURIComponent(wa); addWa.hidden = false; }
  };
  $("paAdd").addEventListener("click", () => {
    addWa.hidden = true; addLead.textContent = LEAD;
    addErr.textContent = ADD_ERR; addIn.closest(".field").classList.remove("invalid"); addF.reset();
    XA.openModal("paAddModal");
  });
  let adding = false;
  XA.form(addF, { kid: v => /^MFM-?\d+$/i.test(v.trim()) }, async f => {
    if (adding || !DB) return; adding = true; addWa.hidden = true;
    const btn = addF.querySelector('button[type="submit"]'); btn.disabled = true;
    const id = f.kid.trim().toUpperCase().replace(/^(MFM-?)?/, "MFM-");
    const { data: r, error } = await DB.rpc("add_my_child", { p_login_id: id });
    btn.disabled = false; adding = false;
    if (error || !r) return addFail("Couldn't add the child. Check your internet and try again.");
    if (!r.ok) {
      const me = (await DB.auth.getUser()).data.user, pid = me && me.user_metadata && me.user_metadata.login_id || "";
      const ask = `Assalam o Alaikum! I'm a parent${pid ? " (" + pid + ")" : ""}. Please add my child ${id} to my parent login.`;
      if (r.reason === "already") return addFail(`${r.name || id} is already on your parent login.`);
      return addFail(r.reason === "no_match" ? `${id} isn't registered with this parent number. Sir Fazil's team can link them for you.`
        : r.reason === "slow_down" ? "Too many tries. Please wait an hour, or ask Sir Fazil's team." : r.reason === "format" ? ADD_ERR : "This login can't add a child.", r.reason === "format" ? "" : ask);
    }
    await loadKids(); const nk = KIDS[r.login_id] ? r.login_id : state.cur; state.cur = nk; save(state); renderKids(); pick(nk, true);
    XA.closeModal(addM); sfx("success");
  });

  main.addEventListener("change", e => {
    const sel = e.target.closest("[data-rep]"); if (!sel || !state) return;
    KIDS[state.cur].repI = +sel.value; tab = "reports"; pick(state.cur, true);
    const r = $("report"); if (r) r.scrollIntoView({ block: "start" });
  });
  main.addEventListener("click", e => {
    const b = e.target.closest("[data-remove]"); if (!b) return;
    const c = b.dataset.remove, k = KIDS[c];
    if (!b.classList.contains("confirm")) { b.classList.add("confirm"); b.textContent = `Tap again to remove ${first(k)}`; sfx("pop"); setTimeout(() => { if (b.isConnected) { b.classList.remove("confirm"); b.textContent = `Remove ${first(k)} from this phone`; } }, 3500); return; }
    state.codes = state.codes.filter(x => x !== c);
    if (!state.codes.length) { state = null; save(null); show(); scrollTo(0, 0); sfx("close"); return; }
    state.cur = state.codes[0]; save(state); renderKids(); pick(state.cur); sfx("close");
  });

  const so = $("paOut"), soB = so.querySelector("b"), soS = so.querySelector("small"); let soT = 0;
  so.addEventListener("click", async () => {
    if (!so.classList.contains("confirm")) { so.classList.add("confirm"); soB.textContent = "Tap again"; soS.textContent = "to sign out"; sfx("pop"); clearTimeout(soT); soT = setTimeout(() => { so.classList.remove("confirm"); soB.textContent = "Sign out"; soS.textContent = "On this phone"; }, 3500); return; }
    clearTimeout(soT); so.classList.remove("confirm"); soB.textContent = "Sign out"; soS.textContent = "On this phone";
    const wasReal = state && state.real;
    state = null; save(null); try { localStorage.removeItem("xa-parent-kids"); } catch (e) {}
    show(); scrollTo(0, 0); sfx("close");
    if (wasReal) { if (window.XA_NOTIFY) await XA_NOTIFY.stop(); if (DB) { try { await DB.auth.signOut({ scope: "local" }); } catch (e) {} } }
  });
  addEventListener("resize", () => { if (state && !dash.hidden) { clearTimeout(main._rz); main._rz = setTimeout(() => pick(state.cur, true), 200); } });

  /* opening the page: the parent stays signed in; the saved copy paints at once, then fresh data replaces it */
  /* PREVIEW ONLY (branch preview-parent-demo, never merged): ?demo opens the dashboard with two sample children, no database */
  if (/[?&]demo\b/.test(location.search)) {
    const DEMO = [{"ok": true, "id": "S-1041", "name": "Ayesha Khan", "syllabus": "2058", "campus": "TP Core (Jauhar)", "session": "May/June 2027", "results": [{"mode": "test", "status": "approved", "paper": "Paper 1 test", "at": "2026-10-21", "marks50": 31, "task": "p1full", "marks": 31, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Paper 2 test", "at": "2026-11-02", "marks50": 34, "task": "p1full", "marks": 34, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Mock 1", "at": "2026-11-14", "marks50": 36, "task": "p1full", "marks": 36, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Paper 1 test", "at": "2026-11-26", "marks50": 38, "task": "p1full", "marks": 38, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Paper 2 test", "at": "2026-12-08", "marks50": 41, "task": "p1full", "marks": 41, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}], "positions": [14, 11, 9, 7, 5], "campus_position": 3, "avg": 72, "attendance": [{"d": "2026-12-19", "s": "present"}, {"d": "2026-12-17", "s": "present"}, {"d": "2026-12-15", "s": "present"}, {"d": "2026-12-13", "s": "present"}, {"d": "2026-12-11", "s": "present"}, {"d": "2026-12-09", "s": "present"}, {"d": "2026-12-07", "s": "present"}, {"d": "2026-12-05", "s": "present"}, {"d": "2026-12-03", "s": "present"}, {"d": "2026-12-01", "s": "present"}, {"d": "2026-11-29", "s": "present"}, {"d": "2026-11-27", "s": "present"}, {"d": "2026-11-25", "s": "present"}, {"d": "2026-11-23", "s": "present"}, {"d": "2026-11-21", "s": "present"}, {"d": "2026-11-19", "s": "present"}, {"d": "2026-11-17", "s": "present"}, {"d": "2026-11-15", "s": "present"}, {"d": "2026-11-13", "s": "present"}, {"d": "2026-11-11", "s": "present"}], "alerts": [], "joined": "2026-06-03", "announcements": [{"title": "Mock 2 on Saturday", "body": "Paper 1, 90 minutes, bring your own paper."}], "sid": "s0", "reports": [], "activity": null, "assignments": [], "fee": null, "live": null}, {"ok": true, "id": "S-1187", "name": "Hamza Khan", "syllabus": "0493", "campus": "Online \u00b7 Live", "session": "May/June 2027", "results": [{"mode": "test", "status": "approved", "paper": "Paper 1 test", "at": "2026-10-21", "marks50": 28, "task": "p1full", "marks": 28, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Paper 2 test", "at": "2026-11-02", "marks50": 31, "task": "p1full", "marks": 31, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Mock 1", "at": "2026-11-14", "marks50": 33, "task": "p1full", "marks": 33, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Paper 1 test", "at": "2026-11-26", "marks50": 35, "task": "p1full", "marks": 35, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}, {"mode": "test", "status": "approved", "paper": "Paper 2 test", "at": "2026-12-08", "marks50": 38, "task": "p1full", "marks": 38, "max": 50, "comment": "Good order in part (a). In part (b) give one reason, explain it, and finish with an example from today."}], "positions": [14, 11, 9, 7], "campus_position": 4, "avg": 66, "attendance": [{"d": "2026-12-19", "s": "present"}, {"d": "2026-12-17", "s": "present"}, {"d": "2026-12-15", "s": "present"}, {"d": "2026-12-13", "s": "present"}, {"d": "2026-12-11", "s": "present"}, {"d": "2026-12-09", "s": "present"}, {"d": "2026-12-07", "s": "present"}, {"d": "2026-12-05", "s": "present"}, {"d": "2026-12-03", "s": "present"}, {"d": "2026-12-01", "s": "present"}, {"d": "2026-11-29", "s": "present"}, {"d": "2026-11-27", "s": "present"}, {"d": "2026-11-25", "s": "present"}, {"d": "2026-11-23", "s": "present"}, {"d": "2026-11-21", "s": "present"}, {"d": "2026-11-19", "s": "present"}, {"d": "2026-11-17", "s": "present"}, {"d": "2026-11-15", "s": "present"}, {"d": "2026-11-13", "s": "present"}, {"d": "2026-11-11", "s": "present"}], "alerts": [], "joined": "2026-06-03", "announcements": [{"title": "Mock 2 on Saturday", "body": "Paper 1, 90 minutes, bring your own paper."}], "sid": "s1", "reports": [], "activity": null, "assignments": [], "fee": null, "live": null}];
    DEMO.forEach((p, i) => { KIDS[p.id] = kidFrom(p, i); });
    state = { real: true, demo: true, codes: DEMO.map(p => p.id), cur: DEMO[0].id };
    renderKids(); pick(state.cur, true); show();
    return;
  }
  (async function boot() {
    if (state && !state.real) { state = null; save(null); }   /* an old preview session from before launch */
    let ses = null; if (DB) { try { ses = (await DB.auth.getSession()).data.session; } catch (e) {} }
    if (!ses) { state = null; save(null); return show(); }
    show();
    const { data: me, error } = await DB.rpc("touch_session");
    if (error) return;                                     /* offline: keep showing the saved copy */
    if (!me || !me.ok || me.role !== "parent" || me.status !== "active") { state = null; save(null); await DB.auth.signOut({ scope: "local" }); return show(); }
    if (await loadKids()) { const cur = state.cur; renderKids(); pick(cur, true); show();
      const h = location.hash.slice(1), to = h === "report" ? "reports" : h === "attendance" || h === "activity" ? "attendance" : ["live", "assignments", "marks", "messages"].includes(h) ? h : "";
      if (to) requestAnimationFrame(() => { setTab(to); const r = $(h); if (r) r.scrollIntoView({ block: "start" }); }); }
    window.XA_NOTIFY && XA_NOTIFY.start(DB);
  })();
  if (DB) DB.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT" && state && state.real) { state = null; save(null); show(); } });
})();
