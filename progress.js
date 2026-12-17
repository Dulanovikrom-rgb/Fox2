/* FoxSpeak 2.0 — progress.js: интервалы повторения + dueWords. */
'use strict';
const FoxProgress=(()=>{
 const GAP=[0,6e5,864e5,2592e5,6048e5],MAXS=4;
 const now=()=>Date.now();
 const ks=o=>Object.keys(o).map(Number);
 const get=i=>S.sr[i]||{s:0,d:0,e:2.5};
 /* Слабые места: S.weak[i] = сколько раз подряд уже ответили верно после ошибки. */
 const NEED=3,HOLD=3;
 const weakList=()=>ks(S.weak||{}).filter(i=>PHRASES[i]);
 function ivl(e,s){
  var base=GAP[Math.min(s,MAXS)];
  if(s>=2)base=Math.round(base*((e.e==null?2.5:e.e)/2.5));
  return Math.min(base,60*864e5);
 }
 /* B12: rebind stored progress by phrase id, not raw array position. Old data kept in S.bak12. */
 function rebind(){
  if(typeof PHRASES==='undefined'||!PHRASES.length)return;
  var cur=PHRASES.map(function(p){return p.id});
  var old=S.pids;
  if(old&&old.length){
   var pos={};
   cur.forEach(function(id,i){if(id!=null&&pos[id]===undefined)pos[id]=i});
   var shift=false;
   for(var i=0;i<old.length;i++){
    if(old[i]!=null&&pos[old[i]]!==undefined&&pos[old[i]]!==i){shift=true;break}
   }
   if(shift){
    S.bak12={learned:S.learned,cyc:S.cyc,sr:S.sr,weak:S.weak,base:S.base,pids:old};
    ['learned','cyc','sr','weak','base'].forEach(function(fld){
     var src=S[fld]||{},dst={};
     Object.keys(src).forEach(function(k){
      var id=old[+k],t=(id!=null&&pos[id]!==undefined)?pos[id]:+k;
      dst[t]=src[k];
     });
     S[fld]=dst;
    });
   }
  }
  S.pids=cur;save();
 }
 function init(){S.sr=S.sr||{};S.weak=S.weak||{};S.base=S.base||{};rebind();ks(S.learned).forEach(k=>{if(!S.sr[k])S.sr[k]={s:1,d:now()+GAP[1]}})}
 /* B14/B39: выучено = первый верный ответ (или старая отметка learned). */
 const isDone=i=>!!(S.learned[i]||(S.sr[i]&&S.sr[i].s>=1));
 function doneCount(){var n=0;for(var i=0;i<PHRASES.length;i++){if(isDone(i))n++}return n}
 function lvlDone(l){
  var total=0,done=0;
  for(var i=0;i<PHRASES.length;i++){
   if(PHRASES[i].lvl!==l||PHRASES[i].dlg)continue;
   total++;
   if(isDone(i))done++;
  }
  return {total:total,done:done};
 }
 function curLvl(){
  if(!S.curLvl||LVL.indexOf(S.curLvl)<0)S.curLvl=LVL[0];
  for(;;){
   var idx=LVL.indexOf(S.curLvl),d=lvlDone(S.curLvl);
   if(d.total&&d.done/d.total>=0.75&&idx<LVL.length-1){S.curLvl=LVL[idx+1];continue;}
   break;
  }
  return S.curLvl;
 }
 function levelInfo(){var l=curLvl(),d=lvlDone(l);return {lvl:l,done:d.done,total:d.total};}
 /* Интересы: группы тем (S.interests — до 8 ключей); S.freeOrder — темы без привязки к уровню. */
 const IMAP={i1:['home','daily','routine','food','cafe','housing','everyday','family','extra','gerund','phrasal-verb','present-simple'],i2:['work','interview','tech','bank','study','passive','reported-speech','present-perfect','perfect','science'],i3:['transport','travel','directions','navigation','place'],i4:['shopping','restaurant','needs','compare'],i5:['people','greeting','feelings','questions','basics','to-be','dialog','negation','modal'],i6:['health','care','help','emergency','support'],i7:['migrant-arrival','admin','housing','bank','rules'],i8:['time','weather','now','plans','past','hobby','sport','future','past','past-simple','past-continuous','conditional','conditions']};
 function interestSet(){var s={},a=S.interests||[];a.forEach(k=>(IMAP[k]||[]).forEach(x=>{s[x]=1}));return a.length?s:null}
 function newQueue(last){
  var l=curLvl(),nw=[],i,ints=interestSet();
  if(S.freeOrder){
   var all=[];
   for(i=0;i<PHRASES.length;i++){if(i===last||(i in S.sr)||S.learned[i]||PHRASES[i].dlg)continue;if(!ints||ints[PHRASES[i].topic])all.push(i)}
   all.sort(function(a,b){return LVL.indexOf(PHRASES[a].lvl)-LVL.indexOf(PHRASES[b].lvl)||PHRASES[a].id-PHRASES[b].id});
   if(all.length)return all;
  }
  for(i=0;i<PHRASES.length;i++){
   if(i===last||(i in S.sr)||S.learned[i]||PHRASES[i].dlg)continue;
   if(PHRASES[i].lvl===l)nw.push(i);
  }
  nw.sort(function(a,b){return PHRASES[a].id-PHRASES[b].id});
  if(ints){var nf=nw.filter(function(i){return ints[PHRASES[i].topic]});if(nf.length)nw=nf}
  if(nw.length)return nw;
  var idx=LVL.indexOf(l);
  /* B67: уровень - подсказка, не замок. Обходим все уровни по близости, а не только вверх. */
  var order=[];
  for(var d=1;d<LVL.length;d++){
   if(idx+d<LVL.length)order.push(idx+d);
   if(idx-d>=0)order.push(idx-d);
  }
  for(var oi=0;oi<order.length;oi++){
   var k=order[oi],q=[];
   for(i=0;i<PHRASES.length;i++){
    if(i===last||(i in S.sr)||S.learned[i]||PHRASES[i].dlg)continue;
    if(PHRASES[i].lvl===LVL[k])q.push(i);
   }
   if(q.length){q.sort(function(a,b){return PHRASES[a].id-PHRASES[b].id});S.curLvl=LVL[k];return q;}
  }
  return [];
 }
 /* B88: очередь последних 4 показанных фраз; повтор и due допускаются только вне неё.
    Если допустимых повторов нет — берём новую фразу, а не форсируем повтор. */
 var recent=[];
 function shown(r){recent.push(r.i);if(recent.length>4)recent.shift();return r}
 function pick(last,dueOnly){
  const n=now(),blocked=i=>i===last||recent.indexOf(i)>=0;
  /* Слабые идут первыми (но не раньше 4-й после показа). Пока их HOLD и больше - новых фраз нет. */
  const wk=weakList();
  const wfree=wk.filter(i=>!blocked(i));
  if(wfree.length)return shown({i:wfree[0],k:'weak'});
  if(!dueOnly&&wk.length>=HOLD){
   const old=wk.filter(i=>i!==last).sort((a,b)=>recent.indexOf(a)-recent.indexOf(b));
   if(old.length)return shown({i:old[0],k:'weak'});
  }
  const cy=ks(S.cyc).filter(i=>!blocked(i));
  if(cy.length)return shown({i:cy[Math.random()*cy.length|0],k:'rep'});
  const dueAll=ks(S.sr).filter(i=>i!==last&&!(i in S.cyc)&&!(S.base&&S.base[i])&&S.sr[i].d<=n&&PHRASES[i]).sort((a,b)=>S.sr[a].d-S.sr[b].d);
  const du=dueAll.filter(i=>recent.indexOf(i)<0);
  if(du.length)return shown({i:du[0],k:'due'});
  if(dueOnly)return null;
  const nw=newQueue(last);
  if(nw.length)return shown({i:nw[0],k:'new'});
  /* новых нет: чтобы спринт не остановился, разрешаем повтор из очереди (кроме только что показанной) */
  const cy2=ks(S.cyc).filter(i=>i!==last);
  if(cy2.length)return shown({i:cy2[Math.random()*cy2.length|0],k:'rep'});
  if(dueAll.length)return shown({i:dueAll[0],k:'due'});
  return null;
 }
 function stat(i,right,isNew){if(typeof touchDay==='function')touchDay();if(window.FoxStats&&PHRASES[i])FoxStats.add(PHRASES[i].lvl,right,isNew)}
 function ok(i,k,h){
  const n=now(),e=get(i);
  stat(i,!h,k==='new'&&!h&&!S.learned[i]);
  if(e.e==null)e.e=2.5;
  if(S.weak[i]!=null){
   /* ответ с подсказкой или после ошибки серию не двигает */
   if(!h){S.learned[i]=1;S.weak[i]++}
   if(S.weak[i]<NEED){e.s=Math.max(e.s,h?0:1);e.d=n;S.sr[i]=e;return}
   delete S.weak[i];delete S.cyc[i];e.s=Math.max(e.s,1);e.iv=ivl(e,e.s);e.d=n+e.iv;S.sr[i]=e;return
  }
  if(h){e.e=Math.max(1.3,e.e-0.15);e.d=n+ivl(e,Math.max(e.s,1));S.sr[i]=e;return}
  if(k==='rep'){delete S.cyc[i];e.d=n+ivl(e,Math.max(e.s,1));S.sr[i]=e;return}
  S.learned[i]=1;/* B39: выучено = верный ответ без подсказки, удержание ведёт SR */
  e.e=Math.min(3,e.e+0.1);
  e.s=Math.min(MAXS,e.s+1);
  e.iv=ivl(e,e.s);
  e.d=n+e.iv;delete S.cyc[i];S.sr[i]=e;
 }
 function bad(i){stat(i,false);const e=get(i);if(e.e==null)e.e=2.5;e.e=Math.max(1.3,e.e-0.2);e.s=Math.max(0,e.s-1);e.d=now();S.sr[i]=e;S.weak[i]=0;if(S.base)delete S.base[i];if(!(i in S.cyc))S.cyc[i]=0}
 /* Ошибка в тренажёре: фраза уходит в очередь повторения. */
 function miss(p){var i=PHRASES.indexOf(p);if(i>=0){bad(i);save()}}
 /* Верный ответ в тренажёре двигает только слабую фразу. */
 function good(p){var i=PHRASES.indexOf(p);if(i<0)return;if(S.weak[i]!=null){ok(i,'weak');save()}else{stat(i,true);save()}}

 /* Реплики диалогов и «Найди пару» и др.: поиск фразы по английскому тексту. */
 var tmap=null,tlen=-1;
 const tnorm=s=>String(s).toLowerCase().replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim();
 function textIdx(text){
  if(typeof PHRASES==='undefined')return -1;
  if(!tmap||tlen!==PHRASES.length){tmap={};tlen=PHRASES.length;for(var i=0;i<PHRASES.length;i++){var k=tnorm(PHRASES[i].e.join(' '));if(!(k in tmap))tmap[k]=i}}
  var j=tmap[tnorm(text)];return j==null?-1:j;
 }
 function goodText(text){var i=textIdx(text);if(i<0)return false;good(PHRASES[i]);return true}
 function missText(text){var i=textIdx(text);if(i<0)return false;miss(PHRASES[i]);return true}
 /* «Мои слова»: фразы из S.sr / S.cyc / S.learned по трём группам. */
 function groups(){
  var out={learn:[],done:[],base:[]},seen={};
  [S.weak,S.cyc,S.sr,S.learned,S.base].forEach(function(o){
   ks(o||{}).forEach(function(i){
    if(seen[i]||!PHRASES[i])return;seen[i]=1;
    if(S.base&&S.base[i])out.base.push(i);
    else if(i in S.cyc||(S.weak&&S.weak[i]!=null)||!isDone(i))out.learn.push(i);
    else out.done.push(i);
   });
  });
  return out;
 }
 function move(i,to){
  if(!PHRASES[i])return;
  if(to==='rep'){bad(i)}
  else{
   delete S.cyc[i];delete S.weak[i];delete S.base[i];
   if(to==='del'){delete S.sr[i];delete S.learned[i]}
   else{
    var e=get(i);if(e.e==null)e.e=2.5;
    e.s=Math.max(e.s,1);e.iv=ivl(e,e.s);e.d=now()+e.iv;S.sr[i]=e;S.learned[i]=1;
    if(to==='base')S.base[i]=1;
   }
  }
  save();
 }
 function dueWords(){
  if(typeof PHRASES==='undefined')return 0;
  const n=now(),ids=new Set(ks(S.sr||{}).filter(i=>S.sr[i].d<=n&&PHRASES[i]&&!(S.base&&S.base[i])));
  ks(S.cyc||{}).forEach(i=>{if(PHRASES[i])ids.add(i)});
  let w=0;ids.forEach(i=>w+=PHRASES[i].e.length);return w;
 }
 return{textIdx:textIdx,goodText:goodText,missText:missText,GAP:GAP,init:init,pick:pick,ok:ok,bad:bad,miss:miss,good:good,groups:groups,IMAP:IMAP,move:move,weakList:weakList,NEED:NEED,dueWords:dueWords,levelInfo:levelInfo,curLvl:curLvl,doneCount:doneCount};
})();
window.FoxProgress=FoxProgress;
