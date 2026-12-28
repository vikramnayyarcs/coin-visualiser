// Works offline. Online, it always asks for the newest page first, so updates arrive without a version bump.
const CACHE='coin-counter-v1',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Only this app's old caches: other projects share the same github.io address.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('coin-counter-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),key=r.mode==='navigate'?'./':r;
    const net=fetch(r,{cache:'no-cache'}).then(async x=>{if(x.ok)await c.put(key,x.clone());return x});
    e.waitUntil(net.catch(()=>{}));
    const old=await c.match(key);
    if(!old)return net;
    const slow=new Promise(ok=>setTimeout(ok,3000,old)); // on poor signal, show the saved copy
    return Promise.race([net.catch(()=>old),slow]);
  })());
});
