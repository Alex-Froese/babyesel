// Macht die App offline-fähig. Die zwei Zeilen VERSION und DATEIEN schreibt werkzeuge/fertig-machen.ps1.
const VERSION = 'e01c279ab537';
const DATEIEN = ['./', 'css/app.css', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-32.png', 'icons/icon-512.png', 'icons/icon-rund-192.png', 'icons/icon-rund-512.png', 'js/album.js', 'js/aussehen.js', 'js/belohnung.js', 'js/bilder.js', 'js/bilderwahl.js', 'js/briefe.js', 'js/dateien.js', 'js/db.js', 'js/einstellungen.js', 'js/eintrag.js', 'js/farbton.js', 'js/felder.js', 'js/fotos.js', 'js/frueh.js', 'js/herzen.js', 'js/hof.js', 'js/hofbuehne.js', 'js/hofszene.js', 'js/hoftiere.js', 'js/installieren.js', 'js/kategorien.js', 'js/kopfbild.js', 'js/main.js', 'js/pinfeld.js', 'js/reihenfolge.js', 'js/seite-briefe.js', 'js/seite-einkauf.js', 'js/seite-einstellungen.js', 'js/seite-hof.js', 'js/seite-tresor.js', 'js/seite-wuensche.js', 'js/sicherung.js', 'js/sprites.js', 'js/sync.js', 'js/tiere.js', 'js/tresor.js', 'js/ui.js', 'js/verbinden.js', 'js/wunschblatt.js', 'js/zurueck.js', 'manifest.webmanifest'];
const CACHE = 'babyesel-app-' + VERSION;
// Fotos liegen getrennt und überstehen jedes Update. Zwölf kommen gleich mit, die übrigen holt fotos.js nach.
const FOTOS = 'babyesel-fotos';
const STARTER = ['babyesel', 'esel', 'katze', 'ziege'].flatMap(g => [1, 2, 3].map(n => `fotos/${g}-0${n}.webp`));
const merkeFotos = async () => {
  const c = await caches.open(FOTOS);
  // Ein fehlendes Foto darf die Installation nicht aufhalten
  await Promise.allSettled(STARTER.map(async f => { if (!await c.match(f)) await c.add(f); }));
};

self.addEventListener('install', e => e.waitUntil(Promise.all([
  caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))),
  merkeFotos(),
])));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('babyesel-app-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'jetzt-aktualisieren') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).pathname.includes('/fotos/')) {
    e.respondWith((async () => {
      const cache = await caches.open(FOTOS), treffer = await cache.match(e.request);
      if (treffer) return treffer;
      const antwort = await fetch(e.request);
      if (antwort.ok) e.waitUntil(cache.put(e.request, antwort.clone()).catch(() => {}));
      return antwort;
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const treffer = await cache.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return treffer || fetch(e.request);
  })());
});
