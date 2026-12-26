/* FoxSpeak — mentor.js: локальный «Ментор». Без внешних сервисов: фразы, диалоги и правила берутся из базы приложения. */
'use strict';
const FoxMentor=(()=>{
 const LABEL='Локальный ментор: работает офлайн, без внешних сервисов';
 const TN={basics:'Основы',work:'Работа',feelings:'Чувства',weather:'Погода',home:'Дом',people:'Люди',transport:'Транспорт',time:'Время',daily:'Каждый день',directions:'Дорога',shopping:'Покупки',family:'Семья',questions:'Вопросы',study:'Учёба',food:'Еда',routine:'Распорядок',health:'Здоровье',travel:'Поездки',hobby:'Хобби',greeting:'Приветствия',cafe:'Кафе',tech:'Техника',modal:'Могу / должен',needs:'Нужды',now:'Сейчас',plans:'Планы',past:'Прошлое',perfect:'Perfect',place:'Места',compare:'Сравнения',extra:'Разное','to-be':'Глагол to be','present-simple':'Present Simple',negation:'Отрицание','past-simple':'Past Simple','past-continuous':'Past Continuous',future:'Будущее','present-perfect':'Present Perfect',passive:'Пассив',conditional:'Условия','reported-speech':'Косвенная речь',gerund:'Герундий','phrasal-verb':'Фразовые глаголы',housing:'Жильё',everyday:'Быт',restaurant:'Ресторан',emergency:'Срочно',interview:'Собеседование',bank:'Банк',admin:'Документы','migrant-arrival':'Прибытие'};
 const FUNC={am:1,is:1,are:1,was:1,were:1,do:1,does:1,did:1,not:1,to:1,will:1,can:1,have:1,has:1,been:1,would:1,could:1,should:1,must:1,in:1,on:1,at:1,for:1,of:1,with:1};
 const ART={a:1,an:1,the:1};
 let mode=null,topic=null,q=[],qi=0,score=0,wrong=0,box=null,rec=null,listening=false;

 function el(id){return document.getElementById(id)}
 function norm(w){return String(w).toLowerCase().replace(/[^a-z0-9']/g,'')}
 function words(s){return String(s).split(/\s+/).map(norm).filter(Boolean)}
 function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,x=a[i];a[i]=a[j];a[j]=x}return a}
 function pick(a,n){return shuffle(a).slice(0,n)}
 function native(p){try{return P(p)}catch(e){return p.ru||p.e.join(' ')}}
 function en(p){return p.e.join(' ')}
 function sayEn(s){try{if(typeof say==='function')say(s,'en-US')}catch(e){}}
 function lvIdx(l){var i=LVL.indexOf(l);return i<0?0:i}
 function curIdx(){return lvIdx(window.FoxProgress?FoxProgress.curLvl():'Pre-A1')}
 function tname(k){return TN[k]||String(k).replace(/-/g,' ')}

 /* ---------- данные ---------- */
 function interestSet(){try{return FoxProgress.IMAP&&S.interests&&S.interests.length?(function(){var s={};S.interests.forEach(function(k){(FoxProgress.IMAP[k]||[]).forEach(function(x){s[x]=1})});return s})():null}catch(e){return null}}
 function pool(tp,extra){
  var out=[],lim=curIdx()+(extra||1);
  for(var i=0;i<PHRASES.length;i++){var p=PHRASES[i];if(p.dlg||p.topic!==tp||lvIdx(p.lvl)>lim)continue;out.push(i)}
  return out;
 }
 function topics(){
  var m={},ints=interestSet();
  for(var i=0;i<PHRASES.length;i++){var p=PHRASES[i];if(p.dlg||lvIdx(p.lvl)>curIdx()+1)continue;m[p.topic]=(m[p.topic]||0)+1}
  return Object.keys(m).filter(function(k){return m[k]>=5}).sort(function(a,b){
   var x=ints&&ints[a]?0:1,y=ints&&ints[b]?0:1;return x-y||m[b]-m[a]}).slice(0,14);
 }
 function weakIdx(){
  var w=window.FoxProgress?FoxProgress.weakList():[];
  if(window.FoxPro&&FoxPro.weakCap)w=FoxPro.weakCap(w);
  return w;
 }

 /* ---------- правила из «Материалов» ---------- */
 function ruleFor(p){
  var w=words(en(p)),has=function(x){return w.indexOf(x)>=0};
  var ing=w.some(function(x){return /ing$/.test(x)&&x.length>4});
  if(has('will')||has('wont')||/'ll/.test(en(p)))return 21;
  if(has('dont')||has('doesnt')||(has('not')&&(has('do')||has('does'))))return 7;
  if(has('not')||has('no'))return 0;
  if(ing&&(has('am')||has('is')||has('are')))return 24;
  if(p.topic==='past-simple'||p.topic==='past'||has('did')||has('went')||has('took')||has('was')||has('were'))return (has('did')||has('was')||has('were'))?22:16;
  if(/\?$/.test(en(p)))return 22;
  if(has('am')||has('is')||has('are'))return 11;
  if(has('very')||has('so')||has('too'))return 2;
  if(has('some')||has('any'))return 3;
  if(has('to'))return 1;
  if(w.some(function(x){return /er$/.test(x)&&x.length>4})||has('more')||has('better'))return 20;
  if(has('a')||has('an')||has('the'))return 10;
  if(w.some(function(x){return /s$/.test(x)&&x.length>2&&!/ss$/.test(x)})&&p.topic==='present-simple')return 4;
  return -1;
 }
 function ruleHtml(ri){
  if(ri<0||typeof CH2==='undefined'||!CH2[ri])return '';
  var c=CH2[ri];
  var ti=(typeof shT==='function')?shT(ri,'title',c.ti):c.ti,ru=(typeof shT==='function')?shT(ri,'rule',c.ru):c.ru;
  var ex=c.r.slice(0,4).map(function(r){return '<button class="pill ph" data-say="'+esc(r[1])+'" type="button">'+esc(r[1])+'</button>'}).join('');
  return '<div class="glass mt-rule"><b>'+esc(ti)+'</b><p class="mut">'+esc(ru)+'</p><div class="pills">'+ex+'</div></div>';
 }
 function topicRule(tp){
  var cnt={};
  pool(tp,2).forEach(function(i){var r=ruleFor(PHRASES[i]);if(r>=0)cnt[r]=(cnt[r]||0)+1});
  var best=-1,n=0;Object.keys(cnt).forEach(function(k){if(cnt[k]>n){n=cnt[k];best=+k}});
  return best;
 }

 /* ---------- упражнения-шаблоны ---------- */
 function mkGap(i){
  var p=PHRASES[i],w=p.e,cand=[];
  w.forEach(function(x,k){var n=norm(x);if(n&&!ART[n]&&(FUNC[n]||n.length>2))cand.push(k)});
  if(!cand.length)return null;
  var fn=cand.filter(function(k){return FUNC[norm(w[k])]});
  var k=(fn.length?fn:cand)[Math.random()*(fn.length?fn.length:cand.length)|0];
  var right=norm(w[k]),bad=[],used={};used[right]=1;
  w.forEach(function(x){used[norm(x)]=1});
  (p.d||[]).forEach(function(x){var n=norm(x);if(n&&!used[n]&&!ART[n]){used[n]=1;bad.push(n)}});
  if(FUNC[right]){Object.keys(FUNC).forEach(function(x){if(!used[x]&&bad.length<4&&Math.random()<.35){used[x]=1;bad.push(x)}})}
  if(bad.length<2){
   pool(p.topic,2).forEach(function(j){PHRASES[j].e.forEach(function(x){var n=norm(x);if(n&&n.length>2&&!used[n]&&!ART[n]&&bad.length<2){used[n]=1;bad.push(n)}})});
  }
  if(bad.length<1)return null;
  return {t:'gap',i:i,k:k,right:right,opts:shuffle([right].concat(pick(bad,2)))};
 }
 function mkBuild(i){
  var p=PHRASES[i];if(p.e.length<2)return null;
  var order=shuffle(p.e.map(function(x,k){return k})),tries=0;
  while(order.every(function(v,k){return v===k})&&tries++<6)order=shuffle(order);
  return {t:'build',i:i,order:order};
 }
 function mkTr(i){
  var p=PHRASES[i],ids=pool(p.topic,2).filter(function(j){return j!==i&&en(PHRASES[j])!==en(p)});
  if(ids.length<2)ids=PHRASES.map(function(x,j){return j}).filter(function(j){return j!==i&&!PHRASES[j].dlg&&en(PHRASES[j])!==en(p)});
  var opts=pick(ids,2).map(function(j){return en(PHRASES[j])}).concat(en(p));
  return {t:'tr',i:i,opts:shuffle(opts)};
 }
 function mk(i,type){return (type==='gap'?mkGap(i):type==='build'?mkBuild(i):mkTr(i))||mkTr(i)}

 /* Генерация активностей: 3–5 заданий по шаблонам из базы фраз по теме (без ИИ). */
 function activities(tp,n){
  var ids=pool(tp,1);if(!ids.length)return [];
  var fresh=ids.filter(function(i){return !(i in (S.sr||{}))}),use=fresh.length>=n?fresh:ids;
  var types=['tr','gap','build','tr','gap'];
  return pick(use,Math.min(n,use.length)).map(function(i,k){return mk(i,types[k%types.length])});
 }

 /* ---------- оболочка ---------- */
 function build(){
  var d=document.createElement('div');d.className='ov';d.id='mt';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="row sp"><button class="btn g" id="mtx" type="button" aria-label="Закрыть">&#10005;</button><b id="mtt"></b><span class="mut" id="mts"></span></div><div id="mtb" class="mt-body"></div><p class="mut mt-label">'+LABEL+'</p>';
  document.body.appendChild(d);
  el('mtx').onclick=close;
  return d;
 }
 function open(m){
  var e=el('mt');if(!e)e=build();
  e.classList.add('on');
  if(m&&m!=='menu'){startMode(m)}else menu();
 }
 function close(){
  stopListen();try{speechSynthesis.cancel()}catch(e){}
  var e=el('mt');if(e)e.classList.remove('on');
  if(window.FoxScreens)FoxScreens.render();
 }
 function head(t,s){el('mtt').textContent=t;el('mts').textContent=s||''}
 function body(h){box=el('mtb');box.innerHTML=h;box.scrollTop=0;bindSay()}
 function bindSay(){box.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){sayEn(b.getAttribute('data-say'))}})}
 function iconRow(id,t,sub){return '<button class="glass rowc" data-mode="'+id+'" type="button"><span class="rtx"><b>'+t+'</b><span class="mut">'+sub+'</span></span></button>'}

 function menu(){
  mode=null;topic=null;head('Ментор','');
  var wn=weakIdx().length;
  body('<p class="mut">Лис помогает по твоей базе: фразы, диалоги и правила из «Материалов».</p>'
   +iconRow('talk','Разговор','Диалог с лисом по теме, голосом или текстом')
   +iconRow('weak','Слабые места',wn?('Разбор ошибок: '+wn):'Пока пусто — повторим пройденное')
   +iconRow('grammar','Грамматика по теме','Правило и мини-упражнения')
   +iconRow('prep','Подготовка к теме','Ключевые фразы и 3–5 заданий')
   +iconRow('forgot','Забыл слово','Напиши на родном — найду английский'));
  box.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){startMode(b.getAttribute('data-mode'))}});
 }
 function startMode(m){
  mode=m;
  if(m==='weak')return weakMode();
  if(m==='forgot')return forgotMode();
  topicPick();
 }
 function topicPick(){
  var title={talk:'Разговор',grammar:'Грамматика по теме',prep:'Подготовка к теме'}[mode]||'Тема';
  head(title,'');
  var chips;
  if(mode==='talk'){
   var dl=(typeof DLG!=='undefined'?DLG:[]).filter(function(d){return lvIdx(d.lvl)<=curIdx()+1});
   if(!dl.length)dl=(typeof DLG!=='undefined'?DLG:[]).slice(0,4);
   chips=dl.map(function(d){return '<button class="pill" data-dlg="'+d.id+'" type="button">'+esc(d.name)+' · '+d.lvl+'</button>'}).join('');
  }else{
   chips=topics().map(function(k){return '<button class="pill" data-tp="'+k+'" type="button">'+esc(tname(k))+'</button>'}).join('');
  }
  body('<p class="mut">Выбери тему (с учётом твоего уровня и интересов).</p><div class="pills">'+(chips||'<p class="mut">Тем пока нет: пройди несколько фраз на главной.</p>')+'</div>'
   +'<button class="btn g" id="mtback" type="button" style="margin-top:14px">← Назад</button>');
  el('mtback').onclick=menu;
  box.querySelectorAll('[data-tp]').forEach(function(b){b.onclick=function(){topic=b.getAttribute('data-tp');mode==='grammar'?grammarMode():prepMode()}});
  box.querySelectorAll('[data-dlg]').forEach(function(b){b.onclick=function(){talkMode(b.getAttribute('data-dlg'))}});
 }

 /* ---------- запуск набора заданий ---------- */
 function runTasks(tasks,opt){
  q=tasks.filter(Boolean);qi=0;score=0;wrong=0;opt=opt||{};
  if(!q.length)return empty(opt.emptyMsg);
  step(opt);
 }
 function empty(msg){
  body('<p>'+(msg||'Для этого пока нет заданий.')+'</p><p class="mut">Попробуй другую тему или загляни в «Материалы».</p><button class="btn big" id="mtmenu" type="button">Ментор</button>');
  el('mtmenu').onclick=menu;
 }
 function result(i,ok,opt){
  if(ok)score++;else wrong++;
  if(window.FoxProgress){if(ok)FoxProgress.good(PHRASES[i]);else FoxProgress.miss(PHRASES[i])}
  if(typeof touchDay==='function')touchDay();
  if(window.FoxAudio&&FoxAudio.sfx&&FoxAudio.SND)FoxAudio.sfx(ok?FoxAudio.SND.ok:FoxAudio.SND.no);
 }
 function nextBtn(opt,skipRest){
  var last=qi+1>=q.length,b=document.createElement('button');
  b.className='btn big';b.type='button';b.textContent=last?'Готово':'Дальше';
  box.appendChild(b);b.onclick=function(){qi++;if(qi>=q.length)finish(opt);else step(opt)};
  b.scrollIntoView&&b.scrollIntoView({block:'nearest'});
 }
 function step(opt){
  var tk=q[qi];head(opt.title||'Ментор',(qi+1)+' / '+q.length);
  var p=PHRASES[tk.i],h='';
  if(tk.t==='rule'){
   var ri=ruleFor(p);
   body('<h2 class="mt-q">'+esc(en(p))+'</h2><div class="note">'+esc(native(p))+'</div><button class="pill ph" data-say="'+esc(en(p))+'" type="button">Послушать</button>'
    +(ri>=0?ruleHtml(ri):'<p class="mut">Для этой фразы в «Материалах» нет отдельного правила — смотри «Шпаргалки».</p>')
    +'<button class="btn big" id="mtgo" type="button">К упражнениям</button>');
   el('mtgo').onclick=function(){qi++;if(qi>=q.length)finish(opt);else step(opt)};
   return;
  }
  if(tk.t==='gap'){
   var parts=p.e.map(function(x,k){return k===tk.k?'<span class="mt-blank">_____</span>':esc(x)}).join(' ');
   h='<p class="mut">Вставь пропущенное слово</p><h2 class="mt-q">'+parts+'</h2><div class="note">'+esc(native(p))+'</div><div class="pills mt-opts">'
    +tk.opts.map(function(o){return '<button class="pill" data-o="'+esc(o)+'" type="button">'+esc(o)+'</button>'}).join('')+'</div>';
  }else if(tk.t==='tr'){
   h='<p class="mut">Выбери перевод на английский</p><h2 class="mt-q">'+esc(native(p))+'</h2><div class="pills mt-opts mt-col">'
    +tk.opts.map(function(o){return '<button class="pill" data-o="'+esc(o)+'" type="button">'+esc(o)+'</button>'}).join('')+'</div>';
  }else{
   h='<p class="mut">Собери фразу</p><div class="note">'+esc(native(p))+'</div><div class="mt-line" id="mtline"></div><div class="pills mt-opts" id="mtwords">'
    +tk.order.map(function(k){return '<button class="pill" data-k="'+k+'" type="button">'+esc(p.e[k])+'</button>'}).join('')+'</div>'
    +'<button class="btn g" id="mtreset" type="button">Сбросить</button>';
  }
  body(h+(opt.badge?'<p class="mut">'+opt.badge(tk)+'</p>':''));
  if(tk.t==='build')bindBuild(tk,opt);else bindChoice(tk,opt);
 }
 function bindChoice(tk,opt){
  var p=PHRASES[tk.i],right=tk.t==='gap'?tk.right:en(p);
  box.querySelectorAll('[data-o]').forEach(function(b){b.onclick=function(){
   var v=b.getAttribute('data-o'),ok=v===right;
   box.querySelectorAll('[data-o]').forEach(function(x){x.disabled=true;if(x.getAttribute('data-o')===right)x.classList.add('right')});
   if(!ok)b.classList.add('wrong');
   result(tk.i,ok,opt);sayEn(en(p));feedback(p,ok,opt);
  }});
 }
 function bindBuild(tk,opt){
  var p=PHRASES[tk.i],got=[],line=el('mtline');
  function paint(){line.innerHTML=got.map(function(k){return '<span class="pill sel">'+esc(p.e[k])+'</span>'}).join('')}
  box.querySelectorAll('#mtwords [data-k]').forEach(function(b){b.onclick=function(){
   got.push(+b.getAttribute('data-k'));b.disabled=true;paint();
   if(got.length===p.e.length){
    var ok=isCorrect(p,got.map(function(k){return p.e[k]}));
    box.querySelectorAll('#mtwords [data-k]').forEach(function(x){x.disabled=true});
    el('mtreset').disabled=true;
    result(tk.i,ok,opt);sayEn(en(p));feedback(p,ok,opt);
   }
  }});
  el('mtreset').onclick=function(){got=[];paint();box.querySelectorAll('#mtwords [data-k]').forEach(function(x){x.disabled=false})};
 }
 function feedback(p,ok,opt){
  var f=document.createElement('div');
  f.className='mt-fb '+(ok?'ok':'bad');
  var n=(S.weak&&S.weak[PHRASES.indexOf(p)]!=null)?(' · подряд верно: '+S.weak[PHRASES.indexOf(p)]+'/'+FoxProgress.NEED):'';
  var gone=ok&&S.weak&&S.weak[PHRASES.indexOf(p)]==null&&opt&&opt.weak;
  f.innerHTML='<b>'+(ok?'Верно':'Почти')+'</b> '+esc(en(p))+'<span class="mut">'+n+(gone?' · убрано из слабых':'')+'</span>'+(!ok&&window.FoxScenes?FoxScenes.img(p,'in-fb'):'');
  box.appendChild(f);
  /* после ошибки по слабой фразе остальные задания на неё пропускаем */
  if(!ok&&opt&&opt.weak){var cur=q[qi].i;while(qi+1<q.length&&q[qi+1].i===cur)q.splice(qi+1,1)}
  nextBtn(opt);
 }
 function finish(opt){
  head(opt.title||'Ментор','');
  var total=score+wrong;
  body('<h2>'+score+' / '+total+'</h2><p class="note">'+(wrong?'Ошибки вернутся в повтор':'Без ошибок!')+'</p>'
   +(opt.after||'')+'<button class="btn big" id="mtagain" type="button">Ещё раз</button><button class="btn g" id="mtmenu" type="button">Ментор</button>');
  el('mtmenu').onclick=menu;
  el('mtagain').onclick=function(){startMode(mode)};
  S.mentorDone=(S.mentorDone||0)+1;if(typeof touchDay==='function')touchDay();save();
  if(window.FoxRetention&&FoxRetention.check)FoxRetention.check();
  if(window.FoxAudio&&!wrong&&FoxAudio.confetti)FoxAudio.confetti();
 }

 /* ---------- режимы ---------- */
 function weakMode(){
  var w=weakIdx();
  if(!w.length){
   /* слабых нет: берём то, что пора повторить */
   var due=Object.keys(S.sr||{}).map(Number).filter(function(i){return PHRASES[i]&&S.sr[i].d<=Date.now()}).slice(0,3);
   if(!due.length)return empty('Слабых мест нет. Выбери тему — подготовимся к новой.');
   head('Повторим','');
   var t0=[];due.forEach(function(i){t0.push(mk(i,'gap'),mk(i,'build'))});
   return runTasks(t0,{title:'Повторим',weak:false});
  }
  var lst=w.slice(0,4),tasks=[];
  lst.forEach(function(i){tasks.push({t:'rule',i:i});tasks.push(mk(i,'gap'));tasks.push(mk(i,'build'))});
  runTasks(tasks,{title:'Слабые места',weak:true});
 }
 function grammarMode(){
  var ri=topicRule(topic),ids=pool(topic,2).filter(function(i){return ri<0||ruleFor(PHRASES[i])===ri});
  if(ids.length<3)ids=pool(topic,2);
  var tasks=pick(ids,4).map(function(i,k){return mk(i,['gap','build','tr','gap'][k%4])});
  head('Грамматика: '+tname(topic),'');
  var r=ruleHtml(ri);
  body((r||'<p class="mut">Отдельного правила для темы нет — разберём на примерах.</p>')+'<button class="btn big" id="mtgo" type="button">К упражнениям</button>');
  el('mtgo').onclick=function(){runTasks(tasks,{title:'Грамматика: '+tname(topic)})};
 }
 function prepMode(){
  var ids=pool(topic,1),keyp=pick(ids,6);
  if(!keyp.length)return empty();
  head('Тема: '+tname(topic),'');
  body('<p class="mut">Ключевые фразы. Нажми, чтобы послушать.</p>'
   +keyp.map(function(i){var p=PHRASES[i];return '<button class="glass rowc" data-say="'+esc(en(p))+'" type="button"><span class="rtx"><b>'+esc(en(p))+'</b><span class="mut">'+esc(native(p))+'</span></span></button>'}).join('')
   +'<button class="btn big" id="mtgo" type="button">Задания (3–5)</button>');
  el('mtgo').onclick=function(){runTasks(activities(topic,Math.min(5,Math.max(3,keyp.length))),{title:'Тема: '+tname(topic)})};
 }

 /* ---------- «Забыл слово»: локальный поиск по базе ---------- */
 let widx=null,wlen=-1;
 function nq(s){return String(s).toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}' ]/gu,' ').replace(/\s+/g,' ').trim()}
 function windex(){
  if(widx&&wlen===PHRASES.length)return widx;
  widx=[];wlen=PHRASES.length;
  PHRASES.forEach(function(p,i){
   if(p.dlg)return;
   var tr=[S.lang,'ru'].map(function(l){return p[l]}).filter(Boolean).map(nq);
   if(tr.length)widx.push({i:i,tr:tr,en:en(p)});
  });
  return widx;
 }
 function findWord(raw){
  var qn=nq(raw);if(!qn)return [];
  var qw=qn.split(' '),res=[];
  var stem=function(w){return w.length>5?w.slice(0,w.length-2):w.length>3?w.slice(0,w.length-1):w};
  windex().forEach(function(r){
   var best=0;
   r.tr.forEach(function(t){
    if(t===qn){best=Math.max(best,100);return}
    var tw=t.split(' ');
    var all=qw.every(function(w){return tw.indexOf(w)>=0});
    if(all){best=Math.max(best,80-Math.min(30,tw.length*3));return}
    var st=qw.every(function(w){var s=stem(w);return tw.some(function(x){return x.indexOf(s)===0})});
    if(st)best=Math.max(best,50-Math.min(30,tw.length*3));
   });
   if(best)res.push({en:r.en,i:r.i,s:best});
  });
  /* свои слова и словарь пользователя */
  Object.keys(S.vocab||{}).forEach(function(k){
   var v=S.vocab[k];if(!v||!v.tr||!v.en)return;
   var t=nq(v.tr);
   if(t===qn||t.split(' ').indexOf(qn)>=0)res.push({en:v.en,i:-1,s:90});
  });
  res.sort(function(a,b){return b.s-a.s||a.en.length-b.en.length});
  var seen={},out=[];
  res.forEach(function(r){var k=r.en.toLowerCase();if(seen[k])return;seen[k]=1;out.push(r)});
  return out.slice(0,4);
 }
 function forgotMode(){
  head('Забыл слово','');
  body('<p class="mut">Напиши слово или фразу на родном языке.</p><input type="text" id="mtin" class="mt-in" autocomplete="off" placeholder="например: билет" aria-label="Слово на родном языке">'
   +'<button class="btn big" id="mtfind" type="button">Найти</button><div id="mtres"></div><button class="btn g" id="mtback" type="button" style="margin-top:12px">← Назад</button>');
  el('mtback').onclick=menu;
  var go=function(){
   var v=el('mtin').value.trim();if(!v)return;
   var r=findWord(v),h='';
   if(r.length){
    h=r.map(function(x){return '<button class="glass rowc" data-say="'+esc(x.en)+'" type="button"><span class="rtx"><b>'+esc(x.en)+'</b><span class="mut">нажми, чтобы послушать</span></span></button>'}).join('');
   }else{
    S.mentorLater=S.mentorLater||[];
    if(S.mentorLater.indexOf(v)<0){S.mentorLater.push(v);if(S.mentorLater.length>50)S.mentorLater.shift();save()}
    h='<p>В моей базе этого нет — повторим позже.</p><p class="mut">Пока можно посмотреть тему или материал:</p><div class="pills">'
     +topics().slice(0,5).map(function(k){return '<button class="pill" data-tp="'+k+'" type="button">'+esc(tname(k))+'</button>'}).join('')+'</div>';
   }
   var res=el('mtres');res.innerHTML=h;
   res.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){sayEn(b.getAttribute('data-say'))}});
   res.querySelectorAll('[data-tp]').forEach(function(b){b.onclick=function(){mode='prep';topic=b.getAttribute('data-tp');prepMode()}});
   if(r.length)sayEn(r[0].en);
  };
  el('mtfind').onclick=go;
  el('mtin').onkeydown=function(e){if(e.key==='Enter')go()};
 }

 /* ---------- «Разговор»: диалоги из базы, ввод голосом или текстом ---------- */
 let dlg=null,dl=0,tries=0,said=0;
 function srSupported(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition)}
 function talkMode(id){
  dlg=(typeof DLG!=='undefined'?DLG:[]).filter(function(d){return d.id===id})[0];
  if(!dlg)return empty();
  dl=0;tries=0;said=0;talkStep();
 }
 function dtr(l){var g=S.lang;if(g==='ru')return l.ru;return (l.t&&l.t[g])||l.ru}
 function talkStep(){
  /* реплики собеседника идут подряд; на реплике «you» ждём ответ */
  var out=[];
  while(dl<dlg.lines.length&&dlg.lines[dl].who!=='you'){out.push(dlg.lines[dl]);dl++}
  head(dlg.name,Math.min(dl+1,dlg.lines.length)+' / '+dlg.lines.length);
  var h=out.map(function(l){return '<div class="mt-bubble fox"><button class="pill ph" data-say="'+esc(l.en)+'" type="button">'+esc(l.en)+'</button><div class="mut">'+esc(dtr(l))+'</div></div>'}).join('');
  if(dl>=dlg.lines.length){
   body(h+'<h2>Диалог пройден: '+said+'</h2><button class="btn big" id="mtagain" type="button">Ещё раз</button><button class="btn g" id="mtmenu" type="button">Ментор</button>');
   el('mtmenu').onclick=menu;el('mtagain').onclick=function(){talkMode(dlg.id)};
   S.mentorDone=(S.mentorDone||0)+1;if(typeof touchDay==='function')touchDay();save();
   return;
  }
  var me=dlg.lines[dl];
  body(h+'<p class="mut">Твой ответ (по смыслу, не обязательно дословно):</p><input type="text" id="mtin" class="mt-in" autocomplete="off" placeholder="Ответь по-английски" aria-label="Ответ">'
   +'<div class="row" style="gap:8px"><button class="btn" id="mtsend" type="button" style="flex:1">Ответить</button>'
   +(srSupported()?'<button class="btn g" id="mtmic" type="button" aria-label="Говорить">Голос</button>':'')+'</div>'
   +'<button class="sgt-s" id="mthint" type="button">Показать образец</button><div id="mtfb"></div>');
  if(out.length)sayEn(out[out.length-1].en);
  el('mtsend').onclick=function(){judge(el('mtin').value,me)};
  el('mtin').onkeydown=function(e){if(e.key==='Enter')judge(el('mtin').value,me)};
  el('mthint').onclick=function(){el('mtfb').innerHTML='<div class="ins">'+esc(me.en)+'<div class="mut">'+esc(dtr(me))+'</div></div>'};
  var mic=el('mtmic');if(mic)mic.onclick=function(){listen(me)};
 }
 function judge(text,me){
  var got=words(text);if(!got.length){el('mtfb').innerHTML='<div class="ins">Напиши или скажи ответ.</div>';return}
  var exp=words(me.en).filter(function(w){return w.length>2||FUNC[w]}),hit=0;
  exp.forEach(function(w){if(got.indexOf(w)>=0)hit++});
  var ok=exp.length?hit/exp.length>=0.5:got.length>=2;
  if(ok){
   said++;tries=0;
   if(window.FoxProgress&&FoxProgress.goodText)FoxProgress.goodText(me.en);
   sayEn('Good!');
   dl++;
   var f=el('mtfb');f.innerHTML='<div class="mt-fb ok"><b>Верно</b> '+esc(me.en)+'</div><button class="btn big" id="mtnx" type="button">Дальше</button>';
   el('mtsend').disabled=true;
   el('mtnx').onclick=function(){talkStep()};
  }else{
   tries++;
   if(window.FoxProgress&&FoxProgress.missText&&tries===1)FoxProgress.missText(me.en);
   if(window.FoxAudio&&FoxAudio.sfx&&FoxAudio.SND)FoxAudio.sfx(FoxAudio.SND.no);
   if(tries>=2){
    dl++;tries=0;
    el('mtfb').innerHTML='<div class="mt-fb bad"><b>Образец</b> '+esc(me.en)+'<div class="mut">'+esc(dtr(me))+'</div></div><button class="btn big" id="mtnx" type="button">Дальше</button>';
    el('mtsend').disabled=true;sayEn(me.en);
    el('mtnx').onclick=function(){talkStep()};
   }else{
    el('mtfb').innerHTML='<div class="mt-fb bad"><b>Почти.</b> Попробуй ещё раз; подсказка: <i>'+esc(me.en.split(' ').slice(0,2).join(' '))+'…</i></div>';
   }
  }
 }
 /* Микрофон включается только по нажатию. */
 function listen(me){
  if(listening){stopListen();return}
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
  try{speechSynthesis.cancel()}catch(e){}
  rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.maxAlternatives=1;
  rec.onstart=function(){listening=true;var b=el('mtmic');if(b)b.textContent='Слушаю…'};
  rec.onerror=function(ev){listening=false;resetMic();var m=(ev&&ev.error)||'';if(window.FoxAudio&&FoxAudio.toast)FoxAudio.toast(m==='not-allowed'?'Микрофон закрыт — напиши ответ текстом':'Не расслышал — попробуй ещё раз')};
  rec.onend=function(){listening=false;resetMic()};
  rec.onresult=function(ev){var t='';try{t=ev.results[0][0].transcript}catch(e){}if(el('mtin'))el('mtin').value=t;judge(t,me)};
  try{rec.start()}catch(e){listening=false;resetMic()}
 }
 function stopListen(){if(rec&&listening){try{rec.stop()}catch(e){}}listening=false}
 function resetMic(){var b=el('mtmic');if(b)b.textContent='Голос'}

 return{open:open,close:close,activities:activities,findWord:findWord,ruleFor:ruleFor,label:LABEL,topicName:tname};
})();
window.FoxMentor=FoxMentor;
