/* FoxSpeak — sw.js: service worker, network-first для кода + offline app-shell. */
'use strict';
const BASE='foxspeak-';
/* O03: имя кэша не держим в переменной (service worker засыпает и теряет память): оно лежит в кэше-метке,
   запасной вариант — самый новый foxspeak-* из caches.keys(). */
const META='fxmeta-v1',DEFAULT=BASE+'v4';
function setName(v){return caches.open(META).then(c=>c.put('cache-name',new Response(v))).catch(()=>{})}
function getName(){
 return caches.open(META).then(c=>c.match('cache-name')).then(r=>r?r.clone().text():null).catch(()=>null)
  .then(n=>n||caches.keys().then(ks=>{const k=ks.filter(x=>x.startsWith(BASE));return k.length?k[k.length-1]:DEFAULT}));
}
/* Озвучка и lo-fi живут в отдельном кэше: он не стирается при каждой смене версии оболочки. */
const MEDIA='fxmedia-v1';
const VOICE_KEYS=['fq0','fqerr','fqok','newrecord','ntfbody','proud','ucal','udone','ugoal','uhi'];
/* O04: ядро — без него приложение не работает офлайн: при ошибке установка падает и остаётся прежняя версия.
   Необязательное (шрифты, иконки, картинки, ленивые паки) докачивается по возможности. */
const CORE=[
 '.','index.html','styles.css','manifest.webmanifest','dist/app.min.js'
];
const OPTIONAL=[
 'fonts/fonts.css','fonts/caveat-cyrillic-ext.woff2','fonts/caveat-cyrillic.woff2','fonts/caveat-latin-ext.woff2','fonts/caveat-latin.woff2','fonts/plus-jakarta-sans-cyrillic-ext.woff2','fonts/plus-jakarta-sans-latin-ext.woff2',
 'fonts/plus-jakarta-sans-latin.woff2','icon.svg','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png','privacy.html','terms.html','dist/pack1.min.js','dist/pack2.min.js','dist/topup.min.js','fox_full.webp','fox_card.webp',
 'fox_call.webp'
];
const SHELL=CORE.concat(OPTIONAL);
/* B11: cache version derived from server fingerprint - no manual bump on each deploy. */
function stamp(){
 return fetch('index.html',{cache:'no-store'}).then(r=>{
  const tag=r.headers.get('etag')||r.headers.get('last-modified')||'';
  return tag?BASE+'h'+tag.replace(/[^a-zA-Z0-9]/g,'').slice(-24):BASE+'v4';
 }).catch(()=>BASE+'v4');
}
/* B37: file-by-file in batches of 6 - one 404 must not wipe the whole offline cache.
   Failures are reported, not swallowed silently. */
function precache(c,list){
 var i=0,ok=0,bad=[];
 function next(){
  if(i>=list.length){
   if(bad.length)console.warn('[sw] not cached:',bad.length,bad.slice(0,8));
   return bad;
  }
  var batch=list.slice(i,i+6);i+=6;
  return Promise.all(batch.map(function(u){
   return c.add(new Request(u,{cache:'reload'})).then(function(){ok++}).catch(function(){bad.push(u)});
  })).then(next);
 }
 return next();
}
self.addEventListener('install',e=>{
 e.waitUntil(stamp().then(v=>caches.open(v).then(c=>precache(c,CORE).then(bad=>{if(bad.length)throw new Error('core not cached: '+bad.join(','))}).then(()=>precache(c,OPTIONAL))).then(()=>setName(v))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(getName().then(CACHE=>caches.keys().then(ks=>Promise.all(ks.filter(k=>k==='fonts-foxspeak-v1'||(k.startsWith('foxspeak-')&&k!==CACHE)).map(k=>caches.delete(k))))).then(dropScenes).then(()=>self.clients.claim()));
});
/* Файлы сцен сменились под теми же именами: старые копии из медиа-кэша убираем. */
function dropScenes(){
 return caches.open(MEDIA).then(c=>c.keys().then(ks=>Promise.all(ks.filter(q=>/\/scenes\//.test(q.url)).map(q=>c.delete(q))))).catch(()=>{});
}
/* O02: Safari требует 206 на Range-запросы медиа. Для mp3 из кэша отдаём нужный срез. */
function rangeResponse(req,res){
 const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'');
 if(!m||(m[1]===''&&m[2]===''))return Promise.resolve(res);
 return res.clone().arrayBuffer().then(buf=>{
  const size=buf.byteLength;let start,end;
  if(m[1]===''){start=Math.max(0,size-(+m[2]));end=size-1}
  else{start=+m[1];end=m[2]===''?size-1:Math.min(+m[2],size-1)}
  if(start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(buf.slice(start,end+1),{status:206,statusText:'Partial Content',headers:{
   'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size}});
 });
}
/* F04: lo-fi кэшируется при первом включении, а не при установке (5 файлов ~2,4 МБ). */
function lofiFetch(e,r){
 const range=r.headers&&r.headers.get('range');
 e.respondWith(caches.match(r.url).then(h=>{
  if(h)return range?rangeResponse(r,h):h;
  const full=fetch(r.url).then(res=>{
   if(res.status===200)return caches.open(MEDIA).then(c=>c.put(r.url,res.clone())).then(()=>res);
   return res;
  });
  if(!range)return full;
  /* Первый Range-запрос плеера идёт в сеть, весь файл докачивается в фоне. */
  e.waitUntil(full.catch(()=>{}));
  return fetch(r);
 }));
}
/* Картинки-сцены кэшируются по мере показа в постоянном кэше; в фоне подтягивается свежая версия. */
function sceneFetch(e,r){
 e.respondWith(caches.open(MEDIA).then(c=>c.match(r.url).then(h=>{
  const net=fetch(r.url,{cache:'no-cache'}).then(res=>res.status===200?c.put(r.url,res.clone()).then(()=>res,()=>res):res);
  if(!h)return net;
  e.waitUntil(net.catch(()=>{}));
  return h;
 })));
}
self.addEventListener('fetch',e=>{
 const r=e.request, url=new URL(r.url);
 if(r.method!=='GET'||url.origin!==location.origin)return;
 if(/\/lofi_\d\.mp3$/.test(url.pathname)){lofiFetch(e,r);return}
 if(/\/scenes\/[a-z0-9_]+\.webp$/.test(url.pathname)){sceneFetch(e,r);return}
 const fresh=r.mode==='navigate'||/\.(js|css|html|webmanifest)$/.test(url.pathname);
 const net=()=>(fresh?fetch(r.url,{cache:'no-cache'}):fetch(r)).then(res=>{
  if(res.status===200){const copy=res.clone();getName().then(n=>caches.open(n)).then(c=>c.put(r,copy));}
  return res;
 });
 e.respondWith(fresh
  ? net().catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>{
     if(h)return h;
     /* B10: index.html only for navigation - never feed HTML to a js/css request. */
     if(r.mode==='navigate')return caches.match('index.html').then(x=>x||Response.error());
     return Response.error();
    }))
  : caches.match(r.url).then(h=>h?(r.headers&&r.headers.get('range')?rangeResponse(r,h):h):net()));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>{
  if(cs.length)return cs[0].focus();
  return self.clients.openWindow('.');
 }));
});
/* O01: озвучка выбранного языка кэшируется по запросу страницы, не все 8 языков сразу. */
function cacheVoice(lang){
 if(!/^[a-z]{2}$/.test(lang||''))return Promise.resolve();
 return caches.open(MEDIA).then(c=>Promise.all(VOICE_KEYS.map(k=>{
  const u='voice/'+lang+'-'+k+'.mp3';
  return c.match(u).then(h=>h||c.add(new Request(u,{cache:'reload'}))).catch(()=>{});
 })));
}
self.addEventListener('message',e=>{
 if(e.data&&e.data.type==='voice'){e.waitUntil(cacheVoice(e.data.lang));return}
 if(e.data&&e.data.type==='notify'){
  self.registration.showNotification(e.data.title||'FoxSpeak',{body:e.data.body||'',icon:'icon.svg',tag:'fox-reminder',data:{url:'.'}});
 }
});