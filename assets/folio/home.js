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

/* ---------- admission form → Sir Fazil's team (admin panel → Queries), WhatsApp only as an extra ---------- */
(() => {
  const f = $('#joinForm'), out = $('#fMsgOut');
  if (!f) return;
  const DB = 'https://xgrqzlfmnkdosbaahkvn.supabase.co', KEY = 'sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX';
  const F = { name: $('#fName'), phone: $('#fPhone'), pphone: $('#fPPhone'), email: $('#fEmail'), mode: $('#fMode'), course: $('#fCourse'), session: $('#fSession'), city: $('#fCity'), msg: $('#fMsg'), consent: $('#fConsent'), hp: $('#fWebsite') };
  seg($('#fRole'));
  $$('[data-course]').forEach(a => a.addEventListener('click', () => { if ([...F.course.options].some(o => o.value === a.dataset.course)) F.course.value = a.dataset.course; }));
  const bad = (el, t) => { el.setAttribute('aria-invalid', 'true'); out.textContent = t; el.focus(); return false; };
  Object.values(F).forEach(el => el && el.addEventListener('input', () => el.removeAttribute('aria-invalid')));
  const phone = v => { const d = String(v || '').replace(/\D/g, ''); if (/^0?3\d{9}$/.test(d)) return '+92' + d.replace(/^0/, ''); if (/^923\d{9}$/.test(d)) return '+' + d; return d.length >= 10 && d.length <= 15 ? '+' + d : null; };
  const device = () => { try { const d = localStorage.getItem('xa-device'); return /^d-[0-9a-f]{16,64}$/.test(d || '') ? d : null; } catch (e) { return null; } };
  let busy = false;
  f.addEventListener('submit', async e => {
    e.preventDefault(); out.textContent = ''; if (F.hp.value || busy) return;
    if (F.name.value.trim().length < 3) return bad(F.name, 'Add the student\'s full name.');
    const p1 = phone(F.phone.value), p2 = phone(F.pphone.value);
    if (!p1) return bad(F.phone, 'Add the student\'s WhatsApp number, e.g. 0300 1234567.');
    if (!p2) return bad(F.pphone, 'Add a parent\'s WhatsApp number.');
    if (p1.slice(-10) === p2.slice(-10)) return bad(F.pphone, 'The parent\'s number must be different from the student\'s.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(F.email.value.trim())) return bad(F.email, 'Add a real email, like you@gmail.com.');
    if (!F.mode.value) return bad(F.mode, 'Choose how you want to study.');
    if (!F.course.value) return bad(F.course, 'Choose a course.');
    if (!F.session.value) return bad(F.session, 'Choose your exam session.');
    if (!F.consent.checked) { out.textContent = 'Tick the box so Sir Fazil\'s team can reply on WhatsApp.'; F.consent.focus(); return; }
    const role = segVal($('#fRole')), name = F.name.value.trim();
    const txt = `Assalam o Alaikum Sir Fazil! I'd like to join your Islamiyat classes.\n\nName: ${name}\nI am the: ${role}\nWhatsApp: ${F.phone.value.trim()}\nHow: ${F.mode.value}\nCourse: ${F.course.value}\nExam: ${F.session.value}${F.city.value.trim() ? `\nArea & school: ${F.city.value.trim()}` : ''}${F.msg.value.trim() ? `\nNote: ${F.msg.value.trim()}` : ''}`;
    const note = ['ADMISSION (website home page)', 'How: ' + F.mode.value, 'Course: ' + F.course.value, 'I am the: ' + role,
      F.city.value.trim() ? 'Area & school: ' + F.city.value.trim() : '', F.msg.value.trim() ? 'Message: ' + F.msg.value.trim() : ''].filter(Boolean).join('\n').slice(0, 1000);
    const btn = $('#fSend'); busy = true; btn.disabled = true; btn.dataset.state = 'loading';
    let r = null;
    try {
      const res = await fetch(DB + '/rest/v1/rpc/submit_query', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p: { kind: 'other', name, phone: p1, parent_phone: p2, email: F.email.value.trim(), syllabus: /0493/.test(F.course.value) ? '0493' : '2058',
          session: F.session.value, campus: /online/i.test(F.mode.value) ? 'Online' : '', note, device: device() } }) });
      r = res.ok ? await res.json() : null;
    } catch (x) { r = null; }
    busy = false; btn.disabled = false; btn.removeAttribute('data-state');
    if (r && !r.ok && /too_many|device_day|busy/.test(r.reason || '')) { out.textContent = 'Too many forms from this number just now. Please message the team on WhatsApp instead.'; return; }
    const ok = !!(r && r.ok);
    $('#fOpen').href = waLink(txt + (ok ? `\n\nForm ref: #${r.id}` : ''));
    $('#fDoneH').textContent = ok ? 'Form received.' : 'Send it on WhatsApp.';
    $('#fDoneP').innerHTML = ok
      ? `Thank you, ${esc(name.split(' ')[0])}. Your form <b>#${esc(String(r.id))}</b> is with Sir Fazil's team. They will contact you on WhatsApp at <b>${esc(F.phone.value.trim())}</b> with your batch, timings and fee.`
      : 'We couldn\'t reach the team just now. Your details are written out: tap below and send them on WhatsApp.';
    $('#fOpen').textContent = ok ? 'Also message on WhatsApp' : 'Open WhatsApp';
    if (/recorded/i.test(F.mode.value) && ok) $('#fDoneP').innerHTML += ' Recorded lectures can also be bought right now, section by section, <a href="#sections">here</a>.';
    f.hidden = true; $('#fDone').hidden = false;
    $('#fDone').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });
  $('#fAgain').onclick = () => { f.reset(); f.hidden = false; $('#fDone').hidden = true; };
})();
})();
