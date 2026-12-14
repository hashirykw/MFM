/* Sir Fazil Maniya · home page (Dec 2026 redesign)
   - the free answer check for new students (up to 5 answers, photos or typing, strict phone checks)
   - the notes store: full sets or single sections, a cart shared with /notes (localStorage "ilm-cart"),
     orders sent to the team's Queries tab (submit_query, kind "book"); no prices on the site
   - the syllabus data the topic pop-ups use (syllabus map, the MFM method, the notes for that section)
   - FAQ: one answer open at a time */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = '923332488819';
const waLink = m => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const DB_URL = 'https://xgrqzlfmnkdosbaahkvn.supabase.co', DB_KEY = 'sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX';
const rpc = (fn, body) => fetch(DB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: DB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(r => r.json().catch(() => null)).catch(() => null);
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const DEVICE = (() => { let d = null; try { d = localStorage.getItem('xa-device'); } catch (e) {} return /^d-[0-9a-f]{16,64}$/.test(d || '') ? d : null; })();
const sfx = n => { try { window.XA && XA.sfx && XA.sfx[n] && XA.sfx[n](); } catch (e) {} };
const toast = (t, ms) => { try { if (window.XA && XA.toast) return XA.toast(t, ms); } catch (e) {} let el = $('.hs-toast'); if (!el) { el = document.createElement('div'); el.className = 'hs-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms || 2600); };
const go = el => { el = typeof el === 'string' ? $(el) : el; if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); };
const ARR = '<svg class="arr" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- strict checks ---------- */
const V = {
  /* Pakistani mobile (03xx xxxxxxx, +92 3xx…, 0092…) or an international number written with + and a country code */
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

/* ---------- the notes (same IDs as the /notes store, so one cart works on every page) ---------- */
const P = [
  { id: 'pack-nt', k: 'sets', paper: 0, code: '4 notes booklets · Papers 1 & 2', lvl: 'Notes pack', price: 4000, t: 'The MFM Notes Pack', d: 'All four notes booklets: The Holy Qur’an, Life of the Prophet ﷺ & the First Community, Hadith, and Caliphate, Faith & Pillars.', img: '/assets/img/books/covers/nt-1-12-front.webp', covers: ['nt-1-12', 'nt-1-34', 'nt-2-12', 'nt-2-34'] },
  { id: 'pack-wb', k: 'sets', paper: 0, code: '8 workbooks · marking schemes', lvl: 'Workbook pack', price: 4000, t: 'The MFM Workbook Pack', d: 'All eight section workbooks for Paper 1 and Paper 2, each with marking schemes, for practice the way Cambridge marks.', img: '/assets/img/books/covers/wb-1-1-front.webp', covers: ['wb-1-1', 'wb-1-3', 'wb-2-1', 'wb-2-3'] },
  { id: 'pack-all', k: 'sets', paper: 0, code: 'Notes pack + workbook pack', lvl: 'Both together', price: 8000, t: 'The Complete MFM Study Pack', d: 'Both packs together: the four notes booklets and the eight workbooks with marking schemes, 2026–27 edition.', img: '/photos/study-pack.webp', covers: ['nt-1-34', 'wb-1-2', 'nt-2-34', 'wb-2-4'], hot: 1 },
  { id: 'wb-1-1', k: 'sections', paper: 1, code: 'Paper 1 · Section 1', lvl: 'Workbook · marking scheme', t: "15 Passages of the Holy Qur'an", d: "Allah in Himself, the created world and Allah's Messengers, with marking schemes.", img: '/assets/img/books/covers/wb-1-1-front.webp' },
  { id: 'wb-1-2', k: 'sections', paper: 1, code: 'Paper 1 · Section 2', lvl: 'Workbook · marking scheme', t: "History & Importance of the Qur'an", d: 'Revelation, compilation, major themes and sources of Islamic law, with marking schemes.', img: '/assets/img/books/covers/wb-1-2-front.webp' },
  { id: 'wb-1-3', k: 'sections', paper: 1, code: 'Paper 1 · Section 3', lvl: 'Workbook · marking scheme', t: 'The Life of the Holy Prophet ﷺ', d: 'Makkah, Madinah, his qualities, relations and the position of women, with marking schemes.', img: '/assets/img/books/covers/wb-1-3-front.webp' },
  { id: 'wb-1-4', k: 'sections', paper: 1, code: 'Paper 1 · Section 4', lvl: 'Workbook · marking scheme', t: 'The First Islamic Community', d: 'The Ten Blessed, the Mothers of the Believers, his descendants, the Muhajirun and Ansar, and the scribes.', img: '/assets/img/books/covers/wb-1-4-front.webp' },
  { id: 'wb-2-1', k: 'sections', paper: 2, code: 'Paper 2 · Section 1', lvl: 'Workbook · marking scheme', t: '20 Hadiths of the Holy Prophet ﷺ', d: 'Every set Hadith with its teaching and how Muslims act on it, with marking schemes.', img: '/assets/img/books/covers/wb-2-1-front.webp' },
  { id: 'wb-2-2', k: 'sections', paper: 2, code: 'Paper 2 · Section 2', lvl: 'Workbook · marking scheme', t: 'History & Importance of Hadith', d: 'Compilation, types, authenticity, the Hadith books, themes, and Hadith as a source of guidance and law.', img: '/assets/img/books/covers/wb-2-2-front.webp' },
  { id: 'wb-2-3', k: 'sections', paper: 2, code: 'Paper 2 · Section 3', lvl: 'Workbook · marking scheme', t: 'The 4 Rightly Guided Caliphs', d: 'Hazrat Abu Bakr, Hazrat Umar, Hazrat Usman and Hazrat Ali (R), with marking schemes.', img: '/assets/img/books/covers/wb-2-3-front.webp' },
  { id: 'wb-2-4', k: 'sections', paper: 2, code: 'Paper 2 · Section 4', lvl: 'Workbook · marking scheme', t: 'Articles of Faith & Pillars of Islam', d: 'The Articles of Faith, Jihad and the Pillars of Islam, with marking schemes.', img: '/assets/img/books/covers/wb-2-4-front.webp' }
];
const byId = id => P.find(p => p.id === id);
const rs = n => 'Rs ' + Number(n).toLocaleString('en-PK');

/* ---------- syllabus data for the topic pop-ups (read by home.js) ---------- */
const ERAS = [
  ['570–610', 'Before the call', 'Born in Makka in the Year of the Elephant and orphaned young, raised by Abd al-Muttalib, then Abu Talib. Known as al-Amin; married Khadijah in 595 and settled the Black Stone dispute in 605.', ['570', '576', '595', '605']],
  ['610–622', 'Makka: the message', "The first revelation in the Cave of Hira, then open preaching and persecution. The migration to Abyssinia, the boycott, the Year of Sorrow, Ta'if, and the Pledges of Aqaba.", ['610', '613', '615', '619']],
  ['622–624', 'Madina: the first community', 'The Hijra and Masjid Quba, then Masjid an-Nabawi. Brotherhood between the Ansar and the Muhajirun, the Constitution of Madina, and the change of qibla.', ['1 AH', 'Quba', 'Ansar', 'Qibla']],
  ['624–627', 'Badr, Uhud, the Trench', "Victory at Badr in 2 AH, the lesson of Uhud in 3 AH, and the trench dug on Salman's advice in 5 AH, when the confederates' siege of Madina failed.", ['624', '625', '627', '5 AH']],
  ['628–632', 'Hudaybiyya to the Farewell', 'The Treaty of Hudaybiyya, letters to rulers, Khaybar, and Makka opened in 8 AH. The Farewell Pilgrimage and Sermon in 10 AH; the Prophet’s death in 632.', ['628', '630', '631', '632']],
  ['632–644', 'Abu Bakr & Umar', "The Ridda wars and the Qur'an gathered into one volume. Then Umar: the Hijri calendar, the diwan, Jerusalem, and an administration built to last.", ['632', '634', '636', '644']],
  ['644–661', 'Uthman & Ali', "Standard copies of the Qur'an sent to the provinces, then Uthman's martyrdom in 656. Ali's caliphate, the Battle of the Camel and Siffin, until Kufa in 661.", ['644', '650', '656', '661']]
];
const METHOD = [
  ['Know it in order', 'The passages by theme, the Seerah from Makka to Madina, the Caliphs and the Pillars, in sequence.', 'Hira → Hijra → Badr → Makka'],
  ['Back it with evidence', 'The right verse or Hadith for each point, quoted briefly and accurately.', '“a thousand angels” (8:9)'],
  ['Say why it matters', 'Part (b) is four marks for understanding: a reason and a real example from life today.', 'because… for example…'],
  ['Passages weekly', 'A few passages and Hadiths every week, revised often, so all 35 are secure well before May.', '15 passages + 20 Hadiths'],
  ['Marked, then fixed', 'Topical past papers, checked against the levels, then rewritten until they climb.', 'L2 → L3 → 9/10']
];
/* topic id → [eras on the syllabus map, method steps that matter most, the section's notes] */
const TOPIC = {
  life: [[0], [0, 2, 4], 'wb-1-3'], revelation: [[1], [0, 1, 4], 'wb-1-3'], passages: [[], [3, 2, 4], 'wb-1-1'],
  quran: [[1, 5, 6], [0, 2, 4], 'wb-1-2'], aqsa: [[1], [1, 2, 4], 'wb-1-3'], hijra: [[2], [0, 2, 4], 'wb-1-4'],
  battles: [[3], [0, 1, 2], 'wb-1-3'], makka: [[4], [0, 1, 4], 'wb-1-3'], hadiths: [[], [3, 2, 4], 'wb-2-1'],
  hadithhistory: [[5, 6], [0, 1, 4], 'wb-2-2'], caliphs: [[5, 6], [0, 1, 4], 'wb-2-3'], pillars: [[], [1, 2, 4], 'wb-2-4'], faith: [[], [1, 2, 4], 'wb-2-4']
};
window.MFM_SYL = {
  extra(id) {
    const x = TOPIC[id]; if (!x) return { html: '', product: null };
    const [eras, steps, pid] = x;
    let h = '';
    if (eras.length) h += `<h4>On the syllabus map</h4><div class="sm-eras">${eras.map(i => { const e = ERAS[i]; return `<div class="sm-era"><span class="sm-n">${String(i + 1).padStart(2, '0')}</span><span class="sm-y">${esc(e[0])}</span><b>${esc(e[1])}</b><p>${esc(e[2])}</p><div class="sm-d">${e[3].map(d => `<i>${esc(d)}</i>`).join('')}</div></div>`; }).join('')}</div>`;
    h += `<h4>How Sir Fazil teaches it</h4><ol class="sm-method">${METHOD.map((m, i) => `<li class="${steps.includes(i) ? 'on' : ''}"><span>${String(i + 1).padStart(2, '0')}</span><div><b>${esc(m[0])}</b><p>${esc(m[1])}</p><code>${esc(m[2])}</code></div></li>`).join('')}</ol>`;
    const p = byId(pid);
    if (p) h += `<div class="sm-buy"><img src="${p.img}" alt="" width="70" height="99" loading="lazy"><div><small>${esc(p.code)} · the notes for this topic</small><b>${esc(p.t)}</b><span>Buy just this section before the exam, or get the full workbook pack (Rs 4,000).</span></div></div>`;
    return { html: h, product: p };
  },
  addToCart: (id, f) => Cart.add(id, f || 'print'),
  openCart: () => Cart.open()
};

/* ---------- cart (shared with /notes) ---------- */
const Cart = (() => {
  let items = store.get('ilm-cart', []).filter(i => i && byId(i.id) && (i.f === 'print' || i.f === 'pdf'));
  let el = null;
  const count = () => items.reduce((a, b) => a + b.q, 0);
  const badge = () => { const n = count(); $$('[data-cart-n]').forEach(b => { b.textContent = n || ''; b.dataset.n = n; }); $$('.top-cart,.shop-cart').forEach(b => b.classList.toggle('has', n > 0)); };
  const save = () => { store.set('ilm-cart', items); badge(); };
  function build() {
    el = document.createElement('aside'); el.className = 'hc'; el.id = 'hc'; el.setAttribute('aria-label', 'Notes cart'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="hc-scrim" data-hc-x></div><div class="hc-panel" role="dialog" aria-modal="true" aria-labelledby="hcT">
      <div class="hc-h"><div><b id="hcT">Your notes</b><small id="hcCount"></small></div><button class="hc-x" type="button" data-hc-x aria-label="Close">×</button></div>
      <div class="hc-b" id="hcBody"></div>
      <form class="hc-f" id="hcForm" novalidate hidden>
        <p class="hc-note">No payment online. Send your order and Sir Fazil's team contacts you to confirm it and arrange delivery.</p>
        <label class="field"><span>Name *</span><input class="input" id="hcName" autocomplete="name" maxlength="60"></label>
        <label class="field"><span>WhatsApp number *</span><input class="input" id="hcPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="03xx xxxxxxx"></label>
        <label class="field"><span>Email (optional)</span><input class="input" id="hcEmail" type="email" inputmode="email" autocomplete="email" maxlength="120"></label>
        <label class="field"><span>City *</span><input class="input" id="hcCity" autocomplete="address-level2" maxlength="60"></label>
        <label class="field" id="hcAddrF"><span>Delivery address *</span><input class="input" id="hcAddr" autocomplete="street-address" maxlength="200"></label>
        <input class="hp" id="hcWeb" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="fc-err" id="hcErr" role="alert"></p>
        <button class="btn btn--gold hc-send" type="submit" id="hcSend">Send my order ${ARR}</button>
      </form>
      <div class="hc-done" id="hcDone" hidden></div>
    </div>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-hc-x]')) return close();
      const q = e.target.closest('[data-q]'); if (q) { const k = +q.dataset.k; items[k].q += +q.dataset.q; if (items[k].q <= 0) items.splice(k, 1); else if (items[k].q > 20) items[k].q = 20; save(); render(); return; }
      const f = e.target.closest('[data-fmt]'); if (f) { const k = +f.dataset.k, nf = f.dataset.fmt, ex = items.findIndex((x, j) => j !== k && x.id === items[k].id && x.f === nf); if (ex >= 0) { items[ex].q += items[k].q; items.splice(k, 1); } else items[k].f = nf; save(); render(); }
    });
    $('#hcForm', el).addEventListener('submit', send);
    addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('open')) close(); });
  }
  function render() {
    const b = $('#hcBody', el), f = $('#hcForm', el), d = $('#hcDone', el);
    d.hidden = true;
    if (!items.length) { b.innerHTML = `<div class="hc-empty"><p>Your cart is empty.</p><a class="btn btn--sm" href="#notes" data-hc-x>Browse the notes</a></div>`; f.hidden = true; $('#hcCount', el).textContent = ''; return; }
    f.hidden = false; $('#hcCount', el).textContent = items.length + (items.length === 1 ? ' item' : ' items');
    b.innerHTML = items.map((i, k) => { const p = byId(i.id); return `<div class="hc-i"><img src="${p.img}" alt="" width="54" height="76" loading="lazy"><div class="hc-it"><b>${esc(p.t)}</b><small>${esc(p.code)}${p.price ? ` · <b class="hc-pp">${rs(p.price)}</b>` : ''}</small><div class="hc-fmt" role="group" aria-label="Format"><button type="button" data-fmt="print" data-k="${k}" aria-pressed="${i.f === 'print'}">Printed</button><button type="button" data-fmt="pdf" data-k="${k}" aria-pressed="${i.f === 'pdf'}">Soft copy</button></div></div><div class="hc-q" role="group" aria-label="Copies"><button type="button" data-q="-1" data-k="${k}" aria-label="${i.q === 1 ? 'Remove' : 'One less'}">${i.q === 1 ? '×' : '−'}</button><span>${i.q}</span><button type="button" data-q="1" data-k="${k}" aria-label="One more">+</button></div></div>`; }).join('')
      + (() => { const pr = items.filter(i => byId(i.id).price), un = items.length - pr.length, tot = pr.reduce((a, i) => a + byId(i.id).price * i.q, 0); return `<div class="hc-tot">${pr.length ? `<span>Total${un ? ' for the packs' : ''}</span><b>${rs(tot)}</b>` : ''}${un ? `<small>${un === 1 ? 'The single section is' : 'Single sections are'} priced by the team when they contact you.</small>` : '<small>Delivery is confirmed by the team.</small>'}</div>`; })();
    $('#hcAddrF', el).hidden = !items.some(i => i.f === 'print');
  }
  function open() { if (!el) build(); render(); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('hc-lock'); setTimeout(() => { const x = $('.hc-x', el); x && x.focus({ preventScroll: true }); }, 60); sfx('open'); }
  function close() { if (!el) return; el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('hc-lock'); }
  function add(id, f) {
    const p = byId(id); if (!p) return;
    const ex = items.find(i => i.id === id && i.f === f); ex ? (ex.q = Math.min(20, ex.q + 1)) : items.push({ id, f, q: 1 });
    save(); if (el && el.classList.contains('open')) render();
    toast(`${p.t} added to your cart`); sfx('coin');
    $$('.top-cart,.shop-cart').forEach(b => b.animate && b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }));
  }
  async function send(e) {
    e.preventDefault();
    const nm = $('#hcName', el), ph = $('#hcPhone', el), em = $('#hcEmail', el), city = $('#hcCity', el), ad = $('#hcAddr', el), err = $('#hcErr', el), btn = $('#hcSend', el);
    if ($('#hcWeb', el).value) return;
    const needAddr = items.some(i => i.f === 'print'), pr = V.phone(ph.value);
    const checks = [[nm, V.name(nm.value), 'Add your name (letters only).'], [ph, pr.ok, V.phoneMsg(pr, 'WhatsApp number')], [em, !em.value.trim() || V.email(em.value), 'Check your email address.'], [city, city.value.trim().length >= 2, 'Add your city.'], [ad, !needAddr || ad.value.trim().length >= 8, 'Add a delivery address for the printed copies.']];
    let first = null; checks.forEach(([i, ok, m]) => { bad(i, !ok); if (!ok && !first) first = [i, m]; });
    if (first) { err.textContent = first[1]; first[0].focus(); sfx('err'); return; }
    err.textContent = '';
    const lines = items.map(i => { const p = byId(i.id); return `• ${p.t} (${p.code}): ${i.f === 'print' ? 'Printed' : 'Soft copy'} × ${i.q}${p.price ? ` · ${rs(p.price * i.q)}` : ''}`; });
    const tot = items.reduce((a, i) => a + (byId(i.id).price || 0) * i.q, 0), tline = tot ? `\nTotal for the packs: ${rs(tot)}` : '';
    const note = `NOTES ORDER (website)\n${lines.join('\n')}${tline}\nCity: ${city.value.trim()}${needAddr ? `\nAddress: ${ad.value.trim()}` : ''}`;
    btn.dataset.state = 'loading';
    const r = await rpc('submit_query', { p: { kind: 'book', name: nm.value.trim(), phone: pr.e164, email: em.value.trim(), note: note.slice(0, 1000), campus: city.value.trim(), device: DEVICE } });
    btn.removeAttribute('data-state');
    const msg = `Assalam o Alaikum Sir, I'd like to order these Islamiyat notes:\n\n${lines.join('\n')}${tline}\n\nName: ${nm.value.trim()}\nWhatsApp: ${pr.show}\nCity: ${city.value.trim()}${needAddr ? `\nAddress: ${ad.value.trim()}` : ''}${r && r.ok ? `\nOrder ref: #${r.id}` : ''}\n\nPlease confirm my order and delivery.`;
    if (r && r.reason === 'too_many') { err.textContent = 'Too many orders from this number in the last hour. Please message the team on WhatsApp instead.'; return; }
    const ok = !!(r && r.ok);
    $('#hcForm', el).hidden = true; $('#hcBody', el).innerHTML = '';
    const d = $('#hcDone', el); d.hidden = false;
    d.innerHTML = ok
      ? `<span class="hc-tick">✓</span><h3>Order received</h3><p>Ref <b>#${esc(r.id)}</b>. Sir Fazil's team will contact you on WhatsApp at <b>${esc(pr.show)}</b> shortly to confirm your order and delivery.</p><a class="btn btn--wa btn--sm" href="${waLink(msg)}" target="_blank" rel="noopener">Message the team now</a><button class="link" type="button" data-hc-x>Keep browsing</button>`
      : `<span class="hc-tick">!</span><h3>Send it on WhatsApp</h3><p>We couldn't reach the order desk just now. Your order is written out; tap below and send it to the team.</p><a class="btn btn--wa btn--sm" href="${waLink(msg)}" target="_blank" rel="noopener">Send my order on WhatsApp</a>`;
    sfx(ok ? 'chime' : 'soft');
    items = []; save();
  }
  /* capture, so the top bar's bag opens this cart instead of going to /notes */
  document.addEventListener('click', e => { const o = e.target.closest('[data-hc-open],.top-cart'); if (o) { e.preventDefault(); e.stopPropagation(); open(); } }, true);
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); add(a.dataset.add, a.dataset.f || 'print'); if (a.dataset.buy) open(); }
  });
  badge();
  return { add, open, close, badge };
})();

/* ---------- the store grid ---------- */
(() => {
  const grid = $('#shopGrid'), tabs = $('#shopTabs'); if (!grid || !tabs) return;
  const NOTE = { sets: 'Two packs: the notes pack (Rs 4,000) and the workbook pack (Rs 4,000). Take one, or both together.', sections: 'Just one section before the exam? Every section comes as its own workbook with marking schemes.' };
  let view = 'sets', fmt = {};
  function draw(flash) {
    grid.innerHTML = P.filter(p => p.k === view).map(p => {
      const f = fmt[p.id] || 'print';
      return `<article class="pd${flash && flash.includes(p.id) ? ' pd--flash' : ''}" data-id="${p.id}">
        <div class="pd-img${p.covers ? ' pd-img--pack' : ''}">${p.covers ? `<span class="pd-fan">${p.covers.map((c, k) => `<img src="/assets/img/books/covers/${c}-front.webp" alt="" width="300" height="424" loading="lazy" decoding="async" style="--k:${k}">`).join('')}</span>` : `<img src="${p.img}" alt="${esc(p.t)} cover" width="300" height="424" loading="lazy" decoding="async">`}<span class="pd-tag${p.hot ? ' pd-tag--hot' : ''}">${esc(p.lvl)}</span></div>
        <div class="pd-b"><small class="pd-code">${esc(p.code)}</small><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>
          <div class="pd-fmt" role="group" aria-label="Format"><button type="button" data-pf="print" aria-pressed="${f === 'print'}">Printed</button><button type="button" data-pf="pdf" aria-pressed="${f === 'pdf'}">Soft copy</button></div>
          <p class="pd-price${p.price ? ' pd-price--set' : ''}">${p.price ? `${rs(p.price)}${p.id === 'pack-all' ? ' <small>both packs</small>' : ''}` : 'Price on request'}</p>
          <div class="pd-act"><button class="btn btn--sm" type="button" data-add="${p.id}" data-f="${f}">Add to cart</button><button class="btn btn--sm btn--gold" type="button" data-add="${p.id}" data-f="${f}" data-buy="1">Buy now</button></div>
        </div></article>`;
    }).join('');
    $('#shopNote').textContent = NOTE[view];
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', tabs).forEach(x => x.setAttribute('aria-pressed', String(x === b))); view = b.dataset.v; draw(); });
  grid.addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (!b) return; const id = b.closest('.pd').dataset.id; fmt[id] = b.dataset.pf; const card = b.closest('.pd'); $$('[data-pf]', card).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $$('[data-add]', card).forEach(x => { x.dataset.f = b.dataset.pf; }); });
  draw();
  /* "Paper 1 notes" on the course cards: open the store on that paper's notes */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-shop]'); if (!b) return;
    view = 'sets'; $$('button', tabs).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === 'sets')));
    draw(['pack-nt', 'pack-wb', 'pack-all']); go('#notes');
  });
})();

/* ---------- free answer check ---------- */
(() => {
  const card = $('#fcCard'); if (!card) return;
  const form = $('#fcForm'), box = $('#fcQs'), MAX = 5, MAXPH = 4;
  const BANK = [
    ['Paper 1 · the Qur’an', [
      ['p1-fatiha', 'Sura al-Fatiha (1): (a) Briefly describe the main themes of this passage. [4]', 4],
      ['p1-fatiha-b', 'Sura al-Fatiha (1): (b) How can Muslims put the teachings of this passage into practice today? [4]', 4],
      ['p1-comp', 'Describe how the Qur’an was compiled under Abu Bakr and Uthman. [10]', 10],
      ['p1-law', 'Why is the Qur’an the most important source of Islamic law? [4]', 4]
    ]],
    ['Paper 1 · the Prophet’s life', [
      ['p1-rev', 'Write an account of the first revelation and its effect on the Prophet. [10]', 10],
      ['p1-badr', 'Describe the events of the Battle of Badr. [10]', 10],
      ['p1-badr-b', 'What lessons can Muslims today learn from the Battle of Badr? [4]', 4],
      ['p1-hud', 'Write about the Treaty of Hudaybiyya: its terms and what followed. [10]', 10]
    ]],
    ['Paper 2 · Hadith, Caliphs, faith', [
      ['p2-hadith', '“None of you believes until he loves for his brother what he loves for himself.” (a) Describe the teaching of this Hadith. [4]', 4],
      ['p2-hist', 'Write about the compilation of the Hadith and the six authentic books. [10]', 10],
      ['p2-abubakr', 'Describe the main events of Abu Bakr’s caliphate. [10]', 10],
      ['p2-angels', 'Write about what Muslims believe about angels. [10]', 10],
      ['p2-salat', 'Is Salat the most important Pillar of Islam? Give reasons for your answer. [4]', 4]
    ]]
  ];
  const Q = Object.fromEntries(BANK.flatMap(g => g[1]).map(q => [q[0], q]));
  let rows = [], n = 0;
  const opts = `<option value="">Choose a question</option>${BANK.map(g => `<optgroup label="${esc(g[0])}">${g[1].map(q => `<option value="${q[0]}">${esc(q[1])}</option>`).join('')}</optgroup>`).join('')}<option value="own">My own question…</option>`;
  function addRow() {
    if (rows.length >= MAX) return;
    const id = ++n, r = { id, q: '', own: '', mode: 'photo', text: '', photos: [] }; rows.push(r);
    const el = document.createElement('div'); el.className = 'fq'; el.dataset.r = id;
    el.innerHTML = `<div class="fq-h"><b>Question <span class="fq-n"></span></b><button type="button" class="fq-x" aria-label="Remove this question">Remove</button></div>
      <label class="field"><span class="sr">Question</span><select class="select fq-q">${opts}</select></label>
      <label class="field fq-own" hidden><span>Write the question and its marks</span><input class="input fq-ownq" maxlength="200" placeholder="e.g. Describe the Battle of Uhud. [10]"></label>
      <div class="fq-mode" role="group" aria-label="How you'll answer"><button type="button" data-m="photo" aria-pressed="true">Upload photos</button><button type="button" data-m="text" aria-pressed="false">Type it</button></div>
      <div class="fq-photo"><label class="fq-drop"><input type="file" accept="image/*" multiple class="fq-file"><span>＋ Add photos of your page</span><small>Up to ${MAXPH} pages · clear, flat, in good light</small></label><div class="fq-thumbs"></div></div>
      <label class="field fq-text" hidden><span class="sr">Your answer</span><textarea class="textarea fq-ta" maxlength="4000" placeholder="Type your answer as you would write it in the exam"></textarea><small class="fq-wc">0 words</small></label>`;
    box.appendChild(el); renum(); return r;
  }
  const rowOf = el => rows.find(r => r.id === +el.closest('.fq').dataset.r);
  function renum() { $$('.fq', box).forEach((el, i) => { $('.fq-n', el).textContent = i + 1; $('.fq-x', el).hidden = rows.length === 1; }); const left = MAX - rows.length; $('#fcAdd').hidden = left <= 0; $('#fcLeft').textContent = left + ' left'; }
  box.addEventListener('change', async e => {
    const r = rowOf(e.target), el = e.target.closest('.fq');
    if (e.target.matches('.fq-q')) { r.q = e.target.value; $('.fq-own', el).hidden = r.q !== 'own'; e.target.removeAttribute('aria-invalid'); }
    if (e.target.matches('.fq-file')) {
      const files = [...e.target.files].filter(f => /^image\//.test(f.type)); e.target.value = '';
      for (const f of files) { if (r.photos.length >= MAXPH) { toast(`Up to ${MAXPH} photos for each question`); break; } if (f.size > 25e6) { toast('That photo is too large'); continue; } try { r.photos.push(await shrink(f)); } catch (x) { toast('That photo could not be read'); } }
      thumbs(r, el);
    }
  });
  box.addEventListener('input', e => { const r = rowOf(e.target); if (!r) return; if (e.target.matches('.fq-ownq')) r.own = e.target.value; if (e.target.matches('.fq-ta')) { r.text = e.target.value; $('.fq-wc', e.target.closest('.fq')).textContent = (r.text.trim() ? r.text.trim().split(/\s+/).length : 0) + ' words'; } });
  box.addEventListener('click', e => {
    const el = e.target.closest('.fq'); if (!el) return; const r = rowOf(el);
    if (e.target.closest('.fq-x')) { rows = rows.filter(x => x !== r); r.photos.forEach(p => URL.revokeObjectURL(p.url)); el.remove(); renum(); return; }
    const m = e.target.closest('[data-m]'); if (m) { r.mode = m.dataset.m; $$('[data-m]', el).forEach(x => x.setAttribute('aria-pressed', String(x === m))); $('.fq-photo', el).hidden = r.mode !== 'photo'; $('.fq-text', el).hidden = r.mode !== 'text'; return; }
    const d = e.target.closest('[data-del]'); if (d) { const k = +d.dataset.del; URL.revokeObjectURL(r.photos[k].url); r.photos.splice(k, 1); thumbs(r, el); }
  });
  function thumbs(r, el) { $('.fq-thumbs', el).innerHTML = r.photos.map((p, k) => `<span class="fq-th"><img src="${p.url}" alt="Page ${k + 1}"><button type="button" data-del="${k}" aria-label="Remove page ${k + 1}">×</button></span>`).join(''); $('.fq-drop', el).classList.toggle('full', r.photos.length >= MAXPH); }
  function shrink(file) {
    return new Promise((ok, no) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok({ blob: b, url: URL.createObjectURL(b) }) : no(), 'image/jpeg', .82); };
      img.onerror = () => { URL.revokeObjectURL(u); no(); }; img.src = u;
    });
  }
  $('#fcAdd').addEventListener('click', () => { addRow(); const l = $$('.fq', box).pop(); l && $('.fq-q', l).focus(); });
  const qText = r => r.q === 'own' ? r.own.trim() : (Q[r.q] ? Q[r.q][1] : '');
  function checkAnswers() {
    const e = $('#fcErr1'); let msg = '';
    for (const [i, r] of rows.entries()) {
      const el = $$('.fq', box)[i];
      if (!r.q) { msg = `Choose a question for question ${i + 1}.`; $('.fq-q', el).setAttribute('aria-invalid', 'true'); $('.fq-q', el).focus(); break; }
      if (r.q === 'own' && r.own.trim().length < 10) { msg = `Write out your own question ${i + 1} (with its marks).`; $('.fq-ownq', el).focus(); break; }
      if (r.mode === 'photo' && !r.photos.length) { msg = `Add a photo of your answer to question ${i + 1}, or switch to “Type it”.`; break; }
      if (r.mode === 'text' && r.text.trim().split(/\s+/).length < 15) { msg = `Your typed answer to question ${i + 1} is too short to mark (15 words at least).`; $('.fq-ta', el).focus(); break; }
    }
    if (!msg) { const seen = rows.filter(r => r.q !== 'own').map(r => r.q); if (new Set(seen).size !== seen.length) msg = 'The same question is picked twice. Choose a different one.'; }
    e.textContent = msg; if (msg) sfx('err'); return !msg;
  }
  const F = { name: $('#fcName'), email: $('#fcEmail'), ph1: $('#fcPh1'), ph2: $('#fcPh2'), exam: $('#fcExam'), sess: $('#fcSess'), ok: $('#fcOk') };
  let P1 = null, P2 = null;
  function checkDetails() {
    const e = $('#fcErr2'); P1 = V.phone(F.ph1.value); P2 = V.phone(F.ph2.value);
    const same = P1.ok && P2.ok && P1.key === P2.key;
    const list = [[F.name, V.name(F.name.value), 'Add your name (letters only, 2 to 60).'], [F.email, V.email(F.email.value), 'Enter a valid email address, like you@example.com.'], [F.ph1, P1.ok, V.phoneMsg(P1, 'phone number')], [F.ph2, P2.ok && !same, same ? 'The second phone number must be different from the first.' : V.phoneMsg(P2, 'second phone number')], [F.exam, !!F.exam.value, 'Choose your exam.'], [F.sess, !!F.sess.value, 'Choose your exam session.']];
    let first = null; list.forEach(([i, ok, m]) => { bad(i, !ok); if (!ok && !first) first = [i, m]; });
    if (!first && !F.ok.checked) first = [F.ok, 'Tick the box so the team can send you your marks.'];
    e.textContent = first ? first[1] : ''; if (first) { first[0].focus(); sfx('err'); } return !first;
  }
  [F.ph1, F.ph2].forEach(i => i.addEventListener('blur', () => { if (!i.value.trim()) return; const r = V.phone(i.value); bad(i, !r.ok); if (r.ok) i.value = r.show; }));
  F.email.addEventListener('blur', () => { if (F.email.value.trim()) bad(F.email, !V.email(F.email.value)); });
  function step(s) {
    $$('.fc-step', form).forEach(x => { x.hidden = x.dataset.step !== String(s); });
    $$('.fc-tabs li', card).forEach(li => { li.classList.toggle('on', li.dataset.s === String(s)); li.classList.toggle('done', +li.dataset.s < s); });
    if (s === 3) review();
    const top = card.getBoundingClientRect().top; if (top < 0 || top > innerHeight * .6) card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  form.addEventListener('click', e => { const b = e.target.closest('[data-next]'); if (!b) return; const s = +b.dataset.next; const cur = +$('.fc-step:not([hidden])', form).dataset.step; if (s > cur && cur === 1 && !checkAnswers()) return; if (s > cur && cur === 2 && !checkDetails()) return; step(s); });
  function review() {
    $('#fcReview').innerHTML = `<p class="lbl">Check before you send</p><ol class="fr-list">${rows.map((r, i) => `<li><b>Q${i + 1}.</b> ${esc(qText(r))}<small>${r.mode === 'photo' ? `${r.photos.length} photo${r.photos.length > 1 ? 's' : ''}` : `typed · ${r.text.trim().split(/\s+/).length} words`}</small></li>`).join('')}</ol>
      <dl class="fr-who"><div><dt>Name</dt><dd>${esc(F.name.value.trim())}</dd></div><div><dt>Email</dt><dd>${esc(F.email.value.trim())}</dd></div><div><dt>Phones</dt><dd>${esc(P1.show)} · ${esc(P2.show)}</dd></div><div><dt>Exam</dt><dd>${esc(F.exam.value)} · ${esc(F.sess.value)}</dd></div></dl>`;
  }
  let lastSent = null;
  form.addEventListener('submit', async e => {
    e.preventDefault(); if ($('#fcWeb').value) return;
    if (!checkAnswers()) return step(1); if (!checkDetails()) return step(2);
    const btn = $('#fcSend'), err = $('#fcErr3'); btn.dataset.state = 'loading'; err.textContent = '';
    const photos = rows.reduce((a, r) => a + (r.mode === 'photo' ? r.photos.length : 0), 0);
    const note = (`FREE ANSWER CHECK (new student) · ${rows.length} answer${rows.length > 1 ? 's' : ''} · ${photos} photo${photos === 1 ? '' : 's'} · pages follow on WhatsApp\n` + rows.map((r, i) => `Q${i + 1}: ${qText(r)} · ${r.mode === 'photo' ? r.photos.length + ' photo(s)' : 'typed: ' + r.text.trim().slice(0, 90) + (r.text.trim().length > 90 ? '…' : '')}`).join('\n')).slice(0, 1000);
    const res = await rpc('submit_query', { p: { kind: 'other', name: F.name.value.trim(), phone: P1.e164, parent_phone: P2.e164, email: F.email.value.trim(), syllabus: F.exam.value, session: F.sess.value, note, device: DEVICE } });
    btn.removeAttribute('data-state');
    if (res && !res.ok && res.reason === 'too_many') { err.textContent = 'Too many requests from this number in the last hour. Try again later, or message the team on WhatsApp.'; return; }
    const ok = !!(res && res.ok), ref = ok ? '#' + res.id : '';
    const text = `Assalam o Alaikum! Free answer check${ref ? ' ' + ref : ''}\n\nName: ${F.name.value.trim()}\nEmail: ${F.email.value.trim()}\nPhones: ${P1.show} / ${P2.show}\nExam: ${F.exam.value} · ${F.sess.value}\n\n` + rows.map((r, i) => `Q${i + 1}. ${qText(r)}\n${r.mode === 'photo' ? `(${r.photos.length} photo${r.photos.length > 1 ? 's' : ''} attached)` : 'Answer: ' + r.text.trim()}`).join('\n\n');
    lastSent = { text, files: rows.flatMap((r, i) => r.mode === 'photo' ? r.photos.map((p, k) => new File([p.blob], `Q${i + 1}-page${k + 1}.jpg`, { type: 'image/jpeg' })) : []) };
    form.hidden = true; $('.fc-tabs', card).hidden = true;
    const d = $('#fcDone'); d.hidden = false;
    const canShare = lastSent.files.length && navigator.canShare && navigator.canShare({ files: lastSent.files });
    d.innerHTML = `<span class="fc-tick">✓</span><h3 class="h3">${ok ? 'Request received' : 'Almost there'}${ref ? ` <small>${ref}</small>` : ''}</h3>
      <p>${ok ? `Thank you, ${esc(F.name.value.trim().split(' ')[0])}. ` : ''}${lastSent.files.length ? `<b>One last tap:</b> send your ${lastSent.files.length} page${lastSent.files.length > 1 ? 's' : ''} to the MFM team on WhatsApp so they can mark your answers.` : '<b>One last tap:</b> send your answers to the MFM team on WhatsApp.'} Your marks come back within 24–48 hours.</p>
      <div class="hero-cta" style="margin-top:18px">${canShare ? `<button class="btn btn--gold" type="button" id="fcShare">Send my pages on WhatsApp ${ARR}</button>` : `<a class="btn btn--gold" id="fcWa" href="${waLink(text)}" target="_blank" rel="noopener">Open WhatsApp ${ARR}</a>`}<a class="btn btn--line" href="#register">Join the class</a></div>
      ${lastSent.files.length && !canShare ? `<p class="fine" style="margin-top:12px">WhatsApp opens with your details written out. Attach the photos of your pages in the chat, then send.</p>` : ''}
      ${lastSent.files.length ? `<div class="fc-pages">${rows.flatMap((r, i) => r.mode === 'photo' ? r.photos.map((p, k) => `<a href="${p.url}" download="Q${i + 1}-page${k + 1}.jpg" title="Save page"><img src="${p.url}" alt="Question ${i + 1}, page ${k + 1}"></a>`) : []).join('')}</div>` : ''}`;
    const sh = $('#fcShare'); if (sh) sh.addEventListener('click', async () => { try { await navigator.share({ files: lastSent.files, text: lastSent.text }); } catch (x) { if (x && x.name !== 'AbortError') window.open(waLink(lastSent.text), '_blank', 'noopener'); } });
    sfx('chime'); d.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });
  addRow();
})();

/* ---------- FAQ: one open at a time ---------- */
(() => {
  const list = $('#faqList'); if (!list) return;
  $$('details', list).forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('details', list).forEach(o => { if (o !== d) o.open = false; }); }));
})();
})();
