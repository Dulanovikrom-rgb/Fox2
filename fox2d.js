/* FoxSpeak — fox2d.js: 2D-лис (fox_full.webp).
   B59: рот поверх картинки убран; пока идёт речь, лис слегка покачивается (класс .talk). */
'use strict';
const Fox2D=(()=>{
 let mounted=false,speaking=false,stopTimer=null;

 function img(){return document.getElementById('fximg')}
 function paint(){var i=img();if(i)i.classList.toggle('talk',speaking)}
 function mount(){
  var i=img();
  if(!document.getElementById('fx')||!i)return false;
  i.style.display='';
  mounted=true;
  paint();
  return true;
 }
 function lipStart(){
  speaking=true;paint();
  if(stopTimer)clearTimeout(stopTimer);
  /* страховка: если телефон не пришлёт конец речи */
  stopTimer=setTimeout(lipStop,15000);
 }
 function lipStop(){
  speaking=false;paint();
  if(stopTimer){clearTimeout(stopTimer);stopTimer=null}
 }
 function sync(u){
  var s=u.onstart,e=u.onend,er=u.onerror;
  u.onstart=function(ev){lipStart();if(s)s(ev)};
  u.onend=function(ev){lipStop();if(e)e(ev)};
  u.onerror=function(ev){lipStop();if(er)er(ev)};
 }
 function init(){}
 function active(){return mounted&&!!img()}
 return{init:init,mount:mount,active:active,sync:sync};
})();
window.Fox2D=Fox2D;