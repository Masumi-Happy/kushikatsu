const C='kushi-v17.1';
const ROOT=new URL('./',self.location.href), INDEX=new URL('index.html',ROOT).href;
const ASSETS=['index.html','manifest.json','icon.png','icon192.png','icon512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(ASSETS.map(p=>new Request(new URL(p,ROOT),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('kushi-v')&&k!==C)await caches.delete(k);await self.clients.claim();})()));
async function fresh(req){const c=new AbortController();const t=setTimeout(()=>c.abort(),5000);try{return await fetch(req,{cache:'no-store',signal:c.signal})}finally{clearTimeout(t)}}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
// Version checks and update preflight must use the network, never a cached version.
if(u.pathname===new URL('version.json',ROOT).pathname||(u.searchParams.has('_update')&&r.mode!=='navigate')){e.respondWith(fresh(r));return;}
if(r.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===new URL(INDEX).pathname)){e.respondWith((async()=>{const c=await caches.open(C);try{const res=await fresh(r);if(!res.ok)throw Error('network');await c.put(INDEX,res.clone());return res;}catch(e){return await c.match(INDEX)||Response.error();}})());return;}
if(ASSETS.some(p=>new URL(p,ROOT).pathname===u.pathname)){e.respondWith((async()=>{const c=await caches.open(C);return await c.match(r)||fetch(r)})());}
});
