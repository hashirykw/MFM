/* ============================================================================
   MOHAMMAD FAZIL MANIYA · Islamiyat · website settings
   THE ONLY FILE YOU EDIT. Every page reads it, so keep one copy beside them.
   Built by Nexlyr Solutions.

   Rule: a blank value hides that thing on the site. Nothing invented ever
   shows: no placeholder number, no made-up review, no fake result.
   ============================================================================ */

window.RA_CONFIG = {

  /* 1. WHO HE IS ------------------------------------------------------------ */
  name:      'Mohammad Fazil Maniya',
  fullName:  'Mohammad Fazil Maniya',
  shortName: 'Fazil Maniya',
  subject:   'Islamiyat',
  city:      'Karachi',
  yearsTeaching: 15,               // teaching since 2012 (Teach For Pakistan, Gizri)
  studentsMentored: 7000,          // "more than 7000 of his students have been mentored"

  /* 2. CONTACT -------------------------------------------------------------- */
  // ADD HIS WHATSAPP NUMBER HERE. While it is blank, every "message" button copies the
  // ready-written message and opens his Instagram instead, and the WhatsApp cards stay hidden.
  whatsapp:     '923332488819',
  // Demo logins shown as one-tap buttons under the portal sign-in. Make them in the admin panel (Students → Add),
  // then paste the ID and password here. Demo accounts open only the first pages of each book.
  demoLogins: [
    // { label: 'Demo · O Level 2058', id: 'MFM-0000', pw: 'MFM-2058-XXXX-XXXX' },
    // { label: 'Demo · IGCSE 0493',   id: 'MFM-0000', pw: 'MFM-2058-XXXX-XXXX' },
  ],    // international format, digits only, e.g. '923001234567'
  phoneDisplay: '0333 2488819',    // how it shows on the site, e.g. '0300 123 4567'
  phone2:       '',                // optional second number; blank = hidden
  email:        '',                // blank = hidden

  instagram: 'https://www.instagram.com/islamiyatwithmfm',
  facebook:  'https://www.facebook.com/share/1A18qs2DM8/',                   // blank = hidden (the home page shows a 'coming soon' button)
  tiktok:    'https://www.tiktok.com/@mohammad.fazil.maniya',                   // blank = the home page shows a 'coming soon' button
  youtube:   'https://www.youtube.com/@mohammadfazilmaniya',
  whatsappChannel: 'https://whatsapp.com/channel/0029VbC5v7R5EjxrJij3JH2V',
  recordedCourse: 'https://www.learnedguys.com/home/course/islamiyat-2058-o-level-0493-igcse-topical-recorded-course-by-m-fazil-maniya/45',

  /* Where he teaches. Remove a line to hide it.
     centres: { n: name, a: area, logo: '/logos/file.webp' or [two files] }. No logo = a lettered tile until one is added.
     Put a logo file in the /logos/ folder and write its name here. */
  campuses: [
    { name: 'Evening classes in Karachi', note: 'Evening · 5 areas', text: 'Evening batches at centres in Jauhar, Gulshan, North Nazimabad, Defence and Bahadurabad.', centres: [
      { n: 'TP Core', a: 'Jauhar & Gulshan', logo: '/logos/tpc.webp' },
      { n: 'TP Core · TCR', a: 'North Nazimabad', logo: ['/logos/tpc.webp', '/logos/tcr.webp'] },
      { n: 'TP Core · Burraq', a: 'Defence', logo: '/logos/tpc.webp' },
      { n: 'Maniya’s', a: 'Bahadurabad' }
    ] },
    { name: 'Live online', note: 'Pakistan & abroad', text: 'Live online batches for students across Pakistan and abroad, through four online academies.', centres: [
      { n: 'TP Core Online', a: 'Online', logo: '/logos/tpc.webp' },
      { n: 'Forte Institute', a: 'Online', logo: '/logos/forte.webp' },
      { n: 'Gives', a: 'Online', logo: '/logos/gives.webp' },
      { n: 'Max Academy', a: 'Online', logo: '/logos/max.webp' }
    ] },
    { name: 'Recorded course', note: 'LearnedGuys · Urdu', text: 'A 180-hour topical recorded course for 2058 and 0493, to watch at your own pace.', centres: [{ n: 'LearnedGuys', a: 'Recorded', logo: '/logos/learnedguys.webp' }] }
  ],
  /* Morning classes at schools now, and the schools he has taught at before. */
  morning: [
    { n: 'Head Start School System', logo: '/logos/hss.webp' }, { n: 'Froebel’s Education Centre', logo: '/logos/fec.webp' }, { n: 'Credo School', logo: '/logos/credo.webp' }, { n: 'The Academy', logo: '/logos/academy.webp' }
  ],
  previously: [
    { n: 'The Cedar School', logo: '/logos/cedar.webp' }, { n: 'The City School (PAF Chapter)', logo: '/logos/tcs.webp' }, { n: 'Beaconhouse School System', logo: '/logos/bss.webp' },
    { n: 'The Patriots School', logo: '/logos/patriots.webp' }, { n: 'Hexis College', logo: '/logos/hexis.webp' }, { n: 'Highbrow College', logo: '/logos/highbrow.webp' }, { n: 'Worth Schooling System', logo: '/logos/worth.webp' },
    { n: 'Yen Academy', logo: '/logos/yen.webp' }, { n: 'Mama Baby Care School', logo: '/logos/mbcs.webp' }, { n: 'Huffaz Exclusive Academy', logo: '/logos/huffaz.webp' }
  ],
  /* Affiliations on the home page and the About page: mornings, evenings, online.
     Current places (now: 1) come first and sit on their own row; earlier ones follow below.
     Got a logo? Put the file in /logos and add  logo: '/logos/name.webp'  to that line. */
  affiliations: {
    morning: [
      { n: 'Head Start School System', now: 1, logo: '/logos/hss.webp' }, { n: 'Froebel’s Education Centre', now: 1, logo: '/logos/fec.webp' },
      { n: 'Credo School', now: 1, logo: '/logos/credo.webp' }, { n: 'The Academy', now: 1, logo: '/logos/academy.webp' },
      { n: 'The Cedar School', logo: '/logos/cedar.webp' }, { n: 'The City School (PAF Chapter)', logo: '/logos/tcs.webp' }, { n: 'Beaconhouse School System', logo: '/logos/bss.webp' },
      { n: 'The Patriots School', logo: '/logos/patriots.webp' }, { n: 'Hexis College', logo: '/logos/hexis.webp' }, { n: 'Highbrow College', logo: '/logos/highbrow.webp' }, { n: 'Worth Schooling System', logo: '/logos/worth.webp' },
      { n: 'Yen Academy', logo: '/logos/yen.webp' }, { n: 'Mama Baby Care School', logo: '/logos/mbcs.webp' }, { n: 'Huffaz Exclusive Academy', logo: '/logos/huffaz.webp' }
    ],
    evening: [
      { n: 'Maniya’s Academy', now: 1, logo: '/logos/maniyas.webp' }, { n: 'Burraq Institute', now: 1, logo: '/logos/burraq.webp' }, { n: 'The Professionals Core', now: 1, logo: '/logos/tpc.webp' }, { n: 'The Classroom', now: 1, logo: '/logos/tcr.webp' },
      { n: 'SWK Solutions', logo: '/logos/swk.webp' }, { n: 'Askari Degree College', logo: '/logos/askari.webp' }, { n: 'The System', logo: '/logos/thesystem.webp' }, { n: 'CIE Network', logo: '/logos/cienetwork.webp' },
      { n: 'The Edge Learning Center', logo: '/logos/edge.webp?v=3' }, { n: 'The Cambridge Center', logo: '/logos/cambridge.webp' }, { n: 'Zai Academy', logo: '/logos/zai.webp' }, { n: 'Hamza Dakhni Institute', logo: '/logos/hdi.webp' },
      { n: 'Calibre Institute', logo: '/logos/calibre.webp' }, { n: 'Students Forum', logo: '/logos/studentsforum.webp' }, { n: 'AZ Academy', logo: '/logos/az.webp' }
    ],
    online: [
      { n: 'Online directly with MFM', now: 1, logo: '/mfm-logo.webp?v=3', a: 'Online directly with MFM' }, { n: 'The Professionals Core Online', now: 1, logo: '/logos/tpc.webp' }, { n: 'Forte Institute', now: 1, logo: '/logos/forte.webp' }, { n: 'Gives', now: 1, logo: '/logos/gives.webp' }, { n: 'Max Academy', now: 1, logo: '/logos/max.webp' },
      { n: 'VIFHE', logo: '/logos/vifhe.webp' }, { n: 'Noon Academy', logo: '/logos/noon.webp' }, { n: 'Learned Guys', logo: '/logos/learnedguys.webp' }, { n: 'Prep Up', logo: '/logos/prepup.webp' }, { n: 'ED 360', logo: '/logos/ed360.webp' }, { n: 'The Platform', logo: '/logos/platform.webp?v=2' }
    ]
  },
  /* Students each session, from Sir Fazil's own record. [session, where, students] */
  JOURNEY: [
    ['2012–13', 'Teach For Pakistan', 200], ['2013–14', 'Teach For Pakistan', 200], ['2014–15', '', 200], ['2015–16', '', 250],
    ['2016–17', '', 300], ['2017–18', '', 300], ['2018–19', '', 500], ['2019–20', '', 500], ['2020–21', '', 500], ['2021–22', '', 500],
    ['2022–23', 'SWK', 750], ['2023–24', 'SWK', 750], ['2024–25', 'SWK', 1000], ['2025–26', 'SWK', 1000], ['2026–27', 'TP Core', 1200]
  ],
  online: true,

  /* Crash courses. { title: 'June 2027 crash course', codes: '2058 · 0493', start: '2027-04-01', where: 'Karachi centres and online', note: '' }
     Past dates drop off on their own. Empty = "dates announced soon". */
  /* Sir Fazil's logo: put the file in the site folder and write its name here, e.g. '/mfm-logo.png'.
     It replaces the MF monogram in the nav, footer, loader and bot. */
  logo: '/mfm-logo.webp?v=3',

  CRASH: [],

  /* Where every payment goes: notes, recorded lectures, checks and monthly fees.
     Shown in the cart, after an order, in the fee upload and on the join form. */
  fees: { monthly: '', title: 'MOHAMMAD FAZIL MANIYA', iban: 'PK88FAYS3001301000005148', bank: 'Faysal Bank', branch: 'IBB Sharfabad, Karachi' },

  /* 3. REAL MATERIAL ONLY — empty lists hide their sections ---------------- */
  /* { value: 'A*', label: '2058 Islamiyat', note: 'May/June 2027', name: 'Student name' } */
  RESULTS: [],
  /* { name: 'Ayesha K.', meta: '2058 · 2027', text: 'What they actually said.' } */
  REVIEWS: [],

  /* Home page leaderboard: false shows the sample board. Set true once the public_leaderboard
     function exists in the database; the real board then replaces the sample after 50 checked papers. */
  leaderboardLive: false,

  /* 4. SITE ----------------------------------------------------------------- */
  /* Prayer corner: the Hijri date for Karachi, Lahore and Islamabad. The times service gives
     the Saudi (Umm al-Qura) date; Pakistan follows the Ruet-e-Hilal Committee, which is often a
     day behind. -1 = one day behind Saudi, 0 = the same. Check it when each new month is announced.
     (Rajab 1448 began on Friday 11 December 2026 in Pakistan, a day after Saudi Arabia.) */
  hijriOffsetPK: -1,

  siteUrl:   'https://mohammadfazilmaniya.com',
  agency:    'Nexlyr Solutions',
  agencyUrl: 'https://nexlyr.solutions'
};

/* ============================================================================
   Plumbing. Nothing to edit below.
   ============================================================================ */
(function () {
  var C = window.RA_CONFIG;
  C.live = false;
  C.waUrl = function (text) {
    if (C.whatsapp) return 'https://wa.me/' + C.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
    if (C.instagram) return C.instagram;
    if (C.facebook) return C.facebook;
    return 'contact.html';
  };
  C.waLabel = C.whatsapp ? 'WhatsApp' : (C.instagram ? 'Instagram' : 'Facebook');

  /* The bank card: C.payCard('Rs 3,000') gives the HTML, with copy buttons for the title and IBAN. */
  C.payCard = function (amount) {
    var f = C.fees || {}; if (!f.iban) return '';
    var e = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var ib = f.iban.replace(/(.{4})/g, '$1 ').trim();
    if (!document.getElementById('pay-css')) {
      var st = document.createElement('style'); st.id = 'pay-css';
      st.textContent = '.pay{margin:12px 0;padding:14px 16px;border:1px solid rgba(201,162,74,.45);border-radius:14px;background:rgba(201,162,74,.08);text-align:left;font-size:14px;line-height:1.45}'
        + '.pay-h{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin:0 0 8px;font-weight:700}.pay-h small{font-weight:600;opacity:.75}'
        + '.pay dl{margin:0;display:grid;gap:6px}.pay dl div{display:grid;grid-template-columns:96px 1fr auto;gap:8px;align-items:center}'
        + '.pay dt{opacity:.7;font-size:12.5px}.pay dd{margin:0;font-weight:600;overflow-wrap:break-word;min-width:0}.pay dd.ib{font-family:ui-monospace,Menlo,monospace;letter-spacing:.02em}'
        + '.pay button{font:inherit;font-size:12px;padding:3px 10px;border-radius:999px;border:1px solid currentColor;background:none;color:inherit;cursor:pointer;opacity:.85}'
        + '.pay-n{margin:8px 0 0;font-size:12.5px;opacity:.8}@media(max-width:420px){.pay dl div{grid-template-columns:78px 1fr auto}}';
      document.head.appendChild(st);
      document.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('[data-pay-copy]'); if (!b) return;
        ev.preventDefault(); var t = b.getAttribute('data-pay-copy');
        var done = function () { var o = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = o; }, 1400); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
      });
    }
    return '<div class="pay" data-pay-amt="' + e(amount || '') + '"><p class="pay-h"><span>Pay by bank transfer</span>' + (amount ? '<small>' + e(amount) + '</small>' : '') + '</p><dl>'
      + '<div><dt>Account title</dt><dd>' + e(f.title) + '</dd><button type="button" data-pay-copy="' + e(f.title) + '">Copy</button></div>'
      + '<div><dt>IBAN</dt><dd class="ib">' + e(ib) + '</dd><button type="button" data-pay-copy="' + e(f.iban) + '">Copy</button></div>'
      + '<div><dt>Bank</dt><dd>' + e(f.bank + (f.branch ? ' · ' + f.branch : '')) + '</dd><span></span></div>'
      + (f.number ? '<div><dt>Account no.</dt><dd class="ib">' + e(f.number) + '</dd><button type="button" data-pay-copy="' + e(f.number) + '">Copy</button></div>' : '')
      + '</dl><p class="pay-n">Works from any bank app, JazzCash or Easypaisa (choose "Bank transfer" and paste the IBAN). Keep the screenshot.</p></div>';
  };
  /* Sir can change the account in his admin panel: the live one replaces the one above, and any card already on screen is redrawn */
  try {
    fetch('https://xgrqzlfmnkdosbaahkvn.supabase.co/rest/v1/rpc/pay_details', { method: 'POST', headers: { apikey: 'sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX', 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d || !d.iban || !d.title) return;
        C.fees = Object.assign({}, C.fees, { title: d.title, iban: d.iban, bank: d.bank || '', branch: '', number: d.number || '' });
        var old = document.querySelectorAll('.pay[data-pay-amt]');
        for (var i = 0; i < old.length; i++) { var t = document.createElement('div'); t.innerHTML = C.payCard(old[i].getAttribute('data-pay-amt')); old[i].replaceWith(t.firstChild); }
      }).catch(function () {});
  } catch (x) {}
})();
