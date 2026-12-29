/* FoxSpeak — screens.js: 5 вкладок, разговор с Лисом, диалоги, сленг, рекорды. */
'use strict';
const FoxScreens=(()=>{
 let tab='home',mtab='k3',lvOpen=null,tpOpen=null,dlgOpen=false;
 let undo=null,undoT=0;
 function el(id){return document.getElementById(id)}
 /* Свайп-действия списков: снимок прогресса по индексам фраз и отмена на 5 секунд (как в «Моих словах»). */
 function snapIdx(list){
  var names=['sr','cyc','weak','base','learned'];
  var old=list.map(function(i){return names.map(function(n){var o=S[n]||{};return i in o?JSON.stringify(o[i]):null})});
  return function(){
   list.forEach(function(i,j){
    names.forEach(function(n,k){
     if(old[j][k]===null){if(S[n])delete S[n][i]}
     else{S[n]=S[n]||{};S[n][i]=JSON.parse(old[j][k])}
    });
   });
   save();
  };
 }
 function dropUndo(){clearTimeout(undoT);undo=null}
 function offerUndo(where,back,text){dropUndo();undo={where:where,back:back,text:text};undoT=setTimeout(function(){dropUndo();if(tab==='prof'||tab==='mat')render()},5000)}
 function undoHtml(where){return undo&&undo.where===where?'<div id="fxundo" role="status"><span>'+esc(undo.text)+'</span><button id="fxundob" type="button">'+t('vundo')+'</button></div>':''}
 function calm(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}
 /* Единый набор линейных иконок 24x24 (меню, тренажёры, кнопки) */
 var UI={
  home:'<path d="M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5"/>',
  mat:'<path d="M12 6c-2-1.500-5-2-9-1v14c4-1 7-.5 9 1 2-1.500 5-2 9-1V5c-4-1-7-.5-9 1zM12 6v14"/>',
  trn:'<path d="M2 12h3M19 12h3M8 12h8M5 7v10h3V7zM16 7v10h3V7z"/>',
  set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.100 2.100M19.100 4.9 17 7M7 17l-2.100 2.100"/><circle cx="12" cy="12" r="7"/>',
  prof:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  dub:'<path d="M3 9h18v11H3zM3 9l1-4 17 1-.5 3M8 5.300 11 9M14 5.600 17 9"/>',
  rhy:'<circle cx="7" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M10 18V6l11-2v12"/>',
  listen:'<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h4v6H4zM16 14h4v6h-4z"/>',
  memory:'<path d="M4 8h5V6a2 2 0 1 1 4 0v2h5v5h-1a2 2 0 1 0 0 4h1v3H4z"/>',
  lightning:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  anagram:'<path d="m3 19 5-14 5 14M5 14h6M21 11v8M21 14a3 3 0 1 0 0 2"/>',
  methods:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.700V16h8v-1.300A7 7 0 0 0 12 2z"/>',
  say:'<path d="M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4"/>',
  chat:'<path d="M4 4h16v12H9l-5 4zM8 10h.010M12 10h.010M16 10h.010"/>',
  book:'<path d="M5 4h14v17l-7-4-7 4z"/>',
  idea:'<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  play:'<path d="M7 4v16l13-8z"/>',
  rep:'<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
  mentor:'<circle cx="12" cy="9" r="4"/><path d="M5 20c0-3.500 3-5.500 7-5.500s7 2 7 5.500M9 9h.010M15 9h.010"/>',
  teacher:'<path d="m12 4 10 5-10 5L2 9zM6 11.5V16c0 1.5 2.700 3 6 3s6-1.500 6-3v-4.5M22 9v5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  star:'<path d="m12 3 2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 16.800 6.600 19.700l1.100-6.100L3.200 9.400l6.100-.8z"/>',
  check:'<path d="m5 12 5 5 9-10"/>',
  half:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  ring:'<circle cx="12" cy="12" r="8"/>',
  go:'<path d="m9 5 7 7-7 7"/>'
 };
 function ui(k){return '<svg class="ui ui-'+k+'" viewBox="0 0 24 24" aria-hidden="true">'+UI[k]+'</svg>'}
 function head(title,extra){return '<header class="top"><h1>'+title+'</h1>'+(extra||'')+'</header>'}
 function rank(){var w=S.words||0;if(w>=3000)return t('r4');if(w>=1200)return t('r3');if(w>=400)return t('r2');return t('r1')}
 function week(){
  var out=[],d=new Date();
  for(var i=6;i>=0;i--){
   var x=new Date(d.getTime()-i*864e5),k=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'),n=(S.days&&S.days[k])||0;
   out.push('<div style="flex:1;text-align:center"><div style="height:'+(6+Math.min(34,n/2))+'px;background:'+(n?'var(--or)':'var(--border)')+';border-radius:6px"></div><div class="mut" style="font-size:10px;margin-top:4px">'+x.getDate()+'</div></div>');
  }
  return '<div class="row" style="gap:6px;align-items:flex-end;height:56px">'+out.join('')+'</div>';
 }
 function myLevel(){
  if(typeof PHRASES==='undefined'||!PHRASES.length||!window.FoxProgress)return 'Pre-A1';
  return FoxProgress.curLvl();
 }
 function nav(){
  var n=el('nav');if(!n)return;
  var names=N[S.lang]||N.ru;
  var keys=['home','mat','trn','set','prof'];
  var labels=[names[0],names[1],t('trn'),t('set'),names[2]];
  n.innerHTML=keys.map(function(k,i){return '<button data-t="'+k+'" type="button" class="'+(tab===k?'on':'')+'">'+ui(k)+'<span>'+labels[i]+'</span></button>'}).join('');
  n.querySelectorAll('button').forEach(function(b){b.onclick=function(){setNav(b.getAttribute('data-t'))}});
 }
 function setNav(k){tab=k;lvOpen=null;tpOpen=null;dlgOpen=false;render()}
 /* Открыть «Материалы» на конкретной вкладке (шаги «Учителя»). */
 function openMat(m){mtab=m||'k3';setNav('mat')}
 function pro(where){return window.FoxPro?FoxPro.card(where):''}
 function home(){
  var opts=Object.keys(LN).map(function(k){return '<option value="'+k+'"'+(S.lang===k?' selected':'')+'>'+LN[k]+'</option>'}).join('');
  var st=(window.FoxRetention)?FoxRetention.streak():0;
  return '<header class="top top-home"><h1 class="sr">FoxSpeak</h1><img class="av" src="fox_card.webp" alt="" width="36" height="36">'
   +'<select id="lng" aria-label="'+t('ulang')+'">'+opts+'</select>'
   +'<span class="chip streak">'+(window.FoxIcons?FoxIcons.icon('flame'):'')+'<b>'+st+'</b><span class="mut">'+streakWord(st)+'</span></span>'
   +pro('chip')+'</header>'
   +'<section class="glass hero2">'
   +'<div class="hero"><b>'+t('heroh')+'</b><p>'+t('heros')+'</p></div>'
   +'<div class="fox-full" id="fx"><img src="fox_full.webp" alt="Fox" id="fximg"></div>'
   +(window.FoxPlan?FoxPlan.html():'')
   +'<button class="btn hgo" id="hgo" type="button">'+ui('lightning')+t('startl')+'</button>'
   +'<div class="fxbubble glass" id="fxb"></div>'
   +'</section>'
   +row('id="memopen"','memory',t('memtab'),'')
   +row('id="talkopen"','chat',t('talk'),'')
   +(window.FoxMentor?row('id="mentoropen"','mentor',t('mentorh'),t('mentors')):'')
   +(window.FoxTeacher?row('id="teacheropen"','teacher',t('teacherh'),t('teachers')):'')
   +(window.FoxStories?'<button class="feedline" id="feedopen" type="button">'+ui('book')+'<span>'+t('feedgo')+'</span>'+ui('go')+'</button>':'');
 }
 function ph(s){return '<button class="pill ph" data-say="'+esc(s)+'" type="button">'+esc(s)+'</button>'}
 function mat(){
  var low=['Pre-A1','A0','A1'].indexOf(myLevel())>=0;
  /* четыре крупные вкладки; «Шпаргалки» раскрывают подвкладки (правила, основы, произношение, живая речь) */
  var top=[['k3','k3'],['lv','lv'],['mem','memtab'],['k1','k1']];
  if(!window.FoxGuide)top.splice(2,1);
  var sub=[['k3','rules'],['gd','gdtab'],['k2','k2'],['sl','sl']];
  if(!window.FoxGuide)sub.splice(1,1);
  /* B62: живая речь с уровня A2 */
  if(low){sub.pop();if(mtab==='sl')mtab='k3'}
  var grp=({k3:'k3',gd:'k3',k2:'k3',sl:'k3'})[mtab]||mtab;
  var bar='<div class="tabs seg-tabs top4">'+top.map(function(x){
   return '<button class="pill'+(grp===x[0]?' sel':'')+'" data-m="'+x[0]+'" type="button">'+t(x[1])+'</button>';
  }).join('')+'</div>'
   +(grp==='k3'?'<div class="subtabs">'+sub.map(function(x){return '<button class="pill'+(mtab===x[0]?' sel':'')+'" data-m="'+x[0]+'" type="button">'+t(x[1])+'</button>'}).join('')+'</div>':'');
  var body='';
  if(mtab==='k1'){
   /* B25: у каждого местоимения только своя форма */
   var rows=PR.map(function(p,i){var s=cf(p.charAt(0).toUpperCase()+p.slice(1),CO[i]);return ph(s)}).join('');
   var rows2=(typeof PR2!=='undefined')?PR2.map(function(p){return CO2.map(function(c){return ph(cf2(p,c))}).join('')}).join(''):'';
   body='<p class="mut">'+t('k1p')+'</p><div class="phr">'+rows+rows2+'</div><h2>'+t('uq')+'</h2><div class="phr">'+QS.map(ph).join('')+'</div>';
  }else if(mtab==='k2'){
   var alpha=(typeof ALPHA_IPA!=='undefined')?ALPHA_IPA:ALPHA;
   var dig=(typeof DIG_IPA!=='undefined')?DIG_IPA:DIG;
   body='<p class="mut">'+t('k2p')+'</p><div class="kb">'+alpha.map(function(a){var L=a.split(' ')[0];/* B61: без транскрипции, с кнопкой звука */var w=a.split(' ').pop();return '<button class="pill" data-say="'+esc(L+', '+w)+'" type="button">'+esc(L+' · '+w)+'</button>'}).join('')+'</div><h2>'+t('usnd')+'</h2><table>'+dig.map(function(d){return '<tr><td data-say="'+esc(d[2])+'">'+d[0]+'</td><td data-say="'+esc(d[2])+'">'+d[2]+'</td></tr>'}).join('')+'</table>';
  }else if(mtab==='k3'){
   body='<p class="mut">'+t('ush27')+'</p>'+CH2.map(function(c,i){
    var ti=(typeof shT==='function')?shT(i,'title',c.ti):c.ti;
    var ru=(typeof shT==='function')?shT(i,'rule',c.ru):c.ru;
    var ex=c.r.map(function(r,k){var tr=(typeof shT==='function')?shT(i,'ex'+(k+1),r[0]):r[0];return '<tr><td>'+esc(tr)+'</td><td data-say="'+esc(r[1])+'">'+esc(r[1])+'</td></tr>'}).join('');
    var qz=(typeof shT==='function')?shT(i,'quiz',c.q[0]):c.q[0];
    var qa='<div class="mut" style="margin-top:8px">'+esc(qz)+'</div><div class="pills">'+c.q[1].map(function(o,k){return '<button class="pill" data-q="'+i+'" data-k="'+k+'" type="button">'+esc(o)+'</button>'}).join('')+'</div>';
    return '<details class="glass" style="padding:12px;margin-bottom:8px"><summary><b>'+esc(ti)+'</b></summary><p>'+esc(ru)+'</p><table>'+ex+'</table>'+qa+'</details>';
   }).join('');
  }else if(mtab==='gd'){
   body=FoxGuide.html('base');
  }else if(mtab==='mem'){
   body=FoxGuide.html('mem');
  }else if(mtab==='sl'){
   var sl=(typeof SLANG!=='undefined')?SLANG:[];
   body='<h2>'+t('slh')+'</h2><p class="mut">'+t('slp')+'</p>'
    +sl.map(function(s){
     return '<details class="glass" style="padding:14px;margin-bottom:8px"><summary><b>'+esc(s.short)+'</b> <span class="mut">= '+esc(s.full)+'</span></summary>'
      +'<p class="mut">'+esc(s.ru)+'</p>'
      +'<button class="pill" data-say="'+esc(s.ex)+'" type="button" style="width:100%;margin:6px 0">'+esc(s.ex)+'</button>'
      +'<div class="note">'+esc(s.exru)+'</div></details>';
    }).join('');
  }else{
   body=ladder();
  }
  return head((N[S.lang]||N.ru)[1])+bar+body+undoHtml('topic');
 }
 /* Лестница уровней: цветная плашка с прогрессом; внутри — компактные карточки тем. */
 var LVC=['c0','c1','c2','c3','c0'];
 function topicName(k){return (window.FoxMentor&&FoxMentor.topicName)?FoxMentor.topicName(k):String(k).replace(/-/g,' ')}
 function phDone(i){return !!(S.learned[i]||(S.sr&&S.sr[i]&&S.sr[i].s>=1))}
 function ladder(){
  var out='<div class="ladder">';
  LVL.forEach(function(l,li){
   var tot=0,dn=0,tops={},order=[];
   for(var i=0;i<PHRASES.length;i++){
    var p=PHRASES[i];if(p.lvl!==l)continue;
    tot++;var d=phDone(i);if(d)dn++;
    var k=p.topic||'other';
    if(!tops[k]){tops[k]={n:0,d:0};order.push(k)}
    tops[k].n++;if(d)tops[k].d++;
   }
   var pct=tot?Math.round(dn/tot*100):0,open=lvOpen===l;
   out+='<button class="lvband '+LVC[li]+(open?' open':'')+'" data-lv="'+l+'" type="button" aria-expanded="'+open+'"><span class="lvn">'+l+'</span><span class="lvs">'+dn+' / '+tot+'</span><span class="lvbar"><i style="width:'+pct+'%"></i></span></button>';
   if(open){
    out+='<p class="mut lvt">'+(LVLT[l]||'')+'</p>';
    if(tpOpen&&tops[tpOpen]){
     var list=[];for(var j=0;j<PHRASES.length;j++){if(PHRASES[j].lvl===l&&(PHRASES[j].topic||'other')===tpOpen)list.push(j)}
     out+='<div class="row sp"><h2>'+esc(topicName(tpOpen))+'</h2><button class="btn g" id="tpb" type="button">'+t('uback')+'</button></div><table>'
      +list.map(function(i){var p=PHRASES[i];var my=window.FoxMyTr&&FoxMyTr.get(p.id,S.lang);return '<tr><td data-say="'+esc(p.e.join(' '))+'">'+(window.FoxScenes?FoxScenes.img(p,'in-row'):'')+esc(p.e.join(' '))+'</td><td>'+esc(P(p))+(my?' <span class="mut" style="font-size:11px">(ваш)</span>':'')+' <button class="pill" data-myt="'+p.id+'" type="button" style="font-size:11px;padding:3px 8px;margin-left:4px">'+(my?t('mytr_reset'):t('suggest'))+'</button></td></tr>'}).join('')+'</table>';
    }else{
     /* Карточка темы — свайп: вправо «Тренировать», влево «Изучено»; «⋯» и тап открывают меню/тему. */
     out+='<div class="tcards">'+order.map(function(k){
      var x=tops[k],ic=x.d>=x.n?'check':(x.d?'half':'ring'),q=esc(topicName(k));
      return '<div class="sw go-train tsw" data-tp="'+esc(k)+'" data-tpl="'+esc(l)+'" data-go="train">'
       +'<div class="sw-go" aria-hidden="true">'+t('train')+'</div>'
       +'<div class="sw-tray"><button class="sw-done" data-va="done" type="button">'+t('tdone')+'</button></div>'
       +'<div class="sw-card tcard '+ic+'" role="button" tabindex="0" aria-label="'+q+'">'+ui(ic)+'<span class="tn">'+q+'</span><span class="mut">'+x.d+'/'+x.n+'</span>'
       +'<button class="btn g" data-tm type="button" aria-haspopup="true" aria-label="'+t('vacts')+': '+q+'">&#8943;</button></div></div>';
     }).join('')+'</div>';
    }
   }
  });
  return out+'</div>';
 }
 /* Темы: «Тренировать» — спринт по фразам темы (режим topic), «Изучено» — отметить фразы темы выученными с отменой. */
 function topicList(k,l){
  var out=[];for(var i=0;i<PHRASES.length;i++){if(PHRASES[i].lvl===l&&(PHRASES[i].topic||'other')===k)out.push(i)}
  return out;
 }
 function topicTrain(k,l){
  var list=topicList(k,l);
  if(list.length&&window.FoxSprint)FoxSprint.open('topic',list,topicName(k));
 }
 function topicQuick(k,l,row){
  var list=topicList(k,l);if(!list.length)return;
  var back=snapIdx(list);
  dropUndo();FoxSwipe.close();
  list.forEach(function(i){FoxProgress.move(i,'done')});
  offerUndo('topic',back,topicName(k)+' → '+t('tdone'));
  if(row){row.classList.add('gone');if(calm())render();else setTimeout(render,180)}
  else render();
 }
 function topicRow(k,l){
  var row=null;
  document.querySelectorAll('.tsw').forEach(function(r){if(r.getAttribute('data-tp')===k&&r.getAttribute('data-tpl')===l)row=r});
  return row;
 }
 function topicSheet(k,l){
  sheet(esc(topicName(k)),'<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">'
   +'<button class="btn g" data-ta="train" type="button">'+t('train')+'</button>'
   +'<button class="btn g" data-ta="done" type="button">'+t('tdone')+'</button></div>');
  document.querySelectorAll('[data-ta]').forEach(function(b){
   b.onclick=function(){
    var a=b.getAttribute('data-ta');
    el('md').classList.remove('on');
    if(a==='train')topicTrain(k,l);
    else topicQuick(k,l,topicRow(k,l));
   };
  });
 }
 function row(attr,icon,title,sub){
  return '<button class="glass rowc" '+attr+' type="button"><span class="ric">'+ui(icon)+'</span><span class="rtx"><b>'+title+'</b>'+(sub?'<span class="mut">'+sub+'</span>':'')+'</span>'+ui('go')+'</button>';
 }
 function dialogs(){
  var dl=(typeof DLG!=='undefined')?DLG:[];
  return head(t('dlgh'))
   +'<button class="btn g dback" id="dlgback" type="button">← '+t('uback')+'</button>'
   +'<p class="mut">'+t('dlgp')+'</p><div class="lvgrid">'+dl.map(function(d){
    return '<button class="glass lvc" data-dlg="'+d.id+'" type="button"><span class="dlg-ic">'+(window.FoxIcons?FoxIcons.emoji(d.em):d.em)+'</span><b>'+esc(dlgName(d))+'</b><span class="mut">'+d.lvl+' · '+d.lines.length+' '+t('lines')+'</span></button>';
   }).join('')+'</div>';
 }
 function trn(){
  if(dlgOpen)return dialogs();
  var tiles=[['data-g="dub"','dub',t('n1')],['data-g="rhy"','rhy',t('n2')],['data-train="listen"','listen',t('tr_listen')],
   ['data-train="memory"','memory',t('tr_memory')],['data-train="lightning"','lightning',t('tr_lightning')],['data-train="anagram"','anagram',t('tr_anagram')]];
  return head(t('trn'))
   +'<div class="trgrid">'+tiles.map(function(c){return '<button class="glass trc" '+c[0]+' type="button">'+ui(c[1])+'<b>'+c[2]+'</b></button>'}).join('')+'</div>'
   +(window.FoxMentor?row('id="mentoropen2"','mentor',t('mentorh'),t('mentors')):'')
   +row('id="talkopen"','chat',t('talk'),t('talkp'))
   +row('id="dlgopen"','chat',t('dlgh'),'')
   +row('data-train="say"','say',t('tr_say'),'')
   +row('data-train="methods"','methods',t('tr_methods'),'')
   +row('id="vopen"','book',t('addw'),t('vk'));
 }
 /* Таймер: 12–20 секунд, дальше ∞ (0 = без таймера); только для микрофона и тренажёров. */
 function secNow(){return S.timer==null?12:S.timer}
 function secTxt(){return secNow()?secNow()+' c':'∞'}
 function stepSec(d){
  var L=[12,13,14,15,16,17,18,19,20,0],c=secNow(),i=L.indexOf(c);
  if(i<0)i=c>0&&c<12?0:c>20?L.length-1:0;
  else i=Math.max(0,Math.min(L.length-1,i+d));
  S.timer=L[i];save();el('tmv').textContent=secTxt();
 }
 function x(v){return (+v).toFixed(1)+'×'}
 function pc(v){return Math.round(v*100)+'%'}
 function intSum(){
  var a=S.interests||[];
  return a.length?a.map(function(k){return t(k)}).join(', '):t('intall');
 }
 function remSum(){
  var d=S.remindDays;
  return (S.remindAt||'19:00')+' · '+(!d||!d.length?t('daily'):[1,2,3,4,5,6,0].filter(function(x){return d.indexOf(x)>=0}).map(function(x){return t('wd'+x)}).join(', '));
 }

 function voiceSum(){return t(({'en-US':'uv1','en-GB':'uv2','en-CA':'uv3','en-AU':'uv4'})[S.acc||'en-US']||'uv1')+' · '+x(S.rate||1)}
 function openLang(){
  sheet(t('chooselang'),FoxLang.html(S.lang));
  var m=el('md');
  FoxLang.bind(m,function(){m.classList.remove('on');render()});
 }
 function openVoice(){
  var accs=[['en-US','uv1'],['en-GB','uv2'],['en-CA','uv3'],['en-AU','uv4']];
  sheet(t('voice'),'<div class="g2">'+accs.map(function(a){return '<button class="pill'+(S.acc===a[0]?' sel':'')+'" data-acc="'+a[0]+'" type="button">'+t(a[1])+'</button>'}).join('')+'</div>'
   +'<label class="mut slab" for="rr"><span>'+t('sp')+'</span><b id="rrv">'+x(S.rate||1)+'</b></label><input type="range" id="rr" min="0.6" max="1.4" step="0.1" value="'+(S.rate||1)+'">'
   +'<label class="mut slab" for="pp"><span>'+t('pt')+'</span><b id="ppv">'+x(S.pitch||1)+'</b></label><input type="range" id="pp" min="0.6" max="1.6" step="0.1" value="'+(S.pitch||1)+'">'
   +'<label class="mut slab" for="vv"><span>'+t('vl')+'</span><b id="vvv">'+pc(S.vol==null?1:S.vol)+'</b></label><input type="range" id="vv" min="0" max="1" step="0.1" value="'+(S.vol==null?1:S.vol)+'">'
   +'<button class="btn g" id="chkv" type="button">'+t('chkv')+'</button>');
  bindVoice();
 }
 function bindVoice(){
  document.querySelectorAll('[data-acc]').forEach(function(b){b.onclick=function(){S.acc=b.getAttribute('data-acc');save();document.querySelectorAll('[data-acc]').forEach(function(x){x.classList.toggle('sel',x===b)});if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on)}});
  function fillTrack(r){if(!r)return;var mn=+r.min||0,mx=+r.max||100,v=+r.value;var p=mx>mn?((v-mn)/(mx-mn))*100:0;r.style.setProperty('--fill',p.toFixed(1)+'%')}
  ['rr','pp','vv'].forEach(function(id){var r=el(id);if(r)fillTrack(r)});
  var rr=el('rr');if(rr)rr.oninput=function(){S.rate=+rr.value;el('rrv').textContent=x(rr.value);fillTrack(rr);save()};
  var pp=el('pp');if(pp)pp.oninput=function(){S.pitch=+pp.value;el('ppv').textContent=x(pp.value);fillTrack(pp);save()};
  var vv=el('vv');if(vv)vv.oninput=function(){S.vol=+vv.value;el('vvv').textContent=pc(vv.value);fillTrack(vv);save()};
  var cv=el('chkv');if(cv)cv.onclick=function(){say('Hello! I am your fox. Let us practice English.','en-US')};
 }
 /* Шторка настроек: общее окно #md, после закрытия строки перерисовываются. */
 function sheet(title,body){
  var box=el('mb'),m=el('md');if(!box||!m)return;
  box.innerHTML='<h2>'+title+'</h2>'+body+'<button class="btn big" id="shx2" type="button" style="margin-top:12px">'+t('donebtn')+'</button>';
  m.classList.add('on');
  var close=function(){m.classList.remove('on');render()};
  el('shx2').onclick=close;
  m.onclick=function(e){if(e.target===m)close()};
 }
 function openInts(){
  sheet(t('ints'),'<p class="mut">'+t('intp')+'</p>'
   +'<div class="pills">'+['i1','i2','i3','i4','i5','i6','i7','i8'].map(function(k){return '<button class="pill'+((S.interests||[]).indexOf(k)>=0?' sel':'')+'" data-int="'+k+'" type="button">'+t(k)+'</button>'}).join('')+'</div>'
   +'<button class="pill'+(S.freeOrder?' sel':'')+'" id="freeord" type="button" style="margin-top:10px">'+t('freeord')+'</button><p class="mut">'+t('freeordp')+'</p>');
  document.querySelectorAll('[data-int]').forEach(function(b){b.onclick=function(){
   var a=S.interests||[],k=b.getAttribute('data-int'),i=a.indexOf(k);
   if(i>=0)a.splice(i,1);else if(a.length<8)a.push(k);
   S.interests=a;b.classList.toggle('sel',i<0);save()}});
  var fo=el('freeord');fo.onclick=function(){S.freeOrder=!S.freeOrder;fo.classList.toggle('sel',!!S.freeOrder);save()};
 }
 function openRemind(){
  sheet(t('bell'),'<input type="time" id="icst" aria-label="'+t('bell')+'" value="'+(S.remindAt||'19:00')+'">'
   +'<p class="mut">'+t('rdays')+'</p>'
   +'<div class="pills">'+[1,2,3,4,5,6,0].map(function(d){var a=S.remindDays,on=!a||!a.length||a.indexOf(d)>=0;return '<button class="pill'+(on?' sel':'')+'" data-rd="'+d+'" type="button">'+t('wd'+d)+'</button>'}).join('')+'</div>'
   +'<button class="pill'+(S.ntfWords!==false?' sel':'')+'" id="rwords" type="button" style="margin-top:10px">'+t('rwords')+'</button>'
   +'<p class="mut">'+t('iosnote')+'</p>'
   +'<button class="btn g" id="icok" type="button">'+t('tocal')+'</button>');
  var tm=el('icst');
  /* время сохраняется сразу при выборе, а не только по кнопке */
  tm.oninput=tm.onchange=function(){if(!tm.value)return;S.remindAt=tm.value;S.ntfDay='';save()};
  el('icok').onclick=function(){if(window.FoxExtras)FoxExtras.ics()};
  document.querySelectorAll('[data-rd]').forEach(function(b){b.onclick=function(){
   var all=[0,1,2,3,4,5,6],a=(S.remindDays&&S.remindDays.length)?S.remindDays.slice():all.slice(),d=+b.getAttribute('data-rd'),i=a.indexOf(d);
   if(i>=0){if(a.length>1)a.splice(i,1)}else a.push(d);
   S.remindDays=a.length===7?[]:a;b.classList.toggle('sel',a.indexOf(d)>=0);S.ntfDay='';save()}});
  var rw=el('rwords');rw.onclick=function(){S.ntfWords=S.ntfWords===false;rw.classList.toggle('sel',S.ntfWords!==false);save()};
 }
 function settings(){
  var accs=[['en-US','uv1'],['en-GB','uv2'],['en-CA','uv3'],['en-AU','uv4']];
  var diffs=[['low','d1'],['mid','d2'],['high','d3'],['auto','d4']];
  return head(t('set'))
   +row('id="langopen"','globe',t('ulang'),LN[S.lang])
   +row('id="intopen"','idea',t('ints'),intSum())
   +row('id="icsb"','say',t('bell'),remSum())
   +row('id="voiceopen"','say',t('voice'),voiceSum())
   +(window.FoxPro?FoxPro.card('row'):'')
   +'<div class="glass setc"><h3>'+t('lesson')+'</h3><p class="mut">'+t('timerp')+'</p>'
   +'<div class="step"><button class="pill" id="tmm" type="button" aria-label="-">−</button><b id="tmv">'+secTxt()+'</b><button class="pill" id="tmp" type="button" aria-label="+">+</button></div>'
   +'<p class="mut" style="margin-top:12px">'+t('dtx')+'</p>'
   +'<div class="g2">'+diffs.map(function(d){return '<button class="pill'+(S.diff===d[0]?' sel':'')+'" data-diff="'+d[0]+'" type="button">'+t(d[1])+'</button>'}).join('')+'</div>'
   +'<p class="mut" style="margin-top:12px">'+t('smode')+'</p>'
   +'<div class="g2">'+[['normal','smn'],['calm','smc'],['fast','smf']].map(function(d){return '<button class="pill'+((S.smode||'normal')===d[0]?' sel':'')+'" data-smode="'+d[0]+'" type="button">'+t(d[1])+'</button>'}).join('')+'</div>'
   +'</div><div class="glass setc"><h3>'+t('lf')+'</h3><div class="pills">'+[1,2,3,4,5].map(function(i){return '<button class="pill'+((S.lofiTrack||1)===i?' sel':'')+'" data-tr="'+i+'" type="button">'+i+'</button>'}).join('')+'</div>'
   +'<button class="btn g" id="mtoggle" type="button">'+(window.FoxMusic&&FoxMusic.on()?t('voff'):t('von'))+'</button>'
   +'</div>'
   +'<div class="glass setc"><h3>'+t('abouth')+'</h3>'
   +'<button class="btn g" id="reptour" type="button">'+t('tourgo')+'</button>'
   +'<button class="btn g" id="repbug" type="button" style="margin-top:8px">'+t('bugrep')+'</button>'
   +'<p class="mut" style="margin-top:10px"><a href="privacy.html" target="_blank" rel="noopener">'+t('privacy')+'</a> · <a href="terms.html" target="_blank" rel="noopener">'+t('terms')+'</a></p>'
   +'</div><div class="glass setc"><h3>'+t('fbk')+'</h3><button class="btn g" id="fb" type="button">'+t('sgt')+'</button>'
   +'</div>'+(window.FoxPro?FoxPro.cardsSettings():'')+'<div class="glass setc"><h3>'+t('bkh')+'</h3><button class="btn g" id="bkx" type="button">'+t('bkx')+'</button>'
   +'<button class="btn g" id="bki" type="button" style="margin-top:8px">'+t('bki')+'</button><input type="file" id="bkf" accept="application/json,.json" style="display:none">'
   +'</div><div class="glass setc" id="appc" style="display:none"><h3>'+t('app')+'</h3><button class="btn g" id="pwaInstall" type="button" style="display:none">'+t('install')+'</button>'
   +'</div>';
 }
 /* «Слабые места»: свайп вправо — «Повторить» (спринт по слабым), влево — «В базу» и «Убрать из слабых»;
    кнопка «⋯» и тап по строке открывают те же действия. Прогресс меняется сразу, отмена — 5 секунд. */
 function weakBox(){
  var w=window.FoxProgress&&typeof PHRASES!=='undefined'?FoxProgress.weakList():[];
  if(!w.length)return undoHtml('weak');
  var all=w.length;if(window.FoxPro)w=FoxPro.weakCap(w);
  return '<div class="glass card2" id="weakbox"><div class="row sp"><b>'+t('weak')+'</b><span class="mut">'+all+'</span></div>'
   +'<div class="wlist">'+w.map(function(i){var p=PHRASES[i],q=esc(p.e.join(' '));
    return '<div class="sw go-rep" data-wk="'+i+'" data-go="rep">'
     +'<div class="sw-go" aria-hidden="true">'+t('redo')+'</div>'
     +'<div class="sw-tray"><button class="sw-base" data-va="base" type="button">'+t('wbase')+'</button><button class="sw-drop" data-va="drop" type="button">'+t('wdrop')+'</button></div>'
     +'<div class="sw-card"><div class="wrow">'+(window.FoxScenes?FoxScenes.img(p,'in-weak'):'')+'<span class="wt"><b>'+q+'</b><span class="mut">'+esc(P(p))+'</span></span><span class="wn">'+S.weak[i]+'/'+FoxProgress.NEED+'</span></div>'
     +'<button class="btn g" data-wm type="button" aria-haspopup="true" aria-label="'+t('vacts')+': '+q+'">&#8943;</button></div></div>';
   }).join('')+'</div>'
   +(all>w.length?'<p class="mut">Ещё '+(all-w.length)+' — в Pro</p>':'')
   +'<button class="btn big" id="wkrep" type="button">'+t('weakgo')+'</button></div>'+undoHtml('weak');
 }
 function weakQuick(i,a,row){
  if(!PHRASES[i])return;
  var back=snapIdx([i]);
  dropUndo();FoxSwipe.close();
  if(a==='base')FoxProgress.move(i,'base');
  else{delete S.weak[i];save()}
  offerUndo('weak',back,PHRASES[i].e.join(' ')+' → '+t(a==='base'?'wbase':'wdrop'));
  if(row){row.classList.add('gone');if(calm())render();else setTimeout(render,180)}
  else render();
 }
 function weakSheet(i){
  var p=PHRASES[i];if(!p)return;
  sheet(esc(p.e.join(' ')),'<div class="note">'+esc(P(p))+'</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">'
   +'<button class="btn g" data-wa="rep" type="button">'+t('redo')+'</button>'
   +'<button class="btn g" data-wa="base" type="button">'+t('wbase')+'</button>'
   +'<button class="btn g" data-wa="drop" type="button">'+t('wdrop')+'</button></div>');
  document.querySelectorAll('[data-wa]').forEach(function(b){
   b.onclick=function(){
    var a=b.getAttribute('data-wa');
    el('md').classList.remove('on');
    if(a==='rep'){if(window.FoxSprint)FoxSprint.open('weak');return}
    weakQuick(i,a,document.querySelector('#weakbox [data-wk="'+i+'"]'));
   };
  });
 }
 function prof(){
  var done=(window.FoxProgress&&typeof PHRASES!=='undefined')?FoxProgress.doneCount():0;
  var total=(typeof PHRASES!=='undefined')?PHRASES.length:0;
  if(window.FoxRetention)FoxRetention.sync();
  var voc=Object.keys(S.vocab||{}).length;
  var mins=Math.round((S.secs||0)/60);
  var rec=(window.FoxRecord)?FoxRecord.panel():'';
  var st=(window.FoxRetention)?FoxRetention.streak():0;
  function stat(n,l){return '<div class="glass stat"><b>'+n+'</b><div class="mut">'+l+'</div></div>'}
  return head((N[S.lang]||N.ru)[2])
   +'<div class="glass lvlcard"><div class="lvh"><b class="lvl">'+myLevel()+'</b><span class="mut">'+t('mylvl')+' · '+rank()+'</span></div><div class="bar"><i style="width:'+(total?Math.round(done/total*100):0)+'%"></i></div><div class="mut">'+t('learned2').replace('{a}',done).replace('{b}',total)+'</div></div>'
   +'<div class="grid stats">'+stat(S.words||0,t('wtotal'))+stat(mins,t('mins'))+stat(voc,t('wvoc'))+stat(st,streakWord(st))+'</div>'
   +(window.FoxTeacher&&FoxTeacher.active()?FoxTeacher.weekReport():'')
   +weakBox()
   +rec+(window.FoxStats?FoxStats.html():'')
   +'<div class="glass card2"><div class="mut" style="margin-bottom:8px">'+t('week')+'</div>'+week()
   +'<div class="row sp" style="margin-top:10px"><span class="mut">'+t('wtoday')+'</span><b>'+(S.today||0)+'</b></div><div class="row sp"><span class="mut">'+t('beststreak')+'</span><b>'+((window.FoxRetention)?FoxRetention.best():0)+'</b></div></div>'
   +'<div style="margin-top:14px"><button class="btn g" id="goset" type="button">'+t('set')+'</button></div>';
 }
 function bind(){
  var wk=el('wkrep');if(wk)wk.onclick=function(){if(window.FoxSprint)FoxSprint.open('weak')};
  document.querySelectorAll('#weakbox [data-wk]').forEach(function(row){
   var i=+row.getAttribute('data-wk');
   if(window.FoxSwipe)FoxSwipe.bind(row,function(){
    /* «Повторить»: строка остаётся, карточку возвращаем до открытия спринта. */
    row.querySelector('.sw-card').style.transform='';row.classList.remove('to-r','armed');
    if(window.FoxSprint)FoxSprint.open('weak');
   });
   row.querySelectorAll('.sw-tray [data-va]').forEach(function(b){
    b.onclick=function(){weakQuick(i,b.getAttribute('data-va'),row)};
   });
   row.querySelector('[data-wm]').onclick=function(){weakSheet(i)};
   row.addEventListener('click',function(e){if(!e.target.closest('button'))weakSheet(i)});
  });
  var ub=el('fxundob');if(ub)ub.onclick=function(){var u=undo;dropUndo();if(u){u.back();render()}};
  var lng=el('lng');if(lng)lng.onchange=function(){S.lang=lng.value;save();if(window.FoxPWA)FoxPWA.voice(S.lang);render();if(window.FoxAudio)FoxAudio.greetLang()};
  var go=el('hgo');if(go)go.onclick=function(){if(window.FoxSprint)FoxSprint.open()};
  var gs=el('goset');if(gs)gs.onclick=function(){setNav('set')};
  var fo=el('feedopen');if(fo)fo.onclick=function(){FoxStories.open()};
  if(window.FoxPlan)FoxPlan.bind();
  var tk=el('talkopen');if(tk)tk.onclick=function(){if(window.FoxTalk)FoxTalk.open()};
  ['mentoropen','mentoropen2'].forEach(function(id){var b=el(id);if(b)b.onclick=function(){if(window.FoxMentor)FoxMentor.open()}});
  var tch=el('teacheropen');if(tch)tch.onclick=function(){if(window.FoxTeacher)FoxTeacher.open()};
  var vo=el('vopen');if(vo)vo.onclick=function(){if(window.FoxExtras)FoxExtras.voc()};
  var fbt=el('fbtop');if(fbt)fbt.onclick=function(){if(window.FoxExtras)FoxExtras.feedback()};
  document.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){mtab=b.getAttribute('data-m');lvOpen=null;tpOpen=null;render()}});
  document.querySelectorAll('[data-lv]').forEach(function(b){b.onclick=function(){var v=b.getAttribute('data-lv');lvOpen=lvOpen===v?null:v;tpOpen=null;render()}});
  document.querySelectorAll('.tsw[data-tp]').forEach(function(row){
   var k=row.getAttribute('data-tp'),l=row.getAttribute('data-tpl');
   var card=row.querySelector('.sw-card');
   function openTopic(){tpOpen=k;render()}
   if(window.FoxSwipe)FoxSwipe.bind(row,function(){
    /* «Тренировать»: карточка остаётся, возвращаем её до открытия спринта. */
    card.style.transform='';row.classList.remove('to-r','armed');
    topicTrain(k,l);
   });
   row.querySelectorAll('.sw-tray [data-va]').forEach(function(b){
    b.onclick=function(){topicQuick(k,l,row)};
   });
   row.querySelector('[data-tm]').onclick=function(){topicSheet(k,l)};
   row.addEventListener('click',function(e){if(!e.target.closest('button'))openTopic()});
   card.addEventListener('keydown',function(e){if(e.target.closest('button'))return;if(e.key==='Enter'||e.key===' '){e.preventDefault();openTopic()}});
  });
  var tpb=el('tpb');if(tpb)tpb.onclick=function(){tpOpen=null;render()};
  var mo=el('memopen');if(mo)mo.onclick=function(){mtab='mem';setNav('mat')};
  document.querySelectorAll('[data-dlg]').forEach(function(b){b.onclick=function(){if(window.FoxDialog)FoxDialog.open(b.getAttribute('data-dlg'))}});
  var dop=el('dlgopen');if(dop)dop.onclick=function(){dlgOpen=true;render()};
  var dbk=el('dlgback');if(dbk)dbk.onclick=function(){dlgOpen=false;render()};
    document.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){FoxGames.start(b.getAttribute('data-g'))}});
  document.querySelectorAll('[data-train]').forEach(function(b){b.onclick=function(){if(window.FoxTrain)FoxTrain.start(b.getAttribute('data-train'))}});
  if(window.FoxGuide)FoxGuide.bind();
  document.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){say(b.getAttribute('data-say'),'en-US')}});
 document.querySelectorAll('[data-myt]').forEach(function(b){b.onclick=function(){myTrDialog(+b.getAttribute('data-myt'))}});
  document.querySelectorAll('[data-q]').forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-q'),k=+b.getAttribute('data-k');var all=document.querySelectorAll('[data-q="'+i+'"]');all.forEach(function(x){x.classList.remove('sel','wrong','right')});if(k===CH2[i].q[2]){b.classList.add('sel');FoxAudio.sfx(FoxAudio.SND.ok)}else{b.classList.add('wrong');all.forEach(function(x){if(+x.getAttribute('data-k')===CH2[i].q[2])x.classList.add('right')});FoxAudio.sfx(FoxAudio.SND.no)}}});
  document.querySelectorAll('[data-diff]').forEach(function(b){b.onclick=function(){S.diff=b.getAttribute('data-diff');save();document.querySelectorAll('[data-diff]').forEach(function(x){x.classList.toggle('sel',x===b)});if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on)}});
  document.querySelectorAll('[data-smode]').forEach(function(b){b.onclick=function(){S.smode=b.getAttribute('data-smode');save();document.querySelectorAll('[data-smode]').forEach(function(x){x.classList.toggle('sel',x===b)});if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on)}});
  var tm=el('tmm');if(tm)tm.onclick=function(){stepSec(-1)};
  var tq=el('tmp');if(tq)tq.onclick=function(){stepSec(1)};
  document.querySelectorAll('[data-tr]').forEach(function(b){b.onclick=function(){FoxMusic.setTrack(+b.getAttribute('data-tr'));document.querySelectorAll('[data-tr]').forEach(function(x){x.classList.toggle('sel',x===b)})}});
  var mt=el('mtoggle');if(mt)mt.onclick=function(){FoxMusic.toggle();mt.textContent=FoxMusic.on()?t('voff'):t('von')};
  var io=el('intopen');if(io)io.onclick=openInts;
  var lo=el('langopen');if(lo)lo.onclick=openLang;
  var vo2=el('voiceopen');if(vo2)vo2.onclick=openVoice;
  var rt=el('reptour');if(rt)rt.onclick=function(){if(window.FoxOnb)FoxOnb.open()};
  var rb=el('repbug');if(rb)rb.onclick=function(){
   var body='Что случилось:\n\n\nКак повторить:\n\n\n---\nЯзык: '+S.lang+' · Уровень: '+(S.curLvl||'')+'\n'+navigator.userAgent;
   window.open('https://github.com/Dulanovikrom-rgb/Fox2/issues/new?title='+encodeURIComponent('Ошибка: ')+'&body='+encodeURIComponent(body),'_blank','noopener');
  };
  var ic=el('icsb');if(ic)ic.onclick=openRemind;
  var fb=el('fb');if(fb)fb.onclick=function(){if(window.FoxExtras)FoxExtras.feedback()};
  if(window.FoxPro)FoxPro.bind();
  var bx=el('bkx');if(bx)bx.onclick=function(){if(window.FoxBackup)FoxBackup.exportFile()};
  var bi=el('bki'),bf=el('bkf');if(bi&&bf){bi.onclick=function(){bf.click()};bf.onchange=function(){if(bf.files[0]&&window.FoxBackup)FoxBackup.importFile(bf.files[0])}}
  var pi=el('pwaInstall');if(pi)pi.onclick=function(){if(window.FoxPWA)FoxPWA.install()};
  if(window.FoxRecord&&FoxRecord.bindPanel)FoxRecord.bindPanel();
 }
 function myTrDialog(id){
  var p=null;
  for(var i=0;i<PHRASES.length;i++){if(PHRASES[i].id===id){p=PHRASES[i];break}}
  if(!p)return;
  var cur=window.FoxMyTr?FoxMyTr.get(id,S.lang):null;
  var orig=p[S.lang]||p.ru||p.e.join(' ');
  var old=document.getElementById('mytrov');if(old)old.remove();
  var d=document.createElement('div');
  d.className='ov';d.id='mytrov';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="glass" style="max-width:420px;width:100%;padding:14px">'
   +'<div class="row sp"><b>'+esc(t('suggest'))+'</b><button class="btn g" id="mytx" type="button">'+(window.FoxIcons?FoxIcons.icon('cross'):'x')+'</button></div>'
   +'<div style="margin:10px 0 6px"><b>'+esc(p.e.join(' '))+'</b></div>'
   +'<div class="mut" style="font-size:12px;margin-bottom:6px">'+esc(t('mytr_hint'))+'</div>'
   +'<textarea id="myttext" style="width:100%;min-height:70px;padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--tx);font:14px/1.4 system-ui">'+esc(cur||'')+'</textarea>'
   +'<div class="mut" style="font-size:12px;margin-top:6px">= '+esc(orig)+'</div>'
   +'<div class="row" style="gap:8px;margin-top:12px"><button class="btn big" id="mytsave" type="button" style="flex:1">'+esc(cur?t('mytr_reset'):t('aok'))+'</button><button class="btn g" id="mytcancel" type="button" style="flex:1">'+esc(t('exit'))+'</button></div>'
   +'</div>';
  document.body.appendChild(d);d.classList.add('on');
  document.getElementById('mytx').onclick=function(){d.remove()};
  document.getElementById('mytcancel').onclick=function(){d.remove()};
  document.getElementById('mytsave').onclick=function(){
   var v=document.getElementById('myttext').value.trim();
   if(window.FoxMyTr){
    if(cur)window.FoxMyTr.set(id,S.lang,null);
    else window.FoxMyTr.set(id,S.lang,v||orig);
   }
   d.remove();
   if(window.FoxAudio)FoxAudio.toast(t('mytr_saved'));
   render();
  };
 }
 var shown='';
 function render(){
  var a=el('app');if(!a)return;
  var key=tab+'|'+mtab+'|'+lvOpen+'|'+tpOpen+'|'+dlgOpen,same=key===shown,y=a.scrollTop;shown=key;
  var paint=function(){
   var html='';
   if(tab==='home')html=home();
   else if(tab==='mat')html=mat();
   else if(tab==='trn')html=trn();
   else if(tab==='set')html=settings();
   else html=prof();
   a.innerHTML=html;a.scrollTop=same?y:0;nav();bind();
   /* B6: в профиле лишняя иконка озвучки (Lo-Fi) скрыта; звук остаётся по тапу, переключатель — в настройках. */
   var fs=el('fxsnd');if(fs)fs.style.display=(tab==='prof')?'none':'';
   var nv=el('nav');if(nv){var nh=Math.ceil(nv.getBoundingClientRect().height);if(nh>0)document.documentElement.style.setProperty('--navh',nh+'px')}
   var pi2=el('pwaInstall'),ac=el('appc');if(pi2&&ac&&window.FoxPWA&&FoxPWA.canInstall&&FoxPWA.canInstall()){pi2.style.display='';ac.style.display=''}
   if(tab==='home'&&window.Fox2D)Fox2D.mount();
   if(tab==='home'&&window.FoxChar&&FoxChar.greet)FoxChar.greet();
  };
  if(!same&&document.startViewTransition){try{document.startViewTransition(paint);return}catch(e){}}
  paint();
 }
 return{render:render,setNav:setNav,openMat:openMat,rank:rank};
})();
window.FoxScreens=FoxScreens;
