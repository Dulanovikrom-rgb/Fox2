/* FoxSpeak — backup.js: экспорт и импорт прогресса (файл JSON). Нужен для переезда PWA -> приложение. */
'use strict';
const FoxBackup=(()=>{
 const MAGIC='foxspeak-progress';
 function pack(){return JSON.stringify({app:MAGIC,v:1,at:new Date().toISOString(),S:S})}
 function exportFile(){
  var blob=new Blob([pack()],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='foxspeak-progress-'+today()+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
  if(window.FoxAudio)FoxAudio.toast(t('exported'));
 }
 /* L05: импорт только по белому списку полей и типов. pro, codes, analytics, proTest, diagOn не импортируются. */
 const SCHEMA={
  str:['lang','acc','mwdir','amode','diff','curLvl','day','ntfDay','remindAt','smode','goalVoice','hiDay'],
  num:['rate','pitch','vol','today','words','secs','seen','timer','sw','trDone','mentorDone','talkDone','feedN','bestStreak','bpm','planMin','lofiTrack','ntfSnooze','adapt','goal'],
  flag:['lofi','freeOrder','notif','ntfWords','trConsent','onb'],
  obj:['learned','cyc','weak','base','days','sr','vocab','myTr','ach','plan','active','stat'],
  arr:['tele','hist','remindDays','interests','mentorLater','pids']
 };
 const BAD={'__proto__':1,'constructor':1,'prototype':1};
 function isObj(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)}
 function clean(v,depth){
  if(depth>8)return null;
  if(Array.isArray(v))return v.slice(0,50000).map(function(x){return clean(x,depth+1)});
  if(isObj(v)){var r={};Object.keys(v).forEach(function(k){if(!BAD[k])r[k]=clean(v[k],depth+1)});return r}
  if(typeof v==='string')return v.slice(0,2000);
  if(typeof v==='number')return isFinite(v)?v:0;
  return typeof v==='boolean'||v===null?v:null;
 }
 function sane(kind,v){
  if(kind==='str')return typeof v==='string';
  if(kind==='num')return typeof v==='number'&&isFinite(v);
  if(kind==='flag')return typeof v==='boolean'||v===0||v===1;
  if(kind==='obj')return isObj(v);
  return Array.isArray(v);
 }
 function pick(src){
  var out={},n=0;
  if(!isObj(src))return{out:out,n:0};
  Object.keys(SCHEMA).forEach(function(kind){SCHEMA[kind].forEach(function(k){
   if(Object.prototype.hasOwnProperty.call(src,k)&&sane(kind,src[k])){out[k]=clean(src[k],0);n++}
  })});
  return{out:out,n:n};
 }
 function apply(text){
  var o;try{o=JSON.parse(text)}catch(e){return false}
  if(!o||o.app!==MAGIC||!isObj(o.S))return false;
  var r=pick(o.S);
  if(!r.n)return false;
  /* Копия текущего прогресса на случай неудачного импорта. */
  S.bakImport={at:Date.now(),S:pick(S).out};
  Object.keys(r.out).forEach(function(k){S[k]=r.out[k]});
  save();return true;
 }
 function importFile(file){
  var r=new FileReader();
  r.onload=function(){
   var ok=apply(String(r.result||''));
   if(window.FoxAudio)FoxAudio.toast(t(ok?'bkok':'bkbad'));
   if(ok)setTimeout(function(){location.reload()},600);
  };
  r.onerror=function(){if(window.FoxAudio)FoxAudio.toast(t('bkbad'))};
  r.readAsText(file);
 }
 return{exportFile:exportFile,importFile:importFile,apply:apply,pack:pack};
})();
window.FoxBackup=FoxBackup;
