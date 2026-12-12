/* FoxSpeak — phrases.js: сборка базы + банк слов + проверка + уровни. */
'use strict';
var PHRASES=[].concat(
 typeof PH_BE!=='undefined'?PH_BE:[],
 typeof PH_LIFE!=='undefined'?PH_LIFE:[],
 typeof PH_WORK!=='undefined'?PH_WORK:[],
 typeof PH_PRESENT!=='undefined'?PH_PRESENT:[],
 typeof PH_MODAL!=='undefined'?PH_MODAL:[],
 typeof PH_PAST!=='undefined'?PH_PAST:[],
 typeof PH_FUTURE!=='undefined'?PH_FUTURE:[],
 typeof PH_OTHER!=='undefined'?PH_OTHER:[],
 typeof PH_EXTRA!=='undefined'?PH_EXTRA:[],
 typeof PH_B1!=='undefined'?PH_B1:[],
 typeof PH_B2!=='undefined'?PH_B2:[],
 typeof PH_TABLE!=='undefined'?PH_TABLE:[],
 typeof PH_OLD!=='undefined'?PH_OLD:[],
 typeof PH_GR_BE!=='undefined'?PH_GR_BE:[],
 typeof PH_GR_PRESENT!=='undefined'?PH_GR_PRESENT:[],
 typeof PH_GR_NEGATION!=='undefined'?PH_GR_NEGATION:[],
 typeof PH_GR_MODAL!=='undefined'?PH_GR_MODAL:[],
 typeof PH_GR_PAST!=='undefined'?PH_GR_PAST:[],
 typeof PH_GR_FUTURE!=='undefined'?PH_GR_FUTURE:[],
 typeof PH_GR_PERFECT!=='undefined'?PH_GR_PERFECT:[],
 typeof PH_GR_PASSIVE!=='undefined'?PH_GR_PASSIVE:[],
 typeof PH_GR_CONDITIONAL!=='undefined'?PH_GR_CONDITIONAL:[],
 typeof PH_GR_REPORTED!=='undefined'?PH_GR_REPORTED:[],
 typeof PH_GR_GERUND!=='undefined'?PH_GR_GERUND:[],
 typeof PH_GR_PHRASAL!=='undefined'?PH_GR_PHRASAL:[],
 typeof PH_MIG_ARRIVAL!=='undefined'?PH_MIG_ARRIVAL:[],
 typeof PH_MIG_TRANSPORT!=='undefined'?PH_MIG_TRANSPORT:[],
 typeof PH_MIG_HOUSING!=='undefined'?PH_MIG_HOUSING:[],
 typeof PH_MIG_SHOPPING!=='undefined'?PH_MIG_SHOPPING:[],
 typeof PH_MIG_WORK!=='undefined'?PH_MIG_WORK:[],
 typeof PH_MIG_HEALTH!=='undefined'?PH_MIG_HEALTH:[],
 typeof PH_MIG_ADMIN!=='undefined'?PH_MIG_ADMIN:[],
 typeof PH_MIG_EVERYDAY!=='undefined'?PH_MIG_EVERYDAY:[],
 typeof PH_RESTAURANT!=='undefined'?PH_RESTAURANT:[],
 typeof PH_EMERGENCY!=='undefined'?PH_EMERGENCY:[],
 typeof PH_TRANSPORT!=='undefined'?PH_TRANSPORT:[],
 typeof PH_INTERVIEW!=='undefined'?PH_INTERVIEW:[],
 typeof PH_SHOPPING!=='undefined'?PH_SHOPPING:[],
 typeof PH_TECH!=='undefined'?PH_TECH:[],
 typeof PH_BANK!=='undefined'?PH_BANK:[],
 typeof PH_EVERYDAY!=='undefined'?PH_EVERYDAY:[],
 typeof PH_HOUSING!=='undefined'?PH_HOUSING:[],
 typeof PH_PACK1!=='undefined'?PH_PACK1:[],
 typeof PH_PACK2!=='undefined'?PH_PACK2:[]
);
(function(){
 var seen={},out=[];
 for(var i=0;i<PHRASES.length;i++){
  var id=PHRASES[i].id;
  if(seen[id])continue;
  seen[id]=1;out.push(PHRASES[i]);
 }
 PHRASES=out;
})();
window.PHRASES=PHRASES;
var LVL=['Pre-A1','A1','A2','B1','B2'];
var LVLT={
'Pre-A1':'Самые простые фразы: привет, спасибо, как дела.',
'A1':'Базовые бытовые фразы: кто ты, где живёшь, что хочешь.',
'A2':'Уверенный бытовой уровень: магазин, транспорт, работа, здоровье.',
'B1':'Сложные конструкции: условия, предпочтения, причины.',
'B2':'Свободная речь: оттенки смысла и длинные фразы.'
};
function P(p){
 if(!p)return '';
 if(S.myTr){
  var key=p.id+'|'+S.lang;
  if(S.myTr[key])return S.myTr[key];
 }
 var v=p[S.lang];
 return v||p.ru||p.e.join(' ');
}
/* B24: пользователь может предложить свой перевод на месте. Хранится локально в S.myTr[id|lang]. */
window.FoxMyTr={
 set:function(id,lang,txt){
  S.myTr=S.myTr||{};
  if(txt){S.myTr[id+'|'+lang]=txt}
  else{delete S.myTr[id+'|'+lang]}
  if(typeof save==='function')save();
 },
 get:function(id,lang){return (S.myTr||{})[id+'|'+lang]||null},
 count:function(){return Object.keys(S.myTr||{}).length}
};
function EM(p){return window.FoxIcons?FoxIcons.emoji(p&&p.em):(p&&p.em?p.em:'💬')}
function shuffle(a){
 var r=a.slice();
 for(var i=r.length-1;i>0;i--){
  var j=Math.floor(Math.random()*(i+1));
  var t=r[i];r[i]=r[j];r[j]=t;
 }
 return r;
}
function extraCount(){
 var d=S.diff||'auto';
 if(d==='low')return 2;
 if(d==='mid')return 3;
 if(d==='high')return 5;
 var h=S.hist||[];
 if(!h.length)return 3;
 var ok=0;
 for(var i=0;i<h.length;i++){ok+=h[i]}
 var rate=ok/h.length;
 if(rate>=0.8)return 5;
 if(rate>=0.5)return 3;
 return 2;
}
/* B84: число лишних слов по уровню фразы; несуществующие формы не показываем. */
const FAKE=['letted','mays','sended','shoulds','cannots','cans','musts','buyed','costed','forgeted','goed','hurted','importanter','losed','more bad','more big','more good','more tall','problemed','probleming','taked','writed'];
const BYLVL={'Pre-A1':2,'A0':2,'A1':3,'A2':4,'B1':5,'B2':5};
function real(w){return FAKE.indexOf(String(w).toLowerCase())<0}
function bankFor(p){
 var n=(!S.diff||S.diff==='auto')?(BYLVL[p.lvl]||3):extraCount();
 var add=shuffle((p.d||[]).filter(real)).slice(0,n);
 var pool=[];
 for(var i=0;i<PHRASES.length;i++){
  var q=PHRASES[i];
  if(q.id===p.id)continue;
  for(var j=0;j<q.d.length;j++){pool.push(q.d[j])}
 }
 pool=shuffle(pool);
 for(var k=0;k<pool.length&&add.length<n;k++){
  var w=pool[k];
  if(real(w)&&p.e.indexOf(w)<0&&add.indexOf(w)<0)add.push(w);
 }
 return shuffle(p.e.concat(add));
}
function norm(w){return String(w).toLowerCase().replace(/[^a-z0-9']/g,'')}
function isCorrect(p,picked){
 if(!p||!picked||picked.length!==p.e.length)return false;
 for(var i=0;i<p.e.length;i++){
  if(norm(picked[i])!==norm(p.e[i]))return false;
 }
 return true;
}
function topics(){
 var m={};
 for(var i=0;i<PHRASES.length;i++){
  var t=PHRASES[i].topic||'other';
  m[t]=(m[t]||0)+1;
 }
 return Object.keys(m).sort().map(function(k){return{key:k,n:m[k]}});
}
function byTopic(t){
 var r=[];
 for(var i=0;i<PHRASES.length;i++){if((PHRASES[i].topic||'other')===t)r.push(i)}
 return r;
}
function idxOf(id){
 for(var i=0;i<PHRASES.length;i++){if(PHRASES[i].id===id)return i}
 return -1;
}
