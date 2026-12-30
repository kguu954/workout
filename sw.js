// 인터넷 없이도 열리게 저장본을 먼저 보여 주고, 뒤에서 새 버전을 받아 다음에 열 때 적용한다
const NAME='workout-app-v1';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('workout-app-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
  const id=q.mode==='navigate'?'./':q;
  e.respondWith(caches.open(NAME).then(async c=>{
    const old=await c.match(id);
    const fresh=fetch(q.mode==='navigate'?'./':q,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected)return c.put(id,r.clone()).then(()=>r);return r});
    if(old){e.waitUntil(fresh.catch(()=>{}));return old}
    return fresh;
  }));
});
