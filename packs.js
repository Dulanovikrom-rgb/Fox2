/* FoxSpeak — packs.js: ленивая подгрузка паков фраз (чтобы телефон не зависал на старте).
   Паки подключаются скриптами по требованию/в idle и аппендятся в PHRASES (индексы стабильны). */
'use strict';
const FoxPacks=(()=>{
 const PACKS=['phrases-pack1.js','phrases-pack2.js'];
 const merged={};
 const loading={};
 function merge(){
  if(typeof PHRASES==='undefined')return;
  for(var i=0;i<PACKS.length;i++){
   var arr=window['PH_PACK'+(i+1)];
   /* B08: strict order - never skip an unloaded pack, or PHRASES indices shift. */
   if(!arr)break;
   if(!merged[i]){
    merged[i]=1;
    for(var k=0;k<arr.length;k++)PHRASES.push(arr[k]);
   }
  }
 }
 function ensure(i){
  merge();
  if(merged[i])return Promise.resolve();
  if(loading[i])return loading[i];
  loading[i]=new Promise(function(res){
   var s=document.createElement('script');
   s.src=PACKS[i];
   s.onload=function(){merge();res()};
   s.onerror=function(){res()};
   document.body.appendChild(s);
  });
  return loading[i];
 }
 function pending(){
  merge();
  for(var i=0;i<PACKS.length;i++)if(!merged[i])return true;
  return false;
 }
 function ensureNext(){
  for(var i=0;i<PACKS.length;i++)if(!merged[i])return ensure(i);
  return Promise.resolve();
 }
 function loadAll(){
  var i=0;
  function next(){
   if(i>=PACKS.length)return;
   ensure(i).then(function(){
    i++;
    if(window.requestIdleCallback)requestIdleCallback(next,{timeout:2000});
    else setTimeout(next,300);
   });
  }
  if(window.requestIdleCallback)requestIdleCallback(next,{timeout:3000});
  else setTimeout(next,800);
 }
 return{merge:merge,ensure:ensure,pending:pending,ensureNext:ensureNext,loadAll:loadAll};
})();
window.FoxPacks=FoxPacks;