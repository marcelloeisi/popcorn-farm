// Speichert das Spiel auf dem Gerät. Mit Netz kommt die neueste Fassung, ohne Netz (oder bei lahmem Netz) die gespeicherte.
const LAGER = 'popcorn-farm', DATEIEN = ['./', 'manifest.webmanifest', 'symbol.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(l => l.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const name = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER), alt = await lager.match(name);
    const netz = fetch(e.request, { cache: 'no-cache' }).then(a => { if (a.ok && !a.redirected) { const k = a.clone(); e.waitUntil(lager.put(name, k)); } return a; });
    if (!alt) return netz;
    const ersatz = new Promise(r => setTimeout(() => r(alt), 3000));
    return Promise.race([netz.then(a => a.ok ? a : alt).catch(() => alt), ersatz]);
  })());
});
