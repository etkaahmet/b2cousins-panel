/* B2Cousins Panel — service worker (offline + installable) */
const CACHE = "b2cp-v1";
const ASSETS = ["./","index.html","style.css","app.js","manifest.webmanifest",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-180.png"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  e.respondWith(
    caches.match(req).then(hit=> hit || fetch(req).then(res=>{
      const copy=res.clone();
      caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
      return res;
    }).catch(()=> req.mode==="navigate" ? caches.match("index.html") : undefined))
  );
});
