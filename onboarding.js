/* FoxSpeak 2.0 — onboarding.js: тур из 5 слайдов при первом запуске. */
'use strict';
const FoxOnb=(()=>{
 const SL=['ob1','ob2','ob3','ob4','ob5'];
 function el(id){return document.getElementById(id)}
 function open(done){
  var m=el('onb');
  if(!m){
   m=document.createElement('div');m.className='modal';m.id='onb';m.style.zIndex=38;
   m.innerHTML='<div class="glass mbox" style="text-align:center"><div class="em" id="onbi"></div><h2 id="onbh"></h2><p id="onbp"></p><div class="mut" id="onbn"></div>'
    +'<button class="btn big" id="onbgo" type="button" style="margin-top:12px"></button><button class="btn g" id="onbsk" type="button" style="margin-top:8px;width:100%"></button></div>';
   document.body.appendChild(m);
  }
  var i=0;
  function paint(){
   el('onbi').innerHTML=window.FoxIcons?FoxIcons.icon(['mic','repeat','chat','rocket','wifi'][i]||'fox','em-ic'):'';
   el('onbh').textContent=t(SL[i]);
   el('onbp').textContent=t(SL[i]+'p');
   el('onbn').textContent=(i+1)+' / '+SL.length;
   el('onbgo').textContent=i<SL.length-1?t('unext'):t('ugo');
   el('onbsk').style.display=i<SL.length-1?'':'none';
   el('onbsk').textContent=t('skip');
  }
  function end(){m.classList.remove('on');S.onb=1;save();if(done)done()}
  el('onbgo').onclick=function(){i++;if(i>=SL.length){end();return}paint()};
  el('onbsk').onclick=end;
  paint();m.classList.add('on');
 }
 /* Первый запуск; в автотестах (webdriver) не показываем. */
 function maybe(){if(!S.onb&&!navigator.webdriver)open()}
 return{open:open,maybe:maybe};
})();
window.FoxOnb=FoxOnb;
