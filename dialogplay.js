/* FoxSpeak — dialogplay.js: проигрыватель диалогов. НОВЫЙ ФАЙЛ. */
'use strict';
const FoxDialog=(()=>{
 let cur=null,idx=0,auto=false,timer=null,rec=null,chunks=[],recOn=false,lastURL=null,score=0;

 function el(id){return document.getElementById(id)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function build(){
  var d=document.createElement('div');
  d.className='ov';d.id='dg';
  d.innerHTML='<div class="row sp"><button class="btn g" id="dgx" type="button">&#10005;</button><b id="dgt"></b><span class="mut" id="dgs"></span></div><div id="dgb"></div>';
  document.body.appendChild(d);
  el('dgx').onclick=close;
  return d;
 }
 function open(id){
  if(typeof DLG==='undefined'||!DLG.length){if(window.FoxAudio)FoxAudio.toast('Диалоги не загружены');return}
  var found=null;
  for(var i=0;i<DLG.length;i++){if(DLG[i].id===id)found=DLG[i]}
  if(!found)found=DLG[0];
  cur=found;idx=0;score=0;auto=false;
  var e=el('dg');if(!e)e=build();
  e.classList.add('on');
  paint();
 }
 function close(){
  stopAuto();stopRec();
  try{speechSynthesis.cancel()}catch(e){}
  if(window.FoxMusic)FoxMusic.resume();
  var e=el('dg');if(e)e.classList.remove('on');
  if(window.FoxScreens)FoxScreens.render();
 }

 function mime(){
  var list=['audio/mp4','audio/webm;codecs=opus','audio/webm'];
  if(!window.MediaRecorder)return '';
  for(var i=0;i<list.length;i++){
   try{if(MediaRecorder.isTypeSupported(list[i]))return list[i]}catch(e){}
  }
  return '';
 }
 function playMine(url,host){
  var old=document.getElementById('dgaudio');
  if(old)old.remove();
  var a=document.createElement('audio');
  a.id='dgaudio';a.src=url;a.controls=true;a.setAttribute('playsinline','');
  a.style.width='100%';a.style.marginTop='8px';
  if(host)host.appendChild(a);
  var p=a.play();
  if(p&&p.catch)p.catch(function(){if(window.FoxAudio)FoxAudio.toast('Нажми play чтобы послушать себя')});
 }

 function roleName(w){
  var m={waiter:'Официант',seller:'Продавец',driver:'Водитель',local:'Прохожий',boss:'Руководитель',doctor:'Врач',desk:'Администратор',caller:'Звонящий',friend:'Друг'};
  return m[w]||'Собеседник';
 }

 function paint(){
  var line=cur.lines[idx];
  var mine=(line.who==='you');
  el('dgt').textContent=cur.name;
  el('dgs').textContent=(idx+1)+' / '+cur.lines.length;
  var who=mine?'Ты':roleName(line.who);
  var hist='';
  for(var i=0;i<idx;i++){
   var l=cur.lines[i];
   hist+='<div class="mut" style="text-align:'+(l.who==='you'?'right':'left')+';margin:4px 0">'+esc(l.en)+'</div>';
  }
  var body='<div class="glass" style="padding:12px;max-height:120px;overflow-y:auto;margin-bottom:12px">'+(hist||'<div class="mut">Начало разговора</div>')+'</div>'
   +'<div class="em">'+(mine?'&#129489;':cur.em)+'</div>'
   +'<div class="mut">'+esc(who)+'</div>'
   +'<h2>'+esc(line.en)+'</h2>'
   +'<div class="note">'+esc(line.ru)+'</div>';
  if(mine){
   body+='<div class="ins">Твоя реплика. Скажи её вслух, запиши себя и сравни с диктором.</div>'
    +'<button class="btn g" id="dgref" type="button">Послушать диктора</button>'
    +'<button class="btn big abtn" id="dgrec" type="button">Записать себя</button>'
    +'<div id="dgres"></div>';
  }else{
   body+='<div class="ins">Слушай собеседника. Потом ответишь ты.</div>'
    +'<button class="btn g" id="dgref" type="button">Повторить реплику</button>'
    +'<button class="btn big" id="dgnext" type="button">Дальше</button>';
  }
  body+='<button class="sgt-s" id="dgauto" type="button">'+(auto?'Остановить проигрывание':'Прослушать весь диалог')+'</button>';
  el('dgb').innerHTML=body;
  el('dgref').onclick=function(){say(line.en,'en-US')};
  var nx=el('dgnext');
  if(nx)nx.onclick=next;
  var rb=el('dgrec');
  if(rb)rb.onclick=function(){toggleRec(line)};
  el('dgauto').onclick=toggleAuto;
  if(!mine)say(line.en,'en-US');
 }

 function next(){
  stopRec();
  idx++;
  if(idx>=cur.lines.length){finish();return}
  paint();
 }

 function toggleAuto(){
  if(auto){stopAuto();paint();return}
  auto=true;
  if(window.FoxMusic)FoxMusic.pause();
  var i=0;
  function step(){
   if(!auto||i>=cur.lines.length){stopAuto();if(window.FoxMusic)FoxMusic.resume();return}
   var l=cur.lines[i];
   el('dgs').textContent=(i+1)+' / '+cur.lines.length;
   say(l.en,'en-US');
   var wait=Math.max(1800,l.en.split(' ').length*420);
   i++;
   timer=setTimeout(step,wait);
  }
  step();
 }
 function stopAuto(){
  auto=false;
  if(timer){clearTimeout(timer);timer=null}
  try{speechSynthesis.cancel()}catch(e){}
 }

 function toggleRec(line){
  if(recOn){stopRec();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){if(window.FoxAudio)FoxAudio.toast('Микрофон недоступен. Открой в Safari.');return}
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
    var host=el('dgres');
    if(host){
     host.innerHTML='<div class="mut" style="margin-top:10px">Твоя запись:</div><div id="dghost"></div>'
      +'<div class="row" style="gap:8px;margin-top:10px"><button class="btn g" style="flex:1" id="dgref2" type="button">Диктор</button><button class="btn" style="flex:1" id="dgok" type="button">Дальше</button></div>';
     playMine(lastURL,el('dghost'));
     el('dgref2').onclick=function(){say(line.en,'en-US')};
     el('dgok').onclick=function(){score++;if(window.FoxMusic)FoxMusic.resume();next()};
    }
    if(window.FoxMusic)FoxMusic.resume();
   };
   rec.start();recOn=true;
   var b=el('dgrec');
   if(b){b.textContent='Стоп';b.classList.add('rec')}
   if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on);
  }).catch(function(){
   if(window.FoxAudio)FoxAudio.toast('Нет доступа к микрофону. Разреши его в Safari.');
   if(window.FoxMusic)FoxMusic.resume();
  });
 }
 function stopRec(){
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  var b=el('dgrec');
  if(b){b.textContent='Записать себя';b.classList.remove('rec')}
 }

 function finish(){
  stopAuto();stopRec();
  var mineCount=0;
  for(var i=0;i<cur.lines.length;i++){if(cur.lines[i].who==='you')mineCount++}
  el('dgt').textContent=cur.name;
  el('dgs').textContent='';
  el('dgb').innerHTML='<div class="em">&#127916;</div><h2>Диалог пройден</h2>'
   +'<div class="note">Ты произнёс '+score+' из '+mineCount+' своих реплик.</div>'
   +'<button class="btn big" id="dgagain" type="button">Ещё раз</button>'
   +'<button class="btn g" id="dgout" type="button">Выйти</button>';
  el('dgagain').onclick=function(){open(cur.id)};
  el('dgout').onclick=close;
  S.today=(S.today||0)+score*2;save();
  if(score>=mineCount&&window.FoxAudio)FoxAudio.confetti();
  if(window.FoxChar&&FoxChar.react)FoxChar.react('win',score*2);
 }

 return{open:open,close:close};
})();
window.FoxDialog=FoxDialog;
