/* FoxSpeak — sw.js: service worker, offline app-shell + local notifications. */
'use strict';
const CACHE='foxspeak-v3';
const SHELL=[
 '.','index.html','styles.css','manifest.webmanifest','icon.svg',
 'i18n.js','content.js','cheats.js','data-extra.js','phrases.js','packs.js','state.js','audio.js','music.js','progress.js','sprint.js','games.js','trainers.js','dialog.js','dialogplay.js','talk.js','record.js','retention.js','screens.js','extras.js','fox.js','icons.js','scenes.js','fox2d.js','notify.js','pwa.js','boot.js',
 'phrases-be.js','phrases-present.js','phrases-modal.js','phrases-past.js','phrases-future.js','phrases-other.js','phrases-extra.js','phrases-b1.js','phrases-b2.js','phrases-table.js','phrases-old.js',
 'phrases-grammar-be.js','phrases-grammar-present.js','phrases-grammar-negation.js','phrases-grammar-modal.js','phrases-grammar-past.js','phrases-grammar-future.js','phrases-grammar-perfect.js','phrases-grammar-passive.js','phrases-grammar-conditional.js','phrases-grammar-reported.js','phrases-grammar-gerund.js','phrases-grammar-phrasal.js',
 'phrases-migrant-arrival.js','phrases-migrant-transport.js','phrases-migrant-housing.js','phrases-migrant-shopping.js','phrases-migrant-work.js','phrases-migrant-health.js','phrases-migrant-admin.js','phrases-migrant-everyday.js',
 'phrases-restaurant.js','phrases-emergency.js','phrases-transport.js','phrases-interview.js','phrases-shopping.js','phrases-tech.js','phrases-bank.js','phrases-everyday.js','phrases-housing.js',
 'phrases-pack1.js','phrases-pack2.js',
 'fox_full.webp','fox_call.webp','lofi_1.mp3','lofi_2.mp3','lofi_3.mp3','lofi_4.mp3','lofi_5.mp3'
];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==location.origin)return;
 e.respondWith(caches.match(e.request).then(hit=>{
  if(hit)return hit;
  return fetch(e.request).then(res=>{
   if(res&&res.status===200){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
   return res;
  }).catch(()=>caches.match('index.html'));
 }));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>{
  if(cs.length)return cs[0].focus();
  return self.clients.openWindow('.');
 }));
});
self.addEventListener('message',e=>{
 if(e.data&&e.data.type==='notify'){
  self.registration.showNotification(e.data.title||'FoxSpeak',{body:e.data.body||'',icon:'icon.svg',tag:'fox-reminder',data:{url:'.'}});
 }
});
