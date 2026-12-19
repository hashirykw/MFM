/* MFM · reviews: the featured wheel, the wall's filters and "Show more", and the full-review pop-up.
   The reviews themselves are plain HTML written by tools/reviews/build.py, so the page reads fine without this file. */
(function () {
  if (window.MFM_REVIEWS) return; window.MFM_REVIEWS = 1;
  var RM = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- the wheel: the strip on the right opens into the middle, the middle folds into a strip on the left ---------- */
  function wheel(root) {
    var stage = $('.mrw-stage', root), real = [].slice.call(stage.children), n = real.length; if (!n) return;
    var cards = real.slice(), want = Math.max(10, n * 2);
    while (cards.length < want && n > 1) real.forEach(function (c) { if (cards.length >= want) return; var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); $$('a,button', k).forEach(function (a) { a.tabIndex = -1; }); stage.appendChild(k); cards.push(k); });
    var m = cards.length, at = 0, dur = 6000, timer = null, hover = false, seen = true, dots = $('.mrw-dots', root);
    real.forEach(function (c, i) {
      c.setAttribute('role', 'group'); c.setAttribute('aria-roledescription', 'review'); c.setAttribute('aria-label', (i + 1) + ' of ' + n);
      var d = document.createElement('button'); d.type = 'button'; d.className = 'mrw-dot'; d.setAttribute('role', 'tab'); d.setAttribute('aria-label', 'Review ' + (i + 1));
      d.addEventListener('click', function () { var cur = ((at % n) + n) % n, step = ((i - cur) % n + n) % n; if (step > n / 2) step -= n; go(at + step, true); }); dots.appendChild(d);
    });
    function off(i) { var d = ((i - at) % m + m) % m; if (d > m / 2) d -= m; return d; }
    function lay() {
      var cs = getComputedStyle(root), W = cards[0].offsetWidth, strip = parseFloat(cs.getPropertyValue('--strip')) || 120, small = innerWidth <= 720;
      var S = small ? [1, .9] : [1, .9, .8, .7], O = small ? [1, .9] : [1, 1, .92, .6], G = small ? 8 : 16, X = [0];
      for (var k = 1; k < S.length; k++) X[k] = X[k - 1] + (k === 1 ? W / 2 : strip * S[k - 1] / 2) + G + strip * S[k] / 2;
      cards.forEach(function (c, i) {
        var d = off(i), a = Math.abs(d), vis = a < S.length, x, s, o, cw;
        if (vis) { x = Math.sign(d) * X[a]; s = S[a]; o = O[a]; cw = a ? strip : W; }
        else { x = Math.sign(d || 1) * (X[S.length - 1] + strip); s = S[S.length - 1] * .9; o = 0; cw = strip; }
        var was = c.dataset.v; c.dataset.v = vis ? 1 : 0;
        var still = !vis && was === '0'; c.style.transition = still ? 'none' : ''; $('.mr-in', c).style.transition = still ? 'none' : '';
        c.style.setProperty('--x', x.toFixed(1) + 'px'); c.style.setProperty('--s', s); c.style.setProperty('--o', o); c.style.setProperty('--z', 30 - a); c.style.setProperty('--cw', cw + 'px');
        c.style.pointerEvents = vis ? '' : 'none'; c.classList.toggle('is-on', d === 0);
      });
      [].forEach.call(dots.children, function (dt, i) { dt.setAttribute('aria-selected', i === ((at % n) + n) % n ? 'true' : 'false'); });
    }
    function go(i, hand) { at = i; lay(); if (hand) restart(); }
    function playing() { return !RM.matches && !hover && seen && !document.hidden && !$('#mrModal[open]'); }
    function restart() { clearTimeout(timer); root.classList.remove('is-playing'); void root.offsetWidth; if (playing()) { root.classList.add('is-playing'); timer = setTimeout(function () { go(at + 1); restart(); }, dur); } }
    root.style.setProperty('--dur', dur + 'ms');
    $('.mrw-next', root).addEventListener('click', function () { go(at + 1, true); });
    $('.mrw-prev', root).addEventListener('click', function () { go(at - 1, true); });
    stage.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1, true); } });
    var sx = null, moved = false;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; moved = false; });
    addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { moved = true; go(at + (dx < 0 ? 1 : -1), true); } });
    stage.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      var c = e.target.closest('.mr-card'); if (!c || c.classList.contains('is-on')) return;
      e.preventDefault(); e.stopPropagation(); go(at + off(cards.indexOf(c)), true);
    }, true);
    root.addEventListener('mouseenter', function () { hover = true; restart(); });
    root.addEventListener('mouseleave', function () { hover = false; restart(); });
    root.addEventListener('focusin', function () { hover = true; restart(); });
    root.addEventListener('focusout', function () { hover = root.matches(':hover'); restart(); });
    document.addEventListener('visibilitychange', restart);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; restart(); }, { threshold: .25 }).observe(root);
    var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(lay, 120); });
    root._restart = restart;
    lay(); restart();
  }

  /* ---------- the wall: long reviews are cut to six lines with "Read in full"; filters; 12 at a time ---------- */
  function wall(w) {
    w.classList.add('mr-on');
    var cards = $$('.mr-c', w), more = $('#mrMore'), none = $('#mrNone'), STEP = innerWidth <= 720 ? 8 : 12, shown = STEP, f = 'all';
    function clamp() { cards.forEach(function (c) { var p = $('.mr-ct', c), b = $('.mr-more', c); if (!b) return; p.classList.add('is-long'); var cut = p.scrollHeight > p.clientHeight + 2; p.classList.toggle('is-long', cut); b.hidden = !cut; }); }
    function show() {
      var match = cards.filter(function (c) { return f === 'all' || (' ' + c.dataset.f + ' ').indexOf(' ' + f + ' ') >= 0; });
      cards.forEach(function (c) { c.hidden = true; }); match.forEach(function (c, i) { c.hidden = i >= shown; });
      if (more) { more.hidden = match.length <= shown; more.textContent = 'More reviews (' + Math.max(0, match.length - shown) + ')'; }
      if (none) none.hidden = match.length > 0;
      $$('.mr-roll li').forEach(function (li) { li.hidden = !(f === 'all' || (' ' + li.dataset.f + ' ').indexOf(' ' + f + ' ') >= 0); });
      $$('.mr-roll').forEach(function (r) { var k = $$('li:not([hidden])', r).length; r.hidden = !k; var c = $('.mr-rc', r); if (c) c.textContent = k + (k === 1 ? ' message' : ' messages'); });
      requestAnimationFrame(clamp);
    }
    $$('.mr-f').forEach(function (b) { b.addEventListener('click', function () { f = b.dataset.f; shown = STEP; $$('.mr-f').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); show(); }); });
    if (more) more.addEventListener('click', function () { shown += STEP; show(); });
    var h = location.hash.replace('#r-', ''); if (h) { var i = cards.findIndex(function (c) { return c.dataset.id === h; }); if (i >= shown) shown = i + 1; }
    show(); var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(clamp, 150); });
  }

  /* ---------- the pop-up ---------- */
  function modal() {
    var dlg = $('#mrModal'), D = {}; try { D = JSON.parse(($('#mrData') || {}).textContent || '{}'); } catch (e) { }
    var ids = Object.keys(D), at = 0, from = null, PAL = ['#195739', '#141A16', '#0f3d28', '#2f6b4c', '#3d5a2e'];
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var gr = function (g) { return g ? esc(g[0]) + (g.slice(-1) === '*' ? '<sup>*</sup>' : '') : ''; };
    function fill(i) {
      at = (i + ids.length) % ids.length; var r = D[ids[at]];
      $('.mrm-panel', dlg).style.setProperty('--pal', PAL[at % PAL.length]);
      $('.mrm-panel', dlg).innerHTML = r.g ? '<div class="mr-plate"><span class="mr-plate-k">O Level Islamiyat</span><b class="mr-plate-g">' + gr(r.g) + '</b><span class="mr-plate-b"><i></i>Grade achieved<i></i></span></div>' : '';
      $('.mrm-kick', dlg).textContent = r.m || ''; $('#mrmHead').textContent = r.h || (r.g ? 'An ' + r.g + ' in Islamiyat.' : 'In their words.');
      $('.mrm-text p', dlg).textContent = r.t;
      var who = r.n || 'Student', ini = /^Parent|^Student/.test(who) || !r.n ? '★' : who.replace(/^M\. |^Muhammad /, 'M')[0];
      $('.mrm-who', dlg).innerHTML = '<span class="mr-av">' + esc(ini) + '</span><span class="mr-who"><b>' + esc(who) + '</b><small>' + esc(r.m) + '</small></span>';
    }
    function open(id) {
      if (!dlg || !D[id]) { location.href = '/reviews#r-' + id; return; }
      from = document.activeElement; fill(ids.indexOf(id));
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      document.documentElement.style.overflow = 'hidden';
    }
    function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (!b) return; e.preventDefault(); open(b.dataset.open); });
    if (!dlg) return;
    dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; if (from && from.focus) from.focus(); var w = $('[data-mrw]'); if (w && w._restart) w._restart(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    $('.mrm-x', dlg).addEventListener('click', close);
    $('.mrm-prev', dlg).addEventListener('click', function () { fill(at - 1); });
    $('.mrm-next', dlg).addEventListener('click', function () { fill(at + 1); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') fill(at + 1); if (e.key === 'ArrowLeft') fill(at - 1); });
  }

  function init() { $$('[data-mrw]').forEach(wheel); $$('.mr-wall').forEach(wall); modal(); }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
