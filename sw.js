/* opens without internet; newest version wins when online */
const P = 'my-world:' + self.registration.scope + ':', V = P + 'ec7cc9e6', FILES = ['./', 'manifest.webmanifest', 'icon.png', 'icon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'POST' && e.request.url === self.registration.scope + 'share') { e.respondWith((async () => { const d = await e.request.formData(), c = await caches.open('my-world-inbox'); let i = 0; for (const f of d.getAll('files')) if (f.size) await c.put('./inbox/' + i++ + '-' + encodeURIComponent(f.name || 'file'), new Response(f)); const t = [d.get('url'), d.get('text'), d.get('title')].filter(Boolean).join(' '); if (t) await c.put('./inbox/text', new Response(t)); return Response.redirect('./?shared=1', 303); })()); return; }
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request).then(async r => { if (r.ok) (await caches.open(V)).put(key, r.clone()); return r; }).catch(async () => (await (await caches.open(V)).match(key)) || Response.error()));
});
