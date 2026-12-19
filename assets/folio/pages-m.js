/* Phones only: long paragraphs show their first lines, and "Read more" opens the whole text in a small pop-up. */
(() => {
  const PHONE = matchMedia('(max-width:600px)');
  const SEL = 'main p.lede, .phero p.lede, .sec-head p, .pt-way p, .changes p.small, .fc-path-k~p';
  const MIN = 150;
  let done = false;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function titleFor(p) {
    const box = p.closest('.pt-way,.card,.changes') || p.closest('.sec-head,.phero,section');
    const h = box && box.querySelector('h1,h2,h3');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : 'More';
  }
  function wire() {
    if (done || !PHONE.matches) return;
    done = true;
    document.querySelectorAll(SEL).forEach(p => {
      if (p.dataset.mcl || p.closest('form,.modal,.lx-pop,[hidden]')) return;
      if (p.textContent.trim().length < MIN) return;
      p.classList.add('m-cl');
      if (p.scrollHeight <= p.clientHeight + 3) { p.classList.remove('m-cl'); return; }   // it already fits in three lines
      p.dataset.mcl = '1';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'm-more';
      b.innerHTML = 'Read more <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
      b.addEventListener('click', () => {
        if (window.RA && RA.modal) RA.modal('<div class="m-pop"><h2 id="mTitle">' + esc(titleFor(p)) + '</h2><p>' + p.innerHTML + '</p></div>');
      });
      p.after(b);
    });
  }
  function unwire() {
    if (!done) return; done = false;
    document.querySelectorAll('.m-more').forEach(b => b.remove());
    document.querySelectorAll('[data-mcl]').forEach(p => { p.classList.remove('m-cl'); delete p.dataset.mcl; });
  }
  const go = () => (PHONE.matches ? wire() : unwire());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  PHONE.addEventListener ? PHONE.addEventListener('change', go) : PHONE.addListener(go);
})();

/* Phones: the marked sample answer sits behind one button and opens full screen, with a back button. */
(() => {
  const PHONE = matchMedia('(max-width:600px)');
  const sec = document.getElementById('sample'), grid = sec && sec.querySelector('.sample-grid');
  if (!grid) return;
  const home = document.createComment('sample-grid');
  let teaser = null, sheet = null, open = false;
  const txt = s => { const n = sec.querySelector(s); return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  function build() {
    if (teaser) return;
    const ring = sec.querySelector('.big-ring span'), score = ring ? ring.textContent.replace(/\s+/g, '') : '';
    teaser = document.createElement('div');
    teaser.className = 'm-paper';
    teaser.innerHTML = '<div class="m-paper-top"><span class="m-paper-score">' + score.replace('/', '<small>/') + '</small></span>'
      + '<div><span class="m-paper-k">' + txt('.script-head span') + '</span><b>' + txt('.score-top .h3') + '</b><small>' + txt('.score-top p') + '</small></div></div>'
      + '<button type="button" class="btn btn--gold m-paper-open">See the checked paper <svg class="arr"><use href="#i-arr"/></svg></button>';
    teaser.querySelector('button').addEventListener('click', show);
    sheet = document.createElement('div');
    sheet.className = 'm-sheet s-ink'; sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Checked paper');
    sheet.innerHTML = '<div class="m-sheet-bar"><button type="button" class="m-back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back</button><b>Checked paper</b></div><div class="m-sheet-body"></div>';
    sheet.querySelector('.m-back').addEventListener('click', () => (history.state && history.state.mSheet ? history.back() : hide()));
    document.body.appendChild(sheet);
  }
  function show() {
    if (open) return; open = true;
    grid.after(home); sheet.querySelector('.m-sheet-body').appendChild(grid);
    grid.style.opacity = '1'; grid.style.transform = 'none';
    sheet.hidden = false; document.documentElement.classList.add('m-sheet-on');
    sheet.querySelector('.m-sheet-body').scrollTop = 0;
    try { history.pushState({ mSheet: 1 }, ''); } catch (e) {}
    sheet.querySelector('.m-back').focus({ preventScroll: true });
  }
  function hide() {
    if (!open) return; open = false;
    home.replaceWith(grid);
    sheet.hidden = true; document.documentElement.classList.remove('m-sheet-on');
    teaser.querySelector('button').focus({ preventScroll: true });
  }
  addEventListener('popstate', () => { if (open) hide(); });
  addEventListener('keydown', e => { if (open && e.key === 'Escape') sheet.querySelector('.m-back').click(); });
  function go() {
    if (PHONE.matches) { build(); if (!teaser.isConnected) grid.before(teaser); sec.classList.add('m-folded'); }
    else { if (open) hide(); if (teaser) teaser.remove(); sec.classList.remove('m-folded'); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  PHONE.addEventListener ? PHONE.addEventListener('change', go) : PHONE.addListener(go);
})();

/* Phones: each results-day list shows its first 6 messages, with a button for the rest. */
(() => {
  const PHONE = matchMedia('(max-width:600px)');
  const lists = [...document.querySelectorAll('.mr-roll ol')];
  if (!lists.length) return;
  function go() {
    lists.forEach(ol => {
      let b = ol.nextElementSibling && ol.nextElementSibling.classList.contains('m-roll-all') ? ol.nextElementSibling : null;
      const n = ol.children.length;
      if (PHONE.matches && n > 6) {
        if (!b) {
          b = document.createElement('button'); b.type = 'button'; b.className = 'm-roll-all';
          b.addEventListener('click', () => {
            const cut = ol.classList.toggle('m-cut');
            b.textContent = cut ? 'Show all ' + n + ' messages' : 'Show fewer';
            if (cut) ol.closest('.mr-roll').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
          ol.after(b);
        }
        ol.classList.add('m-cut'); b.textContent = 'Show all ' + n + ' messages';
      } else { ol.classList.remove('m-cut'); if (b) b.remove(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  PHONE.addEventListener ? PHONE.addEventListener('change', go) : PHONE.addListener(go);
})();

