/* FoxSpeak 2.0 — music.js: Lo-Fi mp3 плеер. Пауза на время микрофона. */
'use strict';
const FoxMusic=(()=>{
 let au=null,btn=null,armed=false;
 /* Музыка играет только после нажатия на кнопку звука в этом запуске. */
 const on=()=>!!S.lofi&&armed;
 function trackSrc(){return 'lofi_'+(S.lofiTrack||1)+'.mp3'}
 function play(){
  if(!au){au=new Audio();au.loop=true;au.preload='auto'}
  const s=trackSrc();
  if(au.getAttribute('data-s')!==s){au.src=s;au.setAttribute('data-s',s)}
  au.volume=.15;
  const p=au.play();if(p&&p.catch)p.catch(function(){});
 }
 function stop(){if(au)au.pause()}
 function syncBtn(){if(!btn)return;btn.innerHTML=window.FoxIcons?FoxIcons.icon(on()?'speaker':'mute'):(on()?'\u{1F50A}':'\u{1F507}');btn.setAttribute('aria-pressed',on()?'true':'false')}
 function toggle(){S.lofi=!on();armed=true;if(S.lofi)play();else stop();save();syncBtn()}
 function pause(){stop()}
 function resume(){if(on()&&(!au||au.paused))play()}
 function setTrack(i){S.lofiTrack=i;save();if(on())play()}
 function init(){
  btn=document.createElement('button');btn.id='fxsnd';btn.type='button';btn.setAttribute('aria-label','Lo-Fi');
  btn.onclick=toggle;
  document.body.appendChild(btn);syncBtn();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(on())play()});
 }
 return{init:init,play:play,stop:stop,pause:pause,resume:resume,toggle:toggle,on:on,setTrack:setTrack,syncBtn:syncBtn};
})();
window.FoxMusic=FoxMusic;
