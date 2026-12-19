/* FoxSpeak 2.0 — onboarding.js: язык → 4 слайда → интересы. Микрофон только по действию. */
'use strict';
const FoxOnb=(()=>{
 const SL=['ob1','ob2','ob3','ob4'];
 const IC=['mic','repeat','chat','rocket'];
 const INT=['i1','i2','i3','i4','i5','i6','i7','i8'];
 function el(id){return document.getElementById(id)}
 function open(done){
  var m=el('onb');
  if(!m){
   m=document.createElement('div');m.className='modal onb';m.id='onb';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.style.zIndex=38;
   m.innerHTML='<div class="glass mbox onbox" id="onbx"></div>';
   document.body.appendChild(m);
  }
  var box=el('onbx'),i=-1; /* -1 язык, 0..3 слайды, 4 интересы */
  function dots(){var s='';for(var k=0;k<SL.length;k++)s+='<i class="'+(k===i?'on':'')+'"></i>';return '<div class="odots">'+s+'</div>'}
  function end(){m.classList.remove('on');S.onb=1;save();if(window.FoxScreens)try{FoxScreens.render()}catch(e){}if(done)done()}
  function paint(){
   if(i<0){
    box.innerHTML='<h2 id="onbh">'+t('startl')+'</h2><p class="mut" id="onbp">'+t('chooselang')+'</p>'+FoxLang.html(S.lang)
     +'<button class="btn big" id="onbgo" type="button">'+t('unext')+'</button>';
    FoxLang.bind(box,function(){var h=el('onbgo');if(h)h.textContent=t('unext');el('onbp').textContent=t('chooselang')});
    el('onbgo').onclick=function(){i=0;paint()};
   }else if(i<SL.length){
    box.innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon(IC[i]||'fox','em-ic'):'')+'</div><h2 id="onbh">'+t(SL[i])+'</h2><p id="onbp">'+t(SL[i]+'p')+'</p>'+dots()
     +'<button class="btn big" id="onbgo" type="button">'+t('unext')+'</button><button class="btn g" id="onbsk" type="button">'+t('skip')+'</button>';
    el('onbgo').onclick=function(){i++;paint()};
    el('onbsk').onclick=function(){i=SL.length;paint()};
   }else{
    box.innerHTML='<h2 id="onbh">'+t('ints')+'</h2><div class="pills" id="onbint">'
     +INT.map(function(k){return '<button class="pill'+((S.interests||[]).indexOf(k)>=0?' sel':'')+'" data-int="'+k+'" type="button">'+t(k)+'</button>'}).join('')+'</div>'
     +'<button class="btn big" id="onbgo" type="button">'+t('ugo')+'</button>';
    box.querySelectorAll('[data-int]').forEach(function(b){b.onclick=function(){
     var a=S.interests||[],k=b.getAttribute('data-int'),j=a.indexOf(k);
     if(j>=0)a.splice(j,1);else a.push(k);S.interests=a;b.classList.toggle('sel',j<0);save()}});
    el('onbgo').onclick=end;
   }
  }
  paint();m.classList.add('on');
 }
 /* Первый запуск; в автотестах (webdriver) не показываем. */
 function maybe(){if(!S.onb&&!navigator.webdriver)open()}
 return{open:open,maybe:maybe};
})();
window.FoxOnb=FoxOnb;
