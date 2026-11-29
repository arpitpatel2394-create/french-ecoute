// Écoute service worker: app shell network-first (so updates arrive), audio cache-first with Range support.
const SHELL='ecoute-shell', AUDIO='ecoute-audio';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','data/catalog.json']).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function rangeFrom(resp,range){const buf=await resp.arrayBuffer();const m=/bytes=(\d*)-(\d*)/.exec(range)||[];const size=buf.byteLength;
 let s=m[1]?+m[1]:0,end=m[2]?+m[2]:size-1;if(!m[1]&&m[2]){s=size-+m[2];end=size-1}end=Math.min(end,size-1);
 return new Response(buf.slice(s,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${s}-${end}/${size}`,'Content-Length':String(end-s+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/audio/')){e.respondWith((async()=>{const c=await caches.open(AUDIO);const hit=await c.match(u.href,{ignoreSearch:false});
   if(hit){const r=e.request.headers.get('range');return r?rangeFrom(hit,r):hit}return fetch(e.request)})());return}
 e.respondWith((async()=>{try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){const c=await caches.open(SHELL);c.put(e.request,r.clone())}return r}
   catch(err){const hit=await caches.match(e.request,{ignoreSearch:true});return hit||new Response('Offline',{status:503})}})())});
