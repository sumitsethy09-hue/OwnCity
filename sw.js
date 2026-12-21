/* OwnCity service worker — keeps the whole game on the device so it starts
   and runs with no network at all (GitHub Pages, file cache, everything).
   Bump CACHE when the game files change. */
const CACHE = 'owncity-v22';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/three.min.js',
  './js/game.js',
  './js/buildings.js',
  './js/visuals.js',
  './js/flora.js',
  './js/flight.js',
  './js/polish.js',
  './js/filters.js',
  './js/simcity.js',
  './js/budget.js',
  './js/atmosphere.js',
  './js/styles.js',
  './js/sound.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    const c = await caches.open(CACHE);
    // cache one by one: a single missing file must not empty the whole cache
    await Promise.all(ASSETS.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      return k === CACHE ? null : caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  // the page itself: always answer from the cache so a cold start works offline
  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      const hit = await caches.match('./index.html', { ignoreSearch: true });
      if (hit) {
        fetch(req).then(function (res) {
          if (res && res.ok) caches.open(CACHE).then(function (c) { c.put('./index.html', res.clone()); });
        }).catch(function () {});
        return hit;
      }
      try { return await fetch(req); }
      catch (err) {
        return (await caches.match('./', { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // scripts and styles: cache first (the ?v= query is ignored when matching)
  e.respondWith((async function () {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    } catch (err) {
      return (await caches.match(req, { ignoreSearch: true })) || Response.error();
    }
  })());
});
