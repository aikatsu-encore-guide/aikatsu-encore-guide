/* アイカツ！アンコール 相場・資産チェック Service Worker
   方針: ページ(HTML)はネットワーク優先（相場の更新を確実に表示）、
   CSS・アイコン等の静的ファイルはキャッシュ優先で高速化する。
   取得に失敗しても通常のネットワーク表示にフォールバックし、サイトを壊さない。 */
var CACHE_NAME = 'aikatsu-guide-v50';
var PRECACHE = [
  './',
  './img/mao-card-bleed.webp',
  './cards',
  './collection',
  './tier',
  './top10-wave1',
  './top10-wave2',
  './wave2',
  './ship',
  './care',
  './promo',
  './stores',
  './allprices',
  './system',
  './about',
  './privacy',
  './guide',
  './column',
  './column/wave2-launch',
  './column/wave1-97-surveys',
  './404.html',
  './style.css',
  './nav.js',
  './mao.js',
  './img/mao-base.webp',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE);
    }).then(function () {
      return self.skipWaiting();
    }).catch(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1) {
    // ページはネットワーク優先、失敗時はキャッシュ
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true });
      })
    );
    return;
  }

  // JS・CSS・MAO素材はネットワーク優先（旧版と新版の混在で挙動が
  // おかしくなるのを防ぐ。2026-12-19）。失敗時のみキャッシュ。
  if (/\.(js|css)$/.test(url.pathname) || /\/img\/mao-[^/]+\.webp$/.test(url.pathname)) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req);
      })
    );
    return;
  }

  // その他の静的ファイルはキャッシュ優先＋裏で更新
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
