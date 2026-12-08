/* Music Studio service worker: offline once installed, page network-first so a fix
   never strands on a stale device. Bump CACHE with every shipped change or
   nobody who already installed will ever receive it.

   Everything the app asks for is on its own site. The sounds under samples/
   are not precached (13 MB): each one is kept the first time it is played, so
   a song that has been heard once plays again with the wifi off. */
var CACHE = 'studio-v5';
var ASSETS = [
  './',
  'index.html',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'manifest.webmanifest',
  'fonts/BebasNeue-400-latin.woff2',
  'fonts/DMMono-400-latin.woff2',
  'fonts/DMMono-500-latin.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        /* Only ever delete OUR old caches. Three apps in this fleet once wiped
           every sibling app's cache on activation because this test was absent. */
        if (k.indexOf('studio-') === 0 && k !== CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate' || /\.html$/.test(req.url)) {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () { return caches.match(req).then(function (m) {
        return m || caches.match('index.html');
      }); })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function (m) {
      return m || fetch(req).then(function (res) {
        /* keep only whole, good answers: a stored failure would stay a silent button */
        if (res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
