/* Astra Vault service worker.
   Bump CACHE on every deploy that changes the app shell, same rule as
   every other studio app. The exported bundle and font files carry
   content hashes in their names, so cache-first is safe for them; the
   shell itself goes network-first so a deploy reaches everyone on their
   next open. External API calls (NASA, launches, meteor networks) are
   deliberately untouched: live data must not go stale. */
/* astravault-v8: two strings in the entry bundle (the lock's wrong-word line and
   the feedback address) were edited in place, so that file's name no longer
   matches a hash of its content. This bump is what makes phones fetch it again. */
const CACHE = 'astravault-v8';
const SHELL = '/astravault/';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('astravault-') && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  if (!url.pathname.startsWith(SHELL)) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(SHELL, copy));
          return res;
        })
        .catch(() => caches.match(SHELL).then((hit) => hit || Response.error())),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(
      (hit) =>
        hit ||
        fetch(event.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(event.request, copy));
          }
          return res;
        }),
    ),
  );
});
