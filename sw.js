// Keeps the app and the filters on the device: fast next time, and usable offline.
const VERSION = '1.7.2';
const SHELL = `ar-shell-${VERSION}`;
const HEAVY = 'ar-mediapipe-0.10.21';
const FILES = ['./', 'app.css', 'assets/auth-admin.css', 'assets/auth-admin.js', 'manifest.webmanifest', 'fonts/huninn-ui.woff2', 'icons/icon-192.png', 'js/app.js', 'js/face.js', 'js/filters.js', 'js/hero.js', 'js/i18n.js', 'js/scenes.js', 'icons/scene-ark.webp', 'js/tracker.js', 'js/more.js', 'js/funny.js', 'js/guise.js', 'js/gl.js', 'js/cutout.js', 'js/solid/list.js', 'js/solid/solid.js', 'js/solid/pose.js', 'js/solid/light.js', 'js/solid/props.js', 'js/solid/props2.js', 'js/solid/uv.js', 'js/solid/canon.js', 'icons/3d-shades.webp', 'icons/3d-wreath.webp', 'icons/3d-puppy.webp', 'icons/3d-sunhat.webp', 'icons/3d-glasses.webp', 'icons/3d-astronaut.webp', 'icons/3d-gent.webp', 'icons/3d-butterfly.webp', 'icons/3d-olive.webp', 'icons/3d-pilot.webp', 'icons/3d-phones.webp', 'icons/3d-gradcap.webp', 'icons/3d-bird.webp', 'icons/3d-china.webp', 'icons/3d-sakura.webp', 'icons/3d-koi.webp'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ar-') && k !== SHELL && k !== HEAVY).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith('/api/')) return;
  // the AR scenes (/ark/ and later ones) are pages of their own with their own worker: leave them alone
  if (!/^\/(?:$|index\.html$|app\.css$|manifest\.webmanifest$|(?:assets|js|fonts|icons|vendor)\/)/.test(u.pathname)) return;
  if (u.pathname.startsWith('/vendor/')) { // large, never changes under this name
    e.respondWith(caches.open(HEAVY).then(async (c) => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok && r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; })); return;
  }
  // page and code: newest first, saved copy when there is no network
  e.respondWith(fetch(e.request).then((r) => { if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(e.request.mode === 'navigate' ? (['/', '/index.html'].includes(u.pathname) ? './' : e.request) : e.request, copy)).catch(() => {}); } return r; }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })));
});
