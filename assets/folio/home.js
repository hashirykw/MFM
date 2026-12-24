/* Mohammad Fazil Maniya · home page behaviour (the shell lives in shell.js) */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const D = window.MFM || {};
const WA = '923332488819';
const waLink = (m = 'Assalam o Alaikum Sir Fazil! I want to know more about your Islamiyat classes.') => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const go = sel => { const el = typeof sel === 'string' ? $(sel) : sel; if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); };

/* ---------- segmented controls ---------- */
function seg(el, cb) {
  if (!el) return;
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', el).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    cb && cb(b.dataset.v, b);
  });
}
const segVal = el => { const b = $('button[aria-pressed="true"]', el); return b ? b.dataset.v : ''; };

/* ---------- syllabus sections ribbon (scroll-linked speed) ---------- */
(() => {
  const m = $('#marquee'); if (!m) return;
  /* the syllabus sections, Paper 1 then Paper 2 */
  const items = [['1.1', '15 Passages of the Holy Qur’an'], ['1.2', 'History & Importance of the Qur’an'], ['1.3', 'The Life of the Holy Prophet ﷺ'], ['1.4', 'The First Islamic Community'], ['2.1', '20 Hadiths of the Holy Prophet ﷺ'], ['2.2', 'History & Importance of Hadith'], ['2.3', 'The 4 Rightly Guided Caliphs'], ['2.4', 'Articles of Faith, Jihad & Pillars of Islam']];
  const one = items.map(([y, t]) => `<span><em>${y}</em>${esc(t)}<svg viewBox="0 0 24 24"><use href="#i-star"/></svg></span>`).join('');
  m.innerHTML = one + one;
  if (reduced) return;
  let x = 0, w = 0, boost = 0, last = scrollY, vis = true;
  const measure = () => { w = m.scrollWidth / 2; }; measure(); addEventListener('resize', measure);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(m);
  addEventListener('scroll', () => { boost = Math.min(8, Math.abs(scrollY - last) * .25); last = scrollY; }, { passive: true });
  const loop = () => { if (vis) { x -= .6 + boost; boost *= .92; if (-x >= w) x += w; m.style.transform = `translate3d(${x}px,0,0)`; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();

/* ---------- lightbox ---------- */
const Lbx = (() => {
  const el = $('#lbx'), img = $('#lbxImg'), cap = $('#lbxC'); let list = [], i = 0, last = null;
  const tx = $('#lbxT'), esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let dots = el.querySelector('.lbx-dots'); if (!dots) { dots = document.createElement('div'); dots.className = 'lbx-dots'; dots.setAttribute('aria-hidden', 'true'); el.appendChild(dots); }
  const show = () => { const it = list[i]; img.src = it.src; img.alt = it.alt; cap.textContent = `${i + 1} / ${list.length}`;
    dots.innerHTML = list.length > 1 ? list.map((_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join('') : '';
    if (tx) tx.innerHTML = `<b>${esc(it.alt)}</b>${it.hand ? `<i>${esc(it.hand)}</i>` : ''}${it.text ? `<p>${esc(it.text)}</p>` : ''}`; };
  const open = (l, k) => { list = l; i = k; last = document.activeElement; show(); el.classList.add('open'); $('#lbxX').focus({ preventScroll: true }); };
  const close = () => { el.classList.remove('open'); last && last.focus && last.focus({ preventScroll: true }); };
  const step = d => { i = (i + d + list.length) % list.length; show(); el.classList.remove('sw-n', 'sw-p'); void el.offsetWidth; el.classList.add(d > 0 ? 'sw-n' : 'sw-p'); };
  $('#lbxX').onclick = close; $('#lbxP').onclick = () => step(-1); $('#lbxN').onclick = () => step(1);
  el.addEventListener('click', e => { if (e.target === el) close(); });
  addEventListener('keydown', e => { if (!el.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let sx = 0; el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });
  return { open };
})();

/* ---------- folio ---------- */
(() => {
  const plates = $$('#folio-grid .plate');
  const list = plates.map(p => { const im = $('img', p), hd = $('figcaption span', p), tx = $('p', p); return { src: im.getAttribute('src'), alt: $('figcaption b', p).textContent, hand: hd ? hd.textContent : '', text: tx ? tx.textContent : '' }; });
  plates.forEach((p, k) => p.addEventListener('click', () => Lbx.open(list, k)));
})();

/* ---------- life gallery ---------- */
(() => {
  const g = $('#lifeGrid'); if (!g) return;
  const items = $$('button[data-src]', g).map(b => ({ src: b.dataset.src, alt: $('img', b).alt }));
  g.addEventListener('click', e => { const b = e.target.closest('button[data-src]'); if (b) Lbx.open(items, $$('button[data-src]', g).indexOf(b)); });
})();

/* ---------- era track: scrolling down moves the eras sideways (laptops), native swipe on phones ---------- */
(() => {
  const tr = $('#eraTrack'); if (!tr) return;
  const pin = $('#eraPin'), sticky = $('#eraSticky'), rail = $('.era-rail', tr), fill = $('#eraFill');
  const step = () => ($('.era', tr) || { offsetWidth: 320 }).offsetWidth + 16;
  const mq = matchMedia('(min-width: 861px) and (hover: hover) and (pointer: fine)');
  let pinned = false, max = 0, top0 = 0, x = 0, tx = 0, raf = 0;
  const bar = p => { fill.style.transform = `scaleX(${.12 + .88 * Math.max(0, Math.min(1, p))})`; };
  function layout() {
    pinned = mq.matches && !reduced;
    pin.classList.toggle('on', pinned);
    if (!pinned) { pin.style.height = ''; sticky.style.top = ''; rail.style.transform = ''; tr.scrollLeft = tr.scrollLeft; return; }
    max = Math.max(0, rail.scrollWidth - tr.clientWidth);
    const h = sticky.offsetHeight;
    sticky.style.top = Math.min(0, innerHeight - h) + 'px';
    pin.style.height = (h + max) + 'px';
    top0 = pin.getBoundingClientRect().top + scrollY;
    onScroll();
  }
  function onScroll() {
    if (!pinned) return;
    const p = max ? (scrollY - top0) / max : 0;
    tx = Math.max(0, Math.min(1, p)) * max;
    if (!raf) raf = requestAnimationFrame(paint);
    bar(max ? tx / max : 1);
  }
  function paint() { raf = 0; x += (tx - x) * .22; if (Math.abs(tx - x) < .4) x = tx; rail.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`; if (x !== tx) raf = requestAnimationFrame(paint); }
  const move = dx => { if (pinned) scrollBy({ top: dx, behavior: 'smooth' }); else tr.scrollBy({ left: dx, behavior: reduced ? 'auto' : 'smooth' }); };
  $('#eraPrev').onclick = () => move(-step());
  $('#eraNext').onclick = () => move(step());
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); move(step()); } if (e.key === 'ArrowLeft') { e.preventDefault(); move(-step()); } });
  /* sideways trackpad swipes and drags move the page too, so both directions stay in step */
  tr.addEventListener('wheel', e => { if (!pinned || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); scrollBy(0, e.deltaX); }, { passive: false });
  let down = false, sx = 0, moved = 0, sl = 0;
  tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = tr.scrollLeft; tr.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; moved = Math.abs(d); if (pinned) { scrollBy(0, -(e.movementX || 0)); } else tr.scrollLeft = sl - d; });
  addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('drag'); });
  tr.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  tr.addEventListener('scroll', () => { if (!pinned) { const m = tr.scrollWidth - tr.clientWidth; bar(m > 0 ? tr.scrollLeft / m : 1); } }, { passive: true });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', layout); mq.addEventListener && mq.addEventListener('change', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  addEventListener('load', layout); layout(); bar(0);
})();

/* ---------- checker sample: tap a marked line ---------- */
(() => {
  const L = $('#ckLines'); if (!L) return;
  L.addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    $$('#ckLines li').forEach(x => x.classList.toggle('on', x === li));
    const c = $('#ckCmt'); c.innerHTML = li.dataset.c; c.classList.toggle('bad', li.classList.contains('err'));
  });
})();

/* ---------- portal preview ---------- */
(() => {
  const att = $('#ptAtt'); if (!att) return;
  const pattern = 'pppplpppppapppplppppppplpppp';
  att.innerHTML = [...pattern].map(c => `<i class="${c === 'a' ? 'a' : c === 'l' ? 'l' : ''}" title="${c === 'a' ? 'Absent' : c === 'l' ? 'Late' : 'Present'}"></i>`).join('');
  $('#ptDate').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const role = v => {
    $$('#portal [data-role]').forEach(el => { el.hidden = el.dataset.role !== v; });
    const par = v === 'parent';
    $('#ptName').textContent = par ? 'Parent view · Ayesha Khan' : 'Student view · Ayesha Khan';
    $('#ptSub').textContent = par ? 'Read-only · marks, position, attendance, fees' : 'O Level 2058 · Gulshan campus · May/June 2027';
    $('#ptAv').textContent = 'AK';
    $('#portal .app').classList.toggle('app--parent', par);
    $('#portal .app').classList.toggle('app--student', !par);
    /* the buttons beside the preview follow it: in parent mode they offer the student view and open the parent portal */
    const sw = $('[data-pt-parent]'), op = $('#ptOpen');
    if (sw) { sw.textContent = par ? 'Student view' : 'Parent view'; sw.href = par ? '/portal' : '/parent'; sw.dataset.to = par ? 'student' : 'parent'; }
    if (op) { $('span', op).textContent = par ? 'Open the parent portal' : 'Open the portal'; op.href = par ? '/parent' : '/portal'; }
    $$('#ptRole button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === v)));
  };
  seg($('#ptRole'), role); role('student');
  /* "Parent view" next to the portal button: show the parent version of the preview here, instead of leaving the page */
  const pb = $('[data-pt-parent]');
  if (pb) pb.addEventListener('click', e => {
    e.preventDefault(); role(pb.dataset.to === 'student' ? 'student' : 'parent');
    const app = $('#portal .app'); app.classList.remove('app--flash'); void app.offsetWidth; app.classList.add('app--flash');
    if (app.getBoundingClientRect().top < 80 || app.getBoundingClientRect().bottom > innerHeight) app.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

/* ---------- admission form, in four steps like the enrolment page → Sir Fazil's team (admin panel → Queries); WhatsApp only as an extra ---------- */
(() => {
  const f = $('#joinForm'), out = $('#fMsgOut');
  if (!f) return;
  const DB = 'https://xgrqzlfmnkdosbaahkvn.supabase.co', KEY = 'sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX';
  const F = { name: $('#fName'), phone: $('#fPhone'), pname: $('#fPName'), pphone: $('#fPPhone'), email: $('#fEmail'), session: $('#fSession'), area: $('#fArea'), camp: $('#fCamp'), msg: $('#fMsg'), consent: $('#fConsent'), hp: $('#fWebsite') };
  ['#sMode', '#sCourse', '#fRole'].forEach(id => seg($(id)));
  const pick = id => $(id + ' button[aria-pressed="true"]');
  const MODE = () => ((pick('#sMode') || {}).dataset || {}).v || 'campus';
  $$('[data-course]').forEach(a => a.addEventListener('click', () => { const v = /0493/.test(a.dataset.course) ? '0493' : '2058'; const b = $('#sCourse button[data-v="' + v + '"]'); if (b) b.click(); }));
  Object.values(F).forEach(el => el && el.addEventListener('input', () => { el.removeAttribute('aria-invalid'); out.textContent = ''; }));
  const phone = v => { const d = String(v || '').replace(/\D/g, ''); if (/^0?3\d{9}$/.test(d)) return '+92' + d.replace(/^0/, ''); if (/^923\d{9}$/.test(d)) return '+' + d; return d.length >= 10 && d.length <= 15 ? '+' + d : null; };
  const device = () => { try { const d = localStorage.getItem('xa-device'); return /^d-[0-9a-f]{16,64}$/.test(d || '') ? d : null; } catch (e) { return null; } };
  /* four short steps: class, student, parent, campus. Next checks only the step on screen. */
  const LAST = 4, NAMES = ['Class', 'Student', 'Parent', 'Campus']; let STEP = 1, busy = false;
  const stepOf = el => { const p = el && el.closest('.ef-step'); return p ? +p.dataset.s : 1; };
  /* the phone's Back goes to the step before, not off the page */
  let HS = null; const hist = k => { if (!window.XA || !XA.back) return; HS = HS || XA.back.steps('ef', j => go(j + 1)); HS.at(k); };
  function go(n, quiet) {
    n = Math.max(1, Math.min(LAST, n)); const from = STEP; STEP = n; hist(n - 1);
    $$('#joinForm .ef-step').forEach(p => { const on = +p.dataset.s === n; p.hidden = !on; if (on && from !== n) { p.classList.remove('ef-in', 'ef-back-in'); void p.offsetWidth; p.classList.add(n > from ? 'ef-in' : 'ef-back-in'); } });
    $$('#efSteps li').forEach(li => { const k = +li.dataset.s; li.classList.toggle('is-done', k < n); li.classList.toggle('is-now', k === n); const b = $('button', li); b.disabled = k > n; b.tabIndex = k < n ? 0 : -1; if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('#efSteps').style.setProperty('--at', n - 1);
    $('#efBack').hidden = n === 1; const nx = $('#fSend'); nx.textContent = n < LAST ? 'Next: ' + (n === 3 && MODE() !== 'campus' ? 'Last step' : NAMES[n]) : 'Send my form'; nx.classList.toggle('is-send', n === LAST);
    out.textContent = ''; $('#fNote').hidden = n < LAST;
    if (!quiet) { const top = f.getBoundingClientRect().top; if (top < 70 || top > innerHeight * .5) scrollTo({ top: scrollY + top - 96, behavior: reduced ? 'auto' : 'smooth' }); }
  }
  $$('#efSteps button').forEach(b => b.addEventListener('click', () => { const k = +b.closest('li').dataset.s; if (k < STEP) go(k); }));
  $('#efBack').addEventListener('click', () => go(STEP - 1));
  function mode() {
    const m = MODE(), camp = m === 'campus'; $('#recBox').hidden = m !== 'recorded';
    $$('#joinForm .ef-c1').forEach(x => { x.hidden = m === 'recorded'; });
    $('#efCampRow').hidden = !camp; $('#efL4').textContent = camp ? 'Campus' : 'Finish'; NAMES[3] = camp ? 'Campus' : 'Finish';
    $('#efT4').textContent = camp ? 'Your campus' : 'Last step'; $('#efS4').innerHTML = camp ? 'Tell us where you live and we&rsquo;ll suggest the nearest campus.' : 'Anything Sir Fazil&rsquo;s team should know before they message you?';
    $('#efFoot').hidden = m === 'recorded'; $('#efSteps').hidden = m === 'recorded'; go(STEP, true);
  }
  $('#sMode').addEventListener('click', () => setTimeout(mode, 0));
  let CAMPS = [], SUGGEST = ''; const norm = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  fetch(DB + '/rest/v1/rpc/signup_campuses', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: '{}' }).then(r => r.ok ? r.json() : []).then(list => {
    CAMPS = (Array.isArray(list) ? list : []).filter(c => c && c.name && c.kind !== 'crash' && c.kind !== 'online' && c.kind !== 'direct');
    F.camp.insertAdjacentHTML('beforeend', CAMPS.map(c => '<option>' + esc(c.name) + '</option>').join('')); }).catch(() => { });
  F.area.addEventListener('input', () => { const a = norm(F.area.value), n = $('#fNear'); SUGGEST = '';
    if (a.length < 3) { n.hidden = true; return; } const hit = CAMPS.find(c => c.area && (norm(c.area).includes(a) || a.includes(norm(c.area)))) || CAMPS.find(c => norm(c.name).includes(a));
    SUGGEST = hit ? hit.name : ''; n.hidden = !hit || !!F.camp.value; if (hit) n.textContent = 'Nearest to you: ' + hit.name; });
  mode();
  const bad = (el, t) => { if (stepOf(el) !== STEP) go(stepOf(el), true); el.setAttribute('aria-invalid', 'true'); out.textContent = t; el.focus(); const pane = el.closest('.ef-step'); if (pane) { pane.classList.remove('ef-shake'); void pane.offsetWidth; pane.classList.add('ef-shake'); } return false; };
  f.addEventListener('submit', async e => {
    e.preventDefault(); out.textContent = ''; if (F.hp.value || busy || MODE() === 'recorded') return;
    const p1 = phone(F.phone.value), p2 = phone(F.pphone.value);
    if (STEP >= 2) {
      if (F.name.value.trim().length < 2) return bad(F.name, 'Add the student\'s name so Sir Fazil\'s team knows who\'s joining.');
      if (!p1) return bad(F.phone, 'Add the student\'s WhatsApp number, like 0300 1234567.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(F.email.value.trim())) return bad(F.email, 'Add a real email, like you@gmail.com.');
    }
    if (STEP >= 3) {
      if (!p2) return bad(F.pphone, 'Add a parent\'s WhatsApp number.');
      if (p1.slice(-10) === p2.slice(-10)) return bad(F.pphone, 'The parent\'s number must be different from the student\'s.');
    }
    if (STEP < LAST) return go(STEP + 1);
    if (!F.consent.checked) { out.textContent = 'Tick the box so Sir Fazil\'s team can reply on WhatsApp.'; F.consent.focus(); return; }
    const role = segVal($('#fRole')), name = F.name.value.trim(), m = MODE(), course = pick('#sCourse').textContent, howTxt = pick('#sMode').textContent;
    const camp = m === 'campus' ? (F.camp.value || SUGGEST) : 'Online';
    const txt = `Assalam o Alaikum Sir Fazil! I'd like to join your Islamiyat classes.\n\nName: ${name}\nI am the: ${role}\nWhatsApp: ${F.phone.value.trim()}\nHow: ${howTxt}\nCourse: ${course}\nExam: ${F.session.value}${camp ? `\nCampus: ${camp}` : ''}${F.msg.value.trim() ? `\nNote: ${F.msg.value.trim()}` : ''}`;
    const note = ['ADMISSION (website home page)', 'Wants: ' + howTxt, 'Course: ' + course, 'I am the: ' + role,
      m === 'campus' ? 'Area: ' + (F.area.value.trim() || '-') + '\nCampus: ' + (camp || 'not chosen') + (F.camp.value ? '' : ' (suggested)') : '',
      F.pname.value.trim() ? 'Parent: ' + F.pname.value.trim() : '', F.msg.value.trim() ? 'Message: ' + F.msg.value.trim() : ''].filter(Boolean).join('\n').slice(0, 1000);
    const btn = $('#fSend'); busy = true; btn.disabled = true; btn.dataset.state = 'loading'; const label = btn.textContent; btn.textContent = 'Sending…';
    let r = null;
    try {
      const res = await fetch(DB + '/rest/v1/rpc/submit_query', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p: { kind: 'other', name, phone: p1, parent_phone: p2, email: F.email.value.trim(), syllabus: pick('#sCourse').dataset.v,
          session: F.session.value, campus: camp || '', note, device: device() } }) });
      r = res.ok ? await res.json() : null;
    } catch (x) { r = null; }
    busy = false; btn.disabled = false; btn.removeAttribute('data-state'); btn.textContent = label;
    if (r && !r.ok && /too_many|device_day|busy/.test(r.reason || '')) { out.textContent = 'Too many forms from this number just now. Please message the team on WhatsApp instead.'; return; }
    const ok = !!(r && r.ok);
    $('#fOpen').href = waLink(txt + (ok ? `\n\nForm ref: #${r.id}` : ''));
    $('#fDoneH').textContent = ok ? 'Form received.' : 'Send it on WhatsApp.';
    $('#fDoneP').innerHTML = ok
      ? `Thank you, ${esc(name.split(' ')[0])}. Your form <b>#${esc(String(r.id))}</b> is with Sir Fazil's team. They will contact you on WhatsApp at <b>${esc(F.phone.value.trim())}</b> with your batch, timings and fee${camp && camp !== 'Online' ? ` for <b>${esc(camp)}</b>` : ''}.`
      : 'We couldn\'t reach the team just now. Your details are written out: tap below and send them on WhatsApp.';
    $('#fOpen').textContent = ok ? 'Also message on WhatsApp' : 'Open WhatsApp';
    f.hidden = true; $('#fDone').hidden = false; hist(0);
    $('#fDone').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });
  $('#fAgain').onclick = () => { f.reset(); f.hidden = false; $('#fDone').hidden = true; go(1, true); };
})();
})();

/* ---------- phones: the four notes perks show only their heading; a tap opens the details in a small pop-up ---------- */
(() => {
  const list = document.querySelector('.shop-perks'); if (!list) return;
  const small = matchMedia('(max-width:600px)');
  let box = null;
  function close() { if (box) { box.remove(); box = null; } }
  list.addEventListener('click', e => {
    if (!small.matches || e.target.closest('a,button')) return;
    const li = e.target.closest('li'); if (!li) return;
    close();
    const b = li.querySelector('b'), sp = li.querySelector('div>span'), ic = li.querySelector('svg');
    box = document.createElement('div'); box.className = 'pk-pop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', b ? b.textContent : 'Details');
    box.innerHTML = '<div class="pk-scrim"></div><div class="pk-card"><button class="pk-x" type="button" aria-label="Close">×</button>' + (ic ? ic.outerHTML : '') + '<b></b><div class="pk-t"></div></div>';
    box.querySelector('b').textContent = b ? b.textContent : '';
    if (sp) box.querySelector('.pk-t').append(...[...sp.cloneNode(true).childNodes]);
    box.addEventListener('click', ev => { if (ev.target.closest('.pk-x,.pk-scrim')) close(); else if (ev.target.closest('[data-read]')) { close(); const r = document.querySelector('.shop-perks [data-read]'); if (r) r.click(); } });
    document.body.appendChild(box); box.querySelector('.pk-x').focus();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ---------- Sir Fazil's Assistant on the home page: the same assistant as every other page, in a small panel ---------- */
(() => {
  const fab = document.getElementById('hbFab'), pan = document.getElementById('hbPanel'); if (!fab || !pan) return;
  let loaded = false;
  function open() { if (!loaded) { loaded = true; pan.innerHTML = '<iframe src="/assistant.html" title="Sir Fazil’s Assistant" loading="eager"></iframe>'; } pan.hidden = false; fab.setAttribute('aria-expanded', 'true'); }
  function close() { pan.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
  fab.addEventListener('click', () => pan.hidden ? open() : close());
  addEventListener('message', e => { if (e.origin === location.origin && e.data === 'mfm-bot-close') close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pan.hidden) close(); });
  document.addEventListener('click', e => { if (!pan.hidden && !pan.contains(e.target) && !fab.contains(e.target)) close(); });
})();
