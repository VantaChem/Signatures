/* Chemical Field Inventory (TEST) - keeps the page on the phone so it opens with no service. Change CACHE when the page changes. */
var CACHE = 'vc-fi-test-t25';
var FILES = ['./', './index.html', './manifest.webmanifest', './app-icon-192.png', './app-icon-512.png', './inventory-logo.png', './vantachem-logo.png', './vanta-advantage.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('vc-fi-test-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    var fresh = fetch(new Request(req.url, { cache: 'no-cache' })).then(function (res) { if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } return res; }).catch(function () { return hit || caches.match('./index.html'); });
    return hit || fresh;
  }));
});
