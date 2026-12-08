// Vessel Quiz offline copy. Bump CACHE on every update so phones fetch the new version.
const CACHE = "vesselquiz-v21";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  // each file on its own: a missing icon never blocks the offline copy
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// pages: network first (so updates arrive), cache when offline; other files: cache first
self.addEventListener("fetch", e => {
  const r = e.request;
  if(r.method !== "GET") return;
  if(r.mode === "navigate"){
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", cp)); return res })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if(res.ok && new URL(r.url).origin === location.origin){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)) }
    return res;
  })));
});
