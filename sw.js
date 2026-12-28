// Guarda o sistema no aparelho para abrir sem internet. Os pedidos ao Supabase nunca passam por aqui.
const V='bar-v1',minha=r=>caches.open(V).then(c=>c.match(r)),BASE=['./','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bar-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(r.mode==='navigate'){ // versão nova se houver rede; ao fim de 4 s ou sem rede, a guardada
  const rede=fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(V).then(c=>c.put('./',y)))}return x});
  const tarde=new Promise(ok=>setTimeout(async()=>ok(await minha('./')),4000));
  e.respondWith(Promise.race([rede,tarde.then(x=>x||rede)]).catch(async()=>await minha('./')||Response.error()));return}
 if(u.origin===location.origin||/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname))
  e.respondWith(minha(r).then(g=>g||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const y=x.clone();e.waitUntil(caches.open(V).then(c=>c.put(r,y)))}return x})))});
