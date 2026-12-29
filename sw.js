// Only the static game is cached. No scores or telemetry are sent.
const prefix='huanpao-play-',version=prefix+'7266a6f67d229adf'
const base=new URL('./',self.location.href)
const paths=['./','./guide.html','./game.webmanifest','./hp192.png','./hp512.png'].map(x=>new URL(x,base).href)
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(paths.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',ev=>{
 if(ev.request.method!=='GET')return
 const url=new URL(ev.request.url)
 url.hash='';url.search=''
 if(url.href===base.href+'index.html')url.href=base.href
 if(!paths.includes(url.href))return
 ev.respondWith((async()=>{
   const cache=await caches.open(version)
   const cached=await cache.match(url.href)
   if(!cached)return fetch(ev.request)
   if(ev.request.mode!=='navigate')return cached
   // Respect refreshes while keeping an instant fallback on flaky links.
   if(!self.navigator.onLine)return cached
   const live=fetch(ev.request,{cache:'no-cache'}).then(r=>r.ok?r:cached).catch(()=>cached)
   return Promise.race([live,new Promise(done=>setTimeout(()=>done(cached),2300))])
 })())
})
