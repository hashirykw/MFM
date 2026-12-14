/* Sir Fazil Maniya · home page behaviour (the shell lives in shell.js) */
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

/* ---------- Seerah date marquee (scroll-linked speed) ---------- */
(() => {
  const m = $('#marquee'); if (!m) return;
  const items = [['570', 'The Year of the Elephant'], ['610', 'Revelation at Hira'], ['622', 'The Hijra'], ['624', 'Badr'], ['625', 'Uhud'], ['627', 'The Trench'], ['628', 'Hudaybiyya'], ['630', 'Makka opened'], ['632', 'The Farewell Sermon'], ['644', 'Uthman'], ['661', 'The four caliphs']];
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

/* ---------- folio: thin topic strips, each opens "how it works" ---------- */
(() => {
  const box = $('#topics'), T = D.TOPICS || []; if (!box || !T.length) return;
  const IMG = n => `/assets/folio/img/topics/${n}.webp`;
  const ARR = '<svg class="arr" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let n = 0;
  [1, 2].forEach(pp => {
    $(`.tp-col[data-p="${pp}"] .tp-list`, box).innerHTML = T.filter(t => t[1] === pp).map(t => {
      n++;
      return `<button class="tp" type="button" data-id="${t[0]}" style="--i:${n}"><span class="tp-bg" aria-hidden="true"><img src="${IMG(t[4])}" alt="" loading="lazy" decoding="async"></span>`
        + `<span class="tp-n">${String(n).padStart(2, '0')}</span><span class="tp-t"><b>${esc(t[2])}</b><small>${esc(t[3])}</small></span>`
        + `<span class="tp-go"><span>See how it works</span>${ARR}</span></button>`;
    }).join('');
  });
  // phones show one paper at a time
  const tabs = $('.tp-tabs', box);
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', tabs).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    box.dataset.p = b.dataset.v;
  });
  box.dataset.p = '1';
  box.addEventListener('click', e => {
    const b = e.target.closest('.tp'); if (!b || !window.MFMPop) return;
    const t = T.find(x => x[0] === b.dataset.id); if (!t) return;
    const [id, pp, title, meta, img, intro, steps, exam] = t;
    const X = window.MFM_SYL ? window.MFM_SYL.extra(id) : { html: '', product: null };
    const html = `<figure class="tp-pop-img"><img src="${IMG(img)}" alt=""></figure><p class="lx-pop-lead">${esc(intro)}</p>`
      + `<h4>How it works</h4><ol class="tp-steps">${steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`
      + `<h4>In the exam</h4><p>${esc(exam)}</p>` + X.html;
    const mk = (href, label, cls, ext) => { const a = document.createElement('a'); a.href = href; a.className = 'btn btn--sm ' + (cls || ''); if (ext) { a.target = '_blank'; a.rel = 'noopener'; } a.innerHTML = esc(label) + ' ' + ARR; return a; };
    const buy = X.product ? (() => { const x = document.createElement('button'); x.type = 'button'; x.className = 'btn btn--sm btn--gold'; x.innerHTML = 'Add this section’s notes ' + ARR; x.onclick = () => { window.MFM_SYL.addToCart(X.product.id, 'print'); window.MFMPop.close(); setTimeout(() => window.MFM_SYL.openCart(), 380); }; return x; })() : null;
    window.MFMPop.open(title, html, { kicker: `Paper ${pp} · ${meta}`, from: b, wide: true, actions: [
      ...(buy ? [buy] : []),
      mk('/syllabus', 'Track it in the syllabus', 'btn--line'),
      mk(`https://wa.me/${WA}?text=${encodeURIComponent('Assalam o Alaikum Sir Fazil! A question about: ' + title)}`, 'Ask Sir Fazil', 'btn--line', true),
    ] });
  });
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
  seg($('#ptRole'), v => {
    $$('#portal [data-role]').forEach(el => { el.hidden = el.dataset.role !== v; });
    $('#ptName').textContent = v === 'parent' ? 'Parent view' : 'Student dashboard';
  });
})();

/* ---------- contact form → WhatsApp ---------- */
(() => {
  const f = $('#joinForm'), out = $('#fMsgOut');
  const F = { name: $('#fName'), phone: $('#fPhone'), mode: $('#fMode'), course: $('#fCourse'), session: $('#fSession'), city: $('#fCity'), msg: $('#fMsg'), consent: $('#fConsent'), hp: $('#fWebsite') };
  seg($('#fRole'));
  $$('[data-course]').forEach(a => a.addEventListener('click', () => { F.course.value = a.dataset.course; }));
  const bad = (el, t) => { el.setAttribute('aria-invalid', 'true'); out.textContent = t; el.focus(); return false; };
  Object.values(F).forEach(el => el.addEventListener('input', () => el.removeAttribute('aria-invalid')));
  f.addEventListener('submit', e => {
    e.preventDefault(); out.textContent = ''; if (F.hp.value) return;
    if (F.name.value.trim().length < 3) return bad(F.name, 'Add the student\'s full name.');
    const ph = F.phone.value.replace(/[^\d+]/g, ''); if (!/^(\+?92|0)?3\d{9}$/.test(ph) && ph.replace(/\D/g, '').length < 10) return bad(F.phone, 'Add a WhatsApp number, e.g. 0333 2488819.');
    if (!F.mode.value) return bad(F.mode, 'Choose how you want to study.');
    if (!F.course.value) return bad(F.course, 'Choose a course.');
    if (!F.session.value) return bad(F.session, 'Choose your exam session.');
    if (!F.consent.checked) { out.textContent = 'Tick the box so Sir Fazil\'s team can reply on WhatsApp.'; F.consent.focus(); return; }
    const txt = `Assalam o Alaikum Sir Fazil! I'd like to join your Islamiyat classes.\n\nName: ${F.name.value.trim()}\nI am the: ${segVal($('#fRole'))}\nWhatsApp: ${F.phone.value.trim()}\nHow: ${F.mode.value}\nCourse: ${F.course.value}\nExam: ${F.session.value}${F.city.value.trim() ? `\nArea & school: ${F.city.value.trim()}` : ''}${F.msg.value.trim() ? `\nNote: ${F.msg.value.trim()}` : ''}`;
    const url = waLink(txt); $('#fOpen').href = url; window.open(url, '_blank', 'noopener');
    f.hidden = true; $('#fDone').hidden = false;
  });
  $('#fAgain').onclick = () => { f.reset(); f.hidden = false; $('#fDone').hidden = true; };
})();
})();
