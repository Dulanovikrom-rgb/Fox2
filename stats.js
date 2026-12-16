/* FoxSpeak 2.0 — stats.js: статистика (всего и по уровню) и ранги скорости. Всё локально. */
'use strict';
const FoxStats=(()=>{
 /* Ранги по лучшему темпу (слов в минуту): порог включительно.
  Ориентиры по CEFR: A2 до 70, B1 70–90, B2 90–110, C1 от 110. */
 const RANKS=[['rk1',0],['rk2',30],['rk3',70],['rk4',90],['rk5',110]];
 function add(lvl,right,isNew){
  var s=S.stat=S.stat||{tot:{},lv:{}};
  var l=s.lv[lvl||'?']=s.lv[lvl||'?']||{};
  [s.tot,l].forEach(function(o){
   o.t=(o.t||0)+1;
   if(right)o.r=(o.r||0)+1;else o.w=(o.w||0)+1;
   if(isNew)o.n=(o.n||0)+1;
  });
 }
 function best(){return (window.FoxRecord&&FoxRecord.best)?FoxRecord.best('wpm'):0}
 function rankIdx(w){var r=0;RANKS.forEach(function(x,i){if(w>=x[1])r=i});return r}
 const pct=o=>o&&o.t?Math.round((o.w||0)/o.t*100):0;
 function html(){
  var s=S.stat||{tot:{},lv:{}},tot=s.tot||{},mins=Math.round((S.secs||0)/60);
  var cell=function(n,l){return '<div class="glass stat"><b>'+n+'</b><div class="mut">'+l+'</div></div>'};
  var w=best(),ri=rankIdx(w);
  var lv=Object.keys(s.lv||{}).filter(function(k){return s.lv[k].t});
  var rows=lv.map(function(k){var o=s.lv[k];return '<tr><td><b>'+k+'</b></td><td>'+o.t+'</td><td>'+(o.n||0)+'</td><td>'+pct(o)+'%</td></tr>'}).join('');
  return '<h2>'+t('stath')+'</h2>'
   +'<div class="grid stats">'+cell(tot.t||0,t('statt'))+cell(S.words||0,t('stats'))+cell(tot.n||0,t('statn'))+cell(pct(tot)+'%',t('state'))+cell(mins,t('mins'))+'</div>'
   +(rows?'<table style="margin-top:10px"><tr class="mut"><td>'+t('statl')+'</td><td>'+t('statt')+'</td><td>'+t('statn')+'</td><td>'+t('state')+'</td></tr>'+rows+'</table>':'')
   +'<div class="glass card2" style="margin-top:12px"><div class="row sp"><b>'+t(RANKS[ri][0])+'</b><span class="mut">'+t('recwpm')+': '+w+'</span></div>'
   +'<div class="pills" style="margin-top:8px">'+RANKS.map(function(r,i){return '<span class="pill'+(i===ri?' sel':'')+'" style="opacity:'+(i<=ri?1:.5)+'">'+t(r[0])+' · '+r[1]+'+</span>'}).join('')+'</div></div>';
 }
 return{add:add,html:html,rankIdx:rankIdx,RANKS:RANKS};
})();
window.FoxStats=FoxStats;
