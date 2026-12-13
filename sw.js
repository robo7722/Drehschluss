// Drehschluss – Service Worker: offline spielbar, neue Version = neuer Cache
// VERSION wird von tools/version.js aus src/data.js uebernommen.
const VERSION = '0.17.11';
const CACHE = 'drehschluss-' + VERSION;
const DATEIEN = [
  './', 'index.html', 'manifest.webmanifest', 'lib/phaser.min.js',
  'src/font.js', 'src/art.js', 'src/data.js', 'src/ereignisse.js', 'src/stufen.js', 'src/sets.js', 'src/core.js', 'src/audio.js', 'src/update.js',
  'src/scenes/title.js', 'src/scenes/plan.js', 'src/scenes/shoot.js', 'src/scenes/result.js', 'src/main.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'assets/ton/klick.mp3', 'assets/ton/pop.mp3', 'assets/ton/gut.mp3', 'assets/ton/schlecht.mp3', 'assets/ton/ende.mp3',
  'assets/ton/geld.mp3', 'assets/ton/wisch.mp3', 'assets/ton/warnung.mp3', 'assets/ton/stern.mp3', 'assets/ton/klappe.wav',
  'assets/musik/titel.mp3', 'assets/musik/planung.mp3', 'assets/musik/dreh.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(DATEIEN.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('drehschluss-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Versionsdatei immer frisch aus dem Netz (fuer den Update-Check)
  if (url.pathname.endsWith('/version.json')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  // Alles andere: erst aus dem Cache dieser Version, sonst Netz
  e.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() =>
        e.request.mode === 'navigate' ? c.match('index.html') : Response.error()))
    )
  );
});
