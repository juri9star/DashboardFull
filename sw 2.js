/* opens without internet; newest version wins when online */
const P = 'my-world:' + self.registration.scope + ':', V = P + 'c9a0ceac', FILES = ['./', 'manifest.webmanifest', 'icon.png', 'icon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request).then(async r => { if (r.ok) (await caches.open(V)).put(key, r.clone()); return r; }).catch(async () => (await (await caches.open(V)).match(key)) || Response.error()));
});
