const C='lagertha-main-v20';const HOME='/';const A=["/", "/games/", "/manifest.json", "/lagertha-ds.css?v=4", "/mobile-fix.css?v=4", "/mobile-fix.js?v=2", "/advanced.js?v=6", "/icon.svg", "/icon-192.png", "/download/", "/download/ios/", "/download/android/", "/final3d.js?v=5", "/final3d.css?v=5","/meta-features.js?v=1","/bw-features.js?v=3"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(x=>x.startsWith('lagertha-main-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match(HOME))));return}e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));return;e.respondWith(caches.match(e.request).then(m=>{const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>m);return m||net}))});

/* Lagertha Web Push: phone top-bar notification, always on (no in-app off switch) */
self.addEventListener('push',e=>{
  let d={title:'Lagertha Gaming',body:'You have a new update.',url:'/'};
  try{if(e.data)d=Object.assign(d,e.data.json())}catch(err){try{d.body=e.data.text()}catch(e2){}}
  e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:'/icon-192.png',badge:'/icon-192.png',
    tag:d.tag||d.reference||'lagertha',renotify:true,data:{url:d.url||'/'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'/';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c){c.navigate(url);return c.focus()}}
    return clients.openWindow(url);
  }));
});
