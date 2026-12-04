const ASSETS='aref-assets-v4';
const OFFLINE='/offline.html';
self.addEventListener('install',event=>{event.waitUntil(caches.open(ASSETS).then(cache=>cache.add(OFFLINE)).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('aref-assets-')&&key!==ASSETS).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const req=event.request; const url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){event.respondWith(fetch(req).catch(async()=>await caches.match(OFFLINE)||Response.error()));return;}
  if(!/^\/(?:fonts\/|icons\/|_next\/static\/)/.test(url.pathname))return;
  event.respondWith(caches.open(ASSETS).then(async cache=>{
    const stored=await cache.match(req); if(stored)return stored;
    const response=await fetch(req);
    if(response.ok&&response.type==='basic'&&!response.headers.get('Cache-Control')?.includes('no-store')){try{await cache.put(req,response.clone());const keys=await cache.keys();if(keys.length>70)await cache.delete(keys[1]||keys[0]);}catch{}}
    return response;
  }));
});
function safePath(value){try{const url=new URL(value,self.location.origin);return url.origin===self.location.origin&&(/^\/(?:admin(?:\/|$)|challenge\/[a-f\d]{7,10}(?:\/results)?$)/i.test(url.pathname)||url.pathname==='/')?url.href:self.location.origin+'/';}catch{return self.location.origin+'/';}}
self.addEventListener('push',event=>{let data={title:'مين عارفك؟',body:'فيه جديد حصل في التحدّي!',url:'/'};try{if(event.data)data={...data,...event.data.json()};}catch{}event.waitUntil(self.registration.showNotification(String(data.title).slice(0,85),{body:String(data.body).slice(0,180),icon:'/icons/icon-192.png',badge:'/icons/icon-192.png',lang:'ar',dir:'rtl',tag:String(data.tag||'aref'),data:{url:safePath(data.url)}}));});
self.addEventListener('notificationclick',event=>{event.notification.close();const url=safePath(event.notification.data?.url||'/');event.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const exact=windows.find(client=>client.url===url);if(exact)return exact.focus();return self.clients.openWindow(url);})());});
