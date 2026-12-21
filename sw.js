const APP_CACHE = "sanrio-rpg-app-v6-50-17";
const ASSET_CACHE = "sanrio-rpg-assets-v1";
const BANK_CACHE = "sanrio-rpg-banks-v3";
const CORE_PRECACHE_URLS = [
  "./",
  "./index.html",
  "./styles.css?v=6.50.17",
  "./game_data.js?v=6.50.17",
  "./game_core.js?v=6.50.17",
  "./game_cottage.js?v=6.50.17",
  "./game_secret_base.js?v=6.50.17",
  "./game_party.js?v=6.50.17",
  "./game_study.js?v=6.50.17",
  "./game_library.js?v=6.50.17",
  "./game_systems.js?v=6.50.17",
  "./english_arcade.js?v=6.50.17",
  "./game_en_playground.js?v=6.50.17",
  "./manifest.json",
  "./banks/tts_pronounce_fix.js?v=6.7.3"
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
            .filter((k) => k !== APP_CACHE && k !== ASSET_CACHE && k !== BANK_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() =>
        caches.open(ASSET_CACHE).then((cache) =>
          cache.keys().then((reqs) =>
            Promise.all(
              reqs
                .filter((r) => (r.url.includes("tw_food_truck_bg.webp") && !r.url.includes("v=6.24.1")) || (r.url.includes("sky_weather_anchor_bg.webp") && !r.url.includes("v=6.24.2")) || (r.url.includes("showcase_cabinet_bg.webp") && !r.url.includes("v=6.25.0")) || (r.url.includes("icon_mono_sparkle.webp") && !r.url.includes("v=6.39.0")) || (r.url.includes("icon_subj_english.webp") && !r.url.includes("v=6.39.0")) || (r.url.includes("icon_subj_math.webp") && !r.url.includes("v=6.39.0")) || (r.url.includes("bg_base_treehouse.webp") && !r.url.includes("v=6.49.11")) || (r.url.includes("bg_base_garden.webp") && !r.url.includes("v=6.49.11")) || (r.url.includes("bg_base_cloud.webp") && !r.url.includes("v=6.49.11")))
                .map((r) => cache.delete(r))
            )
          )
        ).catch(() => {})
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
              .filter((k) => k !== ASSET_CACHE && k !== BANK_CACHE)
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
    /\.(webp|png|jpg|jpeg|svg|gif|mp3)$/i.test(url.pathname);

  if (isVersionCheck) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }

  // Permanent Cache-First for same-origin local images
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

  // Dedicated permanent BANK_CACHE for grade question banks (Network-first with instant fallback, never wiped on UI bumps)
  if (isBankJs) {
    const cleanKey = url.origin + url.pathname;
    event.respondWith(
      caches.open(BANK_CACHE).then((cache) =>
        fetch(req, { cache: "no-cache" })
          .then((res) => {
            if (res && res.status === 200 && res.type === "basic") {
              cache.put(cleanKey, res.clone()).catch(() => {});
              return res;
            }
            return cache.match(cleanKey, { ignoreVary: true }).then((hit) => hit || res);
          })
          .catch(() => cache.match(cleanKey, { ignoreVary: true }))
      )
    );
    return;
  }

  // App shell (HTML / JS): Network-first with ETag 304 validation ("no-cache")
  const fetchOpts = { cache: "no-cache" };
  event.respondWith(
    fetch(req, fetchOpts)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(APP_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreVary: true, ignoreSearch: true }).then((hit) => hit || (isHtmlNav ? caches.match("./index.html", { ignoreVary: true }) : undefined)))
  );
});
