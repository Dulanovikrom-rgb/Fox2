/* FoxSpeak — fox2d.js: 2D-лис (fox_full.webp).
   B59: рот поверх картинки убран; пока идёт речь, лис слегка покачивается (класс .talk). */
'use strict';
const Fox2D=(()=>{
 const GREETING='Привет! Как дела? Готов учиться?';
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
 function greet(){
  if(!mounted&&!mount())return;
  var started=false,fb=0;
  try{
   var u=new SpeechSynthesisUtterance(GREETING);
   u.lang='ru-RU';
   u.rate=(window.S&&S.rate)||1;
   u.pitch=((window.S&&S.pitch)||1)*1.1;
   u.volume=(window.S&&S.vol!=null)?S.vol:1;
   sync(u);
   var s0=u.onstart;
   u.onstart=function(ev){started=true;if(fb)clearTimeout(fb);if(s0)s0(ev)};
   speechSynthesis.cancel();
   speechSynthesis.speak(u);
   fb=setTimeout(function(){if(!started){lipStart();setTimeout(lipStop,2800)}},350);
  }catch(e){
   lipStart();setTimeout(lipStop,2800);
  }
 }
 function init(){}
 function active(){return mounted&&!!img()}
 return{init:init,mount:mount,active:active,sync:sync,greet:greet,GREETING:GREETING};
})();
window.Fox2D=Fox2D;