/* İnternet varsa en yeni sürümü alır, yoksa ya da yavaşsa kayıtlı sürümü açar. */
const C = 'kutuphanem', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const net = fetch(e.request.mode === 'navigate' ? u.href : e.request, { cache: 'no-cache' }).then(async (r) => { if (r.ok) { const c = await caches.open(C); await c.put(key, r.clone()); } return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => { const old = await caches.match(key); if (!old) return net; return Promise.race([net.then((r) => r.ok ? r : old, () => old), new Promise((ok) => setTimeout(ok, 3000, old))]); })());
});
