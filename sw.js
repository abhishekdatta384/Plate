// Bump this version whenever you change index.html so phones pick up the update.
const V = 'plate-v2';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// App files: serve from cache instantly, refresh the cache in the background.
// AI API calls go to other origins, so they are never intercepted.
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then(hit => {
      const net = fetch(r)
        .then(res => { if (res.ok) caches.open(V).then(c => c.put(r, res.clone())); return res; })
        .catch(() => hit || caches.match('./index.html'));
      return hit || net;
    })
  );
});
