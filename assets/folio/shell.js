/* Mohammad Fazil Maniya · the folio shell, shared by every page:
   theme switch (paper / ink), contents menu, top bar, reveals and counters. No libraries. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- back / forward: land where you were, never at the top ---------- */
(() => {
  const K = 'fp-scroll:' + location.pathname + location.search;
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  const save = () => { try { sessionStorage.setItem(K, String(Math.round(scrollY))); } catch (e) {} };
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a) save(); }, true);
  let nav = 'navigate';
  try { nav = (performance.getEntriesByType('navigation')[0] || {}).type || 'navigate'; } catch (e) {}
  if (nav !== 'back_forward' && nav !== 'reload') return;
  let y = 0; try { y = +sessionStorage.getItem(K) || 0; } catch (e) {}
  if (!y) return;
  const to = () => { if (Math.abs(scrollY - y) > 2 && document.documentElement.scrollHeight - innerHeight >= y - 2) scrollTo({ top: y, behavior: 'instant' }); };
  to(); requestAnimationFrame(to);
  addEventListener('DOMContentLoaded', to); addEventListener('load', () => { to(); setTimeout(to, 120); setTimeout(to, 450); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(to);
  let stop = false; const quit = () => { stop = true; };
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, quit, { once: true, passive: true }));
  const t0 = performance.now();
  (function hold() { if (stop || performance.now() - t0 > 1600) return; to(); requestAnimationFrame(hold); })();
})();

$$('[data-year],#yr').forEach(el => { el.textContent = new Date().getFullYear(); });

/* ---------- theme (paper / ink, circular reveal from the switch) ---------- */
(() => {
  const btn = $('#themeBtn'); if (!btn) return;
  const cur = () => root.dataset.theme === 'dark' ? 'dark' : 'light';
  const metaC = $$('meta[name="theme-color"]');
  const sync = () => { const d = cur() === 'dark'; btn.setAttribute('aria-checked', String(d)); btn.setAttribute('aria-label', d ? 'Switch to the paper theme' : 'Switch to the ink theme'); metaC.forEach(m => m.setAttribute('content', d ? '#163d2a' : '#fafaf8')); };
  sync();
  btn.addEventListener('click', () => {
    const next = cur() === 'dark' ? 'light' : 'dark';
    const apply = () => {
      if (window.RA && RA.theme) RA.theme(next);
      else { root.dataset.theme = next; try { localStorage.setItem('ra-theme', JSON.stringify(next)); } catch (e) {} }
      sync(); document.dispatchEvent(new CustomEvent('hma:theme'));
    };
    btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin');
    /* the button moves at once; the page (every colour on it) follows on the next frame */
    requestAnimationFrame(() => setTimeout(() => {
    if (reduced || !document.startViewTransition) return apply();
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(apply);
    t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    }, 0));
  });
})();

/* ---------- contents menu ---------- */
(() => {
  const body = document.body, btn = $('#menuBtn'), menu = $('#menu'), scrim = $('#menuScrim'), more = $('#moreBtn');
  if (!btn || !menu) return;
  let last = null;
  const isOpen = () => body.classList.contains('menu-open');
  function open() {
    last = document.activeElement; body.classList.add('menu-open'); menu.setAttribute('aria-hidden', 'false');
    [btn, more].forEach(b => b && b.setAttribute('aria-expanded', 'true'));
    setTimeout(() => { const f = $('.mi.here', menu) || $('.mi', menu); f && f.focus({ preventScroll: true }); }, 380);
  }
  function close(focus = true) {
    if (!isOpen()) return; body.classList.remove('menu-open'); menu.setAttribute('aria-hidden', 'true');
    [btn, more].forEach(b => b && b.setAttribute('aria-expanded', 'false'));
    if (focus && last && last.focus) last.focus({ preventScroll: true });
  }
  /* the pressed button paints first, the menu follows on the next frame: taps feel instant on slow phones */
  const toggle = () => requestAnimationFrame(() => setTimeout(() => isOpen() ? close() : open(), 0));
  btn.addEventListener('click', toggle);
  more && more.addEventListener('click', toggle);
  scrim && scrim.addEventListener('click', () => close());
  menu.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const u = new URL(a.href, location.href);
    const same = u.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') === location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
    if (same && u.hash) { e.preventDefault(); close(false); const t = document.getElementById(u.hash.slice(1)); setTimeout(() => t && t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 260); }
    else if (same) { e.preventDefault(); close(); }
    else close(false);
  });
  $$('[data-open-menu]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); open(); }));
  addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = [btn, ...$$('a,button', menu)].filter(x => x.offsetParent !== null); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
})();

/* ---------- top bar: solid after the first scroll, steps aside going down ---------- */
(() => {
  const top = $('#top'); if (!top) return;
  let lastY = scrollY;
  const upd = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 30);
    if (!document.body.classList.contains('menu-open')) top.classList.toggle('hide', y > 400 && y > lastY + 4);
    if (y < lastY - 4) top.classList.remove('hide');
    document.documentElement.classList.toggle('top-away', top.classList.contains('hide'));
    lastY = y;
  };
  addEventListener('scroll', upd, { passive: true }); upd();
})();

/* ---------- notes cart button: shows once something is in the cart ---------- */
(() => {
  const n = $('.top-cart [data-cart-n]'); if (!n) return;
  const b = n.closest('.top-cart');
  const sync = () => b.classList.toggle('has', !!(n.textContent || '').trim() && n.textContent.trim() !== '0');
  sync(); new MutationObserver(sync).observe(n, { childList: true, characterData: true, subtree: true });
})();

/* ---------- reveals (frames and images only; text is never hidden) + counters ---------- */
const revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv-img').forEach(el => revIO.observe(el));
const cntIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || reduced) return; cntIO.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, t0 = performance.now();
  const tick = now => { const p = Math.min(1, (now - t0) / 1500), v = Math.round(to * (1 - Math.pow(1 - p, 4))); el.textContent = v.toLocaleString('en-US'); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: .6 });
$$('[data-count]').forEach(el => { if (!el.closest('[data-cnt-legacy]')) cntIO.observe(el); });
})();

/* ---------- 3D tilt: cards lean towards the pointer (laptops only) ---------- */
(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SEL = '.fp-panel,.salah-panel,.course,.plate-mat,.tl-u,.mfm-card,.form-card,.fp-plate-mat,.sheet';
  let el = null;
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest(SEL);
    if (el && el !== c) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); el.classList.remove('tilt'); }
    el = c; if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.classList.add('tilt'); c.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
  }, { passive: true });
})();

/* ---------- popups pause the page: while the cart, menu, a sheet, the photo viewer, search, the assistant or any
   other popup is open, the page behind it can't scroll; only the popup scrolls ---------- */
(() => {
  const root = document.documentElement;
  const SEL = '#cart,#bot,#modal,.modal,#cmdk,.lbx,#menu,.dn-sheet,#bookReader,#ppViewer,.jn-panel,.jn-sheet';
  const isOpen = el => !el.hidden && (el.classList.contains('open') || el.getAttribute('aria-hidden') === 'false' || (el.classList.contains('dn-sheet') && !el.hidden));
  let locked = false, y = 0;
  const set = on => {
    if (on === locked) return; locked = on;
    const L = window.RA && RA.lenis;
    if (on) {
      y = scrollY;
      /* setting a variable on <html> restyles the whole page, so only where there is a scrollbar to make up for (not on phones) */
      const sb = Math.max(0, innerWidth - root.clientWidth) + 'px'; if (sb !== (root.style.getPropertyValue('--sbw') || '0px')) root.style.setProperty('--sbw', sb);
      root.classList.add('ui-lock'); if (L) L.stop();
    } else {
      root.classList.remove('ui-lock'); if (L) L.start();
      if (Math.abs(scrollY - y) > 2) scrollTo(0, y);
    }
  };
  const check = () => set(root.classList.contains('menu-open') || [...document.querySelectorAll(SEL)].some(isOpen));
  let q = 0; const soon = () => { if (!q) q = requestAnimationFrame(() => { q = 0; check(); }); };
  new MutationObserver(soon).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'aria-hidden'] });
  check();
})();

/* phones: the bottom bar slides away while scrolling down and comes back on the way up, near the top or bottom, or when a field is left (19 Dec 2026) */
(function () {
  "use strict";
  var dock = document.getElementById("dock"); if (!dock) return;
  var mq = matchMedia("(max-width:720px)"), lastY = scrollY, acc = 0;
  function set(away) { dock.classList.toggle("dk-away", !!away && mq.matches); }
  addEventListener("scroll", function () {
    var y = scrollY, d = y - lastY; lastY = y;
    var nearEnd = innerHeight + y > document.documentElement.scrollHeight - 120;
    if (y < 120 || nearEnd) { acc = 0; return set(false); }
    acc = (acc > 0) === (d > 0) ? acc + d : d;
    if (acc > 40) set(true); else if (acc < -24) set(false);
  }, { passive: true });
  /* typing in a form: keep the bar out of the way of the keyboard */
  document.addEventListener("focusin", function (e) { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) set(true); });
  document.addEventListener("focusout", function () { setTimeout(function () { var a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) set(false); }, 120); });
  mq.addEventListener && mq.addEventListener("change", function () { set(false); });
})();
