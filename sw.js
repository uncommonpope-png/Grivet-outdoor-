/* Grivet Scribe PWA shell — cache-first for the demo shell so the mirror
   opens in warehouse dead zones. Sample data; no Grivet data stored. */
const CACHE = 'grivet-scribe-v2-firstload20261214';
const SHELL = [
  './', './index.html', './pitch.html', './implementation.html',
  './warehouse-3d/index.html', './warehouse-3d/vendor/three.min.js',
  './assets/site.css', './assets/site.js', './assets/research-builds.js',
  './manifest.webmanifest', './hero.jpg'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const fresh = e.request.mode === 'navigate' || /\.(html|js|css)$/.test(url.pathname);
  if (fresh) { /* network-first: a push is visible on next open, cache is offline fallback */
    e.respondWith(fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
