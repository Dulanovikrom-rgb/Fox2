/* FoxSpeak 2.0 — boot.js: запуск с защитой и диагностикой. Пустого экрана не бывает. */
(function(){
'use strict';
function fail(where,err){
 try{console.error('FoxSpeak boot:',where,err)}catch(e){}
 var a=document.getElementById('app');
 if(a)a.innerHTML='<div class="boot-err"><h2>Не запустилось</h2><p>Модуль: '+where+'</p><code>'+String(err&&err.message||err)+'</code><p>Обнови страницу. Если повторяется — пришли этот текст.</p></div>';
}
window.FoxBoot={fail:fail};
async function start(){
 var need=[
  [typeof LN,'i18n.js'],
  [typeof METH,'content.js'],
  [typeof CH2,'cheats.js'],
  [typeof PHRASES,'phrases.js'],
  [typeof FoxState,'state.js'],
  [typeof FoxAudio,'audio.js'],
  [typeof FoxMusic,'music.js'],
  [typeof FoxProgress,'progress.js'],
  [typeof FoxSprint,'sprint.js'],
  [typeof FoxGames,'games.js'],
  [typeof FoxScreens,'screens.js'],
  [typeof FoxExtras,'extras.js']
 ];
 var missing=[];
 for(var j=0;j<need.length;j++){if(need[j][0]==='undefined')missing.push(need[j][1])}
 if(missing.length){
  var a=document.getElementById('app');
  if(a)a.innerHTML='<div class="boot-err"><h2>Каркас работает</h2><p>Осталось залить файлы:</p><code>'+missing.join('<br>')+'</code><p>Это нормально на этапе сборки. Залей следующий файл по плану.</p></div>';
  return;
 }
 var steps=[
  ['state',function(){return FoxState.init()}],
  ['progress',function(){return FoxProgress.init()}],
  ['games',function(){return FoxGames.init()}],
  ['screens',function(){return FoxScreens.render()}],
  ['fox',function(){return typeof FoxChar!=='undefined'&&FoxChar.init()}]
 ];
 for(var i=0;i<steps.length;i++){
  try{await steps[i][1]()}catch(err){fail(steps[i][0],err);return}
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
})();
