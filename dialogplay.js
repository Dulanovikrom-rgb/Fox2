/* FoxSpeak — dialogplay.js: проигрыватель диалогов. НОВЫЙ ФАЙЛ. */
'use strict';
const FoxDialog=(()=>{
 let cur=null,idx=0,auto=false,timer=null,rec=null,chunks=[],recOn=false,lastURL=null,score=0;

 function el(id){return document.getElementById(id)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 /* B23: перевод реплики на язык интерфейса, фолбэк на русский. */
 function dtr(l){var g=(typeof S!=='undefined'&&S.lang)||'ru';if(g==='ru')return l.ru;return (l.t&&l.t[g])||l.ru}
 function build(){
  var d=document.createElement('div');
  d.className='ov';d.id='dg';
  d.innerHTML='<div class="row sp"><button class="btn g" id="dgx" type="button">&#10005;</button><b id="dgt"></b><span class="mut" id="dgs"></span></div><div id="dgb"></div>';
  document.body.appendChild(d);
  el('dgx').onclick=close;
  return d;
 }
 function open(id){
  if(typeof DLG==='undefined'||!DLG.length){if(window.FoxAudio)FoxAudio.toast(t('nodlg'));return}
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
  if(window.FoxMusic)FoxMusic.pause();
  try{speechSynthesis.cancel()}catch(e){}
  var res=function(){if(window.FoxMusic)FoxMusic.resume()};
  a.addEventListener('pause',res);
  a.addEventListener('ended',res);
  var p=a.play();
  if(p&&p.catch)p.catch(function(){if(window.FoxAudio)FoxAudio.toast(t('playself'));res()});
 }

 function roleName(w){
  var k='r'+w;
  return (D[k])?t(k):t('rinter');
 }

 function paint(){
  var line=cur.lines[idx];
  var mine=(line.who==='you');
  el('dgt').textContent=dlgName(cur);
  el('dgs').textContent=(idx+1)+' / '+cur.lines.length;
  var who=mine?t('you'):roleName(line.who);
  var hist='';
  for(var i=0;i<idx;i++){
   var l=cur.lines[i];
   hist+='<div class="mut" style="text-align:'+(l.who==='you'?'right':'left')+';margin:4px 0">'+esc(l.en)+'</div>';
  }
  var body=(cur.goal?'<div class="ins">'+esc(cur.goal)+'</div>':'')
   +'<div class="glass" style="padding:12px;max-height:120px;overflow-y:auto;margin-bottom:12px">'+(hist||'<div class="mut">'+t('dlgstart')+'</div>')+'</div>'
   +'<div class="em">'+(window.FoxIcons?(mine?FoxIcons.icon('person','em-ic'):FoxIcons.emoji(cur.em)):(mine?'&#129489;':cur.em))+'</div>'
   +'<div class="mut">'+esc(who)+'</div>'
   +'<h2>'+esc(line.en)+'</h2>'
   +'<div class="note">'+esc(dtr(line))+'</div>';
  if(mine){
   body+='<div class="ins">'+t('yourline')+'</div>'
    +'<button class="btn g" id="dgref" type="button">'+t('listen')+'</button>'
    +'<button class="btn big abtn" id="dgrec" type="button">'+t('recme')+'</button>'
    +'<div id="dgres"></div>';
  }else{
   body+='<div class="ins">'+t('listenother')+'</div>'
    +'<button class="btn g" id="dgref" type="button">'+t('repeatline')+'</button>'
    +'<button class="btn big" id="dgnext" type="button">'+t('unext')+'</button>';
  }
  body+='<button class="sgt-s" id="dgauto" type="button">'+(auto?t('stopplay'):t('playall'))+'</button>';
  el('dgb').innerHTML=body;
  el('dgref').onclick=function(){say(line.en,'en-US')};
  var nx=el('dgnext');
  if(nx)nx.onclick=next;
  var rb=el('dgrec');
  if(rb)rb.onclick=function(){toggleRec(line)};
  el('dgauto').onclick=toggleAuto;
  if(mine&&window.FoxHint)FoxHint.mount(el('dgb'));
  if(!mine)say(line.en,'en-US');
 }

 function next(){
  stopRec();
  idx++;
  if(idx>=cur.lines.length){quiz();return}
  paint();
 }
 let qidx=0,qscore=0,qbad=-1;
 function quiz(){
  qidx=0;qscore=0;qbad=-1;
  el('dgt').textContent=dlgName(cur);el('dgs').textContent=t('quiz');
  quizStep();
 }
 function quizStep(){
  if(qidx>=3){finish();return}
  var line=cur.lines[qidx%cur.lines.length];
  var correct=dtr(line);
  var set=[correct];
  while(set.length<3){var c=dtr(cur.lines[Math.random()*cur.lines.length|0]);if(set.indexOf(c)<0)set.push(c)}
  /* B05: tmp, not t - var t hoisted over quizStep and shadowed i18n t(). */
  for(var i=set.length-1;i>0;i--){var j=Math.random()*(i+1)|0;var tmp=set[i];set[i]=set[j];set[j]=tmp}
  el('dgs').textContent=(qidx+1)+' / 3';
  el('dgb').innerHTML='<div class="ins">'+t('quiz_ins')+'</div><h2>'+esc(line.en)+'</h2><div class="pills" id="qzo">'+set.map(function(x,i){return '<button class="pill" data-i="'+i+'" type="button" style="width:100%;margin:5px 0">'+esc(x)+'</button>'}).join('')+'</div>';
  say(line.en,'en-US');
  el('qzo').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var ok=b.textContent===correct;
    el('qzo').querySelectorAll('button').forEach(function(x){x.disabled=true});
    b.classList.add(ok?'sel':'wrong');
    var go=function(){qidx++;quizStep()};
    if(ok){if(qbad!==qidx){qscore++;if(window.FoxProgress)FoxProgress.goodText(line.en)}FoxAudio.sfx(FoxAudio.SND.ok);setTimeout(go,800);return}
    if(qbad!==qidx&&window.FoxProgress)FoxProgress.missText(line.en);qbad=qidx;FoxAudio.sfx(FoxAudio.SND.no);
    el('qzo').querySelectorAll('button').forEach(function(x){if(x.textContent===correct)x.classList.add('right')});
    FoxAudio.choice(el('dgb'),'',quizStep,go);
    say(line.en,'en-US');
   };
  });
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
  if(!navigator.mediaDevices||!window.MediaRecorder){if(window.FoxAudio)FoxAudio.toast(t('micblocked'));return}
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
     host.innerHTML='<div class="mut" style="margin-top:10px">'+t('myrec')+'</div><div id="dghost"></div>'
      +'<div class="row" style="gap:8px;margin-top:10px"><button class="btn g" style="flex:1" id="dgref2" type="button">'+t('dict')+'</button><button class="btn" style="flex:1" id="dgok" type="button">'+t('unext')+'</button></div>';
     playMine(lastURL,el('dghost'));
     el('dgref2').onclick=function(){say(line.en,'en-US')};
     el('dgok').onclick=function(){score++;if(window.FoxProgress)FoxProgress.goodText(line.en);if(window.FoxMusic)FoxMusic.resume();next()};
    }
    if(window.FoxMusic)FoxMusic.resume();
   };
   rec.start();recOn=true;
   var b=el('dgrec');
   if(b){b.textContent=t('abs');b.classList.add('rec')}
   if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on);
  }).catch(function(){
   if(window.FoxAudio)FoxAudio.toast(t('micblocked'));
   if(window.FoxMusic)FoxMusic.resume();
  });
 }
 function stopRec(){
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  var b=el('dgrec');
  if(b){b.textContent=t('recme');b.classList.remove('rec')}
 }

 function finish(){
  stopAuto();stopRec();
  var mineCount=0;
  for(var i=0;i<cur.lines.length;i++){if(cur.lines[i].who==='you')mineCount++}
  el('dgt').textContent=dlgName(cur);
  el('dgs').textContent='';
  el('dgb').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon('film','em-ic'):'')+'</div><h2>'+t('dlgdone')+'</h2>'
   +'<div class="note">'+t('saidn').replace('{a}',score).replace('{b}',mineCount)+'</div>'
   +'<div class="mut">'+t('quizres').replace('{a}',qscore).replace('{b}',3)+'</div>'
   +'<button class="btn big" id="dgagain" type="button">'+t('aretry')+'</button>'
   +'<button class="btn g" id="dgout" type="button">'+t('exit')+'</button>';
  el('dgagain').onclick=function(){open(cur.id)};
  el('dgout').onclick=close;
  if(window.FoxPlan)FoxPlan.talk(120);
  S.today=(S.today||0)+score*2;S.days=S.days||{};S.days[today()]=S.today;touchDay();save();
  if(score>=mineCount&&window.FoxAudio)FoxAudio.confetti();
  if(window.FoxChar&&FoxChar.react)FoxChar.react('win',score*2);
 }

 return{open:open,close:close};
})();
window.FoxDialog=FoxDialog;
