// Service worker Kiki Matematik: simpan fail supaya boleh dimain tanpa internet
const CACHE='kiki-v13';
const FILES=["./", "./banglo.html", "./tikar.html", "./banjir.html", "./index.html", "./kejar.html", "./lawan.html", "./misteri.html", "./perang.html", "./polis.html", "./rumah.html", "./siasat.html", "./siber.html", "./silat.html", "./tebang.html", "./teka.html", "./tembak.html", "./terbang.html", "./manifest.json", "./icon.png", "./icon-192.png", "./icon-512.png", "./icon-maskable.png", "./kiki3d.js", "./kiki3d.css", "./kiki3d-plus.js", "./pasar.html", "./keretapi.html", "./menara.html", "./kenduri.html", "./jam.html", "./bentuk.html", "./dapur.html", "./perahu.html", "./penalti.html"];
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(FILES);for(const u of CDN){try{const r=await fetch(u,{mode:'no-cors'});await c.put(u,r)}catch(_){}}}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit||caches.match('./index.html'));return hit||net}))});
