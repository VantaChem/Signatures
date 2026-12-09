/* Chemical Field Inventory (TEST) - keeps the page on the phone so it opens with no service. Change CACHE when the page changes. */
var CACHE = 'vc-fi-test-t49';
var FILES = ['./', './index.html', './manifest.webmanifest', './app-icon-192.png', './app-icon-512.png', './inventory-logo.png', './vantachem-logo.png', './vanta-advantage.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('vc-fi-test-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var key = req.url.split('#')[0].split('?')[0], netFirst = /\/customer-logo\/logos\.csv$/.test(key);   // one saved copy per address (a "?d=..." no longer adds a new copy beside the old one); the logo list is asked fresh first
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key, { ignoreSearch: true }).then(function (hit) {
      var fresh = fetch(new Request(req.url, { cache: 'no-cache' })).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); c.keys(key, { ignoreSearch: true }).then(function (ks) { return Promise.all(ks.map(function (k) { return c.delete(k); })); }).then(function () { return c.put(key, copy); }); }
        return res;
      }).catch(function () { return hit || caches.match('./index.html'); });
      return netFirst ? fresh : (hit || fresh);
    });
  }));
});
