/* FoxSpeak — backup.js: экспорт и импорт прогресса (файл JSON). Нужен для переезда PWA -> приложение. */
'use strict';
const FoxBackup=(()=>{
 const MAGIC='foxspeak-progress';
 function pack(){return JSON.stringify({app:MAGIC,v:1,at:new Date().toISOString(),S:S})}
 function exportFile(){
  var blob=new Blob([pack()],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='foxspeak-progress-'+today()+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
  if(window.FoxAudio)FoxAudio.toast(t('exported'));
 }
 function apply(text){
  var o;try{o=JSON.parse(text)}catch(e){return false}
  if(!o||o.app!==MAGIC||!o.S||typeof o.S!=='object')return false;
  Object.assign(S,o.S);save();return true;
 }
 function importFile(file){
  var r=new FileReader();
  r.onload=function(){
   var ok=apply(String(r.result||''));
   if(window.FoxAudio)FoxAudio.toast(t(ok?'bkok':'bkbad'));
   if(ok)setTimeout(function(){location.reload()},600);
  };
  r.onerror=function(){if(window.FoxAudio)FoxAudio.toast(t('bkbad'))};
  r.readAsText(file);
 }
 return{exportFile:exportFile,importFile:importFile,apply:apply,pack:pack};
})();
window.FoxBackup=FoxBackup;
