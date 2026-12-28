// Gatewise keeps a copy of its own public app, scoped to this project.
const version = 'gatewise-cs27-static-v2';
const root = new URL('./', self.location.href);
const page = new URL('index.html',root).href;
const manifest = new URL('manifest.webmanifest',root).href;
async function cacheApp() {
  const cache = await caches.open(version);
  const file = await fetch(page, {cache:'reload'});
  if (!file.ok || !(await file.clone().text()).includes('Gatewise · GATE CS 2027')) throw Error('Waiting for Gatewise');
  await cache.put(page,file);
  const info=await fetch(manifest,{cache:'reload'});
  if (info.ok) await cache.put(manifest,info);
  await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(cacheApp()));
self.addEventListener('activate',e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== root.origin) return;
  const path = u.origin+u.pathname;
  const entry = path===root.href || path===page ? page : path===manifest ? manifest : null;
  if (!entry) return;
  e.respondWith((async()=>{
    const cache=await caches.open(version);
    try {
      const response=await fetch(e.request);
      if(response.ok){
        if(entry!==page || (await response.clone().text()).includes('Gatewise · GATE CS 2027')) {
          try{await cache.put(entry,response.clone())}catch(_){}
          return response;
        }
      }
      return (await cache.match(entry)) || response;
    } catch (_) {
      return (await cache.match(entry)) || Response.error();
    }
  })());
});
