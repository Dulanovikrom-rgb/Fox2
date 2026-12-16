/* FoxSpeak — record.js: рекорды и приглашение знакомых. Без сервера. */
'use strict';
const FoxRecord=(()=>{
 const KEY='fox_records_v1';
 let R={sprint:0,speech:0,build:0,streak:0,talk:0};

 function load(){
  try{
   var raw=localStorage.getItem(KEY);
   if(raw){var o=JSON.parse(raw);for(var k in R){if(typeof o[k]==='number')R[k]=o[k]}}
  }catch(e){}
 }
 function save(){
  try{localStorage.setItem(KEY,JSON.stringify(R))}catch(e){}
 }
 function el(id){return document.getElementById(id)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

 function submit(kind,value){
  load();
  var v=Math.round(value||0);
  if(v<=0)return false;
  if(!R[kind]||v>R[kind]){R[kind]=v;save();return true}
  return false;
 }
 function best(kind){load();return R[kind]||0}
 function all(){load();return {sprint:R.sprint,speech:R.speech,build:R.build,streak:R.streak,talk:R.talk}}

 /* Лучшая серия дней берётся из того же расчёта, что и стрик на главной. */
 function syncStreak(){
  if(window.FoxRetention)submit('streak',Math.max(FoxRetention.streak(),FoxRetention.best()));
 }

 /* Один заход: speech — речь в микрофон, build — сборка фразы из слов. Короче 30 секунд не считается. */
 const MIN=30000;
 function session(){
  var t0=Date.now(),a={speech:{w:0,ms:0},build:{w:0,ms:0}};
  return{
   add:function(kind,words,ms){if(words>0&&ms>0){a[kind].w+=words;a[kind].ms+=Math.min(ms,120000)}},
   long:function(){return Date.now()-t0>=MIN},
   commit:function(){
    if(!this.long())return;
    Object.keys(a).forEach(function(k){if(a[k].w>=5&&a[k].ms>=3000)submit(k,a[k].w/(a[k].ms/60000))});
   }
  };
 }

 function siteURL(){
  var u=location.origin+location.pathname;
  return u.replace(/index\.html$/,'');
 }

 function shareText(){
  var b=best('sprint');
  if(b>0)return ruN(t('sharetext').replace('{n}',b));
  return t('sharedefault');
 }

 function invite(){
  var url=siteURL(),txt=shareText();
  if(navigator.share){
   navigator.share({title:'FoxSpeak',text:txt,url:url}).catch(function(){});
   return;
  }
  var full=txt+' '+url;
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(full).then(function(){
    if(window.FoxAudio)FoxAudio.toast(t('linkcopied'));
   }).catch(function(){fallback(full)});
   return;
  }
  fallback(full);
 }
 function fallback(full){
  var box=el('mb'),m=el('md');
  if(!box||!m){if(window.FoxAudio)FoxAudio.toast(full);return}
  box.innerHTML='<h2>'+t('invite')+'</h2><p class="mut">'+t('copymanual')+'</p>'
   +'<input type="text" id="shr" readonly value="'+esc(full)+'">'
   +'<button class="btn big" id="shclose" type="button" style="margin-top:12px">'+t('donebtn')+'</button>';
  m.classList.add('on');
  var inp=el('shr');
  if(inp){inp.focus();inp.select()}
  el('shclose').onclick=function(){m.classList.remove('on')};
 }

 function cell(n,l){
  return '<div style="text-align:center"><b class="recn">'+(n||'—')+'</b><div class="mut">'+l+'</div>'+(n?'':'<div class="mut recno">'+t('notyet')+'</div>')+'</div>';
 }
 function speedRow(kind,icon,n,extra){
  return '<div class="spd" id="rec-'+kind+'"><div class="row sp"><b>'+(window.FoxIcons?FoxIcons.icon(icon,'spd-ic'):'')+t(kind)+'</b><span>'+(n?'<b class="recn">'+n+'</b> <span class="mut">'+t('wpm2')+'</span>':'<span class="mut">'+t('notyet')+'</span>')+'</span></div>'
   +'<div class="mut">'+t(kind+'p')+'</div>'+(extra||'')+'</div>';
 }
 function panel(){
  syncStreak();
  var a=all();
  return '<div class="glass card2" id="records">'
   +'<div class="row sp"><b>'+t('records')+'</b><span class="mut">'+t('beatthem')+'</span></div>'
   +'<div class="recgrid">'+cell(a.sprint,t('wsprint'))+cell(a.streak,t('beststreak'))+cell(a.talk,t('talkanswers'))+'</div>'
   +speedRow('speech','mic',a.speech,(window.FoxStats?FoxStats.ranks(a.speech):''))
   +speedRow('build','game',a.build)
   +'<button class="btn g" id="rcinv2" type="button" style="margin-top:12px;width:100%">'+t('invite')+'</button>'
   +'</div>';
 }
 function bindPanel(){
  var b=el('rcinv2');
  if(b)b.onclick=invite;
 }

 function init(){load();syncStreak()}

 return{init:init,submit:submit,best:best,all:all,session:session,invite:invite,panel:panel,bindPanel:bindPanel,syncStreak:syncStreak};
})();
window.FoxRecord=FoxRecord;
