// Runs in the browser between the online game and the internet. tools/build.js fills in ASSETS and puts this next to index.html.
// Pictures and sounds come from the store in the browser once they are in it. Everything else (the page and the code) is always asked for as usual.
// A file whose content changed has a new version, so an update only loads what is really new.
var ASSETS = {}; // file: version
var STORE = 'assets'; // the same name as in src/loading.js

self.addEventListener('install', function() { self.skipWaiting(); });

// Throw out what is no longer part of the game
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.open(STORE).then(function(store) {
    return store.keys().then(function(kept) {
      return Promise.all(kept.map(function(q) {
        var url = new URL(q.url), file = fileOf(url);
        if (!ASSETS[file] || url.search !== '?v=' + ASSETS[file]) return store.delete(q);
      }));
    });
  }).then(function() { return self.clients.claim(); }));
});

function fileOf(url) { return decodeURIComponent(url.pathname).slice(new URL(self.registration.scope).pathname.length); }

self.addEventListener('fetch', function(e) {
  var url = new URL(e.request.url), file = fileOf(url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !ASSETS[file] || url.search) return;
  var range = e.request.headers.get('range'), kept = url.origin + url.pathname + '?v=' + ASSETS[file];
  e.respondWith(caches.open(STORE).then(function(store) {
    return store.match(kept).then(function(has) {
      if (has) return range ? part(has, range) : has;
      if (range) return fetch(e.request); // music that is not here yet plays while it loads
      return fetch(kept).then(function(r) {
        if (r.ok) e.waitUntil(store.put(kept, r.clone()).catch(function() { /* no space left */ }));
        return r;
      });
    });
  }).catch(function() { return fetch(e.request); }));
});

// Players for music ask for a piece of the file, and some insist on getting exactly that
function part(r, range) {
  return r.blob().then(function(all) {
    var m = /bytes=(\d*)-(\d*)/.exec(range) || [], from = m[1] ? +m[1] : m[2] ? all.size - m[2] : 0, to = m[1] && m[2] ? Math.min(+m[2], all.size - 1) : all.size - 1;
    if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + all.size } });
    return new Response(all.slice(from, to + 1), { status: 206, headers: {
      'Content-Type': r.headers.get('content-type') || 'audio/mpeg', 'Content-Range': 'bytes ' + from + '-' + to + '/' + all.size, 'Content-Length': to - from + 1, 'Accept-Ranges': 'bytes',
    } });
  });
}
