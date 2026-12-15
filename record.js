/* FoxSpeak — record.js: рекорды и приглашение знакомых. Без сервера. */
'use strict';
const FoxRecord=(()=>{
 const KEY='fox_records_v1';
 let R={sprint:0,wpm:0,streak:0,talk:0};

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
 function all(){load();return {sprint:R.sprint,wpm:R.wpm,streak:R.streak,talk:R.talk}}

 function streakDays(){
  var d=(window.S&&S.days)||{},n=0,t=new Date();
  for(var i=0;i<400;i++){
   var x=new Date(t.getFullYear(),t.getMonth(),t.getDate()-i);
   var k=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
   if(d[k])n++;else if(i>0)break;
  }
  return n;
 }
 function syncStreak(){submit('streak',streakDays())}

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

 function show(words,wpm){
  syncStreak();
  var newSprint=submit('sprint',words);
  var newWpm=submit('wpm',wpm);
  var bs=best('sprint'),bw=best('wpm'),st=best('streak');
  var box=el('mb'),m=el('md');
  if(!box||!m)return;
  var head=newSprint?t('newrecord'):t('yourresult');
  var note=newSprint?t('proud'):(bs>words?ruN(t('torecord').replace('{n}',bs-words)):t('atrecord'));
  if(newSprint&&window.FoxAudio){FoxAudio.line('newrecord');FoxAudio.line('proud')}
  box.innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon(newSprint?'trophy':'fox','em-ic'):'')+'</div>'
   +'<h2>'+head+'</h2>'
   +'<div class="note">'+note+'</div>'
   +'<div class="grid" style="margin:14px 0">'
   +'<div class="glass" style="padding:12px"><b style="font-size:22px">'+words+'</b><div class="mut">'+t('wnow')+'</div></div>'
   +'<div class="glass" style="padding:12px"><b style="font-size:22px">'+bs+'</b><div class="mut">'+t('recwords')+'</div></div>'
   +'<div class="glass" style="padding:12px"><b style="font-size:22px">'+wpm+'</b><div class="mut">'+t('wpmnow')+'</div></div>'
   +'<div class="glass" style="padding:12px"><b style="font-size:22px">'+bw+'</b><div class="mut">'+t('recwpm')+'</div></div>'
   +'</div>'
   +'<div class="mut" style="margin-bottom:12px">'+t('streak')+': '+st+'</div>'
   +'<button class="btn big" id="rcagain" type="button">'+t('beatrecord')+'</button>'
   +'<button class="btn g" id="rcinv" type="button" style="margin-top:10px;width:100%">'+t('invite')+'</button>'
   +'<button class="sgt-s" id="rcclose" type="button">'+t('close')+'</button>';
  m.classList.add('on');
  el('rcagain').onclick=function(){
   m.classList.remove('on');
   if(window.FoxSprint)FoxSprint.open();
  };
  el('rcinv').onclick=invite;
  el('rcclose').onclick=function(){m.classList.remove('on')};
  if(newSprint&&window.FoxAudio)FoxAudio.confetti();
 }

 function panel(){
  syncStreak();
  var a=all();
  return '<div class="glass" style="padding:14px;margin-bottom:12px">'
   +'<div class="row sp"><b>'+t('records')+'</b><span class="mut">'+t('beatthem')+'</span></div>'
   +'<div class="grid" style="margin-top:10px">'
   +'<div style="text-align:center"><b style="font-size:22px">'+a.sprint+'</b><div class="mut">'+t('wsprint')+'</div></div>'
   +'<div style="text-align:center"><b style="font-size:22px">'+a.wpm+'</b><div class="mut">'+t('wpm2')+'</div></div>'
   +'<div style="text-align:center"><b style="font-size:22px">'+a.streak+'</b><div class="mut">'+streakWord(a.streak)+'</div></div>'
   +'<div style="text-align:center"><b style="font-size:22px">'+a.talk+'</b><div class="mut">'+t('talkanswers')+'</div></div>'
   +'</div>'
   +'<button class="btn g" id="rcinv2" type="button" style="margin-top:12px;width:100%">'+t('invite')+'</button>'
   +'</div>';
 }
 function bindPanel(){
  var b=el('rcinv2');
  if(b)b.onclick=invite;
 }

 function init(){load();syncStreak()}

 return{init:init,submit:submit,best:best,all:all,show:show,invite:invite,panel:panel,bindPanel:bindPanel,syncStreak:syncStreak};
})();
window.FoxRecord=FoxRecord;
