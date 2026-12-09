const C="hc-v2",F=["./","./index.html","./config.js","./sync.js","./manifest.webmanifest","./icon-192.png","./icon-512.png"],CDN="cdn.jsdelivr.net";
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!="GET")return;
if(u.hostname==CDN){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(n=>{const c=n.clone();caches.open(C).then(x=>x.put(r,c));return n})));return}
if(u.origin!=location.origin)return;
e.respondWith(fetch(r).then(n=>{const c=n.clone();caches.open(C).then(x=>x.put(r,c));return n}).catch(()=>caches.match(r).then(h=>h||caches.match("./index.html"))))});
