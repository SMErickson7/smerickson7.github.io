// Network first, cache as a fallback, so a new version shows up on the next
// load instead of the phone holding on to an old copy. Old caches are removed.
const CACHE = "fitness-v3";
const ASSETS = [
  "./",
  "./index.html",
  "./css/app.css",
  "./js/app.js",
  "./js/store.js",
  "./js/figures.js",
  "./js/meals.js",
  "./js/foods.js",
  "./js/ideas.js",
  "./js/speak.js",
  "./js/vendor/qrcode.js",
  "./manifest.json",
  "./images/icon.svg",
  "./images/icon-192.png",
  "./images/moves/calf-straight-1.svg",
  "./images/moves/chest-doorway-1.svg",
  "./images/moves/chest-doorway-2.svg",
  "./images/moves/childs-pose-1.svg",
  "./images/moves/childs-pose-2.svg",
  "./images/moves/curl-1.svg",
  "./images/moves/curl-2.svg",
  "./images/moves/db-bench-1.svg",
  "./images/moves/db-bench-2.svg",
  "./images/moves/db-rdl-1.svg",
  "./images/moves/db-rdl-2.svg",
  "./images/moves/dead-bug-1.svg",
  "./images/moves/dead-bug-2.svg",
  "./images/moves/face-pull-1.svg",
  "./images/moves/face-pull-2.svg",
  "./images/moves/goblet-squat-1.svg",
  "./images/moves/goblet-squat-2.svg",
  "./images/moves/hammer-curl-1.svg",
  "./images/moves/hammer-curl-2.svg",
  "./images/moves/hip-flexor-1.svg",
  "./images/moves/hip-flexor-2.svg",
  "./images/moves/hip-thrust-1.svg",
  "./images/moves/hip-thrust-2.svg",
  "./images/moves/incline-press-1.svg",
  "./images/moves/incline-press-2.svg",
  "./images/moves/lateral-raise-1.svg",
  "./images/moves/lateral-raise-2.svg",
  "./images/moves/leg-raise-1.svg",
  "./images/moves/leg-raise-2.svg",
  "./images/moves/one-arm-row-1.svg",
  "./images/moves/one-arm-row-2.svg",
  "./images/moves/overhead-ext-front-1.svg",
  "./images/moves/overhead-ext-front-2.svg",
  "./images/moves/plank-1.svg",
  "./images/moves/pull-through-1.svg",
  "./images/moves/pull-through-2.svg",
  "./images/moves/pushdown-1.svg",
  "./images/moves/pushdown-2.svg",
  "./images/moves/shoulder-press-1.svg",
  "./images/moves/shoulder-press-2.svg",
  "./images/moves/split-squat-1.svg",
  "./images/moves/split-squat-2.svg",
  "./images/moves/sumo-squat-1.svg",
  "./images/moves/sumo-squat-2.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map((a) => new Request(a, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("fitness-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // Only handle this site's own files. The Google Sheet link and fonts go straight to the network.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    // "no-cache" makes the browser check with the site every time (a quick
    // "has this changed?" request) instead of reusing a copy for up to 10 minutes.
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
