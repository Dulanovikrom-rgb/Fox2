/* FoxSpeak 2.0 — games.js: 4 тренажёра. Дублёр, Караоке, Эхо-повтор, Лисий след. */
'use strict';
const FoxGames=(()=>{
 let mode=null,idx=0,score=0,total=5,trlOff=0,rec=null,chunks=[],recOn=false,rhyTimer=null;

 function el(id){return document.getElementById(id)}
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
  var a=PHRASES[pickIdx(PHRASES.length)];
  var b=PHRASES[pickIdx(PHRASES.length)];
  var ins=(typeof D!=='undefined'&&D.dubin)?t('dubin'):'Слушай A → повтори B вслух за диктором → отметь, получилось ли';
  el('trb').innerHTML='<div class="ins">'+ins+'</div><div class="glass" style="padding:16px"><div class="mut">A</div><h3>'+a.e.join(' ')+'</h3><button class="btn g" id="pa" type="button">'+t('uhear')+'</button></div><div class="glass" style="padding:16px"><div class="mut">B</div><h3>'+b.e.join(' ')+'</h3><div class="note">'+P(b)+'</div></div><div class="row" style="gap:8px"><button class="btn" style="flex:1" id="dok" type="button">'+t('aok')+'</button><button class="btn g" style="flex:1" id="dno" type="button">'+t('aretry')+'</button></div>';
  el('pa').onclick=function(){say(a.e.join(' '),'en-US')};
  say(a.e.join(' '),'en-US');
  setTimeout(function(){say(b.e.join(' '),'en-US')},1800);
  el('dok').onclick=function(){score++;step(dub)};
  el('dno').onclick=function(){step(dub)};
 }

 function rhy(){
  head(t('n2'),(idx+1)+' / '+total);
  var p=PHRASES[pickIdx(PHRASES.length)];
  var words=p.e.map(function(w,i){return '<span class="sy pill" data-k="'+i+'" style="margin:4px">'+w+'</span>'}).join('');
  el('trb').innerHTML='<div class="pills" id="rw">'+words+'</div><div class="note">'+P(p)+'</div><button class="btn big" id="rgo" type="button">'+t('chk')+'</button>';
  el('rgo').onclick=function(){
   var nodes=el('rw').querySelectorAll('.sy');
   var k=0;
   if(window.FoxMusic)FoxMusic.pause();
   say(p.e.join(' '),'en-US');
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
   },420);
  };
 }

 function sha(){
  head(t('n3'),(idx+1)+' / '+total);
  var p=PHRASES[pickIdx(PHRASES.length)];
  el('trb').innerHTML='<div class="em">'+EM(p)+'</div><h2>'+p.e.join(' ')+'</h2><div class="note">'+P(p)+'</div><button class="btn g" id="sref" type="button">'+t('aref')+'</button><button class="btn big abtn" id="srec" type="button">'+t('abm')+'</button><div id="sres"></div>';
  el('sref').onclick=function(){say(p.e.join(' '),'en-US')};
  el('srec').onclick=function(){shaToggle(p)};
  say(p.e.join(' '),'en-US');
 }
 function shaToggle(p){
  if(recOn){stopSha();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){FoxAudio.toast(t('anomic'));return}
  if(window.FoxMusic)FoxMusic.pause();
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
   chunks=[];rec=new MediaRecorder(stream);
   rec.ondataavailable=function(e){chunks.push(e.data)};
   rec.onstop=function(){
    stream.getTracks().forEach(function(tr){tr.stop()});
    var url=URL.createObjectURL(new Blob(chunks,{type:'audio/webm'}));
    var au=new Audio(url);
    el('sres').innerHTML='<div class="row" style="gap:8px;margin-top:10px"><button class="btn g" style="flex:1" id="spl" type="button">'+t('alis')+'</button><button class="btn" style="flex:1" id="sok" type="button">'+t('aok')+'</button></div>';
    el('spl').onclick=function(){au.play()};
    el('sok').onclick=function(){if(window.FoxMusic)FoxMusic.resume();score++;step(sha)};
    if(window.FoxMusic)FoxMusic.resume();
   };
   rec.start();recOn=true;
   var b=el('srec');
   if(b){b.textContent=t('abs');b.classList.add('rec')}
   if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on);
  }).catch(function(){
   FoxAudio.toast(t('anomic'));
   if(window.FoxMusic)FoxMusic.resume();
  });
 }
 function stopSha(){
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  var b=el('srec');
  if(b){b.textContent=t('abm');b.classList.remove('rec')}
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
  el('trb').innerHTML='<div class="em">'+EM(p)+'</div><h2>'+p.e.join(' ')+'</h2><div id="to">'+btns+'</div><button class="btn g" id="tex" type="button">'+t('uback')+'</button>';
  el('to').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var k=+b.getAttribute('data-k');
    if(k===i){score++;b.classList.add('sel');if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.ok)}
    else{if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.no)}
    setTimeout(function(){step(trl)},600);
   };
  });
  el('tex').onclick=close;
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
  el('trb').innerHTML='<div class="em">🏆</div><h2>'+score+' / '+total+'</h2><div class="note">'+t('fqok')+'</div><button class="btn big" id="tag" type="button">'+t('aretry')+'</button><button class="btn g" id="tex2" type="button">'+t('uback')+'</button>';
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
