const PREFIX='glint:'+new URL(self.registration.scope).pathname+':',CACHE=PREFIX+"glint-147d37ef931e",ASSETS=["./","./index.html","./legacy-v1.js","./sudoku9.js","./art.js","./ambient.js","./core.js","./content.js","./importers.js","./app.js","./claude-v1.css","./style.css","./manifest.webmanifest","./assets/favicon.png","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE')self.skipWaiting();});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
if(e.request.mode==='navigate'){e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(c=>c||fetch(e.request)));return;}
e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(c=>c||fetch(e.request)));});
