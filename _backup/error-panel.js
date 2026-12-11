/* FoxSpeak — error-panel.js: показывает ошибки JS на экране телефона. НОВЫЙ ФАЙЛ. */
'use strict';
(function(){
 var OFF=false; /* поставь true чтобы отключить панель одной строкой */
 if(OFF)return;

 var logs=[];

 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

 function add(text,file,line,col){
  var where=(file||'?')+':'+(line||'?')+(col?':'+col:'');
  logs.push({t:String(text),w:where});
  paint();
 }

 function paint(){
  var box=document.getElementById('errpanel');
  if(!box){
   box=document.createElement('div');
   box.id='errpanel';
   box.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;max-height:45vh;overflow:auto;background:#1a1220;color:#ffd9c9;border:2px solid #ff6b3d;border-radius:14px;padding:10px;font:12px/1.4 ui-monospace,Menlo,monospace;box-shadow:0 6px 24px rgba(0,0,0,.5)';
   document.body.appendChild(box);
  }
  var rows=logs.map(function(l){
   return '<div style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #3a2b45">'
    +'<div style="color:#ff9d7a">'+esc(l.w)+'</div>'
    +'<div style="word-break:break-word">'+esc(l.t)+'</div></div>';
  }).join('');
  box.innerHTML='<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">'
   +'<b style="flex:1;color:#ff6b3d">Ошибки: '+logs.length+'</b>'
   +'<button id="errcopy" type="button" style="background:#ff6b3d;color:#1a1220;border:0;border-radius:8px;padding:6px 10px;font:700 12px system-ui">Скопировать</button>'
   +'<button id="errhide" type="button" style="background:#3a2b45;color:#ffd9c9;border:0;border-radius:8px;padding:6px 10px;font:700 12px system-ui">Скрыть</button>'
   +'</div>'+rows;
  document.getElementById('errcopy').onclick=function(){
   var txt=logs.map(function(l){return l.w+'\n'+l.t}).join('\n\n');
   if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(function(){
     var b=document.getElementById('errcopy');
     if(b)b.textContent='Готово';
    }).catch(function(){manual(txt)});
   }else{manual(txt)}
  };
  document.getElementById('errhide').onclick=function(){box.style.display='none'};
 }

 function manual(txt){
  var ta=document.createElement('textarea');
  ta.value=txt;
  ta.style.cssText='width:100%;height:80px;margin-top:8px;background:#2a1f35;color:#ffd9c9;border:1px solid #ff6b3d;border-radius:8px;padding:6px;font:12px monospace';
  var box=document.getElementById('errpanel');
  if(box){box.appendChild(ta);ta.focus();ta.select()}
 }

 window.addEventListener('error',function(e){
  if(e&&e.message){add(e.message,e.filename,e.lineno,e.colno)}
  else if(e&&e.target&&e.target.src){add('Не загрузился файл',e.target.src,0,0)}
 },true);

 window.addEventListener('unhandledrejection',function(e){
  var r=e&&e.reason;
  var msg=(r&&r.message)?r.message:String(r);
  var stack=(r&&r.stack)?String(r.stack).split('\n')[1]:'';
  add(msg,stack.trim(),0,0);
 });

 window.FoxErrors={show:function(){var b=document.getElementById('errpanel');if(b)b.style.display='block'},all:function(){return logs.slice()}};
})();
