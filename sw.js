// Dostawa materiału – praca bez zasięgu: strona i ikony z pamięci telefonu, gdy nie ma internetu.
// Dane budowy i zgłoszenia obsługuje sama strona (pamięć telefonu + wysyłka do Google).
var C = 'dostawy-v15';
var PLIKI = ['./', './index.html', './manifest.json', './ikona-192.png', './ikona-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(PLIKI); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) { return; }   // Google (dane, wysyłka) – bez pośrednika
  e.respondWith(fetch(e.request).then(function (r) {                           // najpierw internet (zawsze świeża wersja)…
    var kopia = r.clone();
    caches.open(C).then(function (c) { c.put(e.request, kopia); });
    return r;
  }).catch(function () {                                                        // …a bez zasięgu – z pamięci
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
  }));
});
