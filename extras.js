/* FoxSpeak 2.0 — extras.js: словарь, CEFR, напоминание .ics, обратная связь, автоперевод. */
'use strict';
const FoxExtras=(()=>{
 const SEED=[
  {en:'fox',tr:'лиса',st:'base'},{en:'speak',tr:'говорить',st:'base'},
  {en:'learn',tr:'учить',st:'base'},{en:'word',tr:'слово',st:'base'},
  {en:'today',tr:'сегодня',st:'base'},{en:'friend',tr:'друг',st:'base'}
 ];
 const ACT={done:'v2',base:'v3',del:'a4',rep:'a1'};
 let vtab='learn',bulk=false,undo=null,undoT=0;

 function el(id){return document.getElementById(id)}

 function vinit(){
  if(!S.vocab){
   S.vocab={};
   SEED.forEach(function(w,i){S.vocab['s'+i]={en:w.en,tr:w.tr,st:w.st,n:0,l:Date.now(),b:1}});
   save();
  }
 }

 function keys(st){
  var out=[];
  Object.keys(S.vocab||{}).forEach(function(k){if(S.vocab[k].st===st)out.push(k)});
  return out;
 }

 function voc(){
  vinit();
  var m=el('vm'),box=el('vsh');
  if(!m||!box)return;
  paintVoc();
  m.classList.add('on');
  m.onclick=function(e){if(e.target===m)m.classList.remove('on')};
 }

 /* Элементы группы: фразы из тренажёров ('p'+индекс) и свои слова (ключ S.vocab). */
 function same(s){return String(s||'').toLowerCase().replace(/[^a-z0-9' ]/g,'').replace(/\s+/g,' ').trim()}
 function items(tab){
  var g=window.FoxProgress?FoxProgress.groups():{learn:[],done:[],base:[]};
  /* Одно слово — одна строка на весь словарь: сначала свои, потом фразы; «учу» важнее «выучено» и «базы». */
  var seen={},out=[];
  ['learn','done','base'].forEach(function(x){
   keys(x).map(function(k){var w=S.vocab[k];return {k:k,en:w.en,tr:w.tr,own:w.own}})
    .concat(g[x].map(function(i){var p=PHRASES[i];return {k:'p'+i,p:i,en:p.e.join(' '),tr:P(p)}}))
    .forEach(function(w){var id=same(w.en);if(seen[id])return;seen[id]=1;if(x===tab)out.push(w)});
  });
  return out;
 }

 /* Действие над элементом словаря ('p'+индекс фразы или ключ своего слова). */
 function act(k,a){
  if(k.charAt(0)==='p'){FoxProgress.move(+k.slice(1),a)}
  else{
   var w=S.vocab[k];if(!w)return;
   if(a==='del'){delete S.vocab[k]}
   else if(a==='rep'){w.n=(w.n||0)+1;w.st='learn'}
   else{w.st=a}
  }
  save();
 }

 /* Снимок прогресса по одному элементу; возвращает функцию отмены. */
 function snapshot(k){
  var p=k.charAt(0)==='p',id=p?+k.slice(1):k;
  var names=p?['sr','cyc','weak','base','learned']:['vocab'];
  var old=names.map(function(n){var o=S[n]||{};return id in o?JSON.stringify(o[id]):null});
  return function(){
   names.forEach(function(n,j){
    if(old[j]===null){if(S[n])delete S[n][id]}
    else{S[n]=S[n]||{};S[n][id]=JSON.parse(old[j])}
   });
   save();
  };
 }

 function dropUndo(){clearTimeout(undoT);undo=null;var u=el('vundo');if(u)u.remove()}

 /* Свайп и кнопки под карточкой: применяем сразу (ввод не ждёт анимацию) и даём отменить. */
 function quick(k,a,row){
  var back=snapshot(k);
  dropUndo();
  FoxSwipe.close();
  act(k,a);
  undo={back:back,text:row.querySelector('b').textContent+' → '+t(ACT[a])};
  undoT=setTimeout(dropUndo,5000);
  row.classList.add('gone');
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(calm)paintVoc();else setTimeout(paintVoc,180);
 }

 function paintVoc(){
  var box=el('vsh');
  FoxSwipe.close();
  var tabs=[['learn','v1'],['done','v2'],['base','v3']];
  var trFirst=S.mwdir==='tr';
  var list=items(vtab);
  /* Действия строки: то, что уже сделано на этой вкладке, не предлагаем. */
  var go=vtab==='done'?'':'done';
  var tray=(vtab==='base'?['rep','del']:['rep','base','del']);
  var rows=list.map(function(w){
   var a=esc(w.en),b=esc(w.tr)+(w.own?' <span class="mut">*</span>':'');
   var q=a.replace(/"/g,'&quot;');
   return '<tr><td data-vk="'+w.k+'"><div class="sw" data-go="'+go+'">'
    +(go?'<div class="sw-go" aria-hidden="true">'+t(ACT.done)+'</div>':'')
    +'<div class="sw-tray">'+tray.map(function(x){return '<button class="sw-'+x+'" data-va="'+x+'" type="button">'+t(ACT[x])+'</button>'}).join('')+'</div>'
    +'<div class="sw-card"><div class="sw-tx"><b>'+(trFirst&&w.tr?b:a)+'</b><div class="mut">'+(trFirst&&w.tr?a:b)+'</div></div>'
    +'<button class="btn g" data-vs="'+q+'" type="button" aria-label="'+q+'">'+(window.FoxIcons?FoxIcons.icon('speaker'):'&#128266;')+'</button>'
    +'<button class="btn g" data-vm type="button" aria-haspopup="true" aria-label="'+t('vacts')+': '+q+'">&#8943;</button></div></div></td></tr>';
  }).join('');
  var code=String(S.lang).toUpperCase();
  var langs=Object.keys(LN).map(function(k){return '<option value="'+k+'"'+(S.lang===k?' selected':'')+'>'+LN[k]+'</option>'}).join('');
  box.innerHTML='<div class="row sp" style="margin-bottom:10px"><h2>'+t('mwords')+'</h2><button class="btn g" id="vx" type="button" aria-label="'+t('close')+'">&#10005;</button></div>'
   +'<div class="row" style="gap:8px;margin-bottom:10px"><button class="btn g" id="vdir" type="button" style="flex:1">'+(trFirst?code+' &#8594; EN':'EN &#8594; '+code)+'</button><select id="vlng" style="flex:1">'+langs+'</select></div>'
   +'<h3 class="vah">'+t('addw')+'</h3>'
   +(bulk
     ?'<textarea id="vbulk" rows="3" placeholder="'+t('vbulk')+'" style="width:100%;margin-top:8px"></textarea>'
     :'<div class="row" style="gap:8px;margin-top:8px"><input type="text" id="vi1" placeholder="'+t('ven')+'"><input type="text" id="vi2" placeholder="'+t('vtr')+'"></div>'
      +'<button class="sgt-s" id="vauto" type="button">'+t('vautotr')+'</button>')
   +'<button class="btn" id="'+(bulk?'vbulkadd':'vadd')+'" type="button" style="width:100%;margin-top:8px">'+t('vadd')+'</button>'
   +'<button class="sgt-s" id="vmode" type="button" aria-pressed="'+bulk+'">'+t(bulk?'vone':'vmany')+'</button>'
   +'<div class="tabs">'+tabs.map(function(x){return '<button class="pill'+(vtab===x[0]?' sel':'')+'" data-vt="'+x[0]+'" type="button">'+t(x[1])+' ('+items(x[0]).length+')</button>'}).join('')+'</div>'
   +'<table class="vt">'+(rows||'<tr><td class="mut">'+t('vempty')+'</td></tr>')+'</table>'
   +(undo?'<div id="vundo" role="status"><span>'+esc(undo.text)+'</span><button id="vundob" type="button">'+t('vundo')+'</button></div>':'')
   +'<p class="mut" style="margin-top:8px;font-size:12px">'+t('vwarn')+'</p>';
  el('vx').onclick=function(){dropUndo();el('vm').classList.remove('on');if(window.FoxScreens)FoxScreens.render()};
  el('vdir').onclick=function(){S.mwdir=trFirst?'en':'tr';save();paintVoc()};
  el('vlng').onchange=function(){S.lang=this.value;save();if(window.FoxPWA)FoxPWA.voice(S.lang);if(window.FoxScreens)FoxScreens.render();paintVoc()};
  box.querySelectorAll('[data-vt]').forEach(function(b){
   b.onclick=function(){vtab=b.getAttribute('data-vt');paintVoc()};
  });
  box.querySelectorAll('[data-vs]').forEach(function(b){
   b.onclick=function(){say(b.getAttribute('data-vs'),'en-US')};
  });
  box.querySelectorAll('[data-vk]').forEach(function(td){
   var k=td.getAttribute('data-vk'),row=td.querySelector('.sw');
   td.onclick=function(e){if(!e.target.closest('button'))vsheet(k)};
   td.querySelector('[data-vm]').onclick=function(){vsheet(k)};
   FoxSwipe.bind(row,function(){quick(k,'done',row)});
   row.querySelectorAll('.sw-tray [data-va]').forEach(function(b){
    b.onclick=function(){quick(k,b.getAttribute('data-va'),row)};
   });
  });
  if(undo)el('vundob').onclick=function(){undo.back();dropUndo();paintVoc()};
  el('vmode').onclick=function(){bulk=!bulk;paintVoc()};
  if(bulk)el('vbulkadd').onclick=addList;
  else{el('vadd').onclick=addWord;el('vauto').onclick=autoTr}
 }

 /* Список или текст: «слово - перевод» по одному в строке; слова через запятую; обычный абзац → слова из него. */
 function addList(){
  var n=0,have={},raw=String(el('vbulk').value||'');
  S.vocab=S.vocab||{};
  Object.keys(S.vocab).forEach(function(k){var w=S.vocab[k];if(w&&w.en)have[same(w.en)]=1});
  function put(en,tr){
   if(n>=60)return;
   var w=valid(en);if(!w)return;
   w=w.toLowerCase();if(have[same(w)])return;have[same(w)]=1;
   S.vocab['u'+Date.now()+'_'+n]={en:w,tr:String(tr||'').trim().slice(0,60),st:'learn',n:0,l:Date.now(),own:1};
   n++;
  }
  raw.split('\n').forEach(function(line){
   line=line.trim();if(!line)return;
   var m=line.split(/\s+[-–—=]\s*|\s*[–—=;\t]\s*/);
   if(m.length>1||(line.length<=40&&line.indexOf(',')<0)){put(m[0],m.slice(1).join(' '));return}
   line.split(/[,;]+/).forEach(function(part){
    part=part.trim();if(!part)return;
    if(part.length<=40&&part.split(/\s+/).length<=3){put(part,'');return}
    part.split(/[^A-Za-z']+/).forEach(function(w){if(w.length>=3)put(w,'')});
   });
  });
  if(!n){FoxAudio.toast(t('ven'));return}
  save();vtab='learn';
  FoxAudio.sfx(FoxAudio.SND.ok);
  paintVoc();
 }

 function valid(s){
  var v=String(s||'').trim();
  if(v.length<2||v.length>40)return null;
  if(!/^[a-zA-Z][a-zA-Z '\-]*$/.test(v))return null;
  return v;
 }

 function addWord(){
  var en=valid(el('vi1').value);
  var tr=String(el('vi2').value||'').trim().slice(0,60);
  if(!en){FoxAudio.toast(t('ven'));return}
  S.vocab=S.vocab||{};
  var old=Object.keys(S.vocab).filter(function(k){return same(S.vocab[k].en)===same(en)})[0];
  if(old){if(tr)S.vocab[old].tr=tr;S.vocab[old].st='learn';save();vtab='learn';paintVoc();return}
  var k='u'+Date.now();
  S.vocab[k]={en:en.toLowerCase(),tr:tr||'',st:'learn',n:0,l:Date.now(),own:1};
  save();
  FoxAudio.sfx(FoxAudio.SND.ok);
  paintVoc();
 }

 function autoTr(){
  var en=valid(el('vi1').value);
  if(!en){FoxAudio.toast(t('ven'));return}
  var ck='tr_'+S.lang+'_'+en.toLowerCase();
  try{var c=localStorage.getItem(ck);if(c){el('vi2').value=c;return}}catch(e){}
  if(!S.trConsent){askTrConsent(en);return}
  doAutoTr(en,ck);
 }
 function askTrConsent(en){
  var box=el('mb'),m=el('md');if(!box||!m)return;
  box.innerHTML='<h2>'+esc(t('trc_h'))+'</h2><p class="mut">'+esc(t('trc_p'))+'</p><div class="note">'+esc(en)+'</div>'
   +'<div class="row" style="gap:8px;margin-top:12px"><button class="btn" style="flex:1" id="trcy" type="button">'+esc(t('trc_y'))+'</button><button class="btn g" style="flex:1" id="trcn" type="button">'+esc(t('exit'))+'</button></div>';
  var vm=el('vm');if(vm)vm.classList.remove('on');
  m.classList.add('on');
  var back=function(){m.classList.remove('on');if(vm)vm.classList.add('on')};
  el('trcn').onclick=back;
  el('trcy').onclick=function(){S.trConsent=1;save();back();autoTr()};
 }
 function doAutoTr(en,ck){
  var url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(en)+'&langpair='+encodeURIComponent('en|'+S.lang);
  FoxAudio.toast('...');
  /* F03: счётчик переводов вызывается здесь, а не подменой window.fetch. */
  if(window.FoxPro)FoxPro.hit('tr');
  fetch(url).then(function(r){return r.json()}).then(function(j){
   var v=j&&j.responseData&&j.responseData.translatedText;
   if(v){el('vi2').value=v;try{localStorage.setItem(ck,v)}catch(e){}FoxAudio.toast(t('autochk'))}else{FoxAudio.toast('-')}
  }).catch(function(){FoxAudio.toast(t('nonet'))});
 }

 function vsheet(k){
  var pi=k.charAt(0)==='p'?+k.slice(1):-1;
  var w=pi>=0?(PHRASES[pi]&&{en:PHRASES[pi].e.join(' '),tr:P(PHRASES[pi])}):S.vocab[k];
  if(!w)return;
  var box=el('vsh');
  dropUndo();
  box.innerHTML='<div class="row sp" style="margin-bottom:10px"><h2>'+esc(w.en)+'</h2><button class="btn g" id="vb2" type="button">'+t('uback')+'</button></div>'
   +'<div class="note">'+esc(w.tr)+'</div>'
   +(w.own?'<p class="mut">'+t('ownmk')+'</p>':'')
   +'<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">'
   +'<button class="btn g" data-va="rep" type="button">'+t('a1')+'</button>'
   +'<button class="btn g" data-va="done" type="button">'+t('a2')+'</button>'
   +'<button class="btn g" data-va="base" type="button">'+t('a3')+'</button>'
   +'<button class="btn g" data-va="del" type="button">'+t('a4')+'</button>'
   +'</div>';
  el('vb2').onclick=paintVoc;
  box.querySelectorAll('[data-va]').forEach(function(b){
   b.onclick=function(){
    act(k,b.getAttribute('data-va'));
    paintVoc();
   };
  });
 }

 /* Файл календаря на выбранное в настройках время. */
 function ics(){
   var v=S.remindAt||'19:00';
   /* B65: той же кнопкой включаем и уведомления */
   if('Notification' in window&&window.FoxPWA)FoxPWA.askNotif();
   var hh=v.split(':')[0],mm=v.split(':')[1];
   var d=new Date();
   var stamp=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00';
   var start=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+hh+mm+'00';
   var lines=[
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FoxSpeak//EN','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT','UID:foxspeak-'+Date.now()+'@fox','DTSTAMP:'+stamp,'DTSTART:'+start,
    'RRULE:FREQ=DAILY','SUMMARY:FoxSpeak','DESCRIPTION:'+t('ucal'),
    'BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY','DESCRIPTION:FoxSpeak','END:VALARM',
    'END:VEVENT','END:VCALENDAR'
   ];
   var blob=new Blob([lines.join('\r\n')],{type:'text/calendar'});
   var a=document.createElement('a');
   a.href=URL.createObjectURL(blob);a.download='foxspeak.ics';
   document.body.appendChild(a);a.click();a.remove();
   FoxAudio.toast(t('usaved'));
 }
 function pad(n){return (n<10?'0':'')+n}

 function feedback(){
  var url=(typeof SUGGEST!=='undefined'&&SUGGEST.form)?suggestUrl({lang:S.lang}):'https://docs.google.com/forms/d/e/1FAIpQLSfFoxSpeakFeedback/viewform';
  window.open(url,'_blank');
 }

 function lvList(){
  var out={};
  LVL.forEach(function(l){out[l]=[]});
  for(var i=0;i<PHRASES.length;i++){
   var p=PHRASES[i];
   if(out[p.lvl])out[p.lvl].push(i);
  }
  return out;
 }
 function csvCell(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
 function download(name,text,mime){
  var blob=new Blob(['\uFEFF'+text],{type:mime||'text/csv;charset=utf-8'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
 }
 function exportBase(){
  var rows=[['id','lvl','en','words','distractors','ru','tt','uz','tg','kk','ky','tr','tk','em','topic','h'].map(csvCell).join(',')];
  for(var i=0;i<PHRASES.length;i++){
   var p=PHRASES[i];
   rows.push([p.id,p.lvl,p.e.join(' '),p.e.join('|'),(p.d||[]).join('|'),p.ru,p.tt,p.uz,p.tg,p.kk,p.ky,p.tr,p.tk,p.em,p.topic,p.h].map(csvCell).join(','));
  }
  download('foxspeak-phrases.csv',rows.join('\r\n'));
  FoxAudio.toast(t('exported'));
 }
 function exportVocab(){
  var rows=[['en','ru','status'].map(csvCell).join(',')];
  Object.keys(S.vocab||{}).forEach(function(k){
   var w=S.vocab[k];
   rows.push([w.en,w.tr,w.st].map(csvCell).join(','));
  });
  download('foxspeak-vocab.csv',rows.join('\r\n'));
  FoxAudio.toast(t('exported'));
 }
 function exportJson(){
  download('foxspeak-phrases.json',JSON.stringify(PHRASES,null,1),'application/json');
  FoxAudio.toast(t('exported'));
 }

 return{voc:voc,vinit:vinit,ics:ics,feedback:feedback,lvList:lvList,exportBase:exportBase,exportVocab:exportVocab,exportJson:exportJson};
})();
window.FoxExtras=FoxExtras;
