/* FoxSpeak — trainers.js: новые тренажёры и лаборатория 6 методик Лиса.
   listen (аудирование), memory (пары), lightning (скорость), anagram (слоги/буквы),
   methods (6 интерактивных методик: explain, listen-repeat, shadow, picture, chunks, build). */
'use strict';
const FoxTrain=(()=>{
 let mode=null,sub=null,idx=0,score=0,total=6,items=[],timer=null,left=0;
 let rec=null,chunks=[],recOn=false,lastURL=null,memFlip=[],memLock=false,memT=[],anagPick=[],anagTarget='';
 function el(id){return document.getElementById(id)}
 function ic(n,c){return window.FoxIcons?FoxIcons.icon(n,c):''}
 function build(){
  var d=document.createElement('div');
  d.className='ov';d.id='tn2';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="row sp"><button class="btn g" id="tnx" type="button" aria-label="'+t('close')+'">&#10005;</button><b id="tnt"></b><span class="mut" id="tns"></span></div><div id="tnb"></div>';
  document.body.appendChild(d);
  el('tnx').onclick=close;
  return d;
 }
 function open(){var e=el('tn2')||build();e.classList.add('on')}
 /* Проверка произношения: распознавание речи телефона, диктофон не трогаем */
 var sr=null;
 function norm(s){
  return s.toLowerCase().replace(/\u2019/g,"'").replace(/can't/g,'cannot').replace(/won't/g,'will not').replace(/n't/g,' not')
   .replace(/'m/g,' am').replace(/'re/g,' are').replace(/'ll/g,' will').replace(/'ve/g,' have').replace(/\b(it|he|she|that|what|where)'s/g,'$1 is')
   .replace(/cannot/g,'can not').replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
 }
 function matched(want,got){
  var n=want.length,m=got.length,d=[],i,j,hit=[];
  for(i=0;i<=n;i++){d[i]=[];for(j=0;j<=m;j++)d[i][j]=0}
  for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--)d[i][j]=want[i]===got[j]?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
  for(i=0,j=0;i<n&&j<m;){if(want[i]===got[j]){hit[i]=true;i++;j++}else if(d[i+1][j]>=d[i][j+1])i++;else j++}
  return hit;
 }
 function sayCheck(p){
  var text=p.e.join(' '),done=false;
  el('tnb').innerHTML='<h2>'+esc(text)+'</h2><div class="note">'+esc(P(p))+'</div>'
   +'<button class="btn g" id="ysplay" type="button" style="width:100%">'+ic('speaker')+' '+t('listen')+'</button>'
   +'<button class="btn big" id="ysmic" type="button">'+ic('mic')+' '+t('answer')+'</button><div id="ysres"></div>'
   +'<button class="btn g" id="ysnext" type="button" style="width:100%;margin-top:8px">'+t('unext')+'</button>';
  el('ysplay').onclick=function(){say(text,'en-US')};
  el('ysnext').onclick=function(){stopAll();step()};
  el('ysmic').onclick=function(){
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition,btn=el('ysmic');
   if(!SR){FoxAudio.toast(t('micblocked'));return}
   if(sr){try{sr.stop()}catch(e){}return}
   if(window.FoxMusic)FoxMusic.pause();
   try{speechSynthesis.cancel()}catch(e){}
   var r=sr=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=3;r.continuous=false;
   var end=function(){if(sr===r)sr=null;btn.classList.remove('rec');if(window.FoxMusic)FoxMusic.resume()};
   r.onerror=function(ev){var m=ev&&ev.error;if(m!=='aborted')FoxAudio.toast(t(m==='not-allowed'||m==='service-not-allowed'?'micblocked':m==='no-speech'?'silence':'nospeech'));end()};
   r.onend=end;
   r.onresult=function(ev){
    var want=norm(text),best=null;
    for(var k=0;k<ev.results[0].length;k++){
     var heard=ev.results[0][k].transcript,hit=matched(want,norm(heard)),c=hit.filter(Boolean).length;
     if(!best||c>best.c)best={c:c,hit:hit,heard:heard};
    }
    var old=el('tnb').querySelector('.fail');if(old)old.remove();
    el('ysres').innerHTML='<div class="mut">\u00ab'+esc(best.heard)+'\u00bb</div><div class="ysw">'+want.map(function(w,i){return '<span class="'+(best.hit[i]?'ok':'no')+'">'+esc(w)+'</span>'}).join('')+'</div><h2>'+best.c+' / '+want.length+'</h2>';
    var all=best.c===want.length;
    if(all&&!done){done=true;solid(p)}
    FoxAudio.sfx(all?FoxAudio.SND.ok:FoxAudio.SND.no);
    el('ysnext').style.display=all?'':'none';
    if(!all){fail(p);FoxAudio.choice(el('tnb'),'',function(){stopAll();sayCheck(p)},function(){stopAll();step()})}
   };
   try{r.start();btn.classList.add('rec')}catch(e){end();FoxAudio.toast(t('micbusy'))}
  };
 }
 /* B94: таймеры «Найди пару» очищаются при закрытии, иначе finish() сработает после выхода. */
 function memLater(fn,ms){var id=setTimeout(function(){memT=memT.filter(function(x){return x!==id});fn()},ms);memT.push(id);return id}
 function memClear(){memT.forEach(clearTimeout);memT=[]}
 function stopAll(){
  memClear();
  if(sr){try{sr.abort()}catch(e){}sr=null}
  if(timer){clearInterval(timer);timer=null}
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  try{speechSynthesis.cancel()}catch(e){}
 }
 function close(){stopAll();if(window.FoxMusic)FoxMusic.resume();var e=el('tn2');if(e)e.classList.remove('on');mode=null;if(window.FoxScreens)FoxScreens.render()}
 function head(t,s){el('tnt').textContent=t;el('tns').textContent=s||''}
 function sample(n){
  var pool=PHRASES.map((p,i)=>i);
  for(var i=pool.length-1;i>0;i--){var j=Math.random()*(i+1)|0;var t=pool[i];pool[i]=pool[j];pool[j]=t}
  /* сначала слабые фразы, потом случайные */
  var weak=FoxProgress.weakList().slice(0,n);
  return weak.concat(pool.filter(i=>weak.indexOf(i)<0)).slice(0,n).map(i=>PHRASES[i]);
 }
 function start(m){
  if(typeof PHRASES==='undefined'||!PHRASES.length){FoxAudio.toast(t('emptybase'));return}
  mode=m;sub=null;idx=0;score=0;failed=null;total=6;items=sample(total+4);
  open();
  if(m==='methods'){menu();return}
  head(t('tr_'+m),'');
  if(m==='memory'){initMemory();return}
  if(m==='lightning'){left=60;startLight();return}
  renderMode();
 }
 /* failed: карточка, на которой уже ошиблись; повтор не даёт очко и не штрафует дважды. */
 var failed=null;
 function fail(p){if(failed!==p){failed=p;FoxProgress.miss(p)}}
 function point(p){if(failed!==p)score++}
 /* Верный ответ без ошибки: ещё и шаг в серии слабой фразы. */
 function solid(p){if(failed!==p){score++;FoxProgress.good(p)}}
 function wrong(p,lock,retry,next){
  fail(p);FoxAudio.sfx(FoxAudio.SND.no);
  el('tnb').querySelectorAll(lock).forEach(function(x){x.disabled=true});
  FoxAudio.choice(el('tnb'),'<div class="mut">'+t('rt')+'</div><h2>'+esc(p.e.join(' '))+'</h2>',retry,next);
  say(p.e.join(' '),'en-US');
 }
 function step(){idx++;if(idx>=total){finish();return}renderMode()}
 function finish(){
  stopAll();
  head(t('tr_'+mode),'');
  el('tnb').innerHTML='<div class="em">'+ic('trophy','em-ic')+'</div>'+(mode==='memory'&&score>=total?'<h2 style="margin:0 0 4px">'+t('memwin')+'</h2>':'')+'<h2>'+score+' / '+total+'</h2>'
   +'<button class="btn big" id="tnagain" type="button">'+t('aretry')+'</button>'
   +'<button class="btn g" id="tnout" type="button">'+t('exit')+'</button>';
  el('tnagain').onclick=function(){start(mode)};
  el('tnout').onclick=close;
  if(window.FoxPlan)FoxPlan.add(90);
  S.today=(S.today||0)+score*2;S.trDone=(S.trDone||0)+1;S.days=S.days||{};S.days[today()]=S.today;touchDay();save();
  if(window.FoxRetention)FoxRetention.check();
  if(score>=total&&window.FoxAudio)FoxAudio.confetti();
 }
 function opts(correct,make){
  var set=[correct];
  while(set.length<3){var c=make();if(set.indexOf(c)<0)set.push(c)}
  for(var i=set.length-1;i>0;i--){var j=Math.random()*(i+1)|0;var t=set[i];set[i]=set[j];set[j]=t}
  return set;
 }
 function renderMode(){
  head(t('tr_'+mode),(idx+1)+' / '+total);
  var p=items[idx];
  if(mode==='say')sayCheck(p);
  else if(mode==='listen')listen(p);
  else if(mode==='anagram')anagram(p);
  else if(mode==='lightning')light(p);
 }
 /* ---- audio-only -> meaning, then recall ---- */
 function listen(p){
  el('tnb').innerHTML='<div class="ins">'+t('ls_ins')+'</div>'
   +'<button class="btn big" id="lsplay" type="button">'+ic('speaker')+' '+t('listen')+'</button>'
   +'<div class="pills" id="lsopts" style="margin-top:12px"></div>'
   +'<div id="lsres"></div>';
  var sayIt=function(){say(p.e.join(' '),'en-US')};
  el('lsplay').onclick=sayIt;
  sayIt();
  var o=opts(P(p),function(){var q=items[Math.random()*items.length|0];return P(q)});
  el('lsopts').innerHTML=o.map(function(x,i){return '<button class="pill" data-i="'+i+'" type="button" style="width:100%;margin:5px 0">'+esc(x)+'</button>'}).join('');
  el('lsopts').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var ok=b.textContent===(P(p));
    el('lsopts').querySelectorAll('button').forEach(function(x){x.disabled=true});
    b.classList.add(ok?'sel':'wrong');
    if(ok){solid(p);FoxAudio.sfx(FoxAudio.SND.ok)}else{fail(p);FoxAudio.sfx(FoxAudio.SND.no);el('lsopts').querySelectorAll('button').forEach(function(x){if(x.textContent===(P(p)))x.classList.add('right')})}
    el('lsres').innerHTML='<div class="note">'+esc(p.e.join(' '))+'</div><div class="mut">'+t('ls_recall')+'</div>'
     +(ok?'<button class="btn big" id="lsnext" type="button">'+t('unext')+'</button>':'');
    if(!ok){sayIt();FoxAudio.choice(el('lsres'),'',function(){listen(p)},step);return}
    sayIt();
    el('lsnext').onclick=step;
   };
  });
 }
 /* ---- memory pairs ---- */
 function initMemory(){
  head(t('tr_memory'),'');memClear();
  var pairs=items.slice(0,4);total=pairs.length;/* B77 */
  var cards=[];
  pairs.forEach(function(p,i){cards.push({pair:i,txt:p.e.join(' '),lang:'en'});cards.push({pair:i,txt:P(p),lang:'ru'})});
  /* B01: tmp, не t — var t всплывал бы на всю функцию и перекрывал i18n t(). */
  for(var i=cards.length-1;i>0;i--){var j=Math.random()*(i+1)|0;var tmp=cards[i];cards[i]=cards[j];cards[j]=tmp}
  memFlip=[];memLock=false;score=0;var memMiss={};
  el('tnb').innerHTML='<div class="ins">'+t('mem_ins')+'</div><div class="memgrid" id="memg">'+cards.map(function(c,i){return '<button class="memcard glass" data-i="'+i+'" data-pair="'+c.pair+'" type="button"><span>'+esc(c.txt)+'</span></button>'}).join('')+'</div>';
  el('memg').querySelectorAll('.memcard').forEach(function(b){
   b.onclick=function(){
    if(b.classList.contains('done'))return;
    /* B90: тап во время анимации получает отклик, а не молча теряется. */
    if(memLock){b.classList.add('nudge');memLater(function(){b.classList.remove('nudge')},260);if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on);return}
    if(b.classList.contains('open'))return;
    b._was=b.getAttribute('data-seen')==='1';b.setAttribute('data-seen','1');
    b.classList.add('open');
    memFlip.push(b);
    if(memFlip.length===2){
     memLock=true;
     var a=memFlip[0],c=memFlip[1];
     if(a.getAttribute('data-pair')===c.getAttribute('data-pair')&&a!==c){
      memLater(function(){a.classList.add('done');c.classList.add('done');var pi=+a.getAttribute('data-pair');if(!memMiss[pi])FoxProgress.good(pairs[pi]);a.classList.remove('open');c.classList.remove('open');memFlip=[];memLock=false;score++;
       if(score>=total){memLater(finish,400)}},350);
     }else{
      /* Ошибка в паре из уже виденных карточек: слово забыто → «Слабые места». */
      [a,c].forEach(function(x){var pi=+x.getAttribute('data-pair');if(x._was&&!memMiss[pi]&&pairs[pi]){memMiss[pi]=1;FoxProgress.miss(pairs[pi])}});
      memLater(function(){a.classList.remove('open');c.classList.remove('open');memFlip=[];memLock=false},700);
     }
    }
   };
  });
 }
 /* ---- lightning 60s ---- */
 function startLight(){
  runLight();
  light(items[0]);
 }
 function runLight(){
  timer=setInterval(function(){
   left--;
   el('tns').textContent=left+'s · '+score;
   if(left<=0){clearInterval(timer);timer=null;finish()}
  },1000);
 }
 function light(p){
  head(t('tr_lightning'),left+'s · '+score);
  var o=opts(p.e.join(' '),function(){var q=items[Math.random()*items.length|0];return q.e.join(' ')});
  el('tnb').innerHTML='<div class="note" style="font-size:26px">'+esc(P(p))+'</div><div class="pills" id="lgo">'+o.map(function(x,i){return '<button class="pill" data-i="'+i+'" type="button" style="width:100%;margin:5px 0">'+esc(x)+'</button>'}).join('')+'</div>';
  el('lgo').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var go=function(){failed=null;idx=(idx+1)%items.length;light(items[idx])};
    if(b.textContent===p.e.join(' ')){solid(p);FoxAudio.sfx(FoxAudio.SND.ok);go();return}
    clearInterval(timer);timer=null;
    b.classList.add('wrong');
    el('lgo').querySelectorAll('button').forEach(function(x){if(x.textContent===p.e.join(' '))x.classList.add('right')});
    wrong(p,'#lgo button',function(){runLight();light(p)},function(){runLight();go()});
   };
  });
 }
 /* ---- anagram ---- */
 function anagram(p){
  var word=p.e.filter(function(w){return w.replace(/[^a-zA-Z']/g,'').length>=4})[0]||p.e[0];
  anagTarget=word.replace(/[^a-zA-Z']/g,'').toLowerCase();
  var letters=anagTarget.split('');
  /* B02: tmp, не t — var t всплывал бы на всю функцию и перекрывал i18n t(). */
  for(var i=letters.length-1;i>0;i--){var j=Math.random()*(i+1)|0;var tmp=letters[i];letters[i]=letters[j];letters[j]=tmp}
  anagPick=[];
  el('tnb').innerHTML='<div class="ins">'+t('an_ins')+'</div><div class="note">'+esc(P(p))+'</div>'
   +'<div class="anbuild" id="anb"></div><div class="pills" id="anl">'+letters.map(function(l,i){return '<button class="pill" data-i="'+i+'" type="button">'+l+'</button>'}).join('')+'</div>'
   +'<button class="btn big" id="anck" type="button">'+t('chk')+'</button>';
  var paint=function(){el('anb').textContent=anagPick.map(function(i){return letters[i]}).join('')};
  el('anl').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var i=+b.getAttribute('data-i');
    if(b.classList.contains('sel')){b.classList.remove('sel');var k=anagPick.indexOf(i);if(k>=0)anagPick.splice(k,1)}
    else{b.classList.add('sel');anagPick.push(i)}
    paint();
   };
  });
  el('anck').onclick=function(){
   var built=anagPick.map(function(i){return letters[i]}).join('');
   if(built===anagTarget){el('anck').disabled=true;solid(p);FoxAudio.sfx(FoxAudio.SND.ok);say(p.e.join(' '),'en-US');setTimeout(step,600)}
   else{el('anb').classList.add('shake');wrong(p,'#anl button,#anck',function(){anagram(p)},step)}
  };
 }
 /* ---- methods lab ---- */
 function menu(){
  head(t('tr_methods'),'');
  var M=[['explain','mt1'],['repeat','mt2'],['shadow','mt3'],['picture','mt4'],['chunks','mt5'],['build','mt6']];
  el('tnb').innerHTML='<div class="ins">'+t('meth_ins')+'</div><div class="trgrid">'+M.map(function(m){return '<button class="trc" data-sub="'+m[0]+'" type="button" style="background:var(--or)"><span class="tre">'+ic(['speaker','ear','mask','image','puzzle','tools'][M.indexOf(m)])+'</span><b>'+t(m[1])+'</b></button>'}).join('')+'</div>';
  el('tnb').querySelectorAll('[data-sub]').forEach(function(b){b.onclick=function(){sub=b.getAttribute('data-sub');idx=0;score=0;failed=null;items=sample(total);renderSub()}});
 }
 function renderSub(){
  head(t('tr_methods'),(idx+1)+' / '+total);
  var p=items[idx];
  if(sub==='explain')mExplain(p);
  else if(sub==='repeat')mRepeat(p);
  else if(sub==='shadow')mShadow(p);
  else if(sub==='picture')mPicture(p);
  else if(sub==='chunks')mChunks(p);
  else if(sub==='build')mBuild(p);
 }
 function subNext(){idx++;if(idx>=total){finish();return}renderSub()}
 function selfCheck(p,onOk){
  return '<div class="row" style="gap:8px;margin-top:10px"><button class="btn" style="flex:1" id="scyes" type="button">'+t('aok')+'</button><button class="btn g" style="flex:1" id="scno" type="button">'+t('aretry')+'</button></div>';
 }
 function bindSelf(p){
  el('scyes').onclick=function(){point(p);FoxAudio.sfx(FoxAudio.SND.ok);say(p.e.join(' '),'en-US');setTimeout(subNext,500)};
  el('scno').onclick=function(){say(p.e.join(' '),'en-US');renderSub()};
 }
 function mExplain(p){
  el('tnb').innerHTML='<div class="ins">'+t('mx1')+'</div><h2>'+esc(p.e.join(' '))+'</h2><div class="note">'+esc(P(p))+'</div>'
   +'<div class="mut">'+t('me_ins')+'</div>'+selfCheck(p);
  bindSelf(p);
 }
 function mRepeat(p){
  var stage=0;
  var paint=function(){
   var lbl=[t('mr1'),t('mr2'),t('mr3')][stage];
   el('tnb').innerHTML='<div class="ins">'+lbl+'</div><h2>'+esc(p.e.join(' '))+'</h2><div class="note">'+esc(P(p))+'</div>'
    +'<button class="btn big" id="mrplay" type="button">'+ic('speaker')+' '+t('listen')+'</button>'
    +(stage===2?selfCheck(p):'<button class="btn g" id="mrnext" type="button" style="width:100%;margin-top:8px">'+t('unext')+'</button>');
   el('mrplay').onclick=function(){say(p.e.join(' '),'en-US')};
   say(p.e.join(' '),'en-US');
   if(stage===2){bindSelf(p)}
   else{el('mrnext').onclick=function(){stage++;paint()}}
  };
  paint();
 }
 function mShadow(p){
  el('tnb').innerHTML='<div class="ins">'+t('mx3')+'</div><h2>'+esc(p.e.join(' '))+'</h2><div class="note">'+esc(P(p))+'</div>'
   +'<button class="btn big" id="shgo" type="button">'+ic('mic')+' '+t('sh_go')+'</button><div id="shres"></div>';
  el('shgo').onclick=function(){
   if(window.FoxMusic)FoxMusic.pause();
   say(p.e.join(' '),'en-US');
   recStart('shgo','shres',p,function(){point(p);subNext()});
  };
 }
 function mPicture(p){
  var scene=window.FoxScenes?FoxScenes.forPhrase(p):'';
  var o=opts(p.e.join(' '),function(){var q=items[Math.random()*items.length|0];return q.e.join(' ')});
  el('tnb').innerHTML='<div class="scene-art">'+scene+'</div><div class="ins">'+t('mp_ins')+'</div><div class="pills" id="mpo">'+o.map(function(x,i){return '<button class="pill" data-i="'+i+'" type="button" style="width:100%;margin:5px 0">'+esc(x)+'</button>'}).join('')+'</div>';
  el('mpo').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var ok=b.textContent===p.e.join(' ');
    el('mpo').querySelectorAll('button').forEach(function(x){x.disabled=true});
    b.classList.add(ok?'sel':'wrong');
    if(ok){solid(p);FoxAudio.sfx(FoxAudio.SND.ok);say(p.e.join(' '),'en-US');setTimeout(subNext,900)}
    else{el('mpo').querySelectorAll('button').forEach(function(x){if(x.textContent===p.e.join(' '))x.classList.add('right')});wrong(p,'#mpo button',function(){mPicture(p)},subNext)}
   };
  });
 }
 function mChunks(p){
  var words=p.e.slice();
  var chunks=[];
  for(var i=0;i<words.length;i+=2)chunks.push(words.slice(i,i+2).join(' '));
  var order=chunks.map(function(c,i){return i});
  /* B03: tmp, не t - var t всплывал бы на всю функцию и перекрывал i18n t(). */
  for(var i=order.length-1;i>0;i--){var j=Math.random()*(i+1)|0;var tmp=order[i];order[i]=order[j];order[j]=tmp}
  var pick=[];
  el('tnb').innerHTML='<div class="ins">'+t('mx5')+'</div><div class="anbuild" id="chb"></div><div class="pills" id="chl">'+order.map(function(ci,k){return '<button class="pill" data-k="'+k+'" data-ci="'+ci+'" type="button">'+esc(chunks[ci])+'</button>'}).join('')+'</div><button class="btn big" id="chck" type="button">'+t('chk')+'</button>';
  var paint=function(){el('chb').textContent=pick.map(function(k){return chunks[+el('chl').querySelector('[data-k="'+k+'"]').getAttribute('data-ci')]}).join(' ')};
  el('chl').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var k=b.getAttribute('data-k');
    if(b.classList.contains('sel')){b.classList.remove('sel');var i=pick.indexOf(k);if(i>=0)pick.splice(i,1)}
    else{b.classList.add('sel');pick.push(k)}
    paint();
   };
  });
  el('chck').onclick=function(){
   var built=pick.map(function(k){return chunks[+el('chl').querySelector('[data-k="'+k+'"]').getAttribute('data-ci')]}).join(' ');
   if(built===p.e.join(' ')){el('chck').disabled=true;solid(p);FoxAudio.sfx(FoxAudio.SND.ok);say(p.e.join(' '),'en-US');setTimeout(subNext,600)}
   else wrong(p,'#chl button,#chck',function(){mChunks(p)},subNext);
  };
 }
 function mBuild(p){
  var target=p.e.slice();
  /* B25: меняем только подлежащее вместе с глаголом, чтобы ответ был грамотным. */
  var s0=target[0],s1=target[1]||'',r=null;
  if(s0==='I')r=s1==='am'?['You','are']:s1==='was'?['You','were']:['You'];
  else if(s0==='You')r=s1==='are'?['I','am']:s1==='were'?['I','was']:['I'];
  else{var sw={He:'She',She:'He',We:'They',They:'We'};if(sw[s0])r=[sw[s0]]}
  if(r)for(var i=0;i<r.length;i++)target[i]=r[i];
  var bank=target.concat(['is','am','are','do']);
  /* B04: tmp, not t - var t hoisted over the whole function and shadowed i18n t(). */
  for(var i=bank.length-1;i>0;i--){var j=Math.random()*(i+1)|0;var tmp=bank[i];bank[i]=bank[j];bank[j]=tmp}
  var pick=[];
  el('tnb').innerHTML='<div class="ins">'+t('mb_ins')+'</div><div class="mut">'+esc(p.e.join(' '))+'</div><div class="anbuild" id="bdb"></div><div class="pills" id="bdl">'+bank.map(function(w,i){return '<button class="pill" data-i="'+i+'" type="button">'+esc(w)+'</button>'}).join('')+'</div><button class="btn big" id="bdck" type="button">'+t('chk')+'</button>';
  var paint=function(){el('bdb').textContent=pick.map(function(i){return bank[i]}).join(' ')};
  el('bdl').querySelectorAll('button').forEach(function(b){
   b.onclick=function(){
    var i=+b.getAttribute('data-i');
    if(b.classList.contains('sel')){b.classList.remove('sel');var k=pick.indexOf(i);if(k>=0)pick.splice(k,1)}
    else{b.classList.add('sel');pick.push(i)}
    paint();
   };
  });
  el('bdck').onclick=function(){
   var built=pick.map(function(i){return bank[i]}).join(' ');
   var norm=function(s){return s.toLowerCase().replace(/[^a-z0-9' ]/g,'').replace(/\s+/g,' ').trim()};
   if(norm(built)===norm(target.join(' '))){el('bdck').disabled=true;solid(p);FoxAudio.sfx(FoxAudio.SND.ok);say(target.join(' '),'en-US');setTimeout(subNext,600)}
   else{
    /* правильный ответ здесь - изменённая фраза, а не исходная */
    wrong({e:target},'#bdl button,#bdck',function(){mBuild(p)},subNext);
    fail(p);
   }
  };
 }
 /* ---- recording helper (silence playback) ---- */
 function mime(){
  var list=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'];
  if(!window.MediaRecorder)return '';
  for(var i=0;i<list.length;i++){try{if(MediaRecorder.isTypeSupported(list[i]))return list[i]}catch(e){}}
  return '';
 }
 function recStart(btnId,resId,p,onOk){
  if(recOn){recStop(btnId);return}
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
     res.innerHTML='<div class="mut">'+t('myrec')+'</div>';
     var a=document.createElement('audio');
     a.src=lastURL;a.controls=true;a.setAttribute('playsinline','');a.style.width='100%';
     if(window.FoxMusic)FoxMusic.pause();
     try{speechSynthesis.cancel()}catch(e){}
     var resume=function(){if(window.FoxMusic)FoxMusic.resume()};
     a.addEventListener('pause',resume);a.addEventListener('ended',resume);
     res.appendChild(a);
     a.play().catch(function(){resume()});
     var row=document.createElement('div');
     row.className='row';row.style.gap='8px';row.style.marginTop='8px';
     row.innerHTML='<button class="btn" style="flex:1" id="rcok" type="button">'+t('similar')+'</button><button class="btn g" style="flex:1" id="rcno" type="button">'+t('aretry')+'</button>';
     res.appendChild(row);
     el('rcok').onclick=function(){resume();onOk()};
     el('rcno').onclick=function(){resume();res.innerHTML='';recStop(btnId)};
    }
   };
   rec.start();recOn=true;
   var b=el(btnId);if(b){b.innerHTML=ic('stop')+' '+t('abs');b.classList.add('rec')}
   FoxAudio.sfx(FoxAudio.SND.on);
  }).catch(function(){FoxAudio.toast(t('anomic'));if(window.FoxMusic)FoxMusic.resume()});
 }
 function recStop(btnId){
  if(rec&&recOn){try{rec.stop()}catch(e){}}
  recOn=false;
  var b=el(btnId);if(b){b.innerHTML=ic('mic')+' '+t('sh_go');b.classList.remove('rec')}
 }
 return{start:start,close:close};
})();
window.FoxTrain=FoxTrain;