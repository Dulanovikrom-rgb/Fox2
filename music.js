/* FoxSpeak 2.0 — music.js: Lo-Fi mp3 плеер. Пауза на время микрофона. */
'use strict';
const FoxMusic=(()=>{
 let au=null,btn=null;
 function trackSrc(){return 'lofi_'+(S.lofiTrack||1)+'.mp3'}
 function play(){
  if(!au){au=new Audio();au.loop=true;au.preload='auto'}
  const s=trackSrc();
  if(au.getAttribute('data-s')!==s){au.src=s;au.setAttribute('data-s',s)}
  au.volume=.15;
  const p=au.play();if(p&&p.catch)p.catch(function(){});
 }
 function stop(){if(au)au.pause()}
 function syncBtn(){if(!btn)return;btn.innerHTML=window.FoxIcons?FoxIcons.icon(S.lofi?'speaker':'mute'):(S.lofi?'\u{1F50A}':'\u{1F507}');btn.setAttribute('aria-pressed',S.lofi?'true':'false')}
 function toggle(){S.lofi=!S.lofi;if(S.lofi)play();else stop();save();syncBtn()}
 function pause(){stop()}
 function resume(){if(S.lofi&&(!au||au.paused))play()}
 function setTrack(i){S.lofiTrack=i;save();if(S.lofi)play()}
 function init(){
  btn=document.createElement('button');btn.id='fxsnd';btn.type='button';btn.setAttribute('aria-label','Lo-Fi');
  btn.onclick=toggle;
  document.body.appendChild(btn);syncBtn();
  function gest(){if(S.lofi&&(!au||au.paused))play();syncBtn()}
  ['touchend','click'].forEach(n=>addEventListener(n,gest,{passive:true,capture:true}));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(S.lofi)play()});
 }
 return{init:init,play:play,stop:stop,pause:pause,resume:resume,toggle:toggle,setTrack:setTrack,syncBtn:syncBtn};
})();
window.FoxMusic=FoxMusic;
