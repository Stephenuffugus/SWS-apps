/* KILN service worker (the Saccade pattern): offline once installed, and the page itself is network first so a fix
   never strands on a stale phone. Bump CACHE with every shipped change (and the build tag in index.html, which
   test/check.mjs holds equal to it) or nobody who already installed ever receives it. */
var CACHE = 'kiln-v1';
var ASSETS = [
  './',
  'index.html',
  'privacy.html',
  'manifest.webmanifest',
  'vendor/three.module.min.js',
  'vendor/addons/loaders/GLTFLoader.js',
  'vendor/addons/utils/BufferGeometryUtils.js',
  'fonts/inter-var.woff2',
  'fonts/fraunces-500.woff2',
  'fonts/fraunces-700.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    /* caches.keys() is origin wide and every app in the studio shares skywolfstudio.com: only ever delete this app's own older versions */
    return Promise.all(keys.map(function (k) { if (k.indexOf('kiln-') === 0 && k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var isPage = req.mode === 'navigate' || url.pathname.slice(-10) === 'index.html' || url.pathname.slice(-1) === '/';
  if (isPage) {
    /* network first with a timeout; a hung fetch must never leave a black screen (the fleet's service worker law) */
    e.respondWith(new Promise(function (resolve) {
      var done = false, t = setTimeout(function () { if (!done) { done = true; caches.match('index.html').then(function (c) { resolve(c || fetch(req)); }); } }, 3500);
      fetch(req).then(function (r) {
        if (done) return; done = true; clearTimeout(t);
        if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', copy); }); }
        resolve(r);
      }).catch(function () { if (done) return; done = true; clearTimeout(t); caches.match('index.html').then(function (c) { resolve(c || Response.error()); }); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (c) { return c || fetch(req).then(function (r) { if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (cc) { cc.put(req, copy); }); } return r; }); }));
});
