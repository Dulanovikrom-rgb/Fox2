/* FoxSpeak 2.0 — games.js: 4 тренажёра с понятными инструкциями и рабочим проигрыванием записи. */
'use strict';
const FoxGames=(()=>{
 let mode=null,idx=0,score=0,total=5,trlOff=0,rec=null,chunks=[],recOn=false,rhyTimer=null,lastURL=null;

 function el(id){return document.getElementById(id)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function open(){var e=el('tr');if(e)e.classList.add('on')}
 function close(){
  stopAll();
  if(window.FoxMusic)FoxMusic.resume();
  var e=el('tr');if(e)e.classList.remove('on');
  mode=null;
  if(window.FoxScreens)FoxScreens.render();
 }
 function stopAll(){
  if(rhyTimer){clearInterval(rhyTimer);rhyTimer=null}
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  try{speechSynthesis.cancel()}catch(e){}
 }
 function head(title,sub){
  el('trt').textContent=title;
  el('trs').textContent=sub||'';
 }
 function pickIdx(n){return Math.floor(Math.random()*n)}

 function mime(){
  var list=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'];
  if(!window.MediaRecorder)return '';
  for(var i=0;i<list.length;i++){
   try{if(MediaRecorder.isTypeSupported(list[i]))return list[i]}catch(e){}
  }
  return '';
 }
 function playMine(url,host){
  var old=document.getElementById('myaudio');
  if(old)old.remove();
  var a=document.createElement('audio');
  a.id='myaudio';a.src=url;a.controls=true;a.setAttribute('playsinline','');
  a.style.width='100%';a.style.marginTop='10px';
  if(!host)host=el('sres')||el('trb');
  if(host)host.appendChild(a);
  var p=a.play();
  if(p&&p.catch)p.catch(function(){FoxAudio.toast('Нажми ▶ чтобы послушать себя')});
 }

 function start(m){
  if(typeof PHRASES==='undefined'||!PHRASES.length){FoxAudio.toast('База пуста');return}
  mode=m;idx=0;score=0;
  open();
  el('trx').onclick=close;
  if(m==='dub')dub();
  else if(m==='rhy')rhy();
  else if(m==='sha')sha();
  else if(m==='trl'){trlOff=pickIdx(PHRASES.length);trl()}
 }

 function dub(){
  head(t('n1'),(idx+1)+' / '+total);
  var p=PHRASES[pickIdx(PHRASES.length)];
  el('trb').innerHTML='<div class="ins">Диктор скажет фразу. Повтори её вслух сразу за ним, как актёр дублирует фильм. Запиши себя и сравни — или отметь честно.</div>'
   +'<div class="em">'+EM(p)+'</div>'
   +'<h2>'+esc(p.e.join(' '))+'</h2>'
   +'<div class="note">'+esc(P(p))+'</div>'
   +'<button class="btn g" id="pa" type="button">▶ Послушать диктора</button>'
   +'<button class="btn big abtn" id="drec" type="button">🎤 Записать себя</button>'
   +'<div id="dres"></div>'
   +'<div class="row" style="gap:8px"><button class="btn" style="flex:1" id="dok" type="button">Повторил чётко</button><button class="btn g" style="flex:1" id="dno" type="button">Ещё раз</button></div>';
  el('pa').onclick=function(){say(p.e.join(' '),'en-US')};
  say(p.e.join(' '),'en-US');
  el('drec').onclick=function(){recToggle(p,'drec','dres',function(){score++;step(dub)})};
  el('dok').onclick=function(){score++;step(dub)};
  el('dno').onclick=function(){say(p.e.join(' '),'en-US')};
 }

 function rhy(){
  head(t('n2'),(idx+1)+' / '+total);
  var p=PHRASES[pickIdx(PHRASES.length)];
  var words=p.e.map(function(w,i){return '<span class="sy pill" data-k="'+i+'" style="margin:4px">'+w+'</span>'}).join('');
  el('trb').innerHTML='<div class="ins">Нажми старт. Слова будут загораться по очереди — читай их вслух в такт, как в караоке.</div>'
   +'<div class="pills" id="rw">'+words+'</div><div class="note">'+P(p)+'</div>'
   +'<button class="btn big" id="rgo" type="button">▶ Старт</button>';
  el('rgo').onclick=function(){
   var nodes=el('rw').querySelectorAll('.sy');
   var k=0;
   el('rgo').disabled=true;
   if(window.FoxMusic)FoxMusic.pause();
   rhyTimer=setInterval(function(){
    nodes.forEach(function(n){n.classList.remove('sel')});
    if(k>=nodes.length){
     clearInterval(rhyTimer);rhyTimer=null;
     if(window.FoxMusic)FoxMusic.resume();
     score++;step(rhy);return;
    }
    nodes[k].classList.add('sel');
    if(window.FoxAudio)FoxAudio.beep(k===0);
    k++;
   },600);
  };
 }

 function sha(){
  head(t('n3'),(idx+1)+' / '+total);
  var p=PHRASES[pickIdx(PHRASES.length)];
  el('trb').innerHTML='<div class="ins">Сначала послушай диктора. Потом запиши себя и сравни — похоже или нет.</div>'
   +'<div class="em">'+EM(p)+'</div><h2>'+p.e.join(' ')+'</h2><div class="note">'+P(p)+'</div>'
   +'<button class="btn g" id="sref" type="button">▶ Послушать диктора</button>'
   +'<button class="btn big abtn" id="srec" type="button">🎤 Записать себя</button>'
   +'<div id="sres"></div>';
  el('sref').onclick=function(){say(p.e.join(' '),'en-US')};
  el('srec').onclick=function(){recToggle(p,'srec','sres',function(){score++;step(sha)})};
 }
 function recToggle(p,btnId,resId,onOk){
  if(recOn){stopRecBtn(btnId);return}
  if(!navigator.mediaDevices||!window.MediaRecorder){FoxAudio.toast(t('anomic'));return}
  if(window.FoxMusic)FoxMusic.pause();
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
   chunks=[];
   var mt=mime();
   rec=mt?new MediaRecorder(stream,{mimeType:mt}):new MediaRecorder(stream);
   rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
   rec.onstop=function(){
    stream.getTracks().forEach(function(tr){tr.stop()});
    var type=(rec&&rec.mimeType)||mt||'audio/mp4';
    var blob=new Blob(chunks,{type:type});
    if(lastURL){try{URL.revokeObjectURL(lastURL)}catch(e){}}
    lastURL=URL.createObjectURL(blob);
    var res=el(resId);
    if(res){
     res.innerHTML='<div class="mut" style="margin-top:10px">Твоя запись:</div>';
     playMine(lastURL,res);
     var row=document.createElement('div');
     row.className='row';row.style.gap='8px';row.style.marginTop='10px';
     row.innerHTML='<button class="btn g" style="flex:1" id="rref2" type="button">▶ Диктор</button><button class="btn" style="flex:1" id="rok" type="button">Похоже</button><button class="btn g" style="flex:1" id="rno" type="button">Ещё раз</button>';
     res.appendChild(row);
     el('rref2').onclick=function(){say(p.e.join(' '),'en-US')};
     el('rok').onclick=function(){if(window.FoxMusic)FoxMusic.resume();onOk()};
     el('rno').onclick=function(){if(window.FoxMusic)FoxMusic.resume();res.innerHTML='';stopRecBtn(btnId)};
    }
    if(window.FoxMusic)FoxMusic.resume();
   };
   rec.start();recOn=true;
   var b=el(btnId);
   if(b){b.textContent='⏹ Стоп';b.classList.add('rec')}
   if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on);
  }).catch(function(){
   FoxAudio.toast(t('anomic'));
   if(window.FoxMusic)FoxMusic.resume();
  });
 }
 function stopRecBtn(btnId){
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  var b=el(btnId);
  if(b){b.textContent='🎤 Записать себя';b.classList.remove('rec')}
 }

 function trl(){
  head(t('n4'),(idx+1)+' / '+total);
  var i=(trlOff+idx*3+1)%PHRASES.length;
  var p=PHRASES[i];
  var opts=[i];
  while(opts.length<3){
   var j=pickIdx(PHRASES.length);
   if(opts.indexOf(j)<0)opts.push(j);
  }
  opts=shuffle(opts);
  var btns=opts.map(function(k){return '<button class="pill" data-k="'+k+'" type="button" style="width:100%;margin:5px 0">'+P(PHRASES[k])+'</button>'}).join('');
  el('trb').innerHTML='<div class="ins">Что значит эта фраза? Выбери правильный перевод.</div>'
   +'<div class="em">'+EM(p)+'</div><h2>'+p.e.join(' ')+'</h2><div id="to">'+btns+'</div>';
  el('to').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var k=+b.getAttribute('data-k');
    var all=el('to').querySelectorAll('button');
    all.forEach(function(x){x.disabled=true});
    if(k===i){
     score++;b.classList.add('sel');
     if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.ok);
     setTimeout(function(){step(trl)},900);
    }else{
     b.classList.add('wrong');
     all.forEach(function(x){if(+x.getAttribute('data-k')===i)x.classList.add('right')});
     if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.no);
     var fb=document.createElement('div');
     fb.innerHTML='<div class="mut">'+t('rt')+'</div><div class="note">'+esc(P(p))+'</div>'
      +'<button class="btn big" id="tnx" type="button">'+t('unext')+'</button>';
     el('trb').appendChild(fb);
     el('tnx').onclick=function(){step(trl)};
    }
   };
  });
  say(p.e.join(' '),'en-US');
 }

 function step(fn){
  idx++;
  if(idx>=total){finish();return}
  fn();
 }
 function finish(){
  stopAll();
  var names={dub:1,rhy:2,sha:3,trl:4};
  head(t('n'+(names[mode]||1)),'');
  el('trb').innerHTML='<div class="em">🏆</div><h2>'+score+' / '+total+'</h2>'
   +'<button class="btn big" id="tag" type="button">Ещё раз</button>'
   +'<button class="btn g" id="tex2" type="button">Выйти</button>';
  el('tag').onclick=function(){start(mode)};
  el('tex2').onclick=close;
  if(score>=total&&window.FoxAudio)FoxAudio.confetti();
  S.today=(S.today||0)+score*3;save();
 }

 function init(){
  var x=el('trx');if(x)x.onclick=close;
 }

 return{init:init,start:start,close:close};
})();
window.FoxGames=FoxGames;
