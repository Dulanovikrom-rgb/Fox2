/* FoxSpeak — teacher.js: «Учитель». Программа (уровень, цель, дедлайн, темп, дни),
   план на неделю и день из конкретных действий, локальные напоминания через notify.js,
   прогресс и автокоррекция по ошибкам. Только открытые материалы проекта, без внешних API. */
'use strict';
const FoxTeacher=(()=>{
 const DAY=864e5;
 const GOALS=['talk','work','move','exam','travel'];
 const GTOP={talk:['greeting','people','everyday','feelings','questions','basics'],work:['work','interview','tech','bank','study'],move:['migrant-arrival','admin','housing','transport','navigation','directions'],exam:['to-be','present-simple','negation','past-simple','future','modal','present-perfect'],travel:['transport','travel','restaurant','shopping','cafe','hotel']};
 const TRAINS=['listen','memory','lightning','anagram'];
 const MATS=['k3','gd','mem','lv'];
 let viewDay=null,timer=null;
 function el(id){return document.getElementById(id)}
 function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function pYmd(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));return m?new Date(+m[1],+m[2]-1,+m[3]):null}
 function active(){return !!(S.teacher&&S.teacher.on)}
 function cfg(){return S.teacher||{}}
 function daysLeft(){var d=pYmd(cfg().deadline),t=pYmd(today());return d&&t?Math.round((d-t)/DAY):null}
 function errRate(){var h=S.hist||[];if(!h.length)return 0;var z=0;h.forEach(function(v){if(!v)z++});return z/h.length}
 /* Автокоррекция: много ошибок или слабых → повторы; мало ошибок → новые темы. */
 function mode(){
  var w=(window.FoxProgress?FoxProgress.weakList():[]).length,e=errRate();
  if(e>=0.4||w>=3)return 'rep';
  if(e<=0.15&&w<3)return 'new';
  return 'mix';
 }
 function seed(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return function(){h=(h*1103515245+12345)>>>0;return (h>>>8)/16777216}}
 function lvIdx(l){return LVL.indexOf(l)}
 function topicsFor(){
  var c=cfg(),pref=GTOP[c.goal]||[],have={},out=[];
  for(var i=0;i<PHRASES.length;i++){
   var p=PHRASES[i];if(p.lvl!==c.lvl||p.dlg)continue;
   var k=p.topic||'other';
   if(!have[k])have[k]={n:0,d:0};
   have[k].n++;if(S.learned[i]||(S.sr&&S.sr[i]&&S.sr[i].s>=1))have[k].d++;
  }
  var keys=Object.keys(have).filter(function(k){return have[k].n>=3&&have[k].d<have[k].n});
  keys.sort(function(a,b){var ia=pref.indexOf(a),ib=pref.indexOf(b);ia=ia<0?99:ia;ib=ib<0?99:ib;return ia-ib||a.localeCompare(b)});
  if(!keys.length)keys=Object.keys(have);
  return keys;
 }
 function dlgFor(rng){
  var c=cfg(),seen={},out=[];
  (typeof DLG!=='undefined'?DLG:[]).forEach(function(d){
   if(seen[d.id]||lvIdx(d.lvl)>lvIdx(c.lvl)+1)return;seen[d.id]=1;out.push(d.id);
  });
  if(!out.length)out=['meet'];
  return out[Math.floor(rng()*out.length)];
 }
 function topicList(k,l){var out=[];for(var i=0;i<PHRASES.length;i++){if(PHRASES[i].lvl===l&&(PHRASES[i].topic||'other')===k)out.push(i)}return out}
 /* Шаг — конкретное действие: спринт, микрофон, тренажёр, диалог, разговор, материалы, ментор, лента. */
 function genDay(ds,idx){
  var c=cfg(),d=pYmd(ds);
  if(!d||(c.days||[]).indexOf(d.getDay())<0)return {d:ds,rest:1,steps:[]};
  var n=c.pace===5?3:c.pace===10?4:5,m=mode(),rng=seed(ds+':'+idx);
  var pool=m==='rep'?['weak','sprint','train:memory','mic','mentor:weak','weak','topic','dialog']
   :m==='new'?['sprint','topic','train:listen','topic','mat','stories','talk','train:anagram','mentor:prep','train:lightning']
   :['weak','sprint','topic','train:memory','mic','dialog','mat','talk','train:listen','stories'];
  var topics=topicsFor(),ti=Math.floor(rng()*Math.max(1,topics.length)),steps=[];
  if((window.FoxProgress?FoxProgress.weakList():[]).length)steps.push({k:'weak'});
  var guard=0;
  while(steps.length<n&&guard++<40){
   var pick=pool[Math.floor(rng()*pool.length)],s=null;
   if(pick==='weak')s={k:'weak'};
   else if(pick==='sprint')s={k:'sprint'};
   else if(pick==='mic')s={k:'mic'};
   else if(pick==='talk')s={k:'talk'};
   else if(pick==='stories')s={k:'stories'};
   else if(pick==='topic'&&topics.length)s={k:'topic',a:topics[ti++%topics.length],lvl:c.lvl};
   else if(pick.indexOf('train:')===0)s={k:'train',a:pick.slice(6)};
   else if(pick.indexOf('mentor:')===0)s={k:'mentor',a:pick.slice(7)};
   else if(pick==='mat')s={k:'mat',a:MATS[Math.floor(rng()*MATS.length)]};
   else if(pick==='dialog')s={k:'dialog',a:dlgFor(rng)};
   if(!s)continue;
   var last=steps[steps.length-1];
   if(last&&last.k===s.k&&last.a===s.a)continue;
   steps.push(s);
  }
  return {d:ds,rest:0,steps:steps};
 }
 function monday(){var d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)}
 function genWeek(){
  var c=cfg(),start=monday(),d=pYmd(start),days=[];
  for(var i=0;i<7;i++){days.push(genDay(ymd(d),i));d=new Date(d.getTime()+DAY)}
  c.week={start:start,days:days};
 }
 function doneOf(ds){return (cfg().done&&cfg().done[ds])||[]}
 /* Неделя сменилась — копим просрочку прошлой недели; план будущих дней адаптируем под ошибки. */
 function ensureWeek(){
  var c=cfg(),mon=monday();
  if(c.week&&c.week.start===mon)return;
  if(c.week){
   var od=0,t=today();
   c.week.days.forEach(function(x){if(!x.rest&&x.d<t)od+=Math.max(0,x.steps.length-doneOf(x.d).length)});
   c.overdue=(c.overdue||0)+od;
  }
  genWeek();save();
 }
 function adapt(){
  var c=cfg(),t=today(),changed=false;
  (c.week.days||[]).forEach(function(x,i){
   if(x.d>=t&&!doneOf(x.d).length){var nd=genDay(x.d,i);if(JSON.stringify(nd.steps)!==JSON.stringify(x.steps)){x.steps=nd.steps;x.rest=nd.rest;changed=true}}
  });
  if(changed)save();
 }
 function markDone(ds,i){
  var c=cfg();c.done=c.done||{};var a=c.done[ds]||[];
  if(a.indexOf(i)<0){a.push(i);c.done[ds]=a;c.totalDone=(c.totalDone||0)+1;if(ds===today())c.fb={d:ds,i:i,at:Date.now()};save()}
 }
 /* Первый невыполненный шаг сегодня — для кнопки «Продолжить». */
 function nextUndone(){
  var day=(cfg().week&&cfg().week.days||[]).filter(function(x){return x.d===today()})[0];
  if(!day||day.rest)return -1;
  var dn=doneOf(today());
  for(var i=0;i<day.steps.length;i++){if(dn.indexOf(i)<0)return i}
  return -1;
 }
 /* Выполнение шага: практика — по секундам занятия (S.secs), чтение — по времени в шаге. */
 function tick(){
  var c=cfg();if(!c.cur||c.cur.d!==today())return;
  var step=(c.week&&c.week.days||[]).filter(function(x){return x.d===c.cur.d})[0];
  step=step&&step.steps[c.cur.i];if(!step){c.cur=null;save();return}
  var read=(step.k==='mat'||step.k==='mentor'||step.k==='stories');
  var ok=read?(Date.now()-c.cur.at>=60000):((S.secs||0)-c.cur.sec0>=45);
  if(ok){markDone(c.cur.d,c.cur.i);c.cur=null;save();if(el('tc')&&el('tc').classList.contains('on'))paint()}
 }
 function launch(i){
  var c=cfg(),ds=today(),day=(c.week.days||[]).filter(function(x){return x.d===ds})[0];
  var s=day&&day.steps[i];if(!s)return;
  c.cur={d:ds,i:i,at:Date.now(),sec0:S.secs||0};c.fb=null;save();
  /* оверлей «Учителя» закрываем, чтобы не перекрывать запущенное действие */
  close();
  if(s.k==='sprint'&&window.FoxSprint)FoxSprint.open();
  else if(s.k==='weak'&&window.FoxSprint)FoxSprint.open(window.FoxProgress&&FoxProgress.weakList().length?'weak':undefined);
  else if(s.k==='topic'&&window.FoxSprint)FoxSprint.open('topic',topicList(s.a,s.lvl),window.FoxMentor?FoxMentor.topicName(s.a):s.a);
  else if(s.k==='mic'&&window.FoxTrain)FoxTrain.start('say');
  else if(s.k==='train'&&window.FoxTrain)FoxTrain.start(s.a);
  else if(s.k==='dialog'&&window.FoxDialog)FoxDialog.open(s.a);
  else if(s.k==='talk'&&window.FoxTalk)FoxTalk.open();
  else if(s.k==='mat'&&window.FoxScreens)FoxScreens.openMat(s.a);
  else if(s.k==='mentor'&&window.FoxMentor)FoxMentor.open(s.a);
  else if(s.k==='stories'&&window.FoxStories)FoxStories.open();
 }
 function stepLabel(s){
  if(s.k==='sprint')return t('ts_sprint');
  if(s.k==='weak')return t('weakgo');
  if(s.k==='mic')return t('ts_mic');
  if(s.k==='talk')return t('ts_talk');
  if(s.k==='stories')return t('ts_stories');
  if(s.k==='topic')return t('ts_topic').replace('{n}',window.FoxMentor?FoxMentor.topicName(s.a):s.a);
  if(s.k==='train')return t('ts_train').replace('{n}',t('tr_'+s.a));
  if(s.k==='dialog'){var d=(typeof DLG!=='undefined'?DLG:[]).filter(function(x){return x.id===s.a})[0];return t('ts_dialog').replace('{n}',d?dlgName(d):s.a)}
  if(s.k==='mat')return t('ts_mat').replace('{n}',t(s.a==='gd'?'gdtab':s.a==='mem'?'memtab':s.a));
  if(s.k==='mentor')return t('ts_mentor').replace('{n}',t('tm_'+s.a));
  return s.k;
 }
 function overdueNow(){
  var c=cfg(),t=today(),od=c.overdue||0;
  (c.week&&c.week.days||[]).forEach(function(x){if(!x.rest&&x.d<t)od+=Math.max(0,x.steps.length-doneOf(x.d).length)});
  return od;
 }
 /* Текст для напоминаний (notify.js и pwa.js): дедлайн близко — «осталось N дней», просрочен — мягко. */
 function reminderText(){
  if(!active())return '';
  var dl=daysLeft(),out='';
  if(dl!=null){
   if(dl<0)out=t('tsoft');
   else if(dl===0)out=t('tleft0');
   else if(dl===1)out=t('tleft1');
   else if(dl<=7)out=t('tleft').replace('{n}',dl);
  }
  var day=(cfg().week&&cfg().week.days||[]).filter(function(x){return x.d===today()})[0];
  if(day&&!day.rest){var left=day.steps.length-doneOf(today()).length;if(left>0)out+=(out?' · ':'')+t('tsteps_left').replace('{n}',left)}
  return out;
 }
 function goalName(g){return t('tg'+(GOALS.indexOf(g)+1))}
 /* Недельный отчёт для профиля: дни занятий, шаги, ошибки (последние ответы), лучший день. */
 function weekReport(){
  if(!active())return '';
  var c=cfg(),days=(c.week&&c.week.days)||[],study=0,steps=0,best=null,bestN=-1;
  days.forEach(function(x){
   if(x.rest)return;
   study++;
   var dn=doneOf(x.d).length;steps+=dn;
   if(dn>bestN){bestN=dn;best=x.d}
  });
  var err=Math.round(errRate()*100),bestLabel=best&&bestN>0?String(pYmd(best).getDate()):'—';
  function cell(n,l){return '<div class="glass stat"><b>'+n+'</b><div class="mut">'+l+'</div></div>'}
  return '<div class="glass card2" id="tweekrep"><div class="row sp"><b>'+t('tweekrep')+'</b><span class="mut">'+t('tweek')+'</span></div>'
   +'<div class="grid stats">'+cell(study,t('twdays'))+cell(steps,t('twsteps'))+cell(err+'%',t('twerr'))+cell(bestLabel,t('twbest'))+'</div></div>';
 }
 function paint(){
  var c=cfg(),box=el('tcb');if(!box)return;
  var dl=daysLeft(),t0=today(),m=mode();
  var head='<div class="glass card2"><div class="row sp"><b>'+esc(c.lvl||'')+' · '+esc(goalName(c.goal))+'</b><span class="mut">'+c.pace+' '+t('tmin')+'</span></div>'
   +'<div class="mut">'+t('tdeadline')+': '+esc(c.deadline||'')+(dl!=null?' · '+(dl<0?t('tsoft'):dl===0?t('tleft0'):dl===1?t('tleft1'):t('tleft').replace('{n}',dl)):'')+'</div>'
   +(m==='rep'?'<div class="note">'+t('tcorr_rep')+'</div>':m==='new'?'<div class="note">'+t('tcorr_new')+'</div>':'')+'</div>';
  var week='<div class="tweek">'+(c.week.days||[]).map(function(x){
   var dn=doneOf(x.d).length,cls=x.d===viewDay?' sel':'',past=x.d<t0;
   var inner=x.rest?'—':dn+'/'+x.steps.length;
   return '<button class="tday'+cls+(x.rest?' rest':'')+(past&&!x.rest&&dn<x.steps.length?' late':'')+'" data-td="'+x.d+'" type="button" aria-pressed="'+(x.d===viewDay)+'"><span>'+pYmd(x.d).getDate()+'</span><b>'+inner+'</b></button>';
  }).join('')+'</div>';
  var day=(c.week.days||[]).filter(function(x){return x.d===viewDay})[0]||{rest:1,steps:[]};
  var steps='',todayExtra='',contIdx=-1;
  if(day.rest)steps='<p class="mut">'+t('trest')+'</p>';
  else{
   var dn=doneOf(viewDay),isToday=viewDay===t0,total=day.steps.length,ndone=dn.length;
   var nu=-1;for(var q=0;q<total;q++){if(dn.indexOf(q)<0){nu=q;break}}
   steps='<ul class="plsteps tsteps">'+day.steps.map(function(s,i){
    var done=dn.indexOf(i)>=0;
    var label=(done?'✓ ':'○ ')+esc(stepLabel(s));
    var cls='plst'+(done?' done':'')+(isToday&&i===nu?' next':'');
    return '<li class="'+cls+'">'+(isToday&&!done?'<button class="tgo" data-ti="'+i+'" type="button">'+label+' ›</button>':label)+'</li>';
   }).join('')+'</ul>';
   if(isToday){
    contIdx=nu;
    var pct=total?Math.round(ndone/total*100):0;
    var fb=(c.fb&&c.fb.d===viewDay&&Date.now()-c.fb.at<600000&&dn.indexOf(c.fb.i)>=0&&day.steps[c.fb.i])?'<div class="note tfb" role="status">✓ '+t('tstep_done')+': '+esc(stepLabel(day.steps[c.fb.i]))+'</div>':'';
    todayExtra='<div class="tdayprog"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+ndone+'" aria-label="'+esc(t('tdayprog'))+'"><i style="width:'+pct+'%"></i></div><div class="mut">'+ndone+' / '+total+'</div></div>'
     +fb
     +(nu>=0?'<button class="btn big" id="tcont" type="button">'+t('tcontinue')+' ›</button>':'<div class="note">'+t('ttoday_done')+'</div>');
   }
  }
  var st=(window.FoxRetention)?FoxRetention.streak():0;
  var prog='<div class="glass card2"><div class="grid stats">'
   +'<div class="glass stat"><b>'+st+'</b><div class="mut">'+t('tstreak')+'</div></div>'
   +'<div class="glass stat"><b>'+(c.totalDone||0)+'</b><div class="mut">'+t('ttotal')+'</div></div>'
   +'<div class="glass stat"><b>'+overdueNow()+'</b><div class="mut">'+t('toverdue')+'</div></div>'
   +'</div></div>';
  box.innerHTML=head+'<h3 class="vah">'+t('tweek')+'</h3>'+week+'<h3 class="vah">'+(viewDay===t0?t('ttoday'):esc(viewDay))+'</h3>'+steps+todayExtra+prog
   +'<div class="row" style="gap:8px;margin-top:12px"><button class="btn g" id="tedit" type="button" style="flex:1">'+t('tedit')+'</button><button class="btn g" id="treset" type="button">'+t('treset')+'</button></div>';
  box.querySelectorAll('[data-td]').forEach(function(b){b.onclick=function(){viewDay=b.getAttribute('data-td');paint()}});
  box.querySelectorAll('[data-ti]').forEach(function(b){b.onclick=function(){launch(+b.getAttribute('data-ti'))}});
  var cont=el('tcont');if(cont)cont.onclick=function(){if(contIdx>=0)launch(contIdx)};
  el('tedit').onclick=setup;
  el('treset').onclick=function(){S.teacher=null;save();close();if(window.FoxScreens)FoxScreens.render()};
 }
 function build(){
  var d=document.createElement('div');
  d.className='ov';d.id='tc';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="row sp"><button class="btn g" id="tcx" type="button" aria-label="'+t('close')+'">&#10005;</button><b>'+t('teacherh')+'</b><button class="btn g" id="tcset" type="button" aria-label="'+t('tsetup')+'">&#9881;</button></div><div id="tcb"></div>';
  document.body.appendChild(d);
  el('tcx').onclick=close;
  el('tcset').onclick=setup;
  return d;
 }
 function open(){
  if(!active())return setup();
  var e=el('tc')||build();
  ensureWeek();adapt();tick();
  viewDay=today();paint();
  e.classList.add('on');
 }
 function close(){var e=el('tc');if(e)e.classList.remove('on')}
 /* Настройка программы: уровень, цель, дедлайн, темп, дни, время. Дни/время уходят в существующие напоминания. */
 function setup(){
  var c=cfg(),m=el('md'),box=el('mb');if(!m||!box)return;
  var lvl=c.lvl||LVL[0],goal=c.goal||'talk',pace=c.pace||10,days=(c.days&&c.days.length?c.days:[1,2,3,4,5]).slice(),time=c.time||S.remindAt||'19:00';
  var dl=c.deadline||ymd(new Date(Date.now()+30*DAY));
  function renderForm(){
   box.innerHTML='<h2>'+t('tsetup')+'</h2>'
    +'<p class="mut">'+t('tlvl')+'</p><div class="pills">'+LVL.map(function(l){return '<button class="pill'+(lvl===l?' sel':'')+'" data-tl="'+l+'" type="button">'+l+'</button>'}).join('')+'</div>'
    +'<p class="mut">'+t('tgoal')+'</p><div class="pills">'+GOALS.map(function(g,i){return '<button class="pill'+(goal===g?' sel':'')+'" data-tg="'+g+'" type="button">'+t('tg'+(i+1))+'</button>'}).join('')+'</div>'
    +'<p class="mut">'+t('tdeadline')+'</p><input type="date" id="tdl" value="'+esc(dl)+'" min="'+today()+'">'
    +'<p class="mut">'+t('tpace')+'</p><div class="pills">'+[5,10,15].map(function(p){return '<button class="pill'+(pace===p?' sel':'')+'" data-tp="'+p+'" type="button">'+p+' '+t('tmin')+'</button>'}).join('')+'</div>'
    +'<p class="mut">'+t('tdays')+'</p><div class="pills">'+[1,2,3,4,5,6,0].map(function(d){return '<button class="pill'+(days.indexOf(d)>=0?' sel':'')+'" data-tw="'+d+'" type="button">'+t('wd'+d)+'</button>'}).join('')+'</div>'
    +'<p class="mut">'+t('ttime')+'</p><input type="time" id="ttm" value="'+esc(time)+'">'
    +'<button class="btn big" id="tsave" type="button" style="margin-top:12px">'+t('tsave')+'</button>'
    +'<button class="btn g" id="tcancel" type="button" style="margin-top:8px;width:100%">'+t('exit')+'</button>';
   box.querySelectorAll('[data-tl]').forEach(function(b){b.onclick=function(){lvl=b.getAttribute('data-tl');renderForm()}});
   box.querySelectorAll('[data-tg]').forEach(function(b){b.onclick=function(){goal=b.getAttribute('data-tg');renderForm()}});
   box.querySelectorAll('[data-tp]').forEach(function(b){b.onclick=function(){pace=+b.getAttribute('data-tp');renderForm()}});
   box.querySelectorAll('[data-tw]').forEach(function(b){b.onclick=function(){var d=+b.getAttribute('data-tw'),i=days.indexOf(d);if(i>=0){if(days.length>1)days.splice(i,1)}else days.push(d);renderForm()}});
   el('tdl').onchange=function(){dl=this.value||dl};
   el('ttm').onchange=function(){time=this.value||time};
   el('tcancel').onclick=function(){m.classList.remove('on');if(active())open()};
   el('tsave').onclick=function(){
    var d=pYmd(dl);if(!d||ymd(d)<today())dl=ymd(new Date(Date.now()+30*DAY));
    S.teacher={on:1,lvl:lvl,goal:goal,deadline:dl,pace:pace,days:days.slice(),time:time,created:Date.now(),done:(S.teacher&&S.teacher.done)||{},totalDone:(S.teacher&&S.teacher.totalDone)||0,overdue:(S.teacher&&S.teacher.overdue)||0,week:null,cur:null};
    S.remindAt=time;S.remindDays=days.slice();S.ntfDay='';save();
    genWeek();save();
    if(window.FoxPWA&&FoxPWA.schedule)FoxPWA.schedule();
    m.classList.remove('on');
    open();
   };
  }
  renderForm();
  m.classList.add('on');
  m.onclick=function(e){if(e.target===m){m.classList.remove('on');if(active())open()}};
 }
 function init(){if(timer)return;timer=setInterval(tick,10000)}
 return{init:init,open:open,close:close,setup:setup,active:active,mode:mode,reminderText:reminderText,daysLeft:daysLeft,tick:tick,launch:launch,genWeek:genWeek,ensureWeek:ensureWeek,overdueNow:overdueNow,stepLabel:stepLabel,nextUndone:nextUndone,weekReport:weekReport};
})();
window.FoxTeacher=FoxTeacher;
