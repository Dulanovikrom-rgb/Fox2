/* FoxSpeak 2.0 — boot.js: запуск с защитой. Ошибка видна на экране, не пустота. */
(function(){
'use strict';
function fail(where,err){
 try{console.error('FoxSpeak boot:',where,err)}catch(e){}
 var a=document.getElementById('app');
 if(a)a.innerHTML='<div class="glass boot-err"><h2>Не запустилось</h2><p class="mut">Модуль: '+where+'</p><code>'+String(err&&err.message||err)+'</code><p class="mut">Обнови страницу. Если повторяется — пришли этот текст.</p></div>';
}
window.FoxBoot={fail:fail};
async function start(){
 var steps=[
  ['state',function(){return window.FoxState&&FoxState.init()}],
  ['progress',function(){return window.FoxProgress&&FoxProgress.init()}],
  ['games',function(){return window.FoxGames&&FoxGames.init()}],
  ['screens',function(){return window.FoxScreens&&FoxScreens.render()}],
  ['fox',function(){return window.FoxChar&&FoxChar.init()}]
 ];
 for(var i=0;i<steps.length;i++){
  try{await steps[i][1]()}catch(err){fail(steps[i][0],err);return}
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
})();
