const C="sightings-v7";
const FILES=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:"reload"})).then(r=>{if(r.ok)return c.put(f,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    try{
      const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),3500);
      const r=await fetch(e.request,{cache:"no-store",signal:ctl.signal});clearTimeout(t);
      if(r.ok)cache.put(e.request,r.clone());
      return r;
    }catch(err){
      const m=await cache.match(e.request,{ignoreSearch:true})||await cache.match("index.html");
      return m||Response.error();
    }
  })());
});
