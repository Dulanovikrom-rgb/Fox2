/* FoxSpeak — retention.js: стрики, ачивки, дневная цель. Геймификация удержания. */
'use strict';
const FoxRetention=(()=>{
 function goal(){return S.goal||60}
 function streak(){
  var d=Object.assign({},S.active);Object.keys(S.days||{}).forEach(function(k){if(S.days[k])d[k]=1});
  var n=0,t=new Date();
  if(!d[today()])t.setDate(t.getDate()-1);
  for(var i=0;i<400;i++){
   var k=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
   if(d[k])n++;else break;
   t.setDate(t.getDate()-1);
  }
  return n;
 }
 function best(){
  var s=streak();
  if(s>(S.bestStreak||0)){S.bestStreak=s;save()}
  return S.bestStreak||s;
 }
 function goalPct(){return Math.min(100,Math.round((S.today||0)/goal()*100))}
 function ring(pct,size){
  size=size||44;var r=(size-6)/2,c=2*Math.PI*r;
  return '<svg class="ring" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">'
   +'<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--surface-2)" stroke-width="5"/>'
   +'<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--or)" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-pct/100)).toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/>'
   +'</svg>';
 }
 const ACH=[
  {id:'first',ic:'star',c:s=>(s.words||0)>=1},
  {id:'ten',ic:'paw',c:s=>(s.words||0)>=10},
  {id:'hundred',ic:'trophy',c:s=>(s.words||0)>=100},
  {id:'fivehundred',ic:'trophy',c:s=>(s.words||0)>=500},
  {id:'streak3',ic:'flame',c:()=>streak()>=3},
  {id:'streak7',ic:'flame',c:()=>streak()>=7},
  {id:'streak30',ic:'flame',c:()=>streak()>=30},
  {id:'lvlA1',ic:'book',c:s=>LVL.indexOf(s.curLvl||'Pre-A1')>=1},
  {id:'lvlB1',ic:'book',c:s=>LVL.indexOf(s.curLvl||'Pre-A1')>=3},
  {id:'perfect',ic:'check',c:s=>(s.hist||[]).length>=10&&s.hist.slice(-10).every(v=>v===1)},
  {id:'night',ic:'moon',c:()=>new Date().getHours()>=22&&(S.today||0)>0},
  {id:'early',ic:'sun',c:()=>new Date().getHours()<8&&(S.today||0)>0},
  {id:'trainer',ic:'game',c:s=>(s.trDone||0)>=10},
  {id:'talker',ic:'mic',c:s=>(s.talkDone||0)>=1},
  {id:'collector',ic:'bag',c:s=>Object.values(s.vocab||{}).filter(w=>!w.b).length>=20},
  {id:'goalday',ic:'target',c:s=>(s.today||0)>=goal()}
 ];
 function check(){
  if((S.today||0)>=goal()){var gd=new Date().toDateString();if(S.goalVoice!==gd){S.goalVoice=gd;save();if(window.FoxAudio)FoxAudio.line('ugoal')}}

  S.ach=S.ach||{};
  var got=[];
  for(var i=0;i<ACH.length;i++){
   var a=ACH[i];
   if(S.ach[a.id])continue;
   var ok=false;
   try{ok=a.c(S)}catch(e){}
   if(ok){S.ach[a.id]=Date.now();got.push(a)}
  }
  if(got.length){
   save();
   best();
   if(window.FoxChar&&FoxChar.bubble)FoxChar.bubble(t('newach')+' '+got.map(g=>t('ach_'+g.id)).join(', '),6000);
   if(window.FoxAudio)FoxAudio.confetti();
  }
  return got;
 }
 /* Достижения по уже накопленным данным, без салюта. Зависящие от часа суток здесь не открываем. */
 function sync(){
  S.ach=S.ach||{};var n=0;
  ACH.forEach(function(a){
   if(S.ach[a.id]||a.id==='night'||a.id==='early')return;
   var ok=false;try{ok=a.c(S)}catch(e){}
   if(ok){S.ach[a.id]=Date.now();n++}
  });
  if(n)save();
 }
 function unlocked(){return Object.keys(S.ach||{}).length}
 function grid(){
  S.ach=S.ach||{};
  return '<div class="achgrid">'+ACH.map(function(a){
   var on=!!S.ach[a.id];
   return '<div class="ach glass'+(on?' on':'')+'" title="'+t('ach_'+a.id)+'">'+(window.FoxIcons?FoxIcons.icon(a.ic):'')+'<span>'+t('ach_'+a.id)+'</span></div>';
  }).join('')+'</div>';
 }
 return{goal:goal,streak:streak,best:best,goalPct:goalPct,ring:ring,check:check,sync:sync,unlocked:unlocked,grid:grid,ACH:ACH};
})();
window.FoxRetention=FoxRetention;