/* Mohammad Fazil Maniya app: offline copies of the pages a student has opened.
   Bump VERSION to clear every installed copy's cache after a release. */
const VERSION = 'mfm-v111';
const CORE = ['/', '/portal', '/paper-checker', '/past-papers', '/syllabus', '/lab', '/config.js?v=2', '/favicon.png', '/mfm-logo.webp?v=3', '/mfm-arch.svg', '/icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (/^\/(auth|rest|storage|functions)\/v1\//.test(new URL(e.request.url).pathname)) return;   // database calls (forwarded to Supabase) are never cached
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (r.mode === 'navigate') {
    /* pages: fresh from the network, the saved copy when offline */
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('/'))));
    return;
  }
  /* config.js holds the editable details (logo, numbers, links): always fresh, saved copy only offline */
  if (u.pathname === '/config.js') {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
    return;
  }
  /* files: saved copy first, refreshed in the background */
  e.respondWith(caches.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); } return res; }).catch(() => m); return m || net; }));
});

/* ---------- notifications: marks, attendance, lectures, crash courses, workshops, Sir's news ----------
   Sent by the push function; each one carries a title, a line of text, where it opens, and its kind. */
const KIND = {
  marks: ['Marks are in', 'See your marks'], paper: ['Paper checked', 'See it'], absence: ['Attendance', 'Open'], attendance: ['Attendance', 'Open'],
  late: ['Attendance', 'Open'], lecture: ['New lecture', 'Watch now'], announcement: ['From Sir Fazil', 'Open'], crash: ['Crash course', 'See the dates'],
  workshop: ['Workshop', 'See details'], news: ['From Sir Fazil', 'Open'], reminder: ['Tomorrow', 'See details'], free_check: ['Paper checked', 'See it']
};
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: e.data && e.data.text() }; }
  const k = KIND[d.kind] || KIND.news;
  e.waitUntil(self.registration.showNotification(d.title || 'Mohammad Fazil Maniya', {
    body: d.body || '', tag: d.tag || 'mfm', renotify: true, icon: '/icons/icon-192.png', badge: '/icons/badge-96.png',
    vibrate: [60, 40, 60], timestamp: Date.now(), data: { url: d.url || '/' },
    actions: [{ action: 'open', title: k[1] }, { action: 'later', title: 'Later' }]
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'later') return;
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const same = list.find(c => c.url.split('#')[0] === url.split('#')[0]);
    if (same) return same.focus();
    const any = list.find(c => new URL(c.url).origin === self.location.origin);
    return any ? any.navigate(url).then(c => c && c.focus()) : self.clients.openWindow(url);
  }));
});
