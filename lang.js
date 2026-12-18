/* FoxSpeak — lang.js: компактные бейджи выбора языка (старт и настройки). */
'use strict';
const FoxLang=(()=>{
 const ORDER=['ru','uz','kk','ky','tg','tk','tt','tr'];
 /* Татарский орнамент (тюльпан и ромбы), без флагов */
 const ORN='<svg class="lgo" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6c-4 4-6 8-4 12 1 2 3 3 4 3s3-1 4-3c2-4 0-8-4-12z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 30l4-4 4 4-4 4zM24 30l4-4 4 4-4 4zM16 24l4-3 4 3" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
 function html(cur){
  return '<div class="lgrid" role="group">'+ORDER.filter(function(k){return LN[k]}).map(function(k){
   var tt=k==='tt';
   return '<button class="lgb'+(tt?' tt':'')+(cur===k?' sel':'')+'" data-lg="'+k+'" type="button" aria-pressed="'+(cur===k)+'">'
    +'<span class="lgc">'+(tt?ORN:'')+k.toUpperCase()+'</span><span class="lgn">'+esc(LN[k])+'</span></button>';
  }).join('')+'</div>';
 }
 function bind(root,cb){
  root.querySelectorAll('[data-lg]').forEach(function(b){b.onclick=function(){
   var k=b.getAttribute('data-lg');S.lang=k;save();
   root.querySelectorAll('[data-lg]').forEach(function(x){var on=x===b;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});
   if(window.FoxAudio&&FoxAudio.greetLang)FoxAudio.greetLang();
   if(cb)cb(k);
  }});
 }
 return{html:html,bind:bind,order:ORDER};
})();
window.FoxLang=FoxLang;
