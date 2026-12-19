/* FoxSpeak 2.0 — state.js: память и прогресс. IndexedDB foxspeak, ключ S. */
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const GOAL=60;
/* S04: единственная esc() на всё приложение: пять замен, безопасна и для атрибутов в любых кавычках. */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
let S={lang:'ru',acc:'en-US',rate:1,pitch:1,vol:1,learned:{},cyc:{},weak:{},base:{},mwdir:'en',today:0,day:'',days:{},words:0,secs:0,seen:0,lofi:false,amode:'w',sr:{},timer:12,diff:'auto',tele:[],hist:[],sw:0,curLvl:'Pre-A1'};
const DB={db:null,
 open(){return new Promise(r=>{try{const q=indexedDB.open('foxspeak',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{this.db=q.result;r()};q.onerror=()=>r()}catch(e){r()}})},
 get(k){return new Promise(r=>{try{const q=this.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch(e){r()}})},
 set(k,v){try{this.db.transaction('kv','readwrite').objectStore('kv').put(v,k)}catch(e){}}};
const save=()=>DB.set('S',S);
/* B07: local date, not UTC. */
/* День с ответом засчитывается в стрик, даже если занятие не доведено до конца. */
function touchDay(){if(typeof S!=='undefined'){S.active=S.active||{};S.active[today()]=1}}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function hist(v){S.hist=(S.hist||[]).concat(v?1:0).slice(-10)}
const FoxState={
 async init(){
  await DB.open();
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  const s=await DB.get('S');
  if(s)Object.assign(S,s);
  else{const n=(navigator.language||'ru').slice(0,2);S.lang=(typeof LN!=='undefined'&&LN[n])?n:'ru'}
  if(S.day!==today()){S.day=today();S.today=0}
  save();
 }
};
window.FoxState=FoxState;

/* Напоминания: дни недели (пусто = каждый день). */
function remindDayOk(){var d=S.remindDays;return !d||!d.length||d.indexOf(new Date().getDay())>=0}
