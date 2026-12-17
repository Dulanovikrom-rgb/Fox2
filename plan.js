/* FoxSpeak — plan.js: план на 5–10 минут в день на главной. Только локально. */
'use strict';
const FoxPlan=(()=>{
 const day=()=>(typeof today==='function'?today():new Date().toISOString().slice(0,10));
 function rec(){
  S.plan=S.plan||{};
  var d=day();
  if(S.plan.d!==d){S.plan.d=d;S.plan.sec=0;S.plan.talk=0}
  return S.plan;
 }
 function goal(){return S.planMin===10?10:5}
 function setGoal(n){S.planMin=n===10?10:5;save()}
 /* sec — секунды занятий; вызывается спринтом и при завершении тренажёров, диалогов, разговора. */
 function add(sec){var r=rec();r.sec=(r.sec||0)+Math.max(0,sec|0);save()}
 function talk(sec){var r=rec();r.talk=1;add(sec||90)}
 function minutes(){return Math.floor((rec().sec||0)/60)}
 function reached(){return minutes()>=goal()}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function steps(){
  var r=rec(),weak=window.FoxProgress?FoxProgress.weakList().length:0,due=window.FoxProgress?FoxProgress.dueWords():0;
  var list=[
   {k:'sprint',t:t('plstep2'),done:(r.sec||0)>=120},
   {k:'talk',t:t('plstep3'),done:!!r.talk}
  ];
  if(weak||due)list.unshift({k:'weak',t:t('plstep1'),done:false});
  return list;
 }
 function html(){
  var m=minutes(),g=goal(),pct=Math.min(100,Math.round(m/g*100));
  return '<div class="glass plan" id="plan"><div class="row sp"><b>'+esc(t('planh'))+'</b>'
   +'<span class="pills"><button class="pill'+(g===5?' sel':'')+'" data-pg="5" type="button">'+esc(t('plan5'))+'</button><button class="pill'+(g===10?' sel':'')+'" data-pg="10" type="button">'+esc(t('plan10'))+'</button></span></div>'
   +'<div class="plbar" role="progressbar" aria-label="'+esc(t('planh'))+'" aria-valuemin="0" aria-valuemax="'+g+'" aria-valuenow="'+Math.min(m,g)+'"><i style="width:'+pct+'%"></i></div>'
   +'<div class="mut">'+(reached()?esc(t('plandone')):Math.min(m,g)+' / '+g+' '+esc(t('planmin')))+'</div>'
   +'<ul class="plsteps">'+steps().map(function(s){return '<li class="plst'+(s.done?' done':'')+'" data-ps="'+s.k+'">'+(s.k==='weak'?'<button class="plrep" id="plrep" type="button">○ '+esc(s.t)+' ›</button>':(s.done?'✓ ':'○ ')+esc(s.t))+'</li>'}).join('')+'</ul></div>';
 }
 function bind(){
  var rp=document.getElementById('plrep');if(rp)rp.onclick=function(){if(window.FoxSprint)FoxSprint.open(FoxProgress.weakList().length?'weak':undefined)};
  document.querySelectorAll('#plan [data-pg]').forEach(function(b){b.onclick=function(){setGoal(+b.getAttribute('data-pg'));if(window.FoxScreens)FoxScreens.render()}});
 }
 return{html:html,bind:bind,add:add,talk:talk,minutes:minutes,goal:goal,setGoal:setGoal,reached:reached,steps:steps};
})();
window.FoxPlan=FoxPlan;
