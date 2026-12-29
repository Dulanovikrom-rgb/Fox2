/* FoxSpeak — notify.js: локальное всплывающее напоминание, пока приложение открыто. Без сервера. */
'use strict';
const FoxNotify=(()=>{
 let timer=null;
 function el(id){return document.getElementById(id)}
 function busy(){
  var ids=['sp','md','vm','tr','tk','dg','sh','tour','tc'];
  for(var i=0;i<ids.length;i++){
   var e=el(ids[i]);
   if(e&&e.classList.contains('on'))return true;
  }
  return false;
 }
 function timeReached(){
  var parts=String(S.remindAt||'19:00').split(':');
  var h=parseInt(parts[0],10),m=parseInt(parts[1],10);
  if(isNaN(h))h=19;
  if(isNaN(m))m=0;
  var d=new Date();
  return d.getHours()*60+d.getMinutes()>=h*60+m;
 }
 function check(){
  if(S.ntfDay===today())return;
  if(!remindDayOk())return;
  if(!timeReached())return;
  if((S.today||0)>0)return;
  if(S.ntfSnooze&&Date.now()<S.ntfSnooze)return;
  if(busy())return;
  show();
 }
 function show(){
  S.ntfDay=today();save();
  var m=el('ntf');
  if(!m){
   m=document.createElement('div');
   m.className='modal';m.id='ntf';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.style.zIndex=36;
   m.innerHTML='<div class="glass mbox" id="ntfb"></div>';
   document.body.appendChild(m);
  }
  var dw=(window.FoxProgress)?FoxProgress.dueWords():0;
  var body=(dw>0&&S.ntfWords!==false)?ruN(t('ntfwords').replace('{n}',dw)):t('ntfbody');
  /* «Учитель»: дедлайн близко — «осталось N дней», просрочен — мягкое сообщение. */
  var tt=(window.FoxTeacher)?FoxTeacher.reminderText():'';
  if(tt)body+=' · '+tt;
  if(window.FoxAudio)FoxAudio.line(dw>0?'ucal':'ntfbody');
  el('ntfb').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon('fox','em-ic'):'')+'</div><h2>'+t('ntftitle')+'</h2>'
   +'<div class="note">'+body+'</div>'
   +'<button class="btn big" id="ntfgo" type="button" style="margin-top:14px">'+t('ntfgo')+'</button>'
   +'<button class="btn g" id="ntfl" type="button" style="margin-top:10px;width:100%">'+t('ntflater')+'</button>';
  m.classList.add('on');
  el('ntfgo').onclick=function(){
   m.classList.remove('on');
   if(window.FoxTeacher&&FoxTeacher.active())FoxTeacher.open();
   else if(window.FoxSprint)FoxSprint.open();
  };
  el('ntfl').onclick=function(){
   m.classList.remove('on');
   S.ntfDay='';
   S.ntfSnooze=Date.now()+30*60000;
   save();
  };
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on);
 }
 function init(){
  if(timer)return;
  timer=setInterval(check,60000);
  setTimeout(check,5000);
 }
 return{init:init,check:check};
})();
window.FoxNotify=FoxNotify;