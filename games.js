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
  if(window.FoxMusic)FoxMusic.pause();
  try{speechSynthesis.cancel()}catch(e){}
  var res=function(){if(window.FoxMusic)FoxMusic.resume()};
  a.addEventListener('pause',res);
  a.addEventListener('ended',res);
  var p=a.play();
  if(p&&p.catch)p.catch(function(){FoxAudio.toast(t('playself'));res()});
 }

 function start(m){
  if(typeof PHRASES==='undefined'||!PHRASES.length){FoxAudio.toast(t('emptybase'));return}
  mode=m;idx=0;score=0;trlBad=-1;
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
  el('trb').innerHTML='<div class="ins">'+t('dubins')+'</div>'
   +'<div class="em">'+EM(p)+'</div>'
   +'<h2>'+esc(p.e.join(' '))+'</h2>'
   +'<div class="note">'+esc(P(p))+'</div>'
   +'<button class="btn g" id="pa" type="button">'+(window.FoxIcons?FoxIcons.icon('play'):'')+' '+t('listen')+'</button>'
   +'<button class="btn big abtn" id="drec" type="button">'+(window.FoxIcons?FoxIcons.icon('mic'):'')+' '+t('recme')+'</button>'
   +'<div id="dres"></div>'
   +'<div class="row" style="gap:8px"><button class="btn" style="flex:1" id="dok" type="button">'+t('didok')+'</button><button class="btn g" style="flex:1" id="dno" type="button">'+t('aretry')+'</button></div>';
  el('pa').onclick=function(){say(p.e.join(' '),'en-US')};
  say(p.e.join(' '),'en-US');
  el('drec').onclick=function(){recToggle(p,'drec','dres',function(){score++;FoxProgress.good(p);step(dub)})};
  el('dok').onclick=function(){score++;FoxProgress.good(p);step(dub)};
  el('dno').onclick=function(){say(p.e.join(' '),'en-US')};
 }

 function rhy(){
  head(t('n2'),(idx+1)+' / '+total);
  var p=PHRASES[pickIdx(PHRASES.length)];
  var split=(typeof syl==='function')?syl:function(w){return[w]};
  var sy=[];
  p.e.forEach(function(w){split(w.replace(/[^\w']/g,'')).forEach(function(s){sy.push(s)})});
  var words=sy.map(function(w,i){return '<span class="sy pill" data-k="'+i+'" style="margin:4px">'+esc(w)+'</span>'}).join('');
  el('trb').innerHTML='<div class="ins">'+t('rhyins')+'</div>'
   +'<div class="pills" id="rw">'+words+'</div><div class="note">'+esc(P(p))+'</div>'
   +'<label class="mut">'+(window.FoxIcons?FoxIcons.icon('drum','td-ic'):'')+' <input type="range" id="bp" min="60" max="120" value="'+(S.bpm||80)+'" style="width:140px;vertical-align:middle"></label>'
   +'<button class="btn big" id="rgo" type="button">'+(window.FoxIcons?FoxIcons.icon('play'):'')+' '+t('start')+'</button>';
  var k=0;
  function run(){
   if(rhyTimer){clearInterval(rhyTimer);rhyTimer=null}
   rhyTimer=setInterval(function(){
    var nodes=el('rw').querySelectorAll('.sy');
    nodes.forEach(function(n){n.classList.remove('sel')});
    if(k>=nodes.length){
     clearInterval(rhyTimer);rhyTimer=null;
     if(window.FoxMusic)FoxMusic.resume();
     score++;step(rhy);return;
    }
    nodes[k].classList.add('sel');
    if(window.FoxAudio)FoxAudio.beep(k%4===0);
    k++;
   },60000/(S.bpm||80));
  }
  el('bp').oninput=function(e){S.bpm=+e.target.value;save();if(rhyTimer)run()};
  el('rgo').onclick=function(){
   k=0;
   el('rgo').disabled=true;
   if(window.FoxMusic)FoxMusic.pause();
   run();
  };
 }

 function sha(){
  head(t('n3'),(idx+1)+' / '+total);
  var p=PHRASES[pickIdx(PHRASES.length)];
  el('trb').innerHTML='<div class="ins">'+t('shains')+'</div>'
   +'<div class="em">'+EM(p)+'</div><h2>'+esc(p.e.join(' '))+'</h2><div class="note">'+esc(P(p))+'</div>'
   +'<button class="btn g" id="sref" type="button">'+(window.FoxIcons?FoxIcons.icon('play'):'')+' '+t('listen')+'</button>'
   +'<button class="btn big abtn" id="srec" type="button">'+(window.FoxIcons?FoxIcons.icon('mic'):'')+' '+t('recme')+'</button>'
   +'<div id="sres"></div>';
  el('sref').onclick=function(){say(p.e.join(' '),'en-US')};
  el('srec').onclick=function(){recToggle(p,'srec','sres',function(){score++;FoxProgress.good(p);step(sha)})};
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
     res.innerHTML='<div class="mut" style="margin-top:10px">'+t('myrec')+'</div>';
     playMine(lastURL,res);
     var row=document.createElement('div');
     row.className='row';row.style.gap='8px';row.style.marginTop='10px';
     row.innerHTML='<button class="btn g" style="flex:1" id="rref2" type="button">'+(window.FoxIcons?FoxIcons.icon('speaker'):'')+' '+t('dict')+'</button><button class="btn" style="flex:1" id="rok" type="button">'+t('similar')+'</button><button class="btn g" style="flex:1" id="rno" type="button">'+t('aretry')+'</button>';
     res.appendChild(row);
     el('rref2').onclick=function(){say(p.e.join(' '),'en-US')};
     el('rok').onclick=function(){if(window.FoxMusic)FoxMusic.resume();onOk()};
     el('rno').onclick=function(){res.innerHTML='';stopRecBtn(btnId)};
    }
   };
   rec.start();recOn=true;
   var b=el(btnId);
   if(b){b.innerHTML=(window.FoxIcons?FoxIcons.icon('stop'):'')+' '+t('abs');b.classList.add('rec')}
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
  if(b){b.innerHTML=(window.FoxIcons?FoxIcons.icon('mic'):'')+' '+t('recme');b.classList.remove('rec')}
 }

 var trlBad=-1; /* номер задания, где уже ошиблись */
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
  el('trb').innerHTML='<div class="ins">'+t('trlins')+'</div>'
   +'<div class="em">'+EM(p)+'</div><h2>'+p.e.join(' ')+'</h2><div id="to">'+btns+'</div>';
  el('to').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var k=+b.getAttribute('data-k');
    var all=el('to').querySelectorAll('button');
    all.forEach(function(x){x.disabled=true});
    if(k===i){
     if(trlBad!==idx){score++;FoxProgress.good(p)}b.classList.add('sel');
     if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.ok);
     setTimeout(function(){step(trl)},900);
    }else{
     b.classList.add('wrong');
     all.forEach(function(x){if(+x.getAttribute('data-k')===i)x.classList.add('right')});
     if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.no);
     if(trlBad!==idx){trlBad=idx;FoxProgress.miss(p)}
     FoxAudio.choice(el('trb'),'<div class="mut">'+t('rt')+'</div><div class="note">'+esc(P(p))+'</div>',trl,function(){step(trl)});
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
  el('trb').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon('trophy','em-ic'):'')+'</div><h2>'+score+' / '+total+'</h2>'
   +'<button class="btn big" id="tag" type="button">'+t('aretry')+'</button>'
   +'<button class="btn g" id="tex2" type="button">'+t('exit')+'</button>';
  el('tag').onclick=function(){start(mode)};
  el('tex2').onclick=close;
  if(score>=total&&window.FoxAudio)FoxAudio.confetti();
  if(window.FoxPlan)FoxPlan.add(90);
  S.today=(S.today||0)+score*3;S.trDone=(S.trDone||0)+1;S.days=S.days||{};S.days[today()]=S.today;touchDay();save();
  if(window.FoxRetention)FoxRetention.check();
 }

 function init(){
  var x=el('trx');if(x)x.onclick=close;
 }

 return{init:init,start:start,close:close};
})();
window.FoxGames=FoxGames;
