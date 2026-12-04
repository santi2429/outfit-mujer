const CACHE = 'outfitm-v1';
const PREFIX = 'outfitm-v'; // solo borra cachés de esta app (el dominio lo comparten Gym y Outfit mujer)
const FILES = ['./', './index.html', './styles.css', './manifest.webmanifest',
  './data.js', './store.js', './engine.js', './photo.js', './context.js', './app.js', './actions.js',
  './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Solo archivos propios: red primero (así llegan las actualizaciones), caché si no hay internet.
// Clima, Google y fuentes van directo a la red.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
