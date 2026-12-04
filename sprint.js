/* FoxSpeak 2.0 — sprint.js: спринт, таймер, сборка слов, микрофон, подсказка, тур. */
'use strict';
const FoxSprint=(()=>{
 let cur=null,kind='new',picked=[],bank=[],timer=null,left=0,limit=12,started=0,words=0,rec=null,chunks=[],recOn=false,last=-1,hintUsed=false;

 function el(id){return document.getElementById(id)}
 function show(on){var e=el('sp');if(e)e.classList.toggle('on',!!on)}

 function open(){
  if(typeof PHRASES==='undefined'||!PHRASES.length){FoxAudio.toast('База пуста');return}
  words=0;started=Date.now();last=-1;
  S.amode=S.amode||'w';
  show(true);
  el('amw').textContent=t('amw');
  el('amm').textContent=t('amm');
  el('hb').textContent=t('hint');
  el('shx').textContent=t('ok');
  setMode(S.amode);
  el('spx').onclick=close;
  el('hb').onclick=hint;
  el('vb').onclick=function(){if(cur)say(cur.e.join(' '),'en-US')};
  el('amw').onclick=function(){setMode('w')};
  el('amm').onclick=function(){setMode('m')};
  el('shx').onclick=function(){el('sh').classList.remove('on');next()};
  next();
 }

 function close(){
  stopTimer();stopRec();
  if(window.FoxMusic)FoxMusic.resume();
  show(false);
  var secs=Math.round((Date.now()-started)/1000);
  S.secs=(S.secs||0)+secs;S.words=(S.words||0)+words;
  S.today=(S.today||0)+words;
  S.days=S.days||{};S.days[today()]=S.today;
  save();
  if(window.FoxScreens)FoxScreens.render();
  if(words>0&&window.FoxChar&&FoxChar.react)FoxChar.react('win',words);
 }

 function setMode(m){
  S.amode=m;save();
  el('amw').classList.toggle('sel',m==='w');
  el('amm').classList.toggle('sel',m==='m');
  el('amw').setAttribute('aria-pressed',m==='w'?'true':'false');
  el('amm').setAttribute('aria-pressed',m==='m'?'true':'false');
  if(cur)render();
 }

 function next(){
  stopTimer();stopRec();hintUsed=false;picked=[];
  var p=FoxProgress.pick(last,false);
  if(!p){FoxAudio.toast(t('udone'));confetti();close();return}
  last=p.i;cur=PHRASES[p.i];kind=p.k;
  bank=bankFor(cur);
  limit=S.timer||12;
  render();
  if(limit>0)startTimer();
  say(cur.e.join(' '),'en-US');
 }

 function startTimer(){
  left=limit;
  el('tb').style.width='100%';
  el('tt').textContent=left+'s';
  timer=setInterval(function(){
   left-=0.1;
   if(left<=0){stopTimer();miss(true);return}
   el('tb').style.width=Math.max(0,left/limit*100)+'%';
   el('tt').textContent=Math.ceil(left)+'s';
  },100);
 }
 function stopTimer(){if(timer){clearInterval(timer);timer=null}}

 function hud(){
  var wpm=0;
  var mins=(Date.now()-started)/60000;
  if(mins>0)wpm=Math.round(words/mins);
  el('hud').textContent=words+' '+t('wd')+' · '+wpm+' wpm';
  var c=S.cyc&&S.cyc[last];
  el('cal').textContent=(c!==undefined)?t('rcnt').replace('%n',String(c+1)):'';
 }

 function render(){
  hud();
  var fr=el('fr'),bk=el('bk');
  el('cd').classList.remove('f');
  if(S.amode==='m'){
   fr.innerHTML='<div class="em">'+EM(cur)+'</div><h2>'+P(cur)+'</h2><div class="ins">'+t('ainm')+'</div><button class="btn big abtn" id="rb" type="button">'+t('abm')+'</button>';
   el('rb').onclick=toggleRec;
  }else{
   var pills=bank.map(function(w,i){return '<button class="pill" data-i="'+i+'" type="button">'+w+'</button>'}).join('');
   fr.innerHTML='<div class="em">'+EM(cur)+'</div><h2>'+P(cur)+'</h2><div class="ins">'+t('ainw')+'</div><div class="pills" id="pk">'+pills+'</div><div class="note" id="ans"></div><button class="btn big abtn" id="ck" type="button">'+t('chk')+'</button>';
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
  FoxProgress.ok(last,kind,hintUsed);
  words+=cur.e.length;
  save();
  hap(30);
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.ok);
  el('cd').classList.add('f');
  el('bk').innerHTML='<div class="em">🎉</div><h2>'+cur.e.join(' ')+'</h2><div class="note">'+t('fqok')+'</div><button class="btn big" id="nx" type="button">'+t('unext')+'</button>';
  el('nx').onclick=next;
  say(cur.e.join(' '),'en-US');
  hud();
 }

 function miss(timeout){
  stopTimer();stopRec();
  hist(0);
  FoxProgress.bad(last);
  var c=S.cyc[last]||0;
  if(c<1){S.cyc[last]=c+1}else{delete S.cyc[last]}
  save();
  hap([20,40,20]);
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.no);
  el('cd').classList.add('f');
  el('bk').innerHTML='<div class="em">🦊</div><div class="mut">'+t('rt')+'</div><h2>'+cur.e.join(' ')+'</h2><div class="note">'+t('rp2')+'</div><button class="btn big" id="nx2" type="button">'+t('unext')+'</button>';
  el('nx2').onclick=next;
  say(cur.e.join(' '),'en-US');
  hud();
 }

 function hint(){
  hintUsed=true;
  var assoc=(typeof AS!=='undefined'&&AS[cur.id])?AS[cur.id]:t('uscene').replace('{фраза}',P(cur));
  var slides=[
   '<div class="em">'+EM(cur)+'</div><h3>'+P(cur)+'</h3>',
   '<div class="note">'+assoc+'</div>',
   '<h2>'+cur.e.join(' ')+'</h2><div class="mut">'+t('usay')+'</div>'
  ];
  el('sl').innerHTML=slides.map(function(s){return '<div>'+s+'</div>'}).join('');
  el('dt').innerHTML=slides.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>'}).join('');
  el('sh').classList.add('on');
  el('sl').scrollLeft=0;
  el('sl').onscroll=function(){
   var i=Math.round(el('sl').scrollLeft/el('sl').clientWidth);
   el('dt').querySelectorAll('i').forEach(function(d,k){d.classList.toggle('on',k===i)});
  };
  say(assoc,S.lang==='ru'?'ru-RU':'en-US');
 }

 function toggleRec(){
  if(recOn){stopRec();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){FoxAudio.toast(t('anomic'));setMode('w');return}
  if(window.FoxMusic)FoxMusic.pause();
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
   chunks=[];rec=new MediaRecorder(stream);
   rec.ondataavailable=function(e){chunks.push(e.data)};
   rec.onstop=function(){
    stream.getTracks().forEach(function(tr){tr.stop()});
    var blob=new Blob(chunks,{type:'audio/webm'});
    var url=URL.createObjectURL(blob);
    selfAssess(url);
   };
   rec.start();recOn=true;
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
  if(b){b.textContent=t('abm');b.classList.remove('rec')}
 }

 function selfAssess(url){
  var audio=new Audio(url);
  el('cd').classList.add('f');
  el('bk').innerHTML='<h2>'+cur.e.join(' ')+'</h2><div class="row" style="gap:8px;justify-content:center"><button class="btn g" id="pl" type="button">'+t('alis')+'</button><button class="btn g" id="rf" type="button">'+t('aref')+'</button></div><div class="row" style="gap:8px"><button class="btn" style="flex:1" id="ok2" type="button">'+t('aok')+'</button><button class="btn g" style="flex:1" id="no2" type="button">'+t('aretry')+'</button></div>';
  el('pl').onclick=function(){audio.play()};
  el('rf').onclick=function(){say(cur.e.join(' '),'en-US')};
  el('ok2').onclick=function(){if(window.FoxMusic)FoxMusic.resume();win()};
  el('no2').onclick=function(){if(window.FoxMusic)FoxMusic.resume();miss(false)};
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
