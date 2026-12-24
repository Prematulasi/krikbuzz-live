const SHELL = ['/', '/extra.js', '/manifest.json', '/api/matches/demo/scorecard'];
self.addEventListener('install', e => e.waitUntil(caches.open('kb1').then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !SHELL.includes(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open('kb1').then(c => c.put(u.pathname, copy));
    return r;
  }).catch(() => caches.match(u.pathname)));
});
self.addEventListener('push', e => { const d = e.data.json(); e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: '/icon-512.png' })); });
