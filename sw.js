const APP_CACHE = "sanrio-rpg-app-v6-4-13";
const ASSET_CACHE = "sanrio-rpg-assets-v1";
const CORE_PRECACHE_URLS = [
  "./",
  "./index.html",
  "./english_arcade.js?v=6.4.3",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) =>
      Promise.all(
        CORE_PRECACHE_URLS.map((u) =>
          fetch(u, { cache: "no-cache" })
            .then((res) => (res && res.status === 200 ? cache.put(u, res) : null))
            .catch(() => {})
        )
      )
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== APP_CACHE && k !== ASSET_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "CLEAR_ALL_CACHES") {
    event.waitUntil(
      caches.keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k !== ASSET_CACHE)
              .map((k) => caches.delete(k))
          )
        )
        .then(() => {
          if (event.ports && event.ports[0]) event.ports[0].postMessage({ ok: true });
        })
        .catch(() => {
          if (event.ports && event.ports[0]) event.ports[0].postMessage({ ok: false });
        })
    );
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isVersionCheck = url.searchParams.has("_chk");
  const isHtmlNav = req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  const isBankJs = url.pathname.includes("/banks/") && url.pathname.endsWith(".js");
  const isLocalAsset =
    (url.pathname.includes("/assets/") || url.pathname.includes("/icons/")) &&
    /\.(webp|png|jpg|jpeg|svg|gif)$/i.test(url.pathname);

  if (isVersionCheck) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }

  // Permanent Cache-First for same-origin local images (ignoreVary avoids GitHub Pages Vary misses)
  if (isLocalAsset) {
    event.respondWith(
      caches.open(ASSET_CACHE).then((cache) =>
        cache.match(req, { ignoreVary: true }).then((hit) => {
          if (hit) return hit;
          return fetch(req, url.search ? { cache: "no-cache" } : undefined).then((res) => {
            if (res && res.status === 200 && res.type === "basic") {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // App shell (HTML / JS): Network-first with ETag 304 validation ("no-cache") instead of re-downloading 1.14MB ("no-store")
  const fetchOpts = (isHtmlNav || isBankJs) ? { cache: "no-cache" } : undefined;
  event.respondWith(
    fetch(req, fetchOpts)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(APP_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreVary: true }).then((hit) => hit || (isHtmlNav ? caches.match("./index.html", { ignoreVary: true }) : undefined)))
  );
});
