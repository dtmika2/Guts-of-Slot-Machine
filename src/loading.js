// Loads all pictures and music into the browser, once, so that the game never has to wait for them again.
// Only for the online version: tools/build.js adds ASSETS, a list of [file, version], and sw.js, which answers from this store.
// Without ASSETS (on your own computer) nothing here does anything.

var ASSET_STORE = 'assets'; // the same name as in tools/sw.js

// Calls then() once sw.js is in charge, so that what is loaded from now on is kept. Never waits longer than 3 seconds.
function whenStoreReady(then) {
  var done = false;
  function go() { if (!done) { done = true; then(); } }
  if (!window.ASSETS || !navigator.serviceWorker || navigator.serviceWorker.controller) return go();
  navigator.serviceWorker.addEventListener('controllerchange', go);
  setTimeout(go, 3000);
}
if (window.ASSETS && navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(function() { /* the browser loads as usual */ });

// The hidden load: everything that is not in the store yet, a few files at a time, behind whatever the game needs right now
var _loadingAll = false;
function loadEverything() {
  if (_loadingAll || !window.ASSETS || !window.caches || (navigator.connection && navigator.connection.saveData)) return;
  _loadingAll = true;
  caches.open(ASSET_STORE).then(function(store) {
    var left = ASSETS.slice();
    function next() {
      var a = left.shift();
      if (!a) return;
      var url = encodeURI(a[0]) + '?v=' + a[1];
      return store.match(url).then(function(has) {
        return has || fetch(url, { priority: 'low' }).then(function(r) { if (r.ok) return store.put(url, r); });
      }).then(next, function() { left = []; }); // offline or no space left: the game loads the rest when it needs it
    }
    for (var i = 0; i < 4; i++) next();
  }).catch(function() { /* no store in private windows of some browsers */ });
}
