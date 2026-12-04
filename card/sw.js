var PRECACHE=["/card/", "/card/freddie.jpg", "/freddie.vcf", "/card/eko-mark.png", "/assets/fonts/bricolage-display.woff2", "/assets/fonts/geist-normal-latin.woff2", "/assets/fonts/geist-mono-normal-latin.woff2", "/assets/favicon.png"];var START="/card/";
/* Offline-capable business card. Page = network first (so edits show), assets = cache first. */
var V = 'card-v1';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(function (res) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(new Request(START), cp); }); return res; })
      .catch(function () { return caches.match(START); }));
    return;
  }
  e.respondWith(caches.match(r).then(function (hit) {
    return hit || fetch(r).then(function (res) { if (res.ok && new URL(r.url).origin === location.origin) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); } return res; });
  }));
});
