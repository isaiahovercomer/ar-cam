// Keeps the page on the device: quick next time, and readable with no network.
const VERSION = '1.1.0', SHELL = `ark-${VERSION}`;
const FILES = ['./', 'app.css', 'manifest.webmanifest', 'fonts/serif.woff2', 'icons/icon-192.png', 'vendor/three-0.188.0.js', 'js/app.js', 'js/config.js', 'js/text.js', 'js/stage.js', 'js/model.js', 'js/light.js', 'js/xr.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ark-') && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.includes('/models/')) return;
  if (u.pathname.includes('/vendor/') || u.pathname.includes('/fonts/')) { e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request))); return; }
  e.respondWith(fetch(e.request).then((r) => { if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(e.request.mode === 'navigate' ? './' : e.request, copy)).catch(() => {}); } return r; }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })));
});
