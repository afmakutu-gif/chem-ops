/* PSC CHEM OPS service worker: network first (always the newest version when online), cached copy when offline or the signal is weak */
const V='chem-ops-cache';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;if(new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(V);
  const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put(r,res.clone());return res});net.catch(()=>{});
  try{return await Promise.race([net,new Promise((_,j)=>setTimeout(j,3000))])}
  catch(err){const m=(await c.match(r,{ignoreSearch:true}))||(await c.match('./index.html'));if(m)return m;return net}})())});
