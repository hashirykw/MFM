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
  { id: 'pack-all', k: 'full', price: 8000, code: 'Notes + workbooks · Papers 1 & 2', lvl: 'Full Study Pack', t: 'The full MFM Study Pack', d: 'Workbooks and notes included: Paper 1 and Paper 2 notes, and Paper 1 and Paper 2 workbooks with marking schemes. All 12 books, 2026–27 edition.', img: '/photos/study-pack.webp?v=5', covers: ['nt-1-12', 'wb-1-1', 'nt-2-12', 'wb-2-1'], hot: 1 },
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
  let items = store.get('ilm-cart', []).filter(i => i && byId(i.id) && byId(i.id).k !== 'lec' && byId(i.id).k !== 'old' && ['print', 'pdf'].includes(i.f)).map(i => ({ ...i, f: 'print' }));
  let campusList = null;
  const campuses = async () => campusList || (campusList = await rpc('signup_campuses', {}).then(r => (Array.isArray(r) ? r : (r && r.campuses) || [])).catch(() => []));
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
        <fieldset class="hc-pay"><legend>How would you like to pay?</legend>
          <label><input type="radio" name="hcPay" value="bank" checked><span><b>Pay online now</b><small>Bank transfer to Sir Fazil's account. Checked within the hour.</small></span></label>
          <label><input type="radio" name="hcPay" value="cod"><span><b>Cash on delivery</b><small>Pay the courier. Sir Fazil's team calls you to confirm.</small></span></label>
          <label><input type="radio" name="hcPay" value="campus"><span><b>Pay and collect at your campus</b><small>Sir Fazil's team tells you when it's ready.</small></span></label>
        </fieldset>
        <fieldset class="hc-pay hc-get" id="hcGet"><legend>How should we get it to you?</legend>
          <label><input type="radio" name="hcGet" value="courier" checked><span><b>Courier to my address</b></span></label>
          <label><input type="radio" name="hcGet" value="campus"><span><b>I'll collect it at my campus</b></span></label>
        </fieldset>
        <label class="field"><span>Name *</span><input class="input" id="hcName" autocomplete="name" maxlength="60"></label>
        <label class="field"><span>WhatsApp number *</span><input class="input" id="hcPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="03xx xxxxxxx"></label>
        <label class="field" id="hcEmailF"><span id="hcEmailL">Email *</span><input class="input" id="hcEmail" type="email" inputmode="email" autocomplete="email" maxlength="120"><small class="lx-help" id="hcEmailH">Use your real email: your payment confirmation is sent there.</small></label>
        <label class="field" id="hcCityF"><span>City *</span><input class="input" id="hcCity" autocomplete="address-level2" maxlength="60"></label>
        <label class="field" id="hcAddrF"><span>Delivery address *</span><input class="input" id="hcAddr" autocomplete="street-address" maxlength="200"></label>
        <label class="field" id="hcCampF" hidden><span>Your campus *</span><select class="input" id="hcCamp"><option value="">Choose your campus</option></select></label>
        <p class="hc-note" id="hcDelNote">Delivery charges depend on your city. Sir Fazil's team confirms them with you on WhatsApp.</p>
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
    $('#hcForm', el).addEventListener('change', e => { if (e.target.name === 'hcPay' || e.target.name === 'hcGet') mode(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('open')) close(); });
  }
  function render() {
    const b = $('#hcBody', el), f = $('#hcForm', el);
    $('#hcDone', el).hidden = true;
    if (!items.length) { b.innerHTML = `<div class="hc-empty"><p>Your cart is empty.</p><a class="btn btn--sm" href="#notes" data-hc-x>Browse the notes</a></div>`; f.hidden = true; $('#hcCount', el).textContent = ''; return; }
    f.hidden = false; $('#hcCount', el).textContent = items.length + (items.length === 1 ? ' item' : ' items');
    b.innerHTML = items.map((i, k) => { const p = byId(i.id); const qty = i.f === 'access' ? `<div class="hc-q"><button type="button" data-q="-1" data-k="${k}" aria-label="Remove">×</button></div>` : `<div class="hc-q" role="group" aria-label="Quantity"><button type="button" data-q="-1" data-k="${k}" aria-label="${i.q === 1 ? 'Remove' : 'One less'}">${i.q === 1 ? '×' : '−'}</button><span>${i.q}</span><button type="button" data-q="1" data-k="${k}" aria-label="One more">+</button></div>`;
      return `<div class="hc-i"><img src="${p.img}" alt="" width="54" height="76" loading="lazy"><div class="hc-it"><b>${esc(p.t)}</b><small>${esc(p.code)}${p.price ? ` · <b class="hc-pp">${rs(p.price)}</b>` : ''}</small>${true ? `<span class="hc-acc hc-acc--p">Printed copy. The soft copy is free to read on the website.</span>` : `<div class="hc-fmt" role="group" aria-label="Format"><button type="button" data-fmt="print" data-k="${k}" aria-pressed="${i.f === 'print'}">Printed</button><button type="button" data-fmt="pdf" data-k="${k}" aria-pressed="${i.f === 'pdf'}">Soft copy</button></div>`}</div>${qty}</div>`; }).join('')
      + (() => { const pr = items.filter(i => byId(i.id).price), un = items.length - pr.length, tot = pr.reduce((a, i) => a + byId(i.id).price * i.q, 0); return `<div class="hc-tot">${pr.length ? `<span>Total${un ? ' for the packs' : ''}</span><b>${rs(tot)}</b>` : ''}<small>${un ? 'Section lectures are priced by the team when they contact you.' : 'Printed copies. Delivery charges depend on your city and are agreed on WhatsApp.'}</small></div>`; })();
    mode();
  }
  // the form follows the payment choice
  function mode() {
    if (!el) return;
    const pay = ($('input[name="hcPay"]:checked', el) || {}).value || 'bank', get = ($('input[name="hcGet"]:checked', el) || {}).value || 'courier';
    const atCampus = pay === 'campus' || (pay === 'bank' && get === 'campus');
    $('#hcGet', el).hidden = pay !== 'bank';
    $('#hcAddrF', el).hidden = atCampus; $('#hcCityF', el).hidden = atCampus; $('#hcDelNote', el).hidden = atCampus;
    $('#hcCampF', el).hidden = !atCampus;
    $('#hcEmailL', el).textContent = pay === 'bank' ? 'Email *' : 'Email (optional)'; $('#hcEmailH', el).hidden = pay !== 'bank';
    $('#hcSend', el).innerHTML = (pay === 'bank' ? 'Continue to payment ' : 'Place my order ') + ARR;
    if (atCampus) campuses().then(list => { const sel = $('#hcCamp', el); if (sel.options.length > 1) return; sel.insertAdjacentHTML('beforeend', list.filter(c => c && c.name).map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('')); });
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
  let order = null, slipFile = null;
  async function send(e) {
    e.preventDefault();
    const nm = $('#hcName', el), ph = $('#hcPhone', el), em = $('#hcEmail', el), city = $('#hcCity', el), ad = $('#hcAddr', el), camp = $('#hcCamp', el), err = $('#hcErr', el), btn = $('#hcSend', el);
    if ($('#hcWeb', el).value) return;
    const pay = ($('input[name="hcPay"]:checked', el) || {}).value || 'bank', get = pay === 'bank' ? (($('input[name="hcGet"]:checked', el) || {}).value || 'courier') : pay === 'campus' ? 'campus' : 'courier';
    const atCampus = get === 'campus', pr = V.phone(ph.value);
    const checks = [[nm, V.name(nm.value), 'Add your name (letters only).'], [ph, pr.ok, V.phoneMsg(pr, 'WhatsApp number')],
      [em, pay === 'bank' ? V.email(em.value) : (!em.value.trim() || V.email(em.value)), 'Enter a real email address, like you@gmail.com.'],
      [city, atCampus || city.value.trim().length >= 2, 'Add your city.'], [ad, atCampus || ad.value.trim().length >= 8, 'Add your full delivery address.'],
      [camp, !atCampus || !!camp.value, 'Choose your campus.']];
    let first = null; checks.forEach(([i, ok, m]) => { bad(i, !ok); if (!ok && !first) first = [i, m]; });
    if (first) { err.textContent = first[1]; first[0].focus(); sfx('err'); return; }
    err.textContent = '';
    order = { kind: 'book', items: items.map(i => ({ id: i.id, q: i.q })), pay, delivery: get, name: nm.value.trim(), phone: pr.e164, show: pr.show, email: em.value.trim(),
      city: atCampus ? '' : city.value.trim(), address: atCampus ? '' : ad.value.trim(), campus_id: '', campus: atCampus ? camp.value : '',
      total: items.reduce((t, i) => t + (byId(i.id).price || 0) * i.q, 0), lines: items.map(i => `• ${byId(i.id).t} × ${i.q} · ${rs((byId(i.id).price || 0) * i.q)}`) };
    if (pay === 'bank') return payStep();
    btn.dataset.state = 'loading';
    const r = await rpc('submit_order', { p: { ...order, device: DEVICE } });
    btn.removeAttribute('data-state');
    if (r && r.reason === 'too_many') { err.textContent = 'Too many orders from this number in the last hour. Please message the team on WhatsApp instead.'; return; }
    done(r && r.ok ? r.id : null);
  }
  // pay online: Sir's account, the exact amount, then the screenshot (checked like the lecture payments)
  function payStep() {
    $('#hcForm', el).hidden = true; $('#hcBody', el).innerHTML = '';
    const d = $('#hcDone', el); d.hidden = false; slipFile = null;
    d.innerHTML = `<h3>Pay ${rs(order.total)}</h3><p>Send exactly <b>${rs(order.total)}</b> to Sir Fazil's account, then upload the screenshot.</p>
      ${(window.RA_CONFIG && RA_CONFIG.payCard) ? RA_CONFIG.payCard(rs(order.total)) : ''}
      <label class="lx-drop" id="hcDrop"><input type="file" id="hcSlip" accept="image/*,application/pdf" hidden><span class="lx-di">⇪</span><b>Upload the payment screenshot</b><small>Photo or PDF</small></label>
      <div class="lx-prev" id="hcPrev" hidden><img alt="Your payment screenshot"><span></span></div>
      <p class="fc-err" id="hcErr2" role="alert"></p>
      <div class="lx-row" style="width:100%"><button class="link" type="button" id="hcBack">Back</button><button class="btn btn--gold" type="button" id="hcPaid" disabled>Send for checking ${ARR}</button></div>`;
    $('#hcSlip', d).addEventListener('change', ev => {
      const f = ev.target.files[0], er = $('#hcErr2', d); er.textContent = ''; slipFile = null; $('#hcPaid', d).disabled = true;
      if (!f) return;
      if (f.size > 6 * 1024 * 1024) { er.textContent = 'That file is over 6 MB. Send a screenshot instead.'; return; }
      slipFile = f; const pv = $('#hcPrev', d); pv.hidden = false; $('#hcDrop', d).hidden = true;
      const im = $('img', pv); if (/^image\//.test(f.type)) im.src = URL.createObjectURL(f); else im.hidden = true; $('span', pv).textContent = f.name;
      $('#hcPaid', d).disabled = false;
    });
    $('#hcBack', d).addEventListener('click', () => { d.hidden = true; render(); });
    $('#hcPaid', d).addEventListener('click', async () => {
      const b = $('#hcPaid', d), er = $('#hcErr2', d); if (!slipFile) return;
      b.dataset.state = 'loading'; b.disabled = true;
      const fd = new FormData();
      Object.entries({ purpose: 'order', kind: 'book', items: JSON.stringify(order.items), delivery: order.delivery, name: order.name, phone: order.phone, email: order.email,
        city: order.city, address: order.address, campus: order.campus, proofType: 'Bank transfer', device: DEVICE || '' }).forEach(([k, v]) => fd.append(k, v));
      fd.append('proof', slipFile, slipFile.name || 'slip.jpg');
      let r = null; try { r = await (await fetch(DB_URL + '/functions/v1/fee-slip', { method: 'POST', body: fd })).json(); } catch (x) { r = null; }
      b.removeAttribute('data-state'); b.disabled = false;
      if (!r || !r.ok) { er.textContent = r && r.reason === 'too_many' ? 'Too many tries. Please try again in an hour.' : 'We couldn’t send it just now. Check your internet and try again.'; return; }
      done(r.id, true);
    });
  }
  function done(id, paid) {
    $('#hcForm', el).hidden = true; $('#hcBody', el).innerHTML = '';
    const d = $('#hcDone', el); d.hidden = false;
    const msg = `Assalam o Alaikum, my order${id ? ' #' + id : ''}:\n\n${order.lines.join('\n')}\nTotal: ${rs(order.total)}\n\nName: ${order.name}\nWhatsApp: ${order.show}\n${order.campus ? 'Collect at: ' + order.campus : 'City: ' + order.city + '\nAddress: ' + order.address}\nPayment: ${order.pay === 'bank' ? 'paid online' : order.pay === 'cod' ? 'cash on delivery' : 'at the campus'}`;
    d.innerHTML = id
      ? `<span class="hc-tick">✓</span><h3>${paid ? 'Payment sent for checking' : 'Order placed'}</h3><p>Order <b>#${esc(String(id))}</b> · ${rs(order.total)}. ${paid
          ? `Sir Fazil's team checks payments every 15 minutes. Once yours is confirmed you'll get an email at <b>${esc(order.email)}</b>, and the team messages you on WhatsApp${order.campus ? ' when it’s ready to collect' : ' about delivery'}.`
          : `Sir Fazil's team will call or WhatsApp you at <b>${esc(order.show)}</b> to confirm${order.pay === 'cod' ? ' your address and the delivery charge' : ' when it’s ready at ' + esc(order.campus)}.`}</p>
        <a class="btn btn--wa btn--sm" href="${waLink(msg)}" target="_blank" rel="noopener">Message the team</a><button class="link" type="button" data-hc-x>Keep browsing</button>`
      : `<span class="hc-tick">!</span><h3>Send it on WhatsApp</h3><p>We couldn't reach the order desk just now. Your order is written out; tap below and send it to the team.</p><a class="btn btn--wa btn--sm" href="${waLink(msg)}" target="_blank" rel="noopener">Send my order on WhatsApp</a>`;
    sfx(id ? 'chime' : 'soft');
    if (id) { items = []; save(); }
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
  const READ = { 'pack-all': '', 'p1-nt': 'nt-1-12', 'p2-nt': 'nt-2-12' };   // the notes booklets are free to read on the website
  const draw = flash => {
    grid.innerHTML = P.filter(p => p.k === 'full' || p.k === 'pack').map(p => {
      const f = fmt[p.id] || 'print';
      return `<article class="pd${p.k === 'full' ? ' pd--full' : ''}${p.hot ? ' pd--hot' : ''}${flash ? ' pd--flash' : ''}" data-id="${p.id}">
        <div class="pd-img pd-img--pack">${p.k === 'full' ? `<img class="pd-photo" src="${p.img}" alt="The MFM Study Pack: notes booklets and workbooks" width="800" height="1132" loading="lazy" decoding="async">` : ''}<span class="pd-fan" style="--n:${p.covers.length}">${p.covers.map((c, k) => `<img src="${COVER(c)}" alt="" width="300" height="424" loading="lazy" decoding="async" style="--k:${k}">`).join('')}</span><span class="pd-tag${p.hot ? ' pd-tag--hot' : ''}">${esc(p.lvl)}</span></div>
        <div class="pd-b"><small class="pd-code">${esc(p.code)}</small><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>${p.k === 'full' ? '<ul class="pd-inc"><li>Paper 1 Notes</li><li>Paper 2 Notes</li><li>Paper 1 Workbooks</li><li>Paper 2 Workbooks</li></ul>' : ''}
          <p class="pd-price pd-price--set">${rs(p.price)} <small>printed copy, delivered</small></p>
          ${READ[p.id] != null ? `<button class="pd-read" type="button" data-read="${READ[p.id]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Read the soft copy free</button>` : ''}
          <div class="pd-act"><button class="btn btn--sm" type="button" data-add="${p.id}" data-f="${f}">Add to cart</button><button class="btn btn--sm btn--gold" type="button" data-add="${p.id}" data-f="${f}" data-buy="1">${p.k === 'full' ? 'Buy full Study Pack' : 'Buy now'}</button></div>
        </div></article>`;
    }).join('');
  };
  grid.addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (!b) return; const card = b.closest('.pd'); fmt[card.dataset.id] = b.dataset.pf; $$('[data-pf]', card).forEach(x => x.setAttribute('aria-pressed', String(x === b))); $$('[data-add]', card).forEach(x => { x.dataset.f = b.dataset.pf; }); });
  draw();
  document.addEventListener('click', e => { if (e.target.closest('[data-shop]')) { draw(true); go('#notes'); } });
})();

/* ---------- recorded lectures: pick sections, pay Sir's account, the login arrives by email ----------
   Prices: one section Rs 3,000 · a whole paper Rs 11,000 · all 8 Rs 20,000 (the database works the price out
   again, so this is only the display). Someone who already bought sections uses the same WhatsApp and email and
   pays only the difference. */
(() => {
  const g = $('#sxGrid'); if (!g) return;
  const ONE = 3000, PAPER = 11000, ALL = 20000;
  const code = s => s[0].replace('-', '.');
  const price = set => {
    const n1 = [...set].filter(x => x[0] === '1').length, n2 = [...set].filter(x => x[0] === '2').length;
    let p = (n1 === 4 ? PAPER : n1 * ONE) + (n2 === 4 ? PAPER : n2 * ONE);
    return n1 + n2 === 8 ? Math.min(p, ALL) : p;
  };
  const checks = set => set.size >= 8 ? 100 : set.size * 10;
  const pick = new Set(store.get('mfm-lec-pick', []).filter(x => /^[12]\.[1-4]$/.test(x)));
  const keep = () => store.set('mfm-lec-pick', [...pick]);
  const P1 = ['1.1', '1.2', '1.3', '1.4'], P2 = ['2.1', '2.2', '2.3', '2.4'];

  const bundles = `<div class="lx-bund">
    <button type="button" class="lx-b" data-bund="p1"><small>Paper 1 · 4 sections</small><b>${rs(PAPER)}</b><s>${rs(ONE * 4)}</s><span>Save Rs 1,000 · 40 checks</span></button>
    <button type="button" class="lx-b lx-b--top" data-bund="all"><em>Best value</em><small>Full course · all 8 sections</small><b>${rs(ALL)}</b><s>${rs(ONE * 8)}</s><span>Save Rs 4,000 · 100 checks</span></button>
    <button type="button" class="lx-b" data-bund="p2"><small>Paper 2 · 4 sections</small><b>${rs(PAPER)}</b><s>${rs(ONE * 4)}</s><span>Save Rs 1,000 · 40 checks</span></button>
  </div>`;
  g.innerHTML = bundles + `<div class="sx-cols">` + [1, 2].map(pp => `<div class="sx-col"><p class="sx-h"><b>Paper ${pp}</b><span>${pp === 1 ? 'The Qur’an, the Prophet, the first community' : 'The Hadiths, the Caliphs, faith and the Pillars'}</span></p>`
    + SECTIONS.filter(s => s[1] === pp).map(s => `<article class="sx" data-sec="${code(s)}"><img src="${COVER('wb-' + s[0])}" alt="" width="84" height="119" loading="lazy" decoding="async"><div class="sx-b"><small>Section ${code(s)} · <b class="sx-pr">${rs(ONE)}</b></small><h3>${esc(s[3])}</h3><p>${esc(s[4])}</p></div><div class="sx-act"><button class="btn btn--sm sx-pick" type="button" data-pick="${code(s)}" aria-pressed="false"><span class="sx-off">+ Add</span><span class="sx-on">✓ Added</span></button></div></article>`).join('') + '</div>').join('') + `</div>
    <div class="lx-tray" id="lxTray" hidden><div class="lx-t"><b id="lxSum"></b><small id="lxHint"></small></div><div class="lx-tb"><button class="link" type="button" data-lx-clear>Clear</button><button class="btn btn--gold" type="button" data-lx-buy>Buy now ${ARR}</button></div></div>`;

  const tray = $('#lxTray');
  function draw() {
    $$('[data-pick]', g).forEach(b => { const on = pick.has(b.dataset.pick); b.setAttribute('aria-pressed', on); b.closest('.sx').classList.toggle('on', on); });
    tray.hidden = !pick.size;
    if (!pick.size) return;
    const pr = price(pick), full = pick.size * ONE;
    $('#lxSum', tray).innerHTML = `${pick.size} section${pick.size > 1 ? 's' : ''} · ${rs(pr)}${pr < full ? ` <s>${rs(full)}</s>` : ''}`;
    // the upgrade nudge: what a little more buys
    const n1 = P1.filter(x => pick.has(x)).length, n2 = P2.filter(x => pick.has(x)).length;
    let hint = `${checks(pick)} paper checks included`;
    if (pick.size < 8) {
      const toAll = ALL - pr;
      if (n1 && n1 < 4) hint = `Pay ${rs(PAPER - n1 * ONE)} more for the whole of Paper 1 · ${rs(toAll)} more for the full course`;
      else if (n2 && n2 < 4) hint = `Pay ${rs(PAPER - n2 * ONE)} more for the whole of Paper 2 · ${rs(toAll)} more for the full course`;
      else hint = `Pay ${rs(toAll)} more for the full course (all 8 sections, 100 checks)`;
    }
    $('#lxHint', tray).textContent = hint;
  }
  g.addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (b) { const c = b.dataset.pick; pick.has(c) ? pick.delete(c) : pick.add(c); keep(); draw(); sfx('pop'); return; }
    const u = e.target.closest('[data-bund]');
    if (u) { pick.clear(); (u.dataset.bund === 'p1' ? P1 : u.dataset.bund === 'p2' ? P2 : P1.concat(P2)).forEach(x => pick.add(x)); keep(); draw(); sfx('pop'); Buy.open(); return; }
    if (e.target.closest('[data-lx-clear]')) { pick.clear(); keep(); draw(); return; }
    if (e.target.closest('[data-lx-buy]')) Buy.open();
  });
  draw();

  /* ---------- the checkout: 1 choice · 2 details · 3 pay and upload the slip · done ---------- */
  const sessions = () => { const d = new Date(), y = d.getFullYear(), m = d.getMonth(); const k = m < 5 ? 0 : m < 10 ? 1 : 2; return [0, 1, 2].map(i => { const n = k + i; return (n % 2 ? 'Oct/Nov ' : 'May/June ') + (y + Math.floor(n / 2)); }); };
  const hex = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); };
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const Buy = (() => {
    let el = null, step = 1, quote = null, slip = null;
    const D = store.get('mfm-lec-form', {}) || {};
    function build() {
      el = document.createElement('div'); el.id = 'lxBuy'; el.className = 'hc lx-buy'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<div class="hc-scrim" data-lx-x></div><div class="hc-panel" role="dialog" aria-modal="true" aria-labelledby="lxT">
        <div class="hc-h"><div><b id="lxT">Recorded lectures</b><small id="lxStep"></small></div><button class="hc-x" type="button" data-lx-x aria-label="Close">×</button></div>
        <div class="hc-b lx-body" id="lxBody"></div></div>`;
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-lx-x]')) close(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('open')) close(); });
    }
    const field = (id, label, attrs = '', help = '') => `<label class="field"><span>${label}</span><input class="input" id="${id}" ${attrs}>${help ? `<small class="lx-help">${help}</small>` : ''}</label>`;
    function render() {
      const b = $('#lxBody', el), secs = [...pick].sort();
      $('#lxStep', el).textContent = step < 4 ? `Step ${step} of 3` : 'Sent';
      if (step === 1) {
        const pr = price(pick);
        b.innerHTML = `<p class="lx-lead">You're buying Sir Fazil's recorded lectures for:</p>
          <ul class="lx-list">${secs.map(c => { const s = SECTIONS.find(x => code(x) === c); return `<li><b>Section ${c}</b><span>${esc(s ? s[3] : '')}</span></li>`; }).join('')}</ul>
          <div class="lx-tot"><span>Total</span><b>${rs(pr)}</b></div>
          <ul class="lx-perks"><li>Watch as often as you like until your exam</li><li>${checks(pick)} paper checks by Sir Fazil's team</li><li>Your own student portal, and a parent portal</li></ul>
          <p class="lx-small">Bought a section before? Use the same WhatsApp and email on the next step and you only pay the difference.</p>
          <button class="btn btn--gold lx-go" type="button" data-lx-next>Continue ${ARR}</button>`;
      } else if (step === 2) {
        b.innerHTML = `<form class="lx-f" id="lxF" novalidate>
          ${field('lxName', 'Student’s full name *', `autocomplete="name" maxlength="60" value="${esc(D.name || '')}"`)}
          ${field('lxPh', 'Student’s WhatsApp *', `type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="03xx xxxxxxx" value="${esc(D.ph || '')}"`)}
          ${field('lxPh2', 'Parent’s WhatsApp *', `type="tel" inputmode="tel" maxlength="20" placeholder="A different number" value="${esc(D.ph2 || '')}"`, 'Your parent gets their own portal login on this number.')}
          ${field('lxPN', 'Parent’s name (optional)', `maxlength="60" value="${esc(D.pn || '')}"`)}
          ${field('lxEm', 'Your email *', `type="email" inputmode="email" autocomplete="email" maxlength="120" value="${esc(D.em || '')}"`)}
          <p class="lx-warn"><b>Use your real email.</b> Your portal ID and password are sent there as soon as your payment is checked. A wrong or made-up email means you won't get your login.</p>
          <label class="field"><span>Your exam *</span><select class="input" id="lxSes">${sessions().map(x => `<option${D.ses === x ? ' selected' : ''}>${x}</option>`).join('')}</select><small class="lx-help">The lectures stay open until this exam ends.</small></label>
          <label class="field"><span>Syllabus *</span><select class="input" id="lxSyl"><option value="2058"${D.syl !== '0493' ? ' selected' : ''}>O Level Islamiyat 2058</option><option value="0493"${D.syl === '0493' ? ' selected' : ''}>IGCSE Islamic Studies 0493</option></select></label>
          <input class="hp" id="lxWeb" tabindex="-1" autocomplete="off" aria-hidden="true">
          <p class="fc-err" id="lxErr" role="alert"></p>
          <div class="lx-row"><button class="link" type="button" data-lx-back>Back</button><button class="btn btn--gold" type="submit" id="lxNext">See the amount ${ARR}</button></div></form>`;
        $('#lxF', el).addEventListener('submit', details);
      } else if (step === 3) {
        const card = (window.RA_CONFIG && RA_CONFIG.payCard) ? RA_CONFIG.payCard(rs(quote.amount)) : '';
        b.innerHTML = `${quote.paid_before ? `<p class="lx-good">You already have Section ${(quote.owned || []).join(', ')}. You pay only the difference: <b>${rs(quote.amount)}</b> instead of ${rs(quote.full)}.</p>` : ''}
          <p class="lx-lead">Send exactly <b>${rs(quote.amount)}</b> to Sir Fazil's account, then upload the screenshot.</p>${card}
          <label class="lx-drop" id="lxDrop"><input type="file" id="lxSlip" accept="image/*,application/pdf" hidden><span class="lx-di">⇪</span><b>Upload the payment screenshot</b><small>From your bank app, JazzCash or Easypaisa. Photo or PDF.</small></label>
          <div class="lx-prev" id="lxPrev" hidden><img alt="Your payment screenshot"><span></span><button class="link" type="button" data-reslip>Choose another</button></div>
          <p class="fc-err" id="lxErr2" role="alert"></p>
          <div class="lx-row"><button class="link" type="button" data-lx-back>Back</button><button class="btn btn--gold" type="button" id="lxSend" disabled>Send for checking ${ARR}</button></div>`;
        const inp = $('#lxSlip', el);
        inp.addEventListener('change', () => pickSlip(inp.files[0]));
      } else {
        b.innerHTML = `<div class="hc-done"><span class="hc-tick">✓</span><h3>Payment sent for checking</h3>
          <p>Order <b>#${esc(String(quote.id))}</b> · ${rs(quote.amount)}. Sir Fazil's team checks payments every 15 minutes. Once yours is confirmed, your portal ID and password arrive at <b>${esc(D.em)}</b>, usually within an hour.</p>
          <p class="lx-small">Keep this phone handy: it signs you in by itself once your login is ready. Check your spam folder if you don't see the email.</p>
          <button class="btn btn--sm" type="button" data-lx-x>Done</button></div>`;
      }
    }
    async function details(e) {
      e.preventDefault();
      const err = $('#lxErr', el); err.textContent = '';
      if ($('#lxWeb', el).value) return;
      const nm = $('#lxName', el), ph = $('#lxPh', el), ph2 = $('#lxPh2', el), em = $('#lxEm', el);
      const a = V.phone(ph.value), b = V.phone(ph2.value);
      const bad = [[nm, V.name(nm.value), 'Add the student’s name (letters only).'], [ph, a.ok, V.phoneMsg(a, 'WhatsApp number')], [ph2, b.ok, V.phoneMsg(b, 'parent’s WhatsApp')],
        [ph2, !(a.ok && b.ok && a.key === b.key), 'The parent’s number must be different from the student’s.'], [em, V.email(em.value), 'Enter a real email address, like you@gmail.com.']].find(x => !x[1]);
      if (bad) { err.textContent = bad[2]; bad[0].focus(); return; }
      Object.assign(D, { name: nm.value.trim(), ph: ph.value.trim(), ph2: ph2.value.trim(), pn: $('#lxPN', el).value.trim(), em: em.value.trim(), ses: $('#lxSes', el).value, syl: $('#lxSyl', el).value, e164: a.e164, e164b: b.e164 });
      store.set('mfm-lec-form', { name: D.name, ph: D.ph, ph2: D.ph2, pn: D.pn, em: D.em, ses: D.ses, syl: D.syl });
      const btn = $('#lxNext', el); btn.dataset.state = 'loading';
      const items = [...pick].map(c => 'lec-' + c);
      const q = await rpc('order_quote', { p: { kind: 'course', items, phone: D.e164, email: D.em } });
      btn.removeAttribute('data-state');
      if (q && q.reason === 'owned') { err.textContent = `You already have ${(q.owned || []).map(x => 'Section ' + x).join(', ')}. Pick a section you don't have yet.`; return; }
      quote = q && q.ok ? q : { ok: true, amount: price(pick), full: price(pick), paid_before: 0, owned: [] };
      quote.items = items;
      step = 3; render(); sfx('pop');
    }
    function pickSlip(f) {
      const er = $('#lxErr2', el); er.textContent = ''; slip = null; $('#lxSend', el).disabled = true;
      if (!f) return;
      if (f.size > 6 * 1024 * 1024) { er.textContent = 'That file is over 6 MB. Send a screenshot instead.'; return; }
      if (!/^image\/|application\/pdf/.test(f.type)) { er.textContent = 'Send a photo, screenshot or PDF.'; return; }
      slip = f;
      const pv = $('#lxPrev', el), img = $('img', pv); pv.hidden = false; $('#lxDrop', el).hidden = true;
      if (/^image\//.test(f.type)) { img.hidden = false; img.src = URL.createObjectURL(f); } else img.hidden = true;
      $('span', pv).textContent = f.name;
      $('#lxSend', el).disabled = false;
    }
    async function send() {
      const er = $('#lxErr2', el), btn = $('#lxSend', el); er.textContent = '';
      if (!slip) { er.textContent = 'Upload the payment screenshot first.'; return; }
      btn.dataset.state = 'loading'; btn.disabled = true;
      const secret = hex(32);
      const fd = new FormData();
      Object.entries({ purpose: 'order', kind: 'course', items: JSON.stringify(quote.items), name: D.name, phone: D.e164, parentPhone: D.e164b, parentName: D.pn, email: D.em,
        session: D.ses, syllabus: D.syl, proofType: 'Bank transfer', device: DEVICE || '', claim: await sha(secret) }).forEach(([k, v]) => fd.append(k, v));
      fd.append('proof', slip, slip.name || 'slip.jpg');
      let r = null;
      try { r = await (await fetch(DB_URL + '/functions/v1/fee-slip', { method: 'POST', body: fd })).json(); } catch (e) { r = null; }
      btn.removeAttribute('data-state'); btn.disabled = false;
      if (!r || !r.ok) {
        const why = { email: 'Check your email address.', parent_phone: 'Check the parent’s WhatsApp number.', same_phone: 'The parent’s number must be different.', owned: 'You already have these sections.',
          too_many: 'Too many tries from this number. Please try again in an hour.', file_type: 'Send a photo, screenshot or PDF.', too_big: 'That file is too big. Send a screenshot.' }[r && r.reason];
        er.textContent = why || 'We couldn’t send it just now. Check your internet and try again, or message the team on WhatsApp.';
        return;
      }
      const claims = (store.get('xa-claims', []) || []).filter(c => Date.now() - c.at < 7 * 864e5);
      claims.push({ q: r.id, s: secret, at: Date.now(), k: 'existing' }); store.set('xa-claims', claims);
      quote.id = r.id; if (r.amount) quote.amount = r.amount;
      pick.clear(); keep(); draw();
      step = 4; render(); sfx('chime');
    }
    function open() { if (!pick.size) return; if (!el) build(); step = 1; render(); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('hc-lock'); }
    function close() { if (!el) return; el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('hc-lock'); }
    document.addEventListener('click', e => {
      if (!el || !el.contains(e.target)) return;
      if (e.target.closest('[data-lx-next]')) { step = 2; render(); }
      else if (e.target.closest('[data-lx-back]')) { step = Math.max(1, step - 1); render(); }
      else if (e.target.closest('[data-reslip]')) { $('#lxSlip', el).value = ''; $('#lxPrev', el).hidden = true; $('#lxDrop', el).hidden = false; slip = null; $('#lxSend', el).disabled = true; }
      else if (e.target.closest('#lxSend')) send();
    });
    return { open, close };
  })();
  window.MFM_BUY = Buy;
})();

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
      <p>Register with Sir Fazil to keep sending papers: 20 checks a month for campus students, or buy recorded lectures with 10 checks per section.</p>
      <div class="hero-cta" style="margin-top:18px"><a class="btn btn--gold" href="#register">Register now ${ARR}</a><button class="btn btn--line" type="button" data-fc-look>See your checked answers</button></div>`;
  }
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
  const MODE = () => (($('input[name="fcMode"]:checked', form) || {}).value === 'team' ? 'team' : 'instant');
  const upload = async (blob, i) => {
    const path = `free/${DEV}/${crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16))}.jpg`;
    const r = await fetch(`${DB_URL}/storage/v1/object/papers/${path}`, { method: 'POST', headers: { apikey: DB_KEY, Authorization: 'Bearer ' + DB_KEY, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: blob });
    if (!r.ok) throw new Error('upload ' + i);
    return path;
  };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if ($('#fcWeb').value) return;
    if (!check1()) return step(1); if (!check2()) return step(2); if (!check3()) return step(3);
    const btn = $('#fcSend'); btn.dataset.state = 'loading'; err(4, '');
    let images = [];
    try { for (const [k, p] of [...UP.q, ...UP.a].entries()) images.push(await upload(p.blob, k)); }
    catch (x) { btn.removeAttribute('data-state'); return err(4, 'Your photos couldn’t be uploaded. Check your internet and try again.'); }
    const mode = MODE();
    const res = await rpc('free_check_submit', { p: { name: F.name.value.trim(), email: F.email.value.trim(), phone: P1.e164, phone2: P2.e164, exam: F.exam.value, session: F.sess.value,
      mode, device: DEV, images, question_photos: UP.q.length, question: qT(), answer: aT() } });
    btn.removeAttribute('data-state');
    if (!res || !res.ok) {
      const why = { used: `This number or email has used all ${res && res.limit || LIMIT} free checks. Register to keep sending papers.`, too_many: 'Too many checks from this network in the last hour. Try again later.',
        same_phone: 'The second number must be different.', phone: 'Check both phone numbers.', email: 'Check your email address.', name: 'Check your name.',
        question: 'Add the question (a photo, or type it).', answer: 'Add your answer (photos, or type it).', photo: 'Your photos couldn’t be matched. Please try again.' }[res && res.reason];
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
      <p class="fine">${res.left > 0 ? `${res.left} of ${res.limit} free checks left.` : 'That was your last free check.'}</p>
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

/* ---------- leaderboard card ----------
   Sample rows until the real board is switched on: set RA_CONFIG.leaderboardLive = true once the
   public_leaderboard RPC exists; real rows (with a profile photo when the student has added one)
   replace the sample as soon as 50 papers have been checked. */
(() => {
  const el = $('#lbCard'); if (!el) return;
  const STG = [['Starter', 0, '#8A7F76'], ['Bronze', 50, '#C07A3E'], ['Silver', 60, '#A3AEB9'], ['Gold', 70, '#D9A520'], ['Platinum', 80, '#5C93BF'], ['Diamond', 90, '#8A6CF0']];
  const stage = v => STG.reduce((a, s) => v >= s[1] ? s : a, STG[0]);
  /* [name, campus, score, places moved since the last test, photo URL or '', student ID] */
  const SAMPLE = [
    ['Ayesha K.', 'TP Core · Gulshan', 96.4, 2, '', 'MFM-104'], ['Hamza R.', 'Burraq · Defence', 95.1, 0, '', 'MFM-221'], ['Zainab M.', "Maniya's · Bahadurabad", 93.8, 1, '', 'MFM-087'],
    ['Abdullah S.', 'Online', 91.2, -1, '', 'MFM-312'], ['Fatima N.', 'TCR · North Nazimabad', 89.7, 3, '', 'MFM-045'], ['Usman A.', 'TP Core · Jauhar', 89.7, 0, '', 'MFM-276'],
    ['Maryam T.', 'Burraq · Defence', 89.7, -2, '', 'MFM-158'], ['Ibrahim H.', "Maniya's · Bahadurabad", 84.5, 1, '', 'MFM-199'], ['Hira B.', 'Burraq · Defence', 82.2, 2, '', 'MFM-063'],
    ['Daniyal K.', 'TP Core · Gulshan', 80.4, 0, '', 'MFM-240'], ['Sana F.', 'Online', 78.9, 1, '', 'MFM-133'], ['Ahmed Z.', 'TP Core · Jauhar', 76.0, -1, '', 'MFM-301'],
    ['Areeba S.', 'TCR · North Nazimabad', 71.3, 0, '', 'MFM-112'], ['Bilal M.', 'Burraq · Defence', 66.8, 2, '', 'MFM-207'], ['Noor H.', "Maniya's · Bahadurabad", 61.5, 0, '', 'MFM-076'],
    ['Taha R.', 'Online', 57.2, -1, '', 'MFM-288'], ['Mahnoor A.', 'TP Core · Gulshan', 52.9, 1, '', 'MFM-145'], ['Saad Q.', 'Burraq · Defence', 47.4, 0, '', 'MFM-260']
  ];
  const MIN = 60;   // below 60% a student isn't shown, but still counts in "of N students" and can find their place by ID
  /* students level on score swap places on every visit */
  const order = list => { const out = [...list].sort((a, b) => b[2] - a[2]); for (let i = 0; i < out.length;) { let j = i; while (j < out.length && out[j][2] === out[i][2]) j++; for (let k = j - 1; k > i; k--) { const r = i + Math.floor(Math.random() * (k - i + 1)); [out[k], out[r]] = [out[r], out[k]]; } i = j; } return out; };
  let rows = order(SAMPLE), sample = true, scope = 'all', found = null;
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const num = n => n.toLocaleString('en-PK');
  const ini = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const MEDAL = ['#E2B33C', '#C9D1D9', '#C98B52'];
  const medal = k => `<svg class="lv-medal" viewBox="0 0 32 40" aria-label="Rank ${k + 1}"><path d="M9 0h6l3 12h-6zM17 0h6l-3 12h-6z" fill="${k === 0 ? '#195739' : k === 1 ? '#3D5A73' : '#7A4A2A'}"/><circle cx="16" cy="25" r="12" fill="${MEDAL[k]}"/><circle cx="16" cy="25" r="9" fill="none" stroke="rgba(0,0,0,.18)"/><text x="16" y="29.5" text-anchor="middle" font-size="12" font-weight="900" fill="#1b1b14" font-family="Archivo Wide,sans-serif">${k + 1}</text></svg>`;
  const av = (r, big) => { const s = stage(r[2]); return `<span class="lv-av${big ? ' lv-av--big' : ''}" style="--c:${s[2]}">${r[4] ? `<img src="${esc(r[4])}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<em>${esc(ini(r[0]))}</em></span>`; };
  const tr = t => t > 0 ? `<span class="lv-tr up" title="Up ${t} since the last test">▲ ${t}</span>` : t < 0 ? `<span class="lv-tr dn" title="Down ${-t} since the last test">▼ ${-t}</span>` : `<span class="lv-tr eq" title="Same place">=</span>`;
  function draw() {
    const pool = scope === 'all' ? rows : rows.filter(r => r[1] === scope), list = pool.filter(r => r[2] >= MIN).slice(0, 8);
    const camps = [...new Set(rows.map(r => r[1]))].sort();
        el.innerHTML = `<div class="lv-h"><div class="lv-ttl"><span class="lv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/></svg></span><div><b>Leaderboard</b><small>${sample ? 'Sample board · live once 50 papers are checked' : 'Updated after every approved test'}</small></div></div>
        <label class="lv-pick"><span class="sr-only">Select your campus</span><select data-lv-camp aria-label="Select your campus"><option value="all">All campuses</option>${camps.map(c => `<option${scope === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label></div>
      <form class="lv-find" data-lv-find><input name="id" placeholder="Find your place by student ID, e.g. MFM-145" autocomplete="off" aria-label="Student ID"><button class="btn btn--sm" type="submit">Find</button></form>
      ${found ? `<p class="lv-found${found.r ? '' : ' no'}">${found.r ? `<b>${esc(found.r[5])} · ${esc(found.r[0])}</b> is <b>${ord(found.k)}</b> of ${num(found.n)} students${scope !== 'all' ? ' at ' + esc(scope) : ''} · score ${found.r[2].toFixed(1)}${found.r[2] < MIN ? ' · not shown on the board until 60%' : ''}` : `No student with ID ${esc(found.q)}${scope !== 'all' ? ' at ' + esc(scope) : ''}.`}</p>` : ''}
      <p class="lv-total">${num(pool.length)} students${scope !== 'all' ? ' at ' + esc(scope) : ''} on the board · students under 60% are counted but not shown</p>
      ${list.length ? `<div class="lv-pod">${[1, 0, 2].filter(k => list[k]).map(k => { const r = list[k], s = stage(r[2]); return `<div class="lv-p lv-p--${k + 1}">${medal(k)}${av(r, k === 0)}${k === 0 ? '<small class="lv-crown">Top of the class</small>' : ''}<b class="lv-nm">${esc(r[0])}</b><span class="lv-cm">${esc(r[1])}</span><strong>${r[2].toFixed(1)}</strong><span class="lv-chip" style="--c:${s[2]}">${s[0]}</span>${tr(r[3])}</div>`; }).join('')}</div>` : ''}
      <ol class="lv-list" start="4">${list.slice(3).map((r, j) => { const k = j + 3, s = stage(r[2]); return `<li><span class="lv-rk"><i>${k + 1}</i></span>${av(r)}<span class="lv-who"><b>${esc(r[0])}</b><small>${esc(r[1])}</small></span><span class="lv-chip" style="--c:${s[2]}">${s[0]}</span><span class="lv-sc"><b>${r[2].toFixed(1)}</b><i style="--v:${r[2]}%;--c:${s[2]}"></i></span>${tr(r[3])}</li>`; }).join('')}
        <li class="lv-me"><span class="lv-rk"><i>?</i></span><span class="lv-av lv-av--me"><em>You</em></span><span class="lv-who"><b>Your name here</b><small>After your first approved test</small></span><span class="lv-chip lv-chip--ghost">Starter</span><span class="lv-sc"><b>—</b><i style="--v:0%"></i></span><span class="lv-tr up">▲</span></li></ol>
      <div class="lv-scale" aria-label="Stages by score"><div class="lv-rail">${STG.map((s, k) => `<i style="--c:${s[2]};--x:${k / (STG.length - 1) * 100}%"></i>`).join('')}</div><div class="lv-lbl">${STG.map((s, k) => `<span style="--x:${k / (STG.length - 1) * 100}%;--c:${s[2]}"><b>${s[0]}</b>${s[1]}+</span>`).join('')}</div></div>`;
  }
  el.addEventListener('change', e => { if (e.target.matches('[data-lv-camp]')) { scope = e.target.value; found = null; draw(); } });
  el.addEventListener('submit', e => {
    if (!e.target.matches('[data-lv-find]')) return; e.preventDefault();
    const q = e.target.id.value.trim().toUpperCase().replace(/^MFM-?/, 'MFM-').replace(/^(\d)/, 'MFM-$1'); if (!q) return;
    const pool = scope === 'all' ? rows : rows.filter(r => r[1] === scope), k = pool.findIndex(r => (r[5] || '').toUpperCase() === q || (r[5] || '').toUpperCase().replace(/^MFM-0+/, 'MFM-') === q.replace(/^MFM-0+/, 'MFM-'));
    found = { q, r: k >= 0 ? pool[k] : null, k: k + 1, n: pool.length }; draw();
    const f = $('.lv-find input', el); if (f) { f.value = q; }
  });
  draw();
  const live = () => (window.RA_CONFIG || {}).leaderboardLive && rpc('public_leaderboard', {}).then(r => {
    if (!r || !(r.papers_checked >= 50) || !Array.isArray(r.rows) || !r.rows.length) return;
    rows = order(r.rows.map(x => [x.name, x.campus || 'Online', +x.score, +x.trend || 0, x.photo || '', x.login_id || ''])); sample = false; draw();
  });
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', live, { once: true }) : live();
})();

/* ---------- FAQ: one open at a time ---------- */
(() => {
  const list = $('#faqList'); if (!list) return;
  $$('details', list).forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('details', list).forEach(o => { if (o !== d) o.open = false; }); }));
})();
})();
