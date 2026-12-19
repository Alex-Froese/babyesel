// Macht die App offline-fähig. Die zwei Zeilen VERSION und DATEIEN schreibt werkzeuge/fertig-machen.ps1.
const VERSION = 'cb2aef4a2884';
const DATEIEN = ['./', 'css/app.css', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-32.png', 'icons/icon-512.png', 'js/bilder.js', 'js/db.js', 'js/einstellungen.js', 'js/eintrag.js', 'js/frueh.js', 'js/installieren.js', 'js/kategorien.js', 'js/main.js', 'js/reihenfolge.js', 'js/seite-einkauf.js', 'js/seite-einstellungen.js', 'js/seite-hof.js', 'js/sicherung.js', 'js/tiere.js', 'js/ui.js', 'manifest.webmanifest'];
const CACHE = 'babyesel-app-' + VERSION;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' }))))
));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('babyesel-app-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'jetzt-aktualisieren') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const treffer = await cache.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return treffer || fetch(e.request);
  })());
});
