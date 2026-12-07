/* FoxSpeak — boot.js: запуск приложения. */
(function(){
'use strict';
var app=document.getElementById('app');
function box(title,text,list){
 if(!app)return;
 var h='<div class="boot-err"><h2>'+title+'</h2><p>'+text+'</p>';
 if(list)h+='<code>'+list+'</code>';
 h+='</div>';
 app.innerHTML=h;
}
function has(name){
 try{
  if(typeof window[name]!=='undefined')return true;
  return eval('typeof '+name)!=='undefined';
 }catch(e){return false}
}
function start(){
 var missing=[];
 if(!has('LN'))missing.push('i18n.js');
 if(!has('METH'))missing.push('content.js');
 if(!has('CH2'))missing.push('cheats.js');
 if(!has('PHRASES'))missing.push('phrases.js');
 if(!has('FoxState'))missing.push('state.js');
 if(!has('FoxAudio'))missing.push('audio.js');
 if(!has('FoxMusic'))missing.push('music.js');
 if(!has('FoxProgress'))missing.push('progress.js');
 if(!has('FoxSprint'))missing.push('sprint.js');
 if(!has('FoxGames'))missing.push('games.js');
 if(!has('FoxScreens'))missing.push('screens.js');
 if(!has('FoxExtras'))missing.push('extras.js');
 if(missing.length){
  box('Каркас работает','Не видно файлов:',missing.join('<br>')+'<br><br>Открой сайт в Safari, не во встроенном браузере GitHub.');
  return;
 }
 try{FoxState.init()}catch(e){box('Ошибка запуска','state.js',String(e&&e.message||e));return}
 try{FoxProgress.init()}catch(e){box('Ошибка запуска','progress.js',String(e&&e.message||e));return}
 try{FoxGames.init()}catch(e){box('Ошибка запуска','games.js',String(e&&e.message||e));return}
 try{if(window.FoxRecord)FoxRecord.init()}catch(e){}
 try{FoxScreens.render()}catch(e){box('Ошибка запуска','screens.js',String(e&&e.message||e));return}
 try{if(window.FoxChar)FoxChar.init()}catch(e){}
}
window.FoxBoot={box:box,start:start};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
})();
