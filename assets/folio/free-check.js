/* Mohammad Fazil Maniya · the free answer check (home page #free-check and /paper-checker #free-check)
   Moved out of home-shop.js in Dec 2026 so both pages share one copy. Answers are handwritten only:
   photos or a PDF (typed answers were removed). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DB_URL = 'https://xgrqzlfmnkdosbaahkvn.supabase.co', DB_KEY = 'sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX';
const rpc = (fn, body) => fetch(DB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: DB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(r => r.json().catch(() => null)).catch(() => null);
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const sfx = n => { try { window.XA && XA.sfx && XA.sfx[n] && XA.sfx[n](); } catch (e) {} };
const toast = (t, ms) => { let el = $('.hs-toast'); if (!el) { el = document.createElement('div'); el.className = 'hs-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms || 2600); };
const ARR = '<svg class="arr" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const V = {
  /* Pakistani mobile (03xx xxxxxxx, +92 3xx…, 0092…) or an international number with + and a country code */
  phone(v) {
    let s = String(v || '').trim().replace(/[\s\-().]/g, '');
    if (!s) return { ok: false, why: 'empty' };
    if (/^00/.test(s)) s = '+' + s.slice(2);
    if (!/^\+?\d+$/.test(s)) return { ok: false, why: 'chars' };
    let pk = null;
    if (/^\+92/.test(s)) pk = s.slice(3);
    else if (/^92\d{10}$/.test(s)) pk = s.slice(2);
    else if (/^0\d+$/.test(s)) pk = s.slice(1);
    else if (/^3\d{9}$/.test(s)) pk = s;
    if (pk != null) {
      if (!/^3[0-6]\d{8}$/.test(pk)) return { ok: false, why: 'pk' };
      if (/^3(\d)\1{8}$/.test(pk) || /^3\d(\d)\1{7}$/.test(pk)) return { ok: false, why: 'fake' };
      return { ok: true, e164: '+92' + pk, show: '0' + pk.slice(0, 3) + ' ' + pk.slice(3), key: pk };
    }
    if (/^\+[1-9]\d{7,14}$/.test(s)) { if (/^\+\d(\d)\1{6,}$/.test(s)) return { ok: false, why: 'fake' }; return { ok: true, e164: s, show: s, key: s }; }
    return { ok: false, why: s.startsWith('+') ? 'intl' : 'pk' };
  },
  phoneMsg(r, label) {
    return { empty: `Add your ${label}.`, chars: `Your ${label} can only have digits, spaces and a + at the start.`, pk: `Your ${label} isn't a valid Pakistani mobile. Write it as 03xx xxxxxxx (11 digits).`, intl: `Your ${label} needs a + and the country code, then the number (8 to 15 digits).`, fake: `Your ${label} doesn't look real. Check the digits.` }[r.why] || `Check your ${label}.`;
  },
  email: v => /^[^\s@]{1,64}@[^\s@]+\.[a-z]{2,}$/i.test(String(v || '').trim()) && String(v).trim().length <= 120,
  name: v => { const s = String(v || '').trim(); return s.length >= 2 && s.length <= 60 && /^[\p{L}][\p{L}\p{M} .'\-]*$/u.test(s) && (s.match(/\p{L}/gu) || []).length >= 2; }
};
const bad = (el, on) => { el.setAttribute('aria-invalid', String(!!on)); el.closest('.field') && el.closest('.field').classList.toggle('is-bad', !!on); };

/* ---------- free answer check: a few free checks per student (Sir sets how many) ----------
   Photos go to Sir's private storage (papers/free/<this device>/…); the database counts the checks by number,
   email and device. Instant = through our trained AI, back in about 30 minutes. Team = an experienced team,
   within 24 hours. "See your checked answer" opens the result full screen with the phone + email used. Coming
   back on the same phone shows "Your paper is checked" without signing in. */
(() => {
  const card = $('#fcCard'); if (!card) return;
  const form = $('#fcForm');
  const DEV = (() => { let d = store.get('mfm-fc-dev', null); if (!/^[0-9a-f]{32}$/.test(d || '')) { const m = document.cookie.match(/(?:^|; )mfm_fcd=([0-9a-f]{32})/); d = m ? m[1] : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); }
    store.set('mfm-fc-dev', d); try { document.cookie = `mfm_fcd=${d}; max-age=315360000; path=/; SameSite=Lax; Secure`; } catch (e) {} return d; })();
  let LIMIT = 5, USED = 0;
  const setCounts = () => { $$('[data-fc-n]').forEach(x => { x.textContent = LIMIT; }); $$('[data-fc-left]').forEach(x => { x.textContent = Math.max(0, LIMIT - USED); }); };
  function locked() {
    form.hidden = true; $('.fc-tabs', card).hidden = true;
    const d = $('#fcDone'); d.hidden = false; d.classList.add('fc-locked');
    d.innerHTML = `<span class="fc-tick fc-tick--lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>
      <h3 class="h3">Your ${LIMIT} free checks are used</h3>
      <p>Keep checking in the <b>MFM portal</b>. Sign in with your student ID, or register with Sir Fazil first: campus students get 20 checks a month, and recorded lectures come with 10 checks per section.</p>
      <div class="hero-cta" style="margin-top:18px"><a class="btn btn--gold" href="/portal">Go to the MFM portal ${ARR}</a><a class="btn btn--line" href="#register">Register</a><button class="link" type="button" data-fc-look>See your checked answers</button></div>`;
  }
  /* photo pickers */
  const UP = {};
  $$('.fc-up', form).forEach(box => {
    const key = box.dataset.up, max = +box.dataset.max, list = UP[key] = [];
    const drop = $('.fq-drop', box), th = $('.fq-thumbs', box);
    const pagesIn = () => list.reduce((a, p) => a + (p.n || 1), 0);
    const draw = () => { th.innerHTML = list.map((p, k) => `<span class="fq-th${p.pdf ? ' fq-th--pdf' : ''}">${p.pdf ? `<b>PDF</b><small>${p.n > 1 ? p.n + ' pages' : '1 page'}</small>` : `<img src="${p.url}" alt="${key === 'q' ? 'Question' : 'Page'} ${k + 1}">`}<i>${k + 1}</i><button type="button" data-del="${k}" aria-label="Remove ${k + 1}">×</button></span>`).join(''); drop.classList.toggle('full', pagesIn() >= max); };
    $('input', box).addEventListener('change', async e => {
      const files = [...e.target.files]; e.target.value = '';
      for (const f of files) {
        const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
        if (!pdf && !/^image\//.test(f.type)) { toast('Only photos or a PDF'); continue; }
        if (pagesIn() >= max) { toast(`Up to ${max} pages here`); break; }
        if (pdf) {
          if (f.size > 9.5e6) { toast('That PDF is over 9 MB. Save it smaller, or send photos'); continue; }
          const n = await pdfPages(f) || 1;
          if (pagesIn() + n > max) { toast(`That PDF has ${n} pages. Up to ${max} pages here`); continue; }
          list.push({ blob: f, url: '', pdf: true, n }); continue;
        }
        if (f.size > 25e6) { toast('That photo is too large'); continue; }
        try { list.push(await shrink(f)); } catch (x) { toast('That photo could not be read'); }
      }
      draw();
    });
    th.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (!d) return; const k = +d.dataset.del; if (list[k].url) URL.revokeObjectURL(list[k].url); list.splice(k, 1); draw(); });
  });
  $$('[data-alt]', form).forEach(b => b.addEventListener('click', () => { const f = $(`[data-altf="${b.dataset.alt}"]`, form); f.hidden = !f.hidden; b.textContent = f.hidden ? (b.dataset.alt === 'q' ? 'or type the question instead' : 'or type your answer instead') : 'hide the typing box'; if (!f.hidden) $('textarea', f).focus(); }));
  async function pdfPages(file) {   /* page count from the file itself; 0 when it can't tell (compressed) */
    try { const b = new Uint8Array(await file.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      const m = s.match(/\/Type\s*\/Page(?![a-z])/g); return m ? m.length : 0; } catch (e) { return 0; }
  }
  function shrink(file) {
    return new Promise((ok, no) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok({ blob: b, url: URL.createObjectURL(b) }) : no(), 'image/jpeg', .82); };
      img.onerror = () => { URL.revokeObjectURL(u); no(); }; img.src = u;
    });
  }
  const qT = () => $('#fcQText').value.trim(), aT = () => (($('#fcAText') || {}).value || '').trim(), words = s => s ? s.split(/\s+/).length : 0;
  const err = (n, m) => { $('#fcErr' + n).textContent = m || ''; if (m) sfx('err'); return !m; };
  const check1 = () => err(1, UP.q.length || qT().length >= 12 ? '' : 'Add a photo of the question, or type it out.');
  const check2 = () => err(2, UP.a.length ? '' : 'Add photos or a PDF of your handwritten answer.');
  const F = { name: $('#fcName'), email: $('#fcEmail'), ph1: $('#fcPh1'), ph2: $('#fcPh2'), exam: $('#fcExam'), sess: $('#fcSess'), ok: $('#fcOk') };
  let P1 = null, P2 = null;
  function check3() {
    P1 = V.phone(F.ph1.value); P2 = V.phone(F.ph2.value);
    const same = P1.ok && P2.ok && P1.key === P2.key;
    const list = [[F.name, V.name(F.name.value), 'Add your name (letters only, 2 to 60).'], [F.email, V.email(F.email.value), 'Enter a valid email address, like you@example.com.'], [F.ph1, P1.ok, V.phoneMsg(P1, 'phone number')], [F.ph2, P2.ok && !same, same ? 'The second phone number must be different from the first.' : V.phoneMsg(P2, 'second phone number')], [F.exam, !!F.exam.value, 'Choose your exam.'], [F.sess, !!F.sess.value, 'Choose your exam session.']];
    let first = null; list.forEach(([i, ok, m]) => { bad(i, !ok); if (!ok && !first) first = [i, m]; });
    if (!first && !F.ok.checked) first = [F.ok, 'Tick the box so the team can send you your marks.'];
    err(3, first ? first[1] : ''); if (first) first[0].focus(); return !first;
  }
  [F.ph1, F.ph2].forEach(i => i.addEventListener('blur', () => { if (!i.value.trim()) return; const r = V.phone(i.value); bad(i, !r.ok); if (r.ok) i.value = r.show; }));
  F.email.addEventListener('blur', () => { if (F.email.value.trim()) bad(F.email, !V.email(F.email.value)); });
  const CHECK = { 1: check1, 2: check2, 3: check3 };
  function step(s) {
    $$('.fc-step', form).forEach(x => { x.hidden = x.dataset.step !== String(s); });
    $$('.fc-tabs li', card).forEach(li => { li.classList.toggle('on', li.dataset.s === String(s)); li.classList.toggle('done', +li.dataset.s < s); });
    if (s === 4) review();
    const top = card.getBoundingClientRect().top; if (top < 0 || top > innerHeight * .6) card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  form.addEventListener('click', e => { const b = e.target.closest('[data-next]'); if (!b) return; const s = +b.dataset.next, cur = +$('.fc-step:not([hidden])', form).dataset.step; if (s > cur && CHECK[cur] && !CHECK[cur]()) return; step(s); });
  const pics = (list, label) => list.length ? `<span class="fr-pics">${list.map((p, k) => p.pdf ? `<span class="fr-pdf">PDF<small>${p.n || 1} p</small></span>` : `<img src="${p.url}" alt="${label} ${k + 1}">`).join('')}</span>` : '';
  function review() {
    $('#fcReview').innerHTML = `<p class="lbl">Check before you send</p>
      <div class="fr-row"><b>Question</b>${pics(UP.q, 'Question')}${qT() ? `<p>${esc(qT())}</p>` : ''}</div>
      <div class="fr-row"><b>Answer</b>${pics(UP.a, 'Page')}${aT() ? `<p>${esc(aT().slice(0, 220))}${aT().length > 220 ? '…' : ''}</p>` : ''}<small>${(n => `${n} page${n > 1 ? 's' : ''}`)(UP.a.reduce((a, p) => a + (p.n || 1), 0))}</small></div>
      <dl class="fr-who"><div><dt>Name</dt><dd>${esc(F.name.value.trim())}</dd></div><div><dt>Email</dt><dd>${esc(F.email.value.trim())}</dd></div><div><dt>Phones</dt><dd>${esc(P1.show)} · ${esc(P2.show)}</dd></div><div><dt>Exam</dt><dd>${esc(F.exam.value)} · ${esc(F.sess.value)}</dd></div></dl>`;
  }
  const MODE = () => (($('input[name="fcMode"]:checked', form) || {}).value === 'team' ? 'team' : 'instant');
  const upload = async (blob, i, pdf) => {
    const path = `free/${DEV}/${crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16))}.${pdf ? 'pdf' : 'jpg'}`;
    const r = await fetch(`${DB_URL}/storage/v1/object/papers/${path}`, { method: 'POST', headers: { apikey: DB_KEY, Authorization: 'Bearer ' + DB_KEY, 'Content-Type': pdf ? 'application/pdf' : 'image/jpeg', 'x-upsert': 'false' }, body: blob });
    if (!r.ok) throw new Error('upload ' + i);
    return path;
  };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if ($('#fcWeb').value) return;
    if (!check1()) return step(1); if (!check2()) return step(2); if (!check3()) return step(3);
    const btn = $('#fcSend'); btn.dataset.state = 'loading'; err(4, '');
    let images = [];
    try { for (const [k, p] of [...UP.q, ...UP.a].entries()) images.push(await upload(p.blob, k, p.pdf)); }
    catch (x) { btn.removeAttribute('data-state'); return err(4, 'Your photos couldn’t be uploaded. Check your internet and try again.'); }
    const mode = MODE();
    const res = await rpc('free_check_submit', { p: { name: F.name.value.trim(), email: F.email.value.trim(), phone: P1.e164, phone2: P2.e164, exam: F.exam.value, session: F.sess.value,
      mode, device: DEV, images, question_photos: UP.q.length, question: qT(), answer: aT() } });
    btn.removeAttribute('data-state');
    if (!res || !res.ok) {
      const why = { used: `This number or email has used all ${res && res.limit || LIMIT} free checks. Register to keep sending papers.`, too_many: 'Too many checks from this network in the last hour. Try again later.',
        same_phone: 'The second number must be different.', phone: 'Check both phone numbers.', email: 'Check your email address.', name: 'Check your name.',
        question: 'Add the question (a photo, or type it).', answer: 'Add photos or a PDF of your handwritten answer.', photo: 'Your photos couldn’t be matched. Please try again.' }[res && res.reason];
      if (res && res.reason === 'used') { USED = LIMIT; setCounts(); }
      return err(4, why || 'We couldn’t send it just now. Check your internet and try again.');
    }
    USED = (res.limit || LIMIT) - res.left; LIMIT = res.limit || LIMIT; setCounts();
    const mine = store.get('mfm-fc-mine', []) || [];
    mine.unshift({ id: res.id, ref: res.ref, at: Date.now(), mode, email: F.email.value.trim(), phone: P1.show }); store.set('mfm-fc-mine', mine.slice(0, 20));
    form.hidden = true; $('.fc-tabs', card).hidden = true;
    const d = $('#fcDone'); d.hidden = false;
    d.innerHTML = `<span class="fc-tick">✓</span><h3 class="h3">Sent for checking <small>${esc(res.ref)}</small></h3>
      <p>Thank you, ${esc(F.name.value.trim().split(' ')[0])}. ${mode === 'instant' ? 'It’s being checked through our trained AI and is usually back in about 30 minutes.' : 'An experienced team checks it within 24 hours.'}
      Come back to this page on this phone and it shows your result, or tap <b>See your checked answer</b> from any phone with your number and email.</p>
      <p class="fine">${res.left > 0 ? `${res.left} of ${res.limit} free checks left. After that, checking carries on in the MFM portal.` : 'That was your last free check. From here, checking carries on in the MFM portal.'}</p>
      <div class="hero-cta" style="margin-top:18px"><button class="btn btn--gold" type="button" data-fc-look>See your checked answer ${ARR}</button>${'Notification' in window && Notification.permission === 'default' ? `<button class="btn btn--line" type="button" id="fcNotify">Tell me when it’s checked</button>` : ''}${res.left > 0 ? `<button class="link" type="button" id="fcAgain">Send another answer</button>` : ''}</div>`;
    const nb = $('#fcNotify'); if (nb) nb.addEventListener('click', async () => { try { const p = await Notification.requestPermission(); nb.textContent = p === 'granted' ? 'We’ll tell you on this phone' : 'Notifications are off'; nb.disabled = true; } catch (x) {} });
    const ag = $('#fcAgain'); if (ag) ag.addEventListener('click', () => { d.hidden = true; form.hidden = false; $('.fc-tabs', card).hidden = false; form.reset && form.reset(); Object.values(UP).forEach(l => l.splice(0)); $$('.fq-thumbs', form).forEach(t => { t.innerHTML = ''; }); step(1); });
    sfx('chime'); d.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    watch();
  });

  /* ---------- the result, full screen ---------- */
  let look = null;
  function lookEl() {
    if (look) return look;
    look = document.createElement('div'); look.id = 'fcLook'; look.className = 'fcl'; look.setAttribute('role', 'dialog'); look.setAttribute('aria-modal', 'true'); look.setAttribute('aria-labelledby', 'fclT'); look.hidden = true;
    look.innerHTML = `<div class="fcl-in"><div class="fcl-h"><div><p class="lbl">Free answer check</p><h2 class="h3" id="fclT">Your checked answer</h2></div><button class="hc-x" type="button" data-fcl-x aria-label="Close">×</button></div><div class="fcl-b" id="fclB"></div></div>`;
    document.body.appendChild(look);
    look.addEventListener('click', e => { if (e.target.closest('[data-fcl-x]')) closeLook(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && look.classList.contains('open')) closeLook(); });
    return look;
  }
  function openLook(rows) {
    lookEl(); look.hidden = false; requestAnimationFrame(() => look.classList.add('open')); document.documentElement.classList.add('hc-lock');
    rows ? showRows(rows) : askDetails();
  }
  function closeLook() { if (!look) return; look.classList.remove('open'); document.documentElement.classList.remove('hc-lock'); setTimeout(() => { if (!look.classList.contains('open')) look.hidden = true; }, 300); }
  function askDetails(msg) {
    const last = (store.get('mfm-fc-mine', []) || [])[0] || {};
    $('#fclB', look).innerHTML = `<form class="fcl-f" id="fclF" novalidate><p>Enter the WhatsApp number and email you sent your answer with.</p>
      <label class="field"><span>WhatsApp number</span><input class="input" id="fclPh" type="tel" inputmode="tel" value="${esc(last.phone || '')}" placeholder="03xx xxxxxxx"></label>
      <label class="field"><span>Email</span><input class="input" id="fclEm" type="email" inputmode="email" value="${esc(last.email || '')}" placeholder="you@gmail.com"></label>
      <p class="fc-err" id="fclErr" role="alert">${msg || ''}</p><button class="btn btn--gold" type="submit" id="fclGo">Show my answers ${ARR}</button></form>`;
    $('#fclF', look).addEventListener('submit', async e => {
      e.preventDefault(); const ph = V.phone($('#fclPh', look).value), em = $('#fclEm', look).value.trim();
      if (!ph.ok || !V.email(em)) { $('#fclErr', look).textContent = 'Check the number and email.'; return; }
      const b = $('#fclGo', look); b.dataset.state = 'loading';
      const r = await rpc('free_check_lookup', { p: { phone: ph.e164, email: em } }); b.removeAttribute('data-state');
      if (!r || !r.ok) { $('#fclErr', look).textContent = r && r.reason === 'too_many' ? 'Too many tries. Please wait a little.' : 'We couldn’t look it up just now. Try again.'; return; }
      if (!r.checks.length) { $('#fclErr', look).textContent = 'No answers found for this number and email. Use the ones you sent it with.'; return; }
      showRows(r.checks);
    });
  }
  const when = t => { try { return new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  function showRows(rows) {
    $('#fclB', look).innerHTML = rows.map(c => c.state === 'checked' ? `<article class="fcl-r">
        <header><span class="fcl-ref">${esc(c.ref)} · ${when(c.at)}</span><b class="fcl-m">${c.marks != null ? `${esc(String(c.marks))}<small>/${esc(String(c.max || ''))}</small>` : '✓'}</b>${c.band ? `<span class="fcl-band">${esc(c.band)}</span>` : ''}</header>
        ${c.question ? `<p class="fcl-q">${esc(c.question.split('\n(The question is in')[0])}</p>` : ''}
        ${c.summary ? `<p class="fcl-s">${esc(c.summary)}</p>` : ''}
        ${(c.points || []).length ? `<ul class="fcl-pts">${c.points.map(p => `<li class="${p.kind === 'good' ? 'g' : 'f'}"><b>${esc(p.title || '')}</b>${p.comment ? `<span>${esc(p.comment)}</span>` : ''}${p.quote ? `<q>${esc(p.quote)}</q>` : ''}</li>`).join('')}</ul>` : ''}
        ${(c.next || []).length ? `<div class="fcl-nx"><b>Next time</b><ol>${c.next.map(n => `<li>${esc(n)}</li>`).join('')}</ol></div>` : ''}
        ${c.comment ? `<div class="fcl-c"><b>From Sir Fazil's team</b><p>${esc(c.comment)}</p></div>` : ''}
        ${c.model ? `<details class="fcl-mod"><summary>See a model answer</summary><p>${esc(c.model).replace(/\n/g, '<br>')}</p></details>` : ''}
      </article>` : `<article class="fcl-r fcl-r--wait"><header><span class="fcl-ref">${esc(c.ref)} · ${when(c.at)}</span><b class="fcl-st">${c.state === 'returned' ? 'Sent back' : 'Being checked'}</b></header>
        <p>${c.state === 'returned' ? esc(c.comment || 'The team couldn’t check this one. Please send it again with clearer photos.') : c.mode === 'team' ? 'An experienced team checks it within 24 hours.' : 'Being checked through our trained AI. Usually back in about 30 minutes.'}</p></article>`).join('')
      + `<div class="fcl-cta"><p>Want every answer checked, every week?</p><a class="btn btn--gold" href="#register" data-fcl-x>Join Sir Fazil's class ${ARR}</a></div>`;
    rows.filter(c => c.state === 'checked' && !c.seen).forEach(c => rpc('free_check_seen', { p: { device: DEV, id: c.id } }).catch(() => {}));
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-fc-look]')) { e.preventDefault(); openLook(window.__fcRows && window.__fcRows.length ? window.__fcRows : null); } });

  /* ---------- this phone: counts, "your paper is checked", and a notification ---------- */
  let timer = 0;
  async function watch() {
    const r = await rpc('free_check_status', { p: { device: DEV } }).catch(() => null);
    if (!r || !r.ok) return;
    LIMIT = r.limit; USED = r.used; setCounts();
    window.__fcRows = r.checks;
    if (USED >= LIMIT && !form.hidden && !$('#fcDone').innerHTML) locked();
    const fresh = r.checks.filter(c => c.state === 'checked' && !c.seen);
    if (fresh.length) banner(fresh);
    clearTimeout(timer);
    if (r.checks.some(c => c.state === 'checking')) timer = setTimeout(watch, 90_000);
  }
  function banner(fresh) {
    let b = $('#fcBan');
    if (!b) { b = document.createElement('div'); b.id = 'fcBan'; b.className = 'fcb'; document.body.appendChild(b); }
    const c = fresh[0], pct = c.marks != null && c.max ? Math.max(0, Math.min(100, Math.round(c.marks / c.max * 100))) : 100;
    b.setAttribute('role', 'status');
    b.innerHTML = `<span class="fcb-ring" style="--p:${pct}"><span>${c.marks != null ? `<b>${esc(String(c.marks))}</b><i>/${esc(String(c.max || ''))}</i>` : '<b>✓</b>'}</span></span>
      <div class="fcb-t"><small><i class="fcb-dot"></i>Your paper is checked</small><b>${c.band ? esc(c.band) + ' · ' : ''}${c.mode === 'team' ? 'Checked by the team' : 'Instant check'}</b><span>${esc(c.ref)}${fresh.length > 1 ? ` and ${fresh.length - 1} more` : ''} · marks, comments and a model answer</span></div>
      <button class="fcb-go" type="button" data-fc-look>See result</button><button class="fcb-x" type="button" aria-label="Hide">×</button>`;
    b.classList.add('on');
    $('.fcb-x', b).addEventListener('click', () => b.classList.remove('on'));
    b.addEventListener('click', e => { if (e.target.closest('[data-fc-look]')) b.classList.remove('on'); });
    const key = 'mfm-fc-told', told = store.get(key, []) || [];
    const news = fresh.filter(c => !told.includes(c.id));
    if (news.length && 'Notification' in window && Notification.permission === 'granted') {
      try { const n = new Notification('Your paper is checked', { body: `${news[0].ref}: tap to see your marks and comments.`, icon: '/apple-touch-icon.png', tag: 'mfm-fc' }); n.onclick = () => { focus(); openLook(window.__fcRows); }; } catch (x) {}
    }
    store.set(key, [...told, ...news.map(c => c.id)].slice(-50));
  }
  rpc('free_check_config', {}).then(c => { if (c && c.limit != null) { LIMIT = c.limit; setCounts(); } }).catch(() => {});
  watch();
})();

})();
