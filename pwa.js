/* FoxSpeak — pwa.js: установка на экран, service worker, локальные push-напоминания.
   Серверного push нет (по мандату серверную часть не делаем): напоминания локальные,
   показываются только в назначенное время / при словах на повтор — не навязчиво. */
'use strict';
const FoxPWA=(()=>{
 let deferred=null,reg=null,schedTimer=null;
 function init(){
  if('serviceWorker' in navigator&&!window.Capacitor){
   navigator.serviceWorker.register('sw.js').then(function(r){reg=r;voice(S.lang)}).catch(function(){});
  }
  window.addEventListener('beforeinstallprompt',function(e){
   e.preventDefault();deferred=e;
   var b=document.getElementById('pwaInstall');if(b)b.style.display='';
   var c=document.getElementById('appc');if(c)c.style.display='';
  });
  window.addEventListener('appinstalled',function(){deferred=null;var b=document.getElementById('pwaInstall');if(b)b.style.display='none'});
  schedule();
  hintIOS();
 }
 /* Разовая подсказка для iPhone/iPad в Safari: добавить на экран «Домой» (офлайн + напоминания). */
 function hintIOS(){
  if(S.pwaHint)return false;
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone=(navigator.standalone===true)||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  if(!ios||standalone)return false;
  S.pwaHint=1;save();
  var b=document.createElement('div');b.id='pwahint';b.className='glass';b.setAttribute('role','status');
  b.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(var(--navh,64px) + 12px);z-index:55;padding:12px;display:flex;gap:8px;align-items:center';
  b.innerHTML='<span style="flex:1">'+esc(t('ioshint'))+'</span><button class="btn g" id="pwahintx" type="button" aria-label="'+t('close')+'">&#10005;</button>';
  document.body.appendChild(b);
  document.getElementById('pwahintx').onclick=function(){b.remove()};
  return true;
 }
 /* O01: попросить service worker закэшировать озвучку языка для офлайна. */
 function voice(lang){
  try{if('serviceWorker' in navigator&&!window.Capacitor)navigator.serviceWorker.ready.then(function(r){if(r.active)r.active.postMessage({type:'voice',lang:lang})}).catch(function(){})}catch(e){}
 }
 function install(){
  if(deferred){deferred.prompt();deferred=null;return}
  if(window.FoxAudio)FoxAudio.toast(t('pwa_hint'));
 }
 function askNotif(){
  if(!('Notification' in window)){if(window.FoxAudio)FoxAudio.toast(t('nonotif'));return}
  Notification.requestPermission().then(function(p){
   S.notif=(p==='granted');save();
   if(S.notif)schedule();
   if(window.FoxScreens)FoxScreens.render();
  });
 }
 function schedule(){
  if(schedTimer){clearTimeout(schedTimer);schedTimer=null}
  if(!S.notif||!('Notification' in window)||Notification.permission!=='granted')return;
  var parts=String(S.remindAt||'19:00').split(':');
  var h=parseInt(parts[0],10);if(isNaN(h))h=19;/* B41 */var m=parseInt(parts[1],10)||0;
  var now=new Date(),target=new Date(now);target.setHours(h,m,0,0);
  var fire=function(){
   if((S.today||0)>0)return;
   if(S.ntfDay===today())return;
   if(!remindDayOk())return;
   notify();
  };
  if(target<=now)fire();
  else schedTimer=setTimeout(fire,target-now);
 }
 function notify(){
  S.ntfDay=today();save();
  var due=(window.FoxProgress)?FoxProgress.dueWords():0;
  var body=(due>0&&S.ntfWords!==false)?ruN(t('ntfwords').replace('{n}',due)):t('ntfbody');
  var tt=(window.FoxTeacher)?FoxTeacher.reminderText():'';
  if(tt)body+=' · '+tt;
  if(reg&&reg.showNotification){reg.showNotification('FoxSpeak',{body:body,icon:'icon.svg',tag:'fox-reminder'})}
  else if(Notification.permission==='granted'){new Notification('FoxSpeak',{body:body})}
 }
 return{init:init,voice:voice,install:install,canInstall:function(){return !!deferred},askNotif:askNotif,schedule:schedule,hintIOS:hintIOS};
})();
window.FoxPWA=FoxPWA;