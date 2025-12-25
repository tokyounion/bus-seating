const CACHE_NAME = "bus-seating-pwa-v1";
const ASSETS = [
  "./",
  "./bus_seating.html",
  "./manifest.webmanifest",
  "./sw.js",
  "./icon.svg"
];

// インストール時にキャッシュ
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 古いキャッシュ削除
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
      )
    )
  );
  self.clients.claim();
});

// 取得：基本はキャッシュ優先、無ければネット
self.addEventListener("fetch", (event) => {
  const req = event.request;
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          // 同一オリジン＆GETのみキャッシュ
          if (req.method === "GET" && new URL(req.url).origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match("./bus_seating.html")); // オフラインフォールバック
    })
  );
});
