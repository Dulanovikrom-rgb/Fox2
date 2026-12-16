/* FoxSpeak — sprint.js: спринт, таймер, слова, микрофон, подсказка Шепни Лис, тур. */
'use strict';
const FoxSprint=(()=>{
 let cur=null,kind='new',picked=[],bank=[],timer=null,left=0,limit=12,started=0,words=0,rec=null,chunks=[],recOn=false,last=-1,hintUsed=false,failed=false,lastURL=null,hintTimer=null;

 function el(id){return document.getElementById(id)}
 function show(on){var e=el('sp');if(e)e.classList.toggle('on',!!on)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

 function mime(){
  var list=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'];
  if(!window.MediaRecorder)return '';
  for(var i=0;i<list.length;i++){
   try{if(MediaRecorder.isTypeSupported(list[i]))return list[i]}catch(e){}
  }
  return '';
 }
 function playMine(url,host){
  var old=document.getElementById('myaudio2');
  if(old)old.remove();
  var a=document.createElement('audio');
  a.id='myaudio2';a.src=url;a.controls=true;a.setAttribute('playsinline','');
  a.style.width='100%';a.style.marginTop='8px';
  if(host)host.appendChild(a);
  var p=a.play();
  if(p&&p.catch)p.catch(function(){FoxAudio.toast(t('playself'));if(window.FoxMusic)FoxMusic.resume()});
  if(window.FoxMusic)FoxMusic.pause();
  try{speechSynthesis.cancel()}catch(e){}
  var res=function(){if(window.FoxMusic)FoxMusic.resume()};
  a.addEventListener('pause',res);
  a.addEventListener('ended',res);
 }

 let okRun=0,missN=0,introSaid=false;
 /* queue: мини-раунд по слабым фразам (каждая по разу); slips: были ли ошибки в этом заходе. */
 let queue=null,slips=false,topic='';
 /* mode: 'weak' — слабые места; 'topic' — фразы из шпаргалки (list, title). */
 function open(mode,list,title){
  if(typeof PHRASES==='undefined'||!PHRASES.length){FoxAudio.toast(t('emptybase'));return}
  queue=mode==='weak'?FoxProgress.weakList():(mode==='topic'&&list?list.slice():null);slips=false;
  topic=mode==='topic'?title:'';
  if(queue&&!queue.length)queue=null;
  words=0;started=Date.now();ses=window.FoxRecord?FoxRecord.session():null;last=-1;mark=started;flushed=0;okRun=0;missN=0;
  if(!introSaid&&window.FoxAudio){introSaid=true;FoxAudio.line('fq0')}
  S.amode=S.amode||'w';
  show(true);
  el('amw').textContent=t('amw');
  el('amm').textContent=t('amm');
  el('hb').textContent=t('hb');
  el('vb').innerHTML=(window.FoxIcons?FoxIcons.icon('speaker'):'');
  el('shx').textContent=t('ok');
  setMode(S.amode);
  el('spx').onclick=leave;
  el('hb').onclick=hint;
  el('vb').onclick=function(){if(cur)say(cur.e.join(' '),'en-US')};
  el('amw').onclick=function(){setMode('w')};
  el('amm').onclick=function(){setMode('m')};
  el('shx').onclick=closeHint;
  next();
 }

 /* B13: слова и время пишутся по ходу спринта, а не только при выходе крестиком. */
 let mark=0,flushed=0,ses=null,shownAt=0,recAt=0,recMs=0;
 function flush(){
  if(!mark)return;
  var secs=Math.round((Date.now()-mark)/1000);mark=Date.now();
  var add=words-flushed;flushed=words;
  S.secs=(S.secs||0)+secs;S.words=(S.words||0)+add;
  if(window.FoxPlan)FoxPlan.add(secs);
  S.today=(S.today||0)+add;
  S.days=S.days||{};S.days[today()]=S.today;
  record();
  save();
 }
 /* Рекорды пишутся только за заход от 30 секунд. */
 function record(){
  if(!ses||!ses.long())return;
  FoxRecord.submit('sprint',words);
  ses.commit();
 }
 document.addEventListener('visibilitychange',function(){
  if(document.hidden)flush();else if(mark)mark=Date.now();
 });
 window.addEventListener('pagehide',flush);

 /* Выход крестиком после ошибок: сначала предлагаем добить слабые фразы. */
 function leave(){
  var n=FoxProgress.weakList().length;
  if(!slips||(queue&&!topic)||!n){close();return}
  slips=false;
  stopTimer();stopRec();stopHint();el('sh').classList.remove('on');FoxAudio.hush();
  el('cd').classList.add('f');
  el('bk').innerHTML='<h2>'+t('weak')+': '+n+'</h2><button class="btn big" id="wkgo" type="button">'+t('weakgo')+'</button><button class="btn g" id="wkno" type="button" style="width:100%;margin-top:8px">'+t('exit')+'</button>';
  el('wkgo').onclick=function(){flush();open('weak')};
  el('wkno').onclick=close;
 }

 function close(){
  stopTimer();stopRec();stopHint();el('sh').classList.remove('on');
  if(window.FoxMusic)FoxMusic.resume();
  if(window.FoxAudio){FoxAudio.hush();if(FoxAudio.clearConfetti)FoxAudio.clearConfetti()}
  el('bk').innerHTML='';el('cd').classList.remove('f');picked=[];queue=null;topic='';
  show(false);
  flush();mark=0;
  if(window.FoxRetention)FoxRetention.check();
  if(window.FoxScreens)FoxScreens.render();
  if(words>0&&window.FoxChar&&FoxChar.react)FoxChar.react('win',words);
 }

 function setMode(m){
  S.amode=m;left=limit;save();
  el('amw').classList.toggle('sel',m==='w');
  el('amm').classList.toggle('sel',m==='m');
  el('amw').setAttribute('aria-pressed',m==='w'?'true':'false');
  el('amm').setAttribute('aria-pressed',m==='m'?'true':'false');
  picked=[];
  if(cur){render();startTimer()}
 }

 function next(){
  stopTimer();stopRec();stopHint();hintUsed=false;failed=false;picked=[];
  if(queue&&!queue.length){close();return}
  var p=queue?{i:queue.shift(),k:topic?'new':'weak'}:FoxProgress.pick(last,false);
  if(!p){
   if(window.FoxPacks&&FoxPacks.pending()){/* B38: пак не добавил фраз - не крутимся по кругу. */var n0=PHRASES.length;FoxPacks.ensureNext().then(function(){if(!mark)return;if(PHRASES.length>n0)next();else{FoxAudio.toast(t('emptybase'));close()}});return}
   FoxAudio.toast(t('udone'));FoxAudio.line('udone');confetti();close();return
  }
  last=p.i;cur=PHRASES[p.i];kind=p.k;shownAt=Date.now();recMs=0;
  bank=bankFor(cur);
  limit=S.timer==null?12:S.timer;
 /* B54/B55: спокойный без таймера, скоростной вдвое короче. */
 if(S.smode==='calm')limit=0;else if(S.smode==='fast')limit=Math.max(4,Math.round(limit/2));
 if(limit>0)limit=Math.max(5,Math.min(30,limit+(S.adapt||0)));
  render();
  left=limit;
  startTimer();
 }

 let adapt=0,missRun=0,hitRun=0;
 /* B87: явная адаптивная рамка после серии промахов или попаданий. */
 function b87bad(){missRun++;hitRun=0;adapt=Math.min(12,(S.adapt||0)+3);S.adapt=adapt;if(left>0)left+=3;if(missRun>=2){missRun=0;if(window.FoxAudio)FoxAudio.toast(t('warmup'))}}
 function b87ok(){hitRun++;missRun=0;if(hitRun>=5){hitRun=0;adapt=Math.max(-6,(S.adapt||0)-2);S.adapt=adapt;if(window.FoxAudio)FoxAudio.toast(t('faster'))}}
 /* Отсчёт только в режиме микрофона; в «Словах» таймера нет. Продолжает с остатка left. */
 function startTimer(){
  stopTimer();
  var on=limit>0&&S.amode==='m';
  el('tt').style.display=el('tb').parentNode.style.display=on?'':'none';
  if(!on)return;
  function paint(){
   el('tb').style.width=Math.max(0,left/limit*100)+'%';
   el('tt').textContent=Math.ceil(left)+'s';
  }
  paint();
  timer=setInterval(function(){
   left-=0.1;
   if(left<=0){stopTimer();miss(true);return}
   paint();
  },100);
 }
 function stopTimer(){if(timer){clearInterval(timer);timer=null}}

 function hud(){
  var wpm=0;
  var mins=(Date.now()-started)/60000;
  if(mins>0)wpm=Math.round(words/mins);
  var lb=el('lvbadge');
  if(queue){el('hud').textContent=topic||t('weak');el('cal').textContent='';if(lb)lb.textContent='';return}
  el('hud').textContent=ruN(words+' '+t('wd'))+' · '+wpm+' '+t('wpm2');
  var c=S.cyc&&S.cyc[last];
  el('cal').textContent=(c!==undefined)?t('rcnt').replace('%n',String(c+1)):'';
  if(lb&&window.FoxProgress&&FoxProgress.levelInfo){
   var li=FoxProgress.levelInfo();
   lb.textContent=li.lvl+' · '+t('lvlphrase')+' '+li.done+'/'+li.total;
  }
 }

 function render(){
  hud();
  var fr=el('fr'),bk=el('bk');
  el('cd').classList.remove('f');
  if(S.amode==='m'){
   fr.innerHTML='<div class="em">'+EM(cur)+'</div><h2>'+esc(P(cur))+'</h2>'
    +'<div class="ins">'+t('ainm')+'</div>'
    +'<button class="btn g" id="rf0" type="button">'+t('listen')+'</button>'
    +'<button class="btn big abtn" id="rb" type="button">'+t('recme')+'</button>';
   el('rf0').onclick=function(){say(cur.e.join(' '),'en-US')};
   el('rb').onclick=toggleRec;
  }else{
   var pills=bank.map(function(w,i){return '<button class="pill" data-i="'+i+'" type="button">'+esc(w)+'</button>'}).join('');
   fr.innerHTML='<div class="em">'+EM(cur)+'</div><h2>'+esc(P(cur))+'</h2>'
    +'<div class="ins">'+t('ainw')+'</div>'
    +'<div class="pills" id="pk">'+pills+'</div><div id="ans" data-ph="'+t('abw')+'"></div>'
    +'<button class="btn big abtn" id="ck" type="button">'+t('chk')+'</button>';
   var pk=el('pk');
   pk.querySelectorAll('button').forEach(function(b){
    b.onclick=function(){
     var i=+b.getAttribute('data-i');
     var w=bank[i];
     if(b.classList.contains('sel')){
      b.classList.remove('sel');
      var k=picked.indexOf(w);if(k>=0)picked.splice(k,1);
     }else{
      b.classList.add('sel');picked.push(w);
     }
     el('ans').textContent=picked.join(' ');
     hap(8);
    };
   });
   el('ck').onclick=check;
  }
  bk.innerHTML='';
 }

 function check(){
  if(isCorrect(cur,picked))win();else miss(false);
 }

 function win(){
  stopTimer();stopRec();
  hist(1);
  /* после ошибки верный повтор не снимает фразу с очереди */
  FoxProgress.ok(last,kind,hintUsed||failed);if(!failed)b87ok();
  words+=cur.e.length;
  if(ses){if(S.amode==='m')ses.add('speech',cur.e.length,recMs);else ses.add('build',cur.e.length,Date.now()-shownAt)}
  flush();
  hap(30);
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.ok);
  el('cd').classList.add('f');
  el('bk').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon('party','em-ic'):'')+'</div><h2>'+esc(cur.e.join(' '))+'</h2><div class="note">'+t('fqok')+'</div><button class="btn big" id="nx" type="button">'+t('unext')+'</button>';
  el('nx').onclick=function(){FoxAudio.hush();next()};
  say(cur.e.join(' '),'en-US');
  if(++okRun%5===0&&window.FoxAudio)FoxAudio.line('fqok');
  hud();
 }

 function miss(timeout){
  stopTimer();stopRec();
  if(!failed){
   failed=true;slips=true;
   hist(0);
   var c=S.cyc[last]||0;
   FoxProgress.bad(last);b87bad();
   if(c<1){S.cyc[last]=c+1}else{delete S.cyc[last]}
   save();
  }
  hap([20,40,20]);
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.no);
  el('cd').classList.add('f');
  el('bk').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon('fox','em-ic'):'')+'</div><div class="mut">'+t('rt')+'</div><h2>'+esc(cur.e.join(' '))+'</h2><div class="note">'+t('rp2')+'</div>';
  FoxAudio.choice(el('bk'),'',function(){picked=[];left=limit;render();startTimer()},next);
  say(cur.e.join(' '),'en-US');
  okRun=0;if(missN++%3===0&&window.FoxAudio)FoxAudio.line('fqerr');
  hud();
 }

 function hint(){
  hintUsed=true;
  stopTimer();
  var assoc=(typeof AS!=='undefined'&&AS[cur.id])?AS[cur.id]:fallbackAssoc();
  var slides=[
   '<div class="scene-art">'+(window.FoxScenes?FoxScenes.forPhrase(cur):EM(cur))+'</div><h3>'+esc(P(cur))+'</h3>',
   '<div class="note">'+esc(assoc)+'</div>',
   '<div class="pills" id="hw"></div><div class="mut">'+t('hintword')+'</div>'
  ];
  el('sl').innerHTML=slides.map(function(s){return '<div>'+s+'</div>'}).join('');
  el('dt').innerHTML=slides.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>'}).join('');
  el('sh').classList.add('on');
  el('sl').scrollLeft=0;
  el('sl').onscroll=function(){
   var i=Math.round(el('sl').scrollLeft/el('sl').clientWidth);
   el('dt').querySelectorAll('i').forEach(function(d,k){d.classList.toggle('on',k===i)});
   if(i===2)flyWords();
  };
  if(window.FoxChar&&FoxChar.speak)FoxChar.speak(assoc);
  else if(window.FoxAudio)FoxAudio.toast(assoc);
  setTimeout(function(){
   var s=el('sl');
   if(s)s.scrollTo({left:s.clientWidth,behavior:'smooth'});
  },2600);
 }

 function fallbackAssoc(){
  return t('uscene').replace('{фраза}',P(cur))+' '+t('usay')+' '+cur.e.join(' ')+'.';
 }

 var flew=false;
 function flyWords(){
  if(flew)return;
  flew=true;
  var box=el('hw');
  if(!box)return;
  box.innerHTML='';
  var i=0;
  hintTimer=setInterval(function(){
   if(!cur||i>=cur.e.length){clearInterval(hintTimer);hintTimer=null;return}
   var w=cur.e[i];
   var b=document.createElement('button');
   b.className='pill pop';
   b.type='button';
   b.textContent=w;
   b.onclick=function(){say(w,'en-US')};
   box.appendChild(b);
   i++;
  },420);
 }

 function stopHint(){
  if(hintTimer){clearInterval(hintTimer);hintTimer=null}
  flew=false;
  try{speechSynthesis.cancel()}catch(e){}
 }

 function closeHint(){
  stopHint();
  el('sh').classList.remove('on');
  if(el('cd').className.indexOf('f')<0)startTimer();
 }

 function toggleRec(){
  if(recOn){stopRec();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){FoxAudio.toast(t('anomic'));setMode('w');return}
  if(window.FoxMusic)FoxMusic.pause();
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
   chunks=[];
   var mt=mime();
   rec=mt?new MediaRecorder(stream,{mimeType:mt}):new MediaRecorder(stream);
   rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
   rec.onstop=function(){
    recMs=Date.now()-recAt;
    stream.getTracks().forEach(function(tr){tr.stop()});
    var type=(rec&&rec.mimeType)||mt||'audio/mp4';
    var blob=new Blob(chunks,{type:type});
    if(lastURL){try{URL.revokeObjectURL(lastURL)}catch(e){}}
    lastURL=URL.createObjectURL(blob);
    selfAssess(lastURL);
   };
   rec.start();recOn=true;recAt=Date.now();
   var b=el('rb');
   if(b){b.textContent=t('abs');b.classList.add('rec')}
   el('cal').textContent=t('ainr');
   if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on);
  }).catch(function(){
   FoxAudio.toast(t('anomic'));setMode('w');
   if(window.FoxMusic)FoxMusic.resume();
  });
 }

 function stopRec(){
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  var b=el('rb');
  if(b){b.textContent=t('recme');b.classList.remove('rec')}
 }

 function selfAssess(url){
  stopTimer();
  el('cd').classList.add('f');
  el('bk').innerHTML='<h2>'+esc(cur.e.join(' '))+'</h2>'
   +'<div class="mut">'+t('myrec')+'</div><div id="myhost"></div>'
   +'<button class="btn g" id="rf" type="button">'+t('refagain')+'</button>'
   +'<div class="row" style="gap:8px"><button class="btn" style="flex:1" id="ok2" type="button">'+t('similar')+'</button><button class="btn g" style="flex:1" id="no2" type="button">'+t('aretry')+'</button></div>';
  playMine(url,el('myhost'));
  el('rf').onclick=function(){say(cur.e.join(' '),'en-US')};
  el('ok2').onclick=function(){if(window.FoxMusic)FoxMusic.resume();win()};
  el('no2').onclick=function(){if(window.FoxMusic)FoxMusic.resume();render();left=limit;startTimer()};
 }

 function tour(done){
  var steps=['ut1','atour','ut3','ut4'];
  var i=0;
  el('tour').classList.add('on');
  function paint(){
   el('tn').textContent=t('ustep')+' '+(i+1)+' / 4';
   el('tp').textContent=t(steps[i]);
   el('tb2').textContent=(i<3)?t('unext'):t('ugo');
  }
  el('tb2').onclick=function(){
   i++;
   if(i>3){el('tour').classList.remove('on');S.seen=1;save();if(done)done();return}
   paint();
  };
  paint();
 }

 return{open:open,close:close,next:next,tour:tour};
})();
window.FoxSprint=FoxSprint;
