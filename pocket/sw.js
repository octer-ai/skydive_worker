const base=self.registration.scope
const prefix='octer-skydive-worker-pocket-'
const name=prefix+'1'
const files=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(path=>new URL(path,base).href)
self.addEventListener('install',event=>event.waitUntil(
  caches.open(name).then(cache=>cache.addAll(files))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url=new URL(event.request.url)
  url.search=url.hash=''
  const doc=[base,base+'index.html'].includes(url.href)
  const key=doc?base:url.href
  if(!files.includes(key))return
  event.respondWith((async()=>{
    const cache=await caches.open(name)
    const hit=await cache.match(key)
    return hit || fetch(key)
  })())
})
