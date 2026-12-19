/* FoxSpeak — packs.js: ленивая подгрузка паков фраз (чтобы телефон не зависал на старте).
   Паки подключаются скриптами по требованию/в idle и аппендятся в PHRASES (индексы стабильны). */
'use strict';
const FoxPacks=(()=>{
 /* Первые NPH паков — массивы PH_PACK1/2; последний — PH_TOPUP, дописывается после реплик диалогов. */
 const PACKS=['dist/pack1.min.js','dist/pack2.min.js','dist/topup.min.js'];
 const NPH=2;
 let warned=false;
 const merged={};
 const loading={};
 function merge(){
  if(typeof PHRASES==='undefined')return;
  for(var i=0;i<NPH;i++){
   var arr=window['PH_PACK'+(i+1)];
   /* B08: strict order - never skip an unloaded pack, or PHRASES indices shift. */
   if(!arr)break;
   if(!merged[i]){
    merged[i]=1;
    for(var k=0;k<arr.length;k++)PHRASES.push(arr[k]);
   }
  }
  mergeDlg();
  mergeTopup();
 }
 /* Реплики диалогов и ответы лиса становятся фразами (поле dlg) только после всех паков,
    чтобы не сдвигать индексы прогресса. В очередь «новых» они не попадают. */
 function mergeDlg(){
  if(merged.dlg||typeof DLG==='undefined')return;
  for(var i=0;i<NPH;i++)if(!merged[i])return;
  merged.dlg=1;
  var seen={};
  PHRASES.forEach(function(p){seen[nz(p.e.join(' '))]=1});
  function add(id,en,ru,lvl,em,tr){
   var k=nz(en);if(!k||seen[k])return;seen[k]=1;
   var o={id:id,e:en.split(/\s+/).map(function(w){return w.replace(/[.,!]+$/,'')}).filter(Boolean),d:[],lvl:lvl||'A1',topic:'dialog',h:ru,em:em||'',ru:ru||'',dlg:1};
   if(tr)for(var g in tr)o[g]=tr[g];
   PHRASES.push(o);
  }
  DLG.forEach(function(d){d.lines.forEach(function(l,n){if(l.who==='you')add('dlg_'+d.id+'_'+n,l.en,l.ru,d.lvl,d.em,l.t)})});
  if(typeof FoxTalk!=='undefined'&&FoxTalk.samples)FoxTalk.samples().forEach(function(s){add(s.id,s.en,s.ru,s.lvl,s.em,s.tr)});
 }
 /* F01: добавка фраз грузится лениво и дописывается в конец после диалогов, как и раньше. */
 function mergeTopup(){
  if(merged[2]||!merged.dlg||typeof PH_TOPUP==='undefined')return;
  merged[2]=1;
  var seen={};
  PHRASES.forEach(function(p){seen[nz(p.e.join(' '))]=1});
  PH_TOPUP.forEach(function(p){var k=nz(p.e.join(' '));if(!seen[k]){seen[k]=1;PHRASES.push(p)}});
 }
 function nz(s){return String(s).toLowerCase().replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim()}
 function ensure(i){
  merge();
  if(merged[i])return Promise.resolve();
  if(loading[i])return loading[i];
  /* B09: retry failed pack (3 attempts, backoff), warn, reset cache so later calls can retry. */
  loading[i]=new Promise(function(res){
   var attempt=0;
   function tryLoad(){
    attempt++;
    var s=document.createElement('script');
    s.src=PACKS[i]+(attempt>1?('?r='+attempt):'');
    s.onload=function(){merge();res()};
    s.onerror=function(){
     s.remove();
     if(attempt<3){
      console.warn('[packs] load failed:',PACKS[i],'retry',attempt);
      setTimeout(tryLoad,600*attempt);
     }else{
      console.warn('[packs] pack unavailable:',PACKS[i]);
      /* Нет сети и пака нет в кэше: говорим понятно один раз, приложение работает с тем, что есть. */
      if(!warned&&window.FoxAudio){warned=true;try{FoxAudio.toast(t('packoff'))}catch(e){}}
      delete loading[i];
      res();
     }
    };
    document.body.appendChild(s);
   }
   tryLoad();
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