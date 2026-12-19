/* FoxSpeak — pro.js: экран Pro, промокоды, мягкие лимиты, локальная аналитика оттока.
   Оплаты нет: заявки и коды хранятся только на устройстве (S.pro, S.codes, S.analytics).
   Тексты пока только на русском (переводы на 7 языков ждут проверки). */
'use strict';
const FoxPro=(()=>{
 const BUILD='2026-12-18',DAY=864e5;
 const PLANS=[['m','399 ₽/мес'],['y','2 490 ₽/год'],['life','Lifetime 4 990 ₽'],['fam','Family 699 ₽/мес']];
 const SURVEY=[['hard','Сложно'],['unclear','Непонятно'],['boring','Скучно'],['tech','Техническая проблема'],['other','Другое']];
 const FREE={sprint:1,dialog:1,tr:20,weak:10};
 const wd=!!navigator.webdriver;
 let bannerT=null;
 const el=id=>document.getElementById(id);
 function uiOn(){return !wd||!!S.proTest}
 function pro(){S.pro=S.pro||{};S.pro.leads=S.pro.leads||[];S.pro.offers=S.pro.offers||[];if(!S.pro.first)S.pro.first=Date.now();return S.pro}
 function codes(){S.codes=S.codes||{};S.codes.left=S.codes.left||{};S.codes.used=S.codes.used||{};
  /* L04: старые записи могли хранить сырой код в n — стираем, оставляем только время. */
  Object.keys(S.codes.used).forEach(function(h){var u=S.codes.used[h];if(u&&typeof u==='object'&&'n' in u)delete u.n});
  return S.codes}
 function fmt(ts){var d=new Date(ts);return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear()}
 function isPro(){var p=pro(),n=Date.now();return !!(p.life||(p.until&&p.until>n))}
 
 /* ---------- аналитика ---------- */
 function A(){var a=S.analytics=S.analytics||{};a.ev=a.ev||[];a.cnt=a.cnt||{};a.days=a.days||{};if(!a.first)a.first=Date.now();return a}
 function stage(){
  var s='home';
  ['sp','dg','tk'].forEach(function(id){var e=el(id);if(e&&e.classList.contains('on'))s={sp:'sprint',dg:'dialog',tk:'talk'}[id]});
  if(s==='home'){var b=document.querySelector('#nav button.on');if(b)s=b.getAttribute('data-t')}
  var o=el('onbn');if(o&&o.offsetParent)s='onboarding_'+o.textContent.split('/')[0].trim();
  return s;
 }
 function log(name,extra){
  try{
   var a=A(),e={t:Date.now(),e:name};if(extra)e.x=extra;
   a.ev.push(e);if(a.ev.length>500)a.ev=a.ev.slice(-500);
   a.cnt[name]=(a.cnt[name]||0)+1;
   if(name!=='exit')a.last_stage=stage();
   save();
  }catch(x){}
 }
 function once(name){var a=A();if(!a.cnt[name])log(name)}
 function funnel(){
  var a=A(),d=a.days,f=new Date(a.first);f.setHours(0,0,0,0);
  function has(n){var x=new Date(f);x.setDate(x.getDate()+n);return !!d[x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')]}
  return{first:fmt(a.first),last_stage:a.last_stage||'-',last_reason:a.last_reason||'-',D1:has(1),D3:has(3),D7:has(7),cnt:a.cnt};
 }

 /* ---------- промокоды ---------- */
 /* Промокоды: в репозитории только SHA-256 хэши и зашифрованные правила (PROMO_TABLE, promo-data.js).
    Правила расшифровываются самим кодом: без кода их не прочитать. Список кодов и остатки в репозиторий не кладутся. */
 const enc=new TextEncoder();
 function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),function(x){return x.toString(16).padStart(2,'0')}).join('')}
 function b64(buf){var s='',u=new Uint8Array(buf);for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
 function unb64(s){var r=atob(s),u=new Uint8Array(r.length);for(var i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u}
 function norm(raw){return String(raw||'').trim().toUpperCase()}
 function sha(code){return crypto.subtle.digest('SHA-256',enc.encode('foxspeak-promo:'+code)).then(hex)}
 function key(code){
  return crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveKey']).then(function(k){
   return crypto.subtle.deriveKey({name:'PBKDF2',salt:enc.encode('foxspeak'),iterations:100000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  });
 }
 /* Только для генератора и тестов: собрать запись таблицы. */
 function make(code,rule){
  code=norm(code);var iv=crypto.getRandomValues(new Uint8Array(12));
  return Promise.all([sha(code),key(code)]).then(function(r){
   return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},r[1],enc.encode(JSON.stringify(rule))).then(function(ct){return{h:r[0],i:b64(iv),c:b64(ct)}});
  });
 }
 function lookup(code){
  var tab=(window.PROMO_TABLE||[]).concat(window.PROMO_TEST||[]);
  return sha(code).then(function(h){
   var e=tab.filter(function(x){return x.h===h})[0];
   if(!e)return null;
   return key(code).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(e.i)},k,unb64(e.c))})
    .then(function(p){return{h:h,rule:JSON.parse(new TextDecoder().decode(p))}}).catch(function(){return null});
  });
 }
 /* L01/L08: разрыв считается по локальному календарю (строки YYYY-MM-DD), а не по UTC-времени. */
 function ymd(k){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(k);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN}
 function lastGap(){
  var d=Object.assign({},S.active);Object.keys(S.days||{}).forEach(function(k){if(S.days[k])d[k]=1});
  var t0=today(),best='';Object.keys(d).forEach(function(k){if(!isNaN(ymd(k))&&k<t0&&k>best)best=k});
  if(!best)return 0;return Math.round((ymd(t0)-ymd(best))/DAY);
 }
 function apply(raw){
  var code=norm(raw),p=pro(),c=codes();
  log('promo_try');
  if(!code||!(window.crypto&&crypto.subtle))return Promise.resolve({ok:0,msg:'Такого кода нет'});
  return lookup(code).then(function(r){
   if(!r)return{ok:0,msg:'Такого кода нет'};
   var def=r.rule,h=r.h;
   if(def.exp&&Date.now()>def.exp)return{ok:0,msg:'Срок действия кода истёк'};
   if(c.used[h])return{ok:0,msg:'Этот код уже применён на этом устройстве'};
   if(def.lim){if(c.left[h]==null)c.left[h]=def.lim;if(c.left[h]<=0)return{ok:0,msg:'Код закончился'}}
   if(def.who==='new'&&Date.now()-p.first>14*DAY)return{ok:0,msg:'Код для новых пользователей'};
   if(def.who==='streak'&&(!window.FoxRetention||FoxRetention.streak()<3))return{ok:0,msg:'Нужна серия занятий 3 дня подряд'};
   if(def.who==='back'&&lastGap()<7)return{ok:0,msg:'Код для тех, кто вернулся после перерыва от 7 дней'};
   c.used[h]={t:Date.now()};
   if(def.lim)c.left[h]-=1;
   var msg;
   if(def.d){p.until=Math.max(Date.now(),p.until||0)+def.d*DAY;msg='Pro активен до '+fmt(p.until)}
   else{p.offers.push({t:Date.now(),text:def.offer||'предложение сохранено'});msg='Код применён: '+(def.offer||'предложение сохранено')}
   if(def.lim&&def.ad)msg+=' · осталось мест: '+c.left[h];
   save();log('promo_ok');
   return{ok:1,msg:msg};
  });
 }
 function status(){
  var p=pro();
  if(p.life)return'Pro навсегда';
  if(p.until&&p.until>Date.now())return'Pro активен до '+fmt(p.until);
  return p.offers.length?'Код применён: '+p.offers[p.offers.length-1].text:'Бесплатная версия';
 }

 /* ---------- лимиты ---------- */
 function day(){var p=pro();if(!p.day||p.day.d!==today())p.day={d:today(),sprint:0,dialog:0,tr:0};return p.day}
 function banner(text){
  log('limit_hit',text.slice(0,24));
  if(!uiOn()||isPro())return;
  var b=el('probn');
  if(!b){b=document.createElement('div');b.id='probn';b.setAttribute('role','status');b.className='glass';
   b.style.cssText='position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:60;padding:12px;display:flex;gap:8px;align-items:center;justify-content:space-between;pointer-events:auto';
   document.body.appendChild(b)}
  b.innerHTML='<span style="flex:1">'+esc(text)+'</span><button class="btn" id="probo" type="button">Открыть Pro</button><button class="btn g" id="probx" type="button" aria-label="Закрыть">✕</button>';
  b.style.display='flex';
  el('probo').onclick=function(){b.style.display='none';open()};
  el('probx').onclick=function(){b.style.display='none'};
  clearTimeout(bannerT);bannerT=setTimeout(function(){b.style.display='none'},9000);
  survey('limit');
 }
 function hit(kind){
  var d=day();d[kind]++;save();
  if(isPro()||d[kind]<=FREE[kind])return;
  banner(kind==='sprint'?'Лимит на сегодня: 1 спринт':kind==='dialog'?'Лимит на сегодня: 1 диалог':'Лимит на сегодня: 20 переводов слов');
 }
 function weakCap(list){return(!isPro()&&uiOn()&&list.length>FREE.weak)?list.slice(0,FREE.weak):list}
 function canImport(){
  if(isPro()||!uiOn())return true;
  banner('Импорт прогресса — в Pro');return false;
 }

 /* ---------- микро-опрос ---------- */
 function survey(why){
  if(!uiOn())return;
  var a=A(),k=today();
  if(a.surveyDay===k||el('prosv'))return;
  a.surveyDay=k;save();
  var m=document.createElement('div');m.className='modal on';m.id='prosv';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.style.zIndex=70;
  m.innerHTML='<div class="mbox glass"><h3>Что не так?</h3><div style="display:grid;gap:8px">'
   +SURVEY.map(function(s){return'<button class="btn g" type="button" data-sv="'+s[0]+'">'+s[1]+'</button>'}).join('')
   +'<button class="btn g" type="button" data-sv="" style="opacity:.7">Пропустить</button></div></div>';
  document.body.appendChild(m);
  m.querySelectorAll('[data-sv]').forEach(function(b){b.onclick=function(){
   var v=b.getAttribute('data-sv');if(v){A().last_reason=v;log('reason',v+':'+why)}
   m.remove();
  }});
 }

 /* ---------- экраны ---------- */
 function card(where){
  if(!uiOn())return'';
  if(where==='chip')return'<button class="chip pro" id="proc" type="button" aria-label="Pro"><b>Pro</b></button>';
  if(where==='row')return'<button class="glass rowc setc" id="proc" type="button"><span class="ric"><svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 16.800 6.600 19.700l1.100-6.100L3.200 9.400l6.100-.8z"/></svg></span><span class="rtx"><b>Pro</b><span class="mut">'+esc(status())+'</span></span></button>';
  if(where==='home')return'<button class="glass card2" id="proc" type="button" style="width:100%;text-align:left;margin:8px 0"><b>Pro</b> <span class="mut">'+esc(status())+'</span></button>';
  return'<div class="glass setc"><h3>Pro</h3><p class="mut">'+esc(status())+'</p><button class="btn g" id="proc" type="button">Тарифы и промокод</button></div>';
 }
 function open(){
  log('pro_view');
  var m=el('promo');if(m)m.remove();
  m=document.createElement('div');m.className='modal on';m.id='promo';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.style.zIndex=65;
  m.innerHTML='<div class="mbox glass"><h3>FoxSpeak Pro</h3><p id="prost">'+esc(status())+'</p>'
   +'<div style="display:grid;gap:6px;text-align:left;margin:10px 0">'+PLANS.map(function(p,i){return'<label><input type="radio" name="prpl" value="'+p[0]+'"'+(i?'':' checked')+'> '+esc(p[1])+'</label>'}).join('')+'</div>'
   +'<button class="btn big" id="prbuy" type="button">Оформить (скоро)</button>'
   +'<p class="mut" style="font-size:13px">Оплата появится с нативной версией приложения.</p>'
   +'<div id="prlead" style="display:none;margin:8px 0"><input type="text" id="prct" placeholder="Email или Telegram" maxlength="80" style="width:100%"><button class="btn" id="prsend" type="button" style="margin-top:8px">Оставить заявку</button></div>'
   +'<div style="margin:12px 0 4px"><input type="text" id="prcode" placeholder="Ввести промокод" maxlength="20" autocapitalize="characters" style="width:100%"><button class="btn g" id="prapply" type="button" style="margin-top:8px">Применить</button></div>'
   +'<p id="prmsg" class="mut"></p><button class="btn g" id="prclose" type="button">Закрыть</button></div>';
  document.body.appendChild(m);
  el('prclose').onclick=function(){m.remove();if(window.FoxScreens)FoxScreens.render()};
  el('prbuy').onclick=function(){el('prlead').style.display='block';el('prct').focus()};
  el('prsend').onclick=function(){
   var c=String(el('prct').value||'').trim().slice(0,80);
   if(c.length<3){el('prmsg').textContent='Укажите email или Telegram';return}
   var pl=(m.querySelector('input[name=prpl]:checked')||{}).value||'m';
   pro().leads.push({t:Date.now(),plan:pl,contact:c});save();log('lead',pl);
   el('prlead').style.display='none';el('prmsg').textContent='Заявка сохранена на этом устройстве. Оплата пока не подключена.';
  };
  el('prapply').onclick=function(){
   apply(el('prcode').value).then(function(r){el('prmsg').textContent=r.msg;el('prost').textContent=status()});
  };
 }
 function diag(){
  var f=funnel(),a=A(),c=codes();
  var st=['app_open','onboarding_step_2','first_sprint','first_dialog','first_weak','limit_hit','pro_view','promo_try','promo_ok','export','import','error','exit'].map(function(k){return k+': '+(a.cnt[k]||0)}).join('\n');
  var rows=Object.keys(c.used).map(function(h){var u=c.used[h];return esc(h.slice(0,8))+': применён '+fmt(u.t)+(c.left[h]!=null?', осталось '+c.left[h]:'')}).join('\n')||'нет';
  return'<div class="glass setc" id="diagc"><h3>Диагностика</h3><p class="mut">Только данные этого устройства, никуда не отправляются.</p><pre style="white-space:pre-wrap;font-size:12px">Первый запуск: '+f.first+'\nПоследний шаг: '+esc(f.last_stage)+'\nПричина ухода: '+esc(f.last_reason)+'\nD1: '+(f.D1?'да':'нет')+' · D3: '+(f.D3?'да':'нет')+' · D7: '+(f.D7?'да':'нет')+'\n\n'+st+'\n\nПрименённые коды:\n'+rows+'</pre>'
   +'<button class="btn g" id="diagdl" type="button">Скачать события JSON</button></div>';
 }
 function cardsSettings(){return (S.diagOn&&uiOn()?diag():'')+(uiOn()?'<p class="mut" id="appver" style="text-align:center">FoxSpeak · '+BUILD+'</p>':'')}
 function bind(){
  var c=el('proc');if(c)c.onclick=open;
  var dl=el('diagdl');if(dl)dl.onclick=function(){
   var blob=new Blob([JSON.stringify({funnel:funnel(),events:A().ev},null,1)],{type:'application/json'});
   var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='foxspeak-events.json';document.body.appendChild(a);a.click();a.remove();
  };
  var h=el('appver');
  if(h&&!h._dg){h._dg=1;var n=0;h.onclick=function(){if(++n>=5){S.diagOn=!S.diagOn;save();n=0;if(window.FoxScreens)FoxScreens.render()}}}
 }

 /* ---------- подключение к приложению без правки модулей ---------- */
 function watch(){
  var shown={};
  /* F02: узкие наблюдатели вместо одного на весь document.body.
     #sp — статичный, #dg, #tk, #onb создаются при открытии и добавляются прямо в body. */
  function track(e){
   var id=e.id,on=e.classList.contains('on');
   if(on&&!shown[id]){shown[id]=1;
    if(id==='sp'){once('first_sprint');hit('sprint')}else{once('first_dialog');hit('dialog')}}
   if(!on&&shown[id]){shown[id]=0;
    if(id==='sp'&&Object.keys(S.weak||{}).length)once('first_weak');
    survey('exit_'+id);}
  }
  function attach(e){
   if(!e||e._fw)return;e._fw=1;
   if(e.id==='onb'){
    new MutationObserver(function(){var o=el('onbn');var n=o?(o.textContent||'').split('/')[0].trim():'';if(n)once('onboarding_step_'+n)})
     .observe(e,{subtree:true,childList:true,characterData:true});
    return;
   }
   new MutationObserver(function(){track(e)}).observe(e,{attributes:true,attributeFilter:['class']});
   track(e);
  }
  ['sp','dg','tk','onb'].forEach(function(id){attach(el(id))});
  new MutationObserver(function(list){
   list.forEach(function(r){r.addedNodes.forEach(function(n){if(n.nodeType===1&&['dg','tk','onb'].indexOf(n.id)>=0)attach(n)})});
  }).observe(document.body,{childList:true});
  var of=window.fetch;
  if(of)window.fetch=function(u){try{if(String(u).indexOf('mymemory')>=0)hit('tr')}catch(e){}return of.apply(this,arguments)};
  if(window.FoxBackup){
   var ex=FoxBackup.exportFile,im=FoxBackup.importFile;
   FoxBackup.exportFile=function(){log('export');return ex.apply(this,arguments)};
   FoxBackup.importFile=function(f){if(!canImport())return;log('import');return im.call(this,f)};
  }
  window.addEventListener('error',function(){log('error')});
  window.addEventListener('pagehide',function(){log('exit')});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')log('exit')});
 }
 function init(){
  pro();codes();var a=A();a.days[today()]=1;
  log('app_open');watch();
 }
 return{init:init,isPro:isPro,apply:apply,open:open,card:card,cardsSettings:cardsSettings,bind:bind,make:make,weakCap:weakCap,status:status,uiOn:uiOn};
})();
window.FoxPro=FoxPro;
