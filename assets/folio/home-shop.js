/* Mohammad Fazil Maniya · home page (Dec 2026 redesign)
   - the syllabus breakdown: 4 sections per paper, each opening a pop-up (what it covers, the syllabus map,
     the MFM method, the exam, its lectures)
   - the notes store: four per-paper packs (notes, workbooks) or the full Study Pack; cart shared with /notes ("ilm-cart")
   - recorded lectures sold one section at a time (access until the June 2027 exams, 2 devices)
   - the free answer check: question photo → answer pages → details → send; once per student on this device
   - the leaderboard card (sample rows until the real board is switched on) and the FAQ (one open at a time) */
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
const toast = (t, ms) => { let el = $('.hs-toast'); if (!el) { el = document.createElement('div'); el.className = 'hs-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms || 2600); };
const go = el => { el = typeof el === 'string' ? $(el) : el; if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); };
const ARR = '<svg class="arr" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const rs = n => 'Rs ' + Number(n).toLocaleString('en-PK');
const COVER = c => `/assets/img/books/covers/${c}-front.webp`;

/* ---------- strict checks ---------- */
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

/* ---------- the syllabus: 4 sections per paper ---------- */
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
/* [id, paper, section, title, meta, image, intro, topic ids from home-data.js, extra points, eras, method steps, exam] */
const SECTIONS = [
  ['1-1', 1, 1, 'Major themes of the Qur’an', 'The 15 set passages · Question 1', 'quran', 'Fifteen passages of the Qur’an, grouped by theme: God in Himself, His relationship with the created world, and His messengers.', ['passages'], [], [], [3, 2, 4], 'Question 1 gives three passages and you answer two: the main themes in part (a), their importance for Muslims in part (b).'],
  ['1-2', 1, 2, 'History and importance of the Qur’an', 'Revelation, compilation, sources of law · Question 2', 'hira', 'How the Qur’an was revealed, recorded and compiled, and why it is the first source of Islamic law and guidance.', ['revelation', 'quran'], ['The Qur’an as the first source of law, with the Sunna, ijma and qiyas.'], [1, 5, 6], [0, 1, 4], 'Question 2 of Paper 1: the history in part (a), then why the Qur’an matters to Muslims in part (b).'],
  ['1-3', 1, 3, 'The life and importance of the Prophet ﷺ', '570–632 · Makka to Madina', 'badr', 'The Prophet’s life from his birth in Makka to his death in Madina, in date order, and what each event teaches Muslims today.', ['life', 'revelation', 'aqsa', 'hijra', 'battles', 'makka'], [], [0, 1, 2, 3, 4], [0, 1, 2], 'Two of Questions 3–5 on the Seerah: events in order with dates and names in part (a), lessons for today in part (b).'],
  ['1-4', 1, 4, 'The first Islamic community', 'Companions, wives and descendants', 'nabawi', 'The people closest to the Prophet: the Companions who carried the message, his wives and his family.', [], ['The Ten Blessed Companions, promised Paradise.', 'The Mothers of the Believers: the Prophet’s wives and their roles.', 'His descendants and the Ahl al-Bayt.', 'The Muhajirun and the Ansar, joined in brotherhood in Madina.', 'The scribes who wrote down the revelation.'], [2], [0, 2, 4], 'Part (a) asks about a Companion or a group; part (b) asks what Muslims learn from their example.'],
  ['2-1', 2, 1, 'Major teachings in the Hadiths', 'The 20 set Hadiths · Question 1', 'mihrab', 'Twenty Hadiths of the Prophet, each teaching something about belief, worship or how Muslims treat others.', ['hadiths'], [], [], [3, 2, 4], 'Question 1 gives four Hadiths and you answer two: what each teaches and how Muslims act on it.'],
  ['2-2', 2, 2, 'History and importance of the Hadiths', 'Compilation, isnad, the Six Books · Question 2', 'quran', 'How the Prophet’s words and actions were remembered, checked and collected, and why they are the second source of law.', ['hadithhistory'], [], [5, 6], [0, 1, 4], 'Question 2 of Paper 2: the history in part (a), why the Hadiths matter as a source of law in part (b).'],
  ['2-3', 2, 3, 'The first four caliphs', '632–661 · Abu Bakr to Ali', 'aqsa', 'Abu Bakr, Umar, Uthman and Ali: how each came to lead, what each did, and why it mattered.', ['caliphs'], [], [5, 6], [0, 1, 4], 'Each caliph can be a full question: how he came to lead, his achievements, and their importance.'],
  ['2-4', 2, 4, 'Articles of faith and pillars of Islam', 'Belief and worship', 'kaaba', 'What every Muslim believes, and the five acts of worship that hold up a Muslim’s life.', ['faith', 'pillars'], [], [], [1, 2, 4], 'Part (a) describes a belief or a pillar with references; part (b) asks how it shapes a Muslim’s life and community.']
];
const TOPIC = Object.fromEntries(((window.MFM || {}).TOPICS || []).map(t => [t[0], t]));
const IMG = n => `/assets/folio/img/topics/${n}.webp`;

/* ---------- products: the full Study Pack, four per-paper packs + section lectures (old single workbooks kept only so older carts still read) ---------- */
const P = [
  { id: 'pack-all', k: 'full', price: 8000, code: 'Notes + workbooks · Papers 1 & 2', lvl: 'Full Study Pack', t: 'The full MFM Study Pack', d: 'Workbooks and notes included: Paper 1 and Paper 2 notes, and Paper 1 and Paper 2 workbooks with marking schemes. All 12 books, 2026–27 edition.', img: '/photos/study-pack.webp?v=3', covers: ['nt-1-12', 'wb-1-1', 'nt-2-12', 'wb-2-1'], hot: 1 },
  { id: 'p1-nt', k: 'pack', price: 2000, code: '2 notes booklets · sections 1.1 to 1.4', lvl: 'Paper 1', t: 'Paper 1 Notes', d: 'The Holy Qur’an, and the Life of the Prophet ﷺ & the First Islamic Community.', img: COVER('nt-1-12'), covers: ['nt-1-12', 'nt-1-34'] },
  { id: 'p2-nt', k: 'pack', price: 2000, code: '2 notes booklets · sections 2.1 to 2.4', lvl: 'Paper 2', t: 'Paper 2 Notes', d: 'Hadith, and Caliphate, Faith & Pillars.', img: COVER('nt-2-12'), covers: ['nt-2-12', 'nt-2-34'] },
  { id: 'p1-wb', k: 'pack', price: 2000, code: '4 workbooks · marking schemes', lvl: 'Paper 1', t: 'Paper 1 Workbooks', d: 'Workbooks 1.1 to 1.4, one for every Paper 1 section, each with its marking scheme.', img: COVER('wb-1-1'), covers: ['wb-1-1', 'wb-1-2', 'wb-1-3', 'wb-1-4'] },
  { id: 'p2-wb', k: 'pack', price: 2000, code: '4 workbooks · marking schemes', lvl: 'Paper 2', t: 'Paper 2 Workbooks', d: 'Workbooks 2.1 to 2.4, one for every Paper 2 section, each with its marking scheme.', img: COVER('wb-2-1'), covers: ['wb-2-1', 'wb-2-2', 'wb-2-3', 'wb-2-4'] },
  { id: 'pack-nt', k: 'old', price: 4000, code: '4 notes booklets · Papers 1 & 2', lvl: 'Notes pack', t: 'The MFM Notes Pack', d: '', img: COVER('nt-1-12') },
  { id: 'pack-wb', k: 'old', price: 4000, code: '8 workbooks · marking schemes', lvl: 'Workbook pack', t: 'The MFM Workbook Pack', d: '', img: COVER('wb-1-1') },
  ...SECTIONS.map(s => ({ id: 'lec-' + s[0], k: 'lec', code: `Paper ${s[1]} · Section ${s[2]}`, lvl: 'Recorded lectures', t: s[3], d: s[6], img: COVER('wb-' + s[0]) })),
  ...['1-1', '1-2', '1-3', '1-4', '2-1', '2-2', '2-3', '2-4'].map(x => ({ id: 'wb-' + x, k: 'old', code: `Paper ${x[0]} · Section ${x[2]}`, lvl: 'Workbook', t: 'Section workbook ' + x.replace('-', '.'), d: '', img: COVER('wb-' + x) }))
];
const byId = id => P.find(p => p.id === id);
const ACCESS = 'Until the June 2027 exams · 2 devices';

/* ---------- cart (shared with /notes) ---------- */
const Cart = (() => {
  let items = store.get('ilm-cart', []).filter(i => i && byId(i.id) && ['print', 'pdf', 'access'].includes(i.f));
  let el = null;
  const count = () => items.reduce((a, b) => a + b.q, 0);
  const badge = () => { const n = count(); $$('[data-cart-n]').forEach(b => { b.textContent = n || ''; b.dataset.n = n; }); $$('.top-cart,.shop-cart').forEach(b => b.classList.toggle('has', n > 0)); };
  const save = () => { store.set('ilm-cart', items); badge(); };
  function build() {
    el = document.createElement('aside'); el.className = 'hc'; el.id = 'hc'; el.setAttribute('aria-label', 'Cart'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="hc-scrim" data-hc-x></div><div class="hc-panel" role="dialog" aria-modal="true" aria-labelledby="hcT">
      <div class="hc-h"><div><b id="hcT">Your cart</b><small id="hcCount"></small></div><button class="hc-x" type="button" data-hc-x aria-label="Close">×</button></div>
      <div class="hc-b" id="hcBody"></div>
      <form class="hc-f" id="hcForm" novalidate hidden>
        <p class="hc-note">No payment online. Send your order and Sir Fazil's team contacts you to confirm it.</p>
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
    const b = $('#hcBody', el), f = $('#hcForm', el);
    $('#hcDone', el).hidden = true;
    if (!items.length) { b.innerHTML = `<div class="hc-empty"><p>Your cart is empty.</p><a class="btn btn--sm" href="#notes" data-hc-x>Browse the notes</a></div>`; f.hidden = true; $('#hcCount', el).textContent = ''; return; }
    f.hidden = false; $('#hcCount', el).textContent = items.length + (items.length === 1 ? ' item' : ' items');
    b.innerHTML = items.map((i, k) => { const p = byId(i.id); const qty = i.f === 'access' ? `<div class="hc-q"><button type="button" data-q="-1" data-k="${k}" aria-label="Remove">×</button></div>` : `<div class="hc-q" role="group" aria-label="Quantity"><button type="button" data-q="-1" data-k="${k}" aria-label="${i.q === 1 ? 'Remove' : 'One less'}">${i.q === 1 ? '×' : '−'}</button><span>${i.q}</span><button type="button" data-q="1" data-k="${k}" aria-label="One more">+</button></div>`;
      return `<div class="hc-i"><img src="${p.img}" alt="" width="54" height="76" loading="lazy"><div class="hc-it"><b>${esc(p.t)}</b><small>${esc(p.code)}${p.price ? ` · <b class="hc-pp">${rs(p.price)}</b>` : ''}</small>${i.f === 'access' ? `<span class="hc-acc">Lectures · ${ACCESS}</span>` : `<div class="hc-fmt" role="group" aria-label="Format"><button type="button" data-fmt="print" data-k="${k}" aria-pressed="${i.f === 'print'}">Printed</button><button type="button" data-fmt="pdf" data-k="${k}" aria-pressed="${i.f === 'pdf'}">Soft copy</button></div>`}</div>${qty}</div>`; }).join('')
      + (() => { const pr = items.filter(i => byId(i.id).price), un = items.length - pr.length, tot = pr.reduce((a, i) => a + byId(i.id).price * i.q, 0); return `<div class="hc-tot">${pr.length ? `<span>Total${un ? ' for the packs' : ''}</span><b>${rs(tot)}</b>` : ''}<small>${un ? 'Section lectures are priced by the team when they contact you.' : 'Printed or soft copy, same price. Delivery is confirmed by the team.'}</small></div>`; })();
    $('#hcAddrF', el).hidden = !items.some(i => i.f === 'print');
  }
  function open() { if (!el) build(); render(); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('hc-lock'); setTimeout(() => { const x = $('.hc-x', el); x && x.focus({ preventScroll: true }); }, 60); sfx('open'); }
  function close() { if (!el) return; el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('hc-lock'); }
  function add(id, f) {
    const p = byId(id); if (!p) return;
    if (p.k === 'lec') f = 'access';
    const ex = items.find(i => i.id === id && i.f === f);
    if (ex) { if (p.k !== 'lec') ex.q = Math.min(20, ex.q + 1); } else items.push({ id, f, q: 1 });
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
    const lines = items.map(i => { const p = byId(i.id); return `• ${p.t} (${p.code}): ${i.f === 'access' ? 'Recorded lectures, ' + ACCESS : (i.f === 'print' ? 'Printed' : 'Soft copy') + ' × ' + i.q}${p.price ? ` · ${rs(p.price * i.q)}` : ''}`; });
    const tot = items.reduce((a, i) => a + (byId(i.id).price || 0) * i.q, 0), tline = tot ? `\nTotal for the packs: ${rs(tot)}` : '';
    const note = `ORDER (website)\n${lines.join('\n')}${tline}\nCity: ${city.value.trim()}${needAddr ? `\nAddress: ${ad.value.trim()}` : ''}`;
    btn.dataset.state = 'loading';
    const r = await rpc('submit_query', { p: { kind: 'book', name: nm.value.trim(), phone: pr.e164, email: em.value.trim(), note: note.slice(0, 1000), campus: city.value.trim(), device: DEVICE } });
    btn.removeAttribute('data-state');
    if (r && r.reason === 'too_many') { err.textContent = 'Too many orders from this number in the last hour. Please message the team on WhatsApp instead.'; return; }
    const ok = !!(r && r.ok);
    const msg = `Assalam o Alaikum Sir, I'd like to order:\n\n${lines.join('\n')}${tline}\n\nName: ${nm.value.trim()}\nWhatsApp: ${pr.show}\nCity: ${city.value.trim()}${needAddr ? `\nAddress: ${ad.value.trim()}` : ''}${ok ? `\nOrder ref: #${r.id}` : ''}\n\nPlease confirm my order.`;
    $('#hcForm', el).hidden = true; $('#hcBody', el).innerHTML = '';
    const d = $('#hcDone', el); d.hidden = false;
    d.innerHTML = ok
      ? `<span class="hc-tick">✓</span><h3>Order received</h3><p>Ref <b>#${esc(r.id)}</b>. Sir Fazil's team will contact you on WhatsApp at <b>${esc(pr.show)}</b> shortly to confirm your order.</p><a class="btn btn--wa btn--sm" href="${waLink(msg)}" target="_blank" rel="noopener">Message the team now</a><button class="link" type="button" data-hc-x>Keep browsing</button>`
      : `<span class="hc-tick">!</span><h3>Send it on WhatsApp</h3><p>We couldn't reach the order desk just now. Your order is written out; tap below and send it to the team.</p><a class="btn btn--wa btn--sm" href="${waLink(msg)}" target="_blank" rel="noopener">Send my order on WhatsApp</a>`;
    sfx(ok ? 'chime' : 'soft');
    items = []; save();
  }
  /* capture, so the top bar's bag opens this cart instead of going to /notes */
  document.addEventListener('click', e => { const o = e.target.closest('[data-hc-open],.top-cart'); if (o) { e.preventDefault(); e.stopPropagation(); open(); } }, true);
  document.addEventListener('click', e => { const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); add(a.dataset.add, a.dataset.f || 'print'); if (a.dataset.buy) open(); } });
  badge();
  return { add, open, close };
})();

/* ---------- syllabus breakdown: section strips + pop-ups ---------- */
(() => {
  const box = $('#topics'); if (!box) return;
  [1, 2].forEach(pp => {
    $(`.tp-col[data-p="${pp}"] .tp-list`, box).innerHTML = SECTIONS.filter(s => s[1] === pp).map(s =>
      `<button class="tp" type="button" data-sec="${s[0]}">`
      + `<span class="tp-n">${pp}.${s[2]}</span><span class="tp-t"><b>${esc(s[3])}</b><small>${esc(s[4])}</small></span><span class="tp-bg" aria-hidden="true"><img src="${IMG(s[5])}" alt="" loading="lazy" decoding="async"></span>`
      + `<span class="tp-go"><span>Open</span>${ARR}</span></button>`).join('');
  });
  const tabs = $('.tp-tabs', box);
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', tabs).forEach(x => x.setAttribute('aria-pressed', String(x === b))); box.dataset.p = b.dataset.v; });
  box.dataset.p = '1';
  box.addEventListener('click', e => {
    const b = e.target.closest('.tp'); if (!b || !window.MFMPop) return;
    const s = SECTIONS.find(x => x[0] === b.dataset.sec); if (!s) return;
    const [id, pp, n, title, meta, img, intro, topics, extra, eras, steps, exam] = s;
    const parts = topics.map(t => TOPIC[t]).filter(Boolean);
    let h = `<figure class="tp-pop-img"><img src="${IMG(img)}" alt=""></figure><p class="lx-pop-lead">${esc(intro)}</p><h4>What it covers</h4>`;
    if (parts.length > 1) h += `<div class="sm-parts">${parts.map((t, k) => `<details${k === 0 ? ' open' : ''}><summary>${esc(t[2])}<small>${esc(t[3])}</small></summary><ol class="tp-steps">${t[6].map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>`).join('')}</div>`;
    else if (parts.length === 1) h += `<ol class="tp-steps">${parts[0][6].map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    if (extra.length) h += `<ol class="tp-steps">${extra.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    h += `<h4>In the exam</h4><p>${esc(exam)}</p>`;
    if (eras.length) h += `<h4>On the syllabus map</h4><div class="sm-eras">${eras.map(i => { const e2 = ERAS[i]; return `<div class="sm-era"><span class="sm-n">${String(i + 1).padStart(2, '0')}</span><span class="sm-y">${esc(e2[0])}</span><b>${esc(e2[1])}</b><p>${esc(e2[2])}</p><div class="sm-d">${e2[3].map(d => `<i>${esc(d)}</i>`).join('')}</div></div>`; }).join('')}</div>`;
    h += `<h4>How Sir Fazil teaches it</h4><ol class="sm-method">${METHOD.map((m, i) => `<li class="${steps.includes(i) ? 'on' : ''}"><span>${String(i + 1).padStart(2, '0')}</span><div><b>${esc(m[0])}</b><p>${esc(m[1])}</p><code>${esc(m[2])}</code></div></li>`).join('')}</ol>`;
    h += `<div class="sm-buy"><img src="${COVER('wb-' + id)}" alt="" width="70" height="99" loading="lazy"><div><small>Paper ${pp} · Section ${n} · recorded lectures</small><b>${esc(title)}</b><span>${ACCESS}. Its workbook is in the Paper ${pp} Workbooks pack (Rs 2,000).</span></div></div>`;
    const btn = (label, cls, fn) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'btn btn--sm ' + cls; x.innerHTML = label; x.onclick = fn; return x; };
    const link = (href, label, cls) => { const a = document.createElement('a'); a.href = href; a.className = 'btn btn--sm ' + cls; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = label; return a; };
    window.MFMPop.open(title, h, { kicker: `Paper ${pp} · Section ${n} · ${meta}`, from: b, wide: true, actions: [
      btn('Get this section’s lectures ' + ARR, 'btn--gold', () => { Cart.add('lec-' + id); window.MFMPop.close(); setTimeout(Cart.open, 380); }),
      btn(`Paper ${pp} Workbooks`, 'btn--line', () => { Cart.add(`p${pp}-wb`, 'print'); window.MFMPop.close(); setTimeout(Cart.open, 380); }),
      link(waLink('Assalam o Alaikum Sir Fazil! A question about: ' + title), 'Ask Sir Fazil', 'btn--line')
    ] });
  });
})();

/* ---------- notes store: the packs ---------- */
(() => {
  const grid = $('#shopGrid'); if (!grid) return;
  const fmt = {};
  const draw = flash => {
    grid.innerHTML = P.filter(p => p.k === 'full' || p.k === 'pack').map(p => {
      const f = fmt[p.id] || 'print';
      return `<article class="pd${p.k === 'full' ? ' pd--full' : ''}${p.hot ? ' pd--hot' : ''}${flash ? ' pd--flash' : ''}" data-id="${p.id}">
        <div class="pd-img pd-img--pack">${p.k === 'full' ? `<img class="pd-photo" src="${p.img}" alt="The MFM Study Pack: notes booklets and workbooks" width="800" height="1132" loading="lazy" decoding="async">` : ''}<span class="pd-fan" style="--n:${p.covers.length}">${p.covers.map((c, k) => `<img src="${COVER(c)}" alt="" width="300" height="424" loading="lazy" decoding="async" style="--k:${k}">`).join('')}</span><span class="pd-tag${p.hot ? ' pd-tag--hot' : ''}">${esc(p.lvl)}</span></div>
        <div class="pd-b"><small class="pd-code">${esc(p.code)}</small><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>${p.k === 'full' ? '<ul class="pd-inc"><li>Paper 1 Notes</li><li>Paper 2 Notes</li><li>Paper 1 Workbooks</li><li>Paper 2 Workbooks</li></ul>' : ''}
          <div class="pd-fmt" role="group" aria-label="Format"><button type="button" data-pf="print" aria-pressed="${f === 'print'}">Printed</button><button type="button" data-pf="pdf" aria-pressed="${f === 'pdf'}">Soft copy</button></div>
          <p class="pd-price pd-price--set">${rs(p.price)} <small>printed or soft copy</small></p>
          <div class="pd-act"><button class="btn btn--sm" type="button" data-add="${p.id}" data-f="${f}">Add to cart</button><button class="btn btn--sm btn--gold" type="button" data-add="${p.id}" data-f="${f}" data-buy="1">${p.k === 'full' ? 'Buy full Study Pack' : 'Buy now'}</button></div>
        </div></article>`;
    }).join('');
  };
  grid.addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (!b) return; const card = b.closest('.pd'); fmt[card.dataset.id] = b.dataset.pf; $$('[data-pf]', card).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $$('[data-add]', card).forEach(x => { x.dataset.f = b.dataset.pf; }); });
  draw();
  document.addEventListener('click', e => { if (e.target.closest('[data-shop]')) { draw(true); go('#notes'); } });
})();

/* ---------- one section's lectures ---------- */
(() => {
  const g = $('#sxGrid'); if (!g) return;
  g.innerHTML = [1, 2].map(pp => `<div class="sx-col"><p class="sx-h"><b>Paper ${pp}</b><span>${pp === 1 ? 'The Qur’an, the Prophet, the first community' : 'The Hadiths, the Caliphs, faith and the Pillars'}</span></p>`
    + SECTIONS.filter(s => s[1] === pp).map(s => `<article class="sx"><img src="${COVER('wb-' + s[0])}" alt="" width="84" height="119" loading="lazy" decoding="async"><div class="sx-b"><small>Section ${pp}.${s[2]}</small><h3>${esc(s[3])}</h3><p>${esc(s[4])}</p></div><div class="sx-act"><button class="btn btn--sm btn--gold" type="button" data-add="lec-${s[0]}" data-f="access" data-buy="1">Buy now ${ARR}</button></div></article>`).join('') + '</div>').join('');
})();

/* ---------- free answer check: once per student ---------- */
(() => {
  const card = $('#fcCard'); if (!card) return;
  const form = $('#fcForm');
  const USED = 'mfm-free-check', usedPhones = () => store.get('mfm-free-check-ph', []);
  const used = () => { const v = store.get(USED, null); if (v) return v; const m = document.cookie.match(/(?:^|; )mfm_fc=([^;]+)/); return m ? { ref: decodeURIComponent(m[1]) } : null; };
  const markUsed = (ref, keys) => { store.set(USED, { ref, at: new Date().toISOString() }); store.set('mfm-free-check-ph', [...new Set([...usedPhones(), ...keys])]); try { document.cookie = `mfm_fc=${encodeURIComponent(ref || 'used')}; max-age=315360000; path=/; SameSite=Lax; Secure`; } catch (e) {} };
  function locked(v) {
    form.hidden = true; $('.fc-tabs', card).hidden = true;
    const d = $('#fcDone'); d.hidden = false; d.classList.add('fc-locked');
    d.innerHTML = `<span class="fc-tick fc-tick--lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>
      <h3 class="h3">Your free check is used</h3>
      <p>Each student gets one free answer check${v && v.ref && v.ref !== 'used' ? ` (yours was <b>${esc(v.ref)}</b>)` : ''}. You're out of free credits. Register with Sir Fazil to send papers every week, marked against the levels and approved by him.</p>
      <div class="hero-cta" style="margin-top:18px"><a class="btn btn--gold" href="#register">Register now ${ARR}</a><a class="btn btn--line" href="/portal">I'm registered: sign in</a></div>`;
  }
  const prev = used(); if (prev) return locked(prev);

  /* photo pickers */
  const UP = {};
  $$('.fc-up', form).forEach(box => {
    const key = box.dataset.up, max = +box.dataset.max, list = UP[key] = [];
    const drop = $('.fq-drop', box), th = $('.fq-thumbs', box);
    const draw = () => { th.innerHTML = list.map((p, k) => `<span class="fq-th"><img src="${p.url}" alt="${key === 'q' ? 'Question' : 'Page'} ${k + 1}"><i>${k + 1}</i><button type="button" data-del="${k}" aria-label="Remove ${k + 1}">×</button></span>`).join(''); drop.classList.toggle('full', list.length >= max); };
    $('input', box).addEventListener('change', async e => {
      const files = [...e.target.files].filter(f => /^image\//.test(f.type)); e.target.value = '';
      for (const f of files) { if (list.length >= max) { toast(`Up to ${max} photos here`); break; } if (f.size > 25e6) { toast('That photo is too large'); continue; } try { list.push(await shrink(f)); } catch (x) { toast('That photo could not be read'); } }
      draw();
    });
    th.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (!d) return; const k = +d.dataset.del; URL.revokeObjectURL(list[k].url); list.splice(k, 1); draw(); });
  });
  $$('[data-alt]', form).forEach(b => b.addEventListener('click', () => { const f = $(`[data-altf="${b.dataset.alt}"]`, form); f.hidden = !f.hidden; b.textContent = f.hidden ? (b.dataset.alt === 'q' ? 'or type the question instead' : 'or type your answer instead') : 'hide the typing box'; if (!f.hidden) $('textarea', f).focus(); }));
  function shrink(file) {
    return new Promise((ok, no) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok({ blob: b, url: URL.createObjectURL(b) }) : no(), 'image/jpeg', .82); };
      img.onerror = () => { URL.revokeObjectURL(u); no(); }; img.src = u;
    });
  }
  const qT = () => $('#fcQText').value.trim(), aT = () => $('#fcAText').value.trim(), words = s => s ? s.split(/\s+/).length : 0;
  const err = (n, m) => { $('#fcErr' + n).textContent = m || ''; if (m) sfx('err'); return !m; };
  const check1 = () => err(1, UP.q.length || qT().length >= 12 ? '' : 'Add a photo of the question, or type it out.');
  const check2 = () => err(2, UP.a.length || words(aT()) >= 15 ? '' : 'Add photos of your answer pages, or type your answer (15 words at least).');
  const F = { name: $('#fcName'), email: $('#fcEmail'), ph1: $('#fcPh1'), ph2: $('#fcPh2'), exam: $('#fcExam'), sess: $('#fcSess'), ok: $('#fcOk') };
  let P1 = null, P2 = null;
  function check3() {
    P1 = V.phone(F.ph1.value); P2 = V.phone(F.ph2.value);
    const same = P1.ok && P2.ok && P1.key === P2.key, seen = usedPhones(), was = [P1, P2].some(p => p.ok && seen.includes(p.key));
    const list = [[F.name, V.name(F.name.value), 'Add your name (letters only, 2 to 60).'], [F.email, V.email(F.email.value), 'Enter a valid email address, like you@example.com.'], [F.ph1, P1.ok, V.phoneMsg(P1, 'phone number')], [F.ph2, P2.ok && !same, same ? 'The second phone number must be different from the first.' : V.phoneMsg(P2, 'second phone number')], [F.exam, !!F.exam.value, 'Choose your exam.'], [F.sess, !!F.sess.value, 'Choose your exam session.']];
    let first = null; list.forEach(([i, ok, m]) => { bad(i, !ok); if (!ok && !first) first = [i, m]; });
    if (!first && was) first = [F.ph1, 'This number has already used its free check. Register to keep sending papers.'];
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
  const pics = (list, label) => list.length ? `<span class="fr-pics">${list.map((p, k) => `<img src="${p.url}" alt="${label} ${k + 1}">`).join('')}</span>` : '';
  function review() {
    $('#fcReview').innerHTML = `<p class="lbl">Check before you send</p>
      <div class="fr-row"><b>Question</b>${pics(UP.q, 'Question')}${qT() ? `<p>${esc(qT())}</p>` : ''}</div>
      <div class="fr-row"><b>Answer</b>${pics(UP.a, 'Page')}${aT() ? `<p>${esc(aT().slice(0, 220))}${aT().length > 220 ? '…' : ''}</p>` : ''}<small>${UP.a.length ? `${UP.a.length} page${UP.a.length > 1 ? 's' : ''}` : `${words(aT())} words typed`}</small></div>
      <dl class="fr-who"><div><dt>Name</dt><dd>${esc(F.name.value.trim())}</dd></div><div><dt>Email</dt><dd>${esc(F.email.value.trim())}</dd></div><div><dt>Phones</dt><dd>${esc(P1.show)} · ${esc(P2.show)}</dd></div><div><dt>Exam</dt><dd>${esc(F.exam.value)} · ${esc(F.sess.value)}</dd></div></dl>`;
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); if ($('#fcWeb').value) return;
    if (!check1()) return step(1); if (!check2()) return step(2); if (!check3()) return step(3);
    const btn = $('#fcSend'); btn.dataset.state = 'loading'; err(4, '');
    const note = (`FREE ANSWER CHECK (new student, one per student) · question: ${UP.q.length ? UP.q.length + ' photo(s)' : 'typed'} · answer: ${UP.a.length ? UP.a.length + ' page(s)' : words(aT()) + ' words typed'} · pages follow on WhatsApp`
      + (qT() ? `\nQuestion: ${qT()}` : '') + (aT() ? `\nAnswer (start): ${aT().slice(0, 300)}` : '')).slice(0, 1000);
    const res = await rpc('submit_query', { p: { kind: 'other', name: F.name.value.trim(), phone: P1.e164, parent_phone: P2.e164, email: F.email.value.trim(), syllabus: F.exam.value, session: F.sess.value, note, device: DEVICE } });
    btn.removeAttribute('data-state');
    if (res && !res.ok && res.reason === 'too_many') return err(4, 'Too many requests from this number in the last hour. Try again later, or message the team on WhatsApp.');
    const ok = !!(res && res.ok), ref = ok ? '#' + res.id : '';
    markUsed(ref || 'used', [P1.key, P2.key]);
    const text = `Assalam o Alaikum! Free answer check${ref ? ' ' + ref : ''}\n\nName: ${F.name.value.trim()}\nEmail: ${F.email.value.trim()}\nPhones: ${P1.show} / ${P2.show}\nExam: ${F.exam.value} · ${F.sess.value}\n\nQuestion: ${qT() || `(${UP.q.length} photo${UP.q.length > 1 ? 's' : ''} attached)`}\nAnswer: ${aT() || `(${UP.a.length} page${UP.a.length > 1 ? 's' : ''} attached)`}`;
    const files = [...UP.q.map((p, k) => new File([p.blob], `question-${k + 1}.jpg`, { type: 'image/jpeg' })), ...UP.a.map((p, k) => new File([p.blob], `answer-page-${k + 1}.jpg`, { type: 'image/jpeg' }))];
    form.hidden = true; $('.fc-tabs', card).hidden = true;
    const d = $('#fcDone'); d.hidden = false;
    const canShare = files.length && navigator.canShare && navigator.canShare({ files });
    d.innerHTML = `<span class="fc-tick">✓</span><h3 class="h3">${ok ? 'Request received' : 'Almost there'}${ref ? ` <small>${ref}</small>` : ''}</h3>
      <p>${ok ? `Thank you, ${esc(F.name.value.trim().split(' ')[0])}. ` : ''}<b>One last tap:</b> send ${files.length ? 'your photos' : 'your answer'} to the MFM team on WhatsApp so they can mark it. Sir Fazil's team sends your marks within 24 hours.</p>
      <div class="hero-cta" style="margin-top:18px">${canShare ? `<button class="btn btn--gold" type="button" id="fcShare">Send on WhatsApp ${ARR}</button>` : `<a class="btn btn--gold" href="${waLink(text)}" target="_blank" rel="noopener">Open WhatsApp ${ARR}</a>`}<a class="btn btn--line" href="#register">Join the class</a></div>
      ${files.length && !canShare ? `<p class="fine" style="margin-top:12px">WhatsApp opens with your details written out. Attach your photos in the chat, then send.</p>` : ''}
      ${files.length ? `<div class="fc-pages">${[...UP.q, ...UP.a].map((p, k) => `<a href="${p.url}" download="${files[k].name}" title="Save"><img src="${p.url}" alt=""></a>`).join('')}</div>` : ''}`;
    const sh = $('#fcShare'); if (sh) sh.addEventListener('click', async () => { try { await navigator.share({ files, text }); } catch (x) { if (x && x.name !== 'AbortError') window.open(waLink(text), '_blank', 'noopener'); } });
    sfx('chime'); d.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });
})();

/* ---------- leaderboard card ----------
   Sample rows until the real board is switched on: set RA_CONFIG.leaderboardLive = true once the
   public_leaderboard RPC exists; real rows (with a profile photo when the student has added one)
   replace the sample as soon as 50 papers have been checked. */
(() => {
  const el = $('#lbCard'); if (!el) return;
  const STG = [['Starter', 0, '#8A7F76'], ['Bronze', 50, '#C07A3E'], ['Silver', 60, '#A3AEB9'], ['Gold', 70, '#D9A520'], ['Platinum', 80, '#5C93BF'], ['Diamond', 90, '#8A6CF0']];
  const stage = v => STG.reduce((a, s) => v >= s[1] ? s : a, STG[0]);
  /* [name, campus, score, places moved since the last test, photo URL or ''] */
  const SAMPLE = [
    ['Ayesha K.', 'TP Core · Gulshan', 96.4, 2, ''], ['Hamza R.', 'Burraq · Defence', 95.1, 0, ''], ['Zainab M.', "Maniya's · Bahadurabad", 93.8, 1, ''],
    ['Abdullah S.', 'Online', 91.2, -1, ''], ['Fatima N.', 'TCR · North Nazimabad', 89.7, 3, ''], ['Usman A.', 'TP Core · Jauhar', 88.3, 0, ''],
    ['Maryam T.', 'Burraq · Defence', 86.9, -2, ''], ['Ibrahim H.', "Maniya's · Bahadurabad", 84.5, 1, ''], ['Hira B.', 'Burraq · Defence', 82.2, 2, '']
  ];
  let rows = SAMPLE, sample = true, scope = 'all';
  const ini = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const MEDAL = ['#E2B33C', '#C9D1D9', '#C98B52'];
  const medal = k => `<svg class="lv-medal" viewBox="0 0 32 40" aria-label="Rank ${k + 1}"><path d="M9 0h6l3 12h-6zM17 0h6l-3 12h-6z" fill="${k === 0 ? '#195739' : k === 1 ? '#3D5A73' : '#7A4A2A'}"/><circle cx="16" cy="25" r="12" fill="${MEDAL[k]}"/><circle cx="16" cy="25" r="9" fill="none" stroke="rgba(0,0,0,.18)"/><text x="16" y="29.5" text-anchor="middle" font-size="12" font-weight="900" fill="#1b1b14" font-family="Archivo Wide,sans-serif">${k + 1}</text></svg>`;
  const av = (r, big) => { const s = stage(r[2]); return `<span class="lv-av${big ? ' lv-av--big' : ''}" style="--c:${s[2]}">${r[4] ? `<img src="${esc(r[4])}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<em>${esc(ini(r[0]))}</em></span>`; };
  const tr = t => t > 0 ? `<span class="lv-tr up" title="Up ${t} since the last test">▲ ${t}</span>` : t < 0 ? `<span class="lv-tr dn" title="Down ${-t} since the last test">▼ ${-t}</span>` : `<span class="lv-tr eq" title="Same place">=</span>`;
  function draw() {
    const mine = 'Burraq · Defence', list = (scope === 'all' ? rows : rows.filter(r => r[1] === mine)).slice(0, 8);
        el.innerHTML = `<div class="lv-h"><div class="lv-ttl"><span class="lv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/></svg></span><div><b>Leaderboard</b><small>${sample ? 'Sample board · live once 50 papers are checked' : 'Updated after every approved test'}</small></div></div>
        <div class="lv-seg" role="group" aria-label="Board"><button type="button" data-sc="all" aria-pressed="${scope === 'all'}">All students</button><button type="button" data-sc="campus" aria-pressed="${scope === 'campus'}">My campus</button></div></div>
      ${list.length ? `<div class="lv-pod">${[1, 0, 2].filter(k => list[k]).map(k => { const r = list[k], s = stage(r[2]); return `<div class="lv-p lv-p--${k + 1}">${medal(k)}${av(r, k === 0)}${k === 0 ? '<small class="lv-crown">Top of the class</small>' : ''}<b class="lv-nm">${esc(r[0])}</b><span class="lv-cm">${esc(r[1])}</span><strong>${r[2].toFixed(1)}</strong><span class="lv-chip" style="--c:${s[2]}">${s[0]}</span>${tr(r[3])}</div>`; }).join('')}</div>` : ''}
      <ol class="lv-list" start="4">${list.slice(3).map((r, j) => { const k = j + 3, s = stage(r[2]); return `<li><span class="lv-rk"><i>${k + 1}</i></span>${av(r)}<span class="lv-who"><b>${esc(r[0])}</b><small>${esc(r[1])}</small></span><span class="lv-chip" style="--c:${s[2]}">${s[0]}</span><span class="lv-sc"><b>${r[2].toFixed(1)}</b><i style="--v:${r[2]}%;--c:${s[2]}"></i></span>${tr(r[3])}</li>`; }).join('')}
        <li class="lv-me"><span class="lv-rk"><i>?</i></span><span class="lv-av lv-av--me"><em>You</em></span><span class="lv-who"><b>Your name here</b><small>After your first approved test</small></span><span class="lv-chip lv-chip--ghost">Starter</span><span class="lv-sc"><b>—</b><i style="--v:0%"></i></span><span class="lv-tr up">▲</span></li></ol>
      <div class="lv-scale" aria-label="Stages by score"><div class="lv-rail">${STG.map((s, k) => `<i style="--c:${s[2]};--x:${k / (STG.length - 1) * 100}%"></i>`).join('')}</div><div class="lv-lbl">${STG.map((s, k) => `<span style="--x:${k / (STG.length - 1) * 100}%;--c:${s[2]}"><b>${s[0]}</b>${s[1]}+</span>`).join('')}</div></div>`;
  }
  el.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (!b) return; scope = b.dataset.sc; draw(); });
  draw();
  const live = () => (window.RA_CONFIG || {}).leaderboardLive && rpc('public_leaderboard', {}).then(r => {
    if (!r || !(r.papers_checked >= 50) || !Array.isArray(r.rows) || !r.rows.length) return;
    rows = r.rows.map(x => [x.name, x.campus || 'Online', +x.score, +x.trend || 0, x.photo || '']); sample = false; draw();
  });
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', live, { once: true }) : live();
})();

/* ---------- FAQ: one open at a time ---------- */
(() => {
  const list = $('#faqList'); if (!list) return;
  $$('details', list).forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('details', list).forEach(o => { if (o !== d) o.open = false; }); }));
})();
})();
