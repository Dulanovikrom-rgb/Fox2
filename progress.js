/* FoxSpeak 2.0 — progress.js: интервалы повторения + dueWords. */
'use strict';
const FoxProgress=(()=>{
 const GAP=[0,6e5,864e5,2592e5,6048e5],MAXS=4;
 const now=()=>Date.now();
 const ks=o=>Object.keys(o).map(Number);
 const get=i=>S.sr[i]||{s:0,d:0};
 function init(){S.sr=S.sr||{};ks(S.learned).forEach(k=>{if(!S.sr[k])S.sr[k]={s:1,d:now()+GAP[1]}})}
 function pick(last,dueOnly){
  const n=now(),cy=ks(S.cyc).filter(i=>i!==last);
  if(cy.length)return{i:cy[Math.random()*cy.length|0],k:'rep'};
  const du=ks(S.sr).filter(i=>i!==last&&!(i in S.cyc)&&S.sr[i].d<=n&&PHRASES[i]).sort((a,b)=>S.sr[a].d-S.sr[b].d);
  if(du.length)return{i:du[0],k:'due'};
  if(dueOnly)return null;
  const nw=PHRASES.map((_,i)=>i).filter(i=>i!==last&&!(i in S.sr)&&!S.learned[i]);
  return nw.length?{i:nw[Math.random()*nw.length|0],k:'new'}:null;
 }
 function ok(i,k,h){
  const n=now(),e=get(i);
  if(h){e.d=n+GAP[Math.max(e.s,1)];S.sr[i]=e;return}
  if(k==='rep'){delete S.cyc[i];e.d=n+GAP[Math.max(e.s,1)];S.sr[i]=e;return}
  if(k==='due')S.learned[i]=1;
  e.s=Math.min(MAXS,e.s+1);e.d=n+GAP[e.s];delete S.cyc[i];S.sr[i]=e;
 }
 function bad(i){const e=get(i);e.s=Math.max(0,e.s-1);e.d=now()+GAP[Math.max(e.s,1)];S.sr[i]=e;if(!(i in S.cyc))S.cyc[i]=0}
 function dueWords(){
  if(typeof PHRASES==='undefined')return 0;
  const n=now(),ids=new Set(ks(S.sr||{}).filter(i=>S.sr[i].d<=n&&PHRASES[i]));
  ks(S.cyc||{}).forEach(i=>{if(PHRASES[i])ids.add(i)});
  let w=0;ids.forEach(i=>w+=PHRASES[i].e.length);return w;
 }
 return{GAP:GAP,init:init,pick:pick,ok:ok,bad:bad,dueWords:dueWords};
})();
window.FoxProgress=FoxProgress;
