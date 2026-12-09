/* FoxSpeak — screens.js: 5 вкладок, разговор с Лисом, диалоги, сленг, рекорды. */
'use strict';
const FoxScreens=(()=>{
 let tab='home',mtab='k1',lvOpen=null;
 function el(id){return document.getElementById(id)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function rank(){var w=S.words||0;if(w>=3000)return t('r4');if(w>=1200)return t('r3');if(w>=400)return t('r2');return t('r1')}
 function week(){
  var out=[],d=new Date();
  for(var i=6;i>=0;i--){
   var x=new Date(d.getTime()-i*864e5),k=x.toISOString().slice(0,10),n=(S.days&&S.days[k])||0;
   out.push('<div style="flex:1;text-align:center"><div style="height:'+(6+Math.min(34,n/2))+'px;background:'+(n?'var(--or)':'var(--border)')+';border-radius:6px"></div><div class="mut" style="font-size:10px;margin-top:4px">'+x.getDate()+'</div></div>');
  }
  return '<div class="row" style="gap:6px;align-items:flex-end;height:56px">'+out.join('')+'</div>';
 }
 function myLevel(){
  if(typeof PHRASES==='undefined'||!PHRASES.length)return 'Pre-A1';
  var done=Object.keys(S.learned||{}).length,lv='Pre-A1';
  for(var i=0;i<LVL.length;i++){if(done>=Math.round(PHRASES.length*(i+1)/LVL.length*0.5))lv=LVL[i]}
  return lv;
 }
 function nav(){
  var n=el('nav');if(!n)return;
  var names=N[S.lang]||N.ru;
  var keys=['home','mat','trn','set','prof'];
  var labels=[names[0],names[1],t('trn'),t('set'),names[2]];
  n.innerHTML=keys.map(function(k,i){return '<button data-t="'+k+'" type="button" class="'+(tab===k?'on':'')+'">'+labels[i]+'</button>'}).join('');
  n.querySelectorAll('button').forEach(function(b){b.onclick=function(){setNav(b.getAttribute('data-t'))}});
 }
 function setNav(k){tab=k;lvOpen=null;render()}
 function home(){
  var due=(window.FoxProgress)?FoxProgress.dueWords():0;
  var opts=Object.keys(LN).map(function(k){return '<option value="'+k+'"'+(S.lang===k?' selected':'')+'>'+LN[k]+'</option>'}).join('');
  return '<div class="stage">'
   +'<div class="row sp stg-top"><h1>FoxSpeak</h1><select id="lng" aria-label="'+t('ulang')+'">'+opts+'</select></div>'
   +'<div class="fxbubble glass" id="fxb"></div>'
   +'<div class="fox-full" id="fx"><img src="fox_full.webp" alt="Fox" id="fximg"></div>'
   +'<div class="hbar">'
   +'<div class="hrow sp home-stats">'
   +'<div class="chip streak">'+(window.FoxIcons?FoxIcons.icon('flame'):'')+'<b>'+((window.FoxRetention)?FoxRetention.streak():0)+'</b><span class="mut">'+t('streak')+'</span></div>'
   +'<div class="chip goalwrap">'+((window.FoxRetention)?FoxRetention.ring(FoxRetention.goalPct(),40):'')+'<span><b>'+(S.today||0)+'</b>/'+((window.FoxRetention)?FoxRetention.goal():60)+'</span></div>'
   +'</div>'
   +'<div class="hrow"><button class="btn g" id="hrep" type="button">'+(due?t('rep').replace('{n}',due):t('repz'))+'</button></div>'
   +'<button class="btn hgo" id="hgo" type="button">'+((N[S.lang]||N.ru)[3])+'</button>'
   +'</div></div>';
 }
 function mat(){
  var tabs=[['k1','k1'],['k2','k2'],['k3','k3'],['lv','lv'],['sl','sl']];
  var head='<div class="tabs">'+tabs.map(function(x){
   return '<button class="pill'+(mtab===x[0]?' sel':'')+'" data-m="'+x[0]+'" type="button">'+t(x[1])+'</button>';
  }).join('')+'</div>';
  var body='';
  if(mtab==='k1'){
   var rows=PR.map(function(p){return CO.map(function(c){return '<button class="pill" data-say="'+esc(cf(p,c))+'" type="button">'+esc(cf(p,c))+'</button>'}).join('')}).join('');
   var rows2=(typeof PR2!=='undefined')?PR2.map(function(p){return CO2.map(function(c){var s=cf2(p,c);return '<button class="pill" data-say="'+esc(s)+'" type="button">'+esc(s)+'</button>'}).join('')}).join(''):'';
   body='<h2>'+t('k1')+'</h2><p class="mut">'+t('k1p')+'</p><div class="pills">'+rows+rows2+'</div><h2>'+t('uq')+'</h2><div class="pills">'+QS.map(function(q){return '<button class="pill" data-say="'+esc(q)+'" type="button">'+esc(q)+'</button>'}).join('')+'</div>';
  }else if(mtab==='k2'){
   var alpha=(typeof ALPHA_IPA!=='undefined')?ALPHA_IPA:ALPHA;
   var dig=(typeof DIG_IPA!=='undefined')?DIG_IPA:DIG;
   body='<h2>'+t('k2')+'</h2><p class="mut">'+t('k2p')+'</p><div class="kb">'+alpha.map(function(a){var L=a.split(' ')[0];return '<button class="pill" data-say="'+esc(L)+'" type="button">'+esc(a)+'</button>'}).join('')+'</div><h2>'+t('usnd')+'</h2><table>'+dig.map(function(d){return '<tr><td data-say="'+esc(d[2])+'">'+d[0]+' '+d[1]+'</td><td data-say="'+esc(d[2])+'">'+d[2]+'</td></tr>'}).join('')+'</table>';
  }else if(mtab==='k3'){
   body='<h2>'+t('k3')+'</h2><p class="mut">'+t('ush27')+'</p>'+CH2.map(function(c,i){
    var ti=(typeof shT==='function')?shT(i,'title',c.ti):c.ti;
    var ru=(typeof shT==='function')?shT(i,'rule',c.ru):c.ru;
    var ex=c.r.map(function(r,k){var tr=(typeof shT==='function')?shT(i,'ex'+(k+1),r[0]):r[0];return '<tr><td>'+esc(tr)+'</td><td data-say="'+esc(r[1])+'">'+esc(r[1])+'</td></tr>'}).join('');
    var qz=(typeof shT==='function')?shT(i,'quiz',c.q[0]):c.q[0];
    var qa='<div class="mut" style="margin-top:8px">'+esc(qz)+'</div><div class="pills">'+c.q[1].map(function(o,k){return '<button class="pill" data-q="'+i+'" data-k="'+k+'" type="button">'+esc(o)+'</button>'}).join('')+'</div>';
    return '<details class="glass" style="padding:12px;margin-bottom:8px"><summary><b>'+esc(ti)+'</b></summary><p>'+esc(ru)+'</p><table>'+ex+'</table>'+qa+'</details>';
   }).join('');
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
   if(lvOpen===null){
    body='<h2>'+t('lv')+'</h2><div class="lvgrid">'+LVL.map(function(l){
     var n=0;for(var i=0;i<PHRASES.length;i++){if(PHRASES[i].lvl===l)n++}
     return '<button class="glass lvc" data-lv="'+l+'" type="button"><b>'+l+'</b><span class="mut">'+n+'</span></button>';
    }).join('')+'</div>';
   }else{
    var list=[];for(var i=0;i<PHRASES.length;i++){if(PHRASES[i].lvl===lvOpen)list.push(i)}
    body='<div class="row sp"><h2>'+lvOpen+'</h2><button class="btn g" id="lvb" type="button">'+t('uback')+'</button></div><p class="mut">'+(LVLT[lvOpen]||'')+'</p><table>'+list.map(function(i){var p=PHRASES[i];return '<tr><td data-say="'+esc(p.e.join(' '))+'">'+(window.FoxIcons?FoxIcons.icon('speaker','td-ic'):'')+esc(p.e.join(' '))+'</td><td>'+esc(P(p))+'</td></tr>'}).join('')+'</table>';
   }
  }
  return head+body;
 }
 function trn(){
  /* WCAG AA: белый текст требует фон с контрастом >=4.5:1 (оранж/зелень темнее). */
  var cards=[['dub','n1','#C2410C','film','g1s'],['rhy','n2','#047857','music','g2s'],['sha','n3','#7C3AED','mic','g3s'],['trl','n4','#B45309','paw','g4s']];
  var dl=(typeof DLG!=='undefined')?DLG:[];
  var dcards=dl.map(function(d){
   return '<button class="glass lvc" data-dlg="'+d.id+'" type="button" style="font-size:15px"><span class="dlg-ic">'+(window.FoxIcons?FoxIcons.emoji(d.em):d.em)+'</span><b>'+esc(d.name)+'</b><span class="mut">'+d.lvl+' · '+d.lines.length+' '+t('lines')+'</span></button>';
  }).join('');
  return '<h2>'+t('talk')+'</h2><p class="mut">'+t('talkp')+'</p>'
   +'<button class="btn big" id="talkopen" type="button">'+t('talkgo')+'</button>'
   +'<h2>'+t('trn')+'</h2><div class="trgrid">'+cards.map(function(c){
   return '<button class="trc" data-g="'+c[0]+'" type="button" style="background:'+c[2]+'"><span class="tre">'+(window.FoxIcons?FoxIcons.icon(c[3]):c[3])+'</span><b>'+t(c[1])+'</b><span style="font-size:12px;font-weight:600">'+t(c[4])+'</span></button>';
  }).join('')+'</div>'
   +'<h2>'+t('dlgh')+'</h2><p class="mut">'+t('dlgp')+'</p><div class="lvgrid">'+dcards+'</div>'
   +'<h2>'+t('newtr')+'</h2><div class="trgrid">'+[['listen','speaker','#2563EB'],['memory','puzzle','#047857'],['lightning','flame','#DC2626'],['anagram','pen','#7C3AED'],['methods','bulb','#B45309']].map(function(c){
    return '<button class="trc" data-t="'+c[0]+'" type="button" style="background:'+c[2]+'"><span class="tre">'+(window.FoxIcons?FoxIcons.icon(c[1]):'')+'</span><b>'+t('tr_'+c[0])+'</b></button>';
   }).join('')+'</div>'
   +'<h2>'+t('vk')+'</h2><p class="mut">'+t('vkp')+'</p><button class="btn big" id="vopen" type="button">'+t('vk')+'</button>'
   +'<div style="margin-top:18px"><button class="btn g" id="fbtop" type="button">'+t('sgt')+'</button></div>';
 }
 function settings(){
  var accs=[['en-US','uv1'],['en-GB','uv2'],['en-CA','uv3'],['en-AU','uv4']];
  var timers=[12,14,16,18,20,0];
  var diffs=[['low','d1'],['mid','d2'],['high','d3'],['auto','d4']];
  var icons=['speaker','ear','mask','image','puzzle','tools'];
  var mh='';
  for(var i=0;i<6;i++){
   mh+='<details class="glass" style="padding:14px;margin-bottom:8px"><summary style="display:flex;gap:10px;align-items:center"><span class="mh-ic">'+(window.FoxIcons?FoxIcons.icon(icons[i]):'')+'</span><span><b>'+t('mt'+(i+1))+'</b><br><span class="mut">'+t('ms'+(i+1))+'</span></span></summary><p style="margin-top:10px">'+t('mx'+(i+1))+'</p></details>';
  }
  return '<h2>'+t('set')+'</h2>'
   +'<h3 style="margin-top:14px">'+t('lesson')+'</h3><p class="mut">'+t('timerp')+'</p>'
   +'<div class="pills">'+timers.map(function(x){return '<button class="pill'+(S.timer===x?' sel':'')+'" data-tm="'+x+'" type="button">'+(x?x+'s':'∞')+'</button>'}).join('')+'</div>'
   +'<p class="mut" style="margin-top:12px">'+t('goal')+'</p>'
   +'<div class="pills">'+[30,60,90,120].map(function(x){return '<button class="pill'+(((S.goal||60)===x)?' sel':'')+'" data-goal="'+x+'" type="button">'+x+'</button>'}).join('')+'</div>'
   +'<p class="mut" style="margin-top:12px">'+t('dtx')+'</p>'
   +'<div class="g2">'+diffs.map(function(d){return '<button class="pill'+(S.diff===d[0]?' sel':'')+'" data-diff="'+d[0]+'" type="button">'+t(d[1])+'</button>'}).join('')+'</div>'
   +'<h3 style="margin-top:18px">'+t('voice')+'</h3>'
   +'<div class="g2">'+accs.map(function(a){return '<button class="pill'+(S.acc===a[0]?' sel':'')+'" data-acc="'+a[0]+'" type="button">'+t(a[1])+'</button>'}).join('')+'</div>'
   +'<label class="mut" for="rr">'+t('sp')+'</label><input type="range" id="rr" min="0.6" max="1.4" step="0.1" value="'+(S.rate||1)+'">'
   +'<label class="mut" for="pp">'+t('pt')+'</label><input type="range" id="pp" min="0.6" max="1.6" step="0.1" value="'+(S.pitch||1)+'">'
   +'<label class="mut" for="vv">'+t('vl')+'</label><input type="range" id="vv" min="0" max="1" step="0.1" value="'+(S.vol||1)+'">'
   +'<button class="btn g" id="chkv" type="button">'+t('chkv')+'</button>'
   +'<h3 style="margin-top:18px">'+t('lf')+'</h3><div class="pills">'+[1,2,3,4,5].map(function(i){return '<button class="pill'+((S.lofiTrack||1)===i?' sel':'')+'" data-tr="'+i+'" type="button">'+i+'</button>'}).join('')+'</div>'
   +'<button class="btn g" id="mtoggle" type="button">'+(S.lofi?t('voff'):t('von'))+'</button>'
   +'<h3 style="margin-top:18px">'+t('howto')+'</h3>'+mh
   +'<h3 style="margin-top:18px">'+t('bell')+'</h3><button class="btn g" id="icsb" type="button">'+t('bell')+'</button>'
   +'<h3 style="margin-top:18px">'+t('fbk')+'</h3><button class="btn g" id="fb" type="button">'+t('sgt')+'</button>'
   +'<h3 style="margin-top:18px">'+t('export')+'</h3><div class="g2"><button class="btn g" id="expb" type="button">'+t('exportbase')+'</button><button class="btn g" id="expv" type="button">'+t('exportvoc')+'</button></div><button class="btn g" id="expj" type="button" style="width:100%;margin-top:8px">'+t('exportjson')+'</button>'
   +'<h3 style="margin-top:18px">'+t('app')+'</h3><div class="g2"><button class="btn g" id="pwaInstall" type="button" style="display:none">'+t('install')+'</button><button class="btn g" id="notifb" type="button">'+(S.notif?t('notif_on'):t('notif'))+'</button></div>';
 }
 function prof(){
  var done=Object.keys(S.learned||{}).length;
  var total=(typeof PHRASES!=='undefined')?PHRASES.length:0;
  var voc=Object.keys(S.vocab||{}).length;
  var mins=Math.round((S.secs||0)/60);
  var rec=(window.FoxRecord)?FoxRecord.panel():'';
  return '<h2>'+rank()+'</h2>'
   +'<div class="glass" style="padding:16px;margin-bottom:12px"><div class="row sp"><span class="mut">'+t('mylvl')+'</span><b style="font-size:22px">'+myLevel()+'</b></div><div class="bar" style="margin-top:8px"><i style="width:'+(total?Math.round(done/total*100):0)+'%"></i></div><div class="mut" style="margin-top:6px">'+t('learned2').replace('{a}',done).replace('{b}',total)+'</div></div>'
   +rec
   +'<div class="grid" style="margin-bottom:12px">'
   +'<div class="glass" style="padding:14px;text-align:center"><b style="font-size:24px">'+(S.words||0)+'</b><div class="mut">'+t('wtotal')+'</div></div>'
   +'<div class="glass" style="padding:14px;text-align:center"><b style="font-size:24px">'+mins+'</b><div class="mut">'+t('mins')+'</div></div>'
   +'<div class="glass" style="padding:14px;text-align:center"><b style="font-size:24px">'+voc+'</b><div class="mut">'+t('wvoc')+'</div></div>'
   +'<div class="glass" style="padding:14px;text-align:center"><b style="font-size:24px">'+(S.today||0)+'</b><div class="mut">'+t('wtoday')+'</div></div></div>'
   +'<div class="glass" style="padding:14px"><div class="mut" style="margin-bottom:8px">'+t('week')+'</div>'+week()+'</div>'
   +'<div class="glass" style="padding:14px;margin-top:12px"><div class="row sp"><span class="mut">'+t('streak')+'</span><b style="font-size:22px">'+((window.FoxRetention)?FoxRetention.streak():0)+'</b></div><div class="row sp" style="margin-top:6px"><span class="mut">'+t('beststreak')+'</span><b>'+((window.FoxRetention)?FoxRetention.best():0)+'</b></div></div>'
   +'<h2>'+t('ach')+' <span class="mut">'+((window.FoxRetention)?FoxRetention.unlocked():0)+'/'+((window.FoxRetention)?FoxRetention.ACH.length:0)+'</span></h2>'
   +((window.FoxRetention)?FoxRetention.grid():'')
   +'<div style="margin-top:14px"><button class="btn g" id="goset" type="button">'+t('set')+'</button></div>';
 }
 function bind(){
  var lng=el('lng');if(lng)lng.onchange=function(){S.lang=lng.value;save();render()};
  var go=el('hgo');if(go)go.onclick=function(){if(window.FoxSprint)FoxSprint.open()};
  var rep=el('hrep');if(rep)rep.onclick=function(){if(window.FoxSprint)FoxSprint.open()};
  var gs=el('goset');if(gs)gs.onclick=function(){setNav('set')};
  var tk=el('talkopen');if(tk)tk.onclick=function(){if(window.FoxTalk)FoxTalk.open()};
  var vo=el('vopen');if(vo)vo.onclick=function(){if(window.FoxExtras)FoxExtras.voc()};
  var fbt=el('fbtop');if(fbt)fbt.onclick=function(){if(window.FoxExtras)FoxExtras.feedback()};
  document.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){mtab=b.getAttribute('data-m');lvOpen=null;render()}});
  document.querySelectorAll('[data-lv]').forEach(function(b){b.onclick=function(){lvOpen=b.getAttribute('data-lv');render()}});
  document.querySelectorAll('[data-dlg]').forEach(function(b){b.onclick=function(){if(window.FoxDialog)FoxDialog.open(b.getAttribute('data-dlg'))}});
  var lvb=el('lvb');if(lvb)lvb.onclick=function(){lvOpen=null;render()};
  document.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){FoxGames.start(b.getAttribute('data-g'))}});
  /* B49: только карточки тренажёров внутри #app; nav-кнопки тоже несут data-t и живут вне #app. */
  document.querySelectorAll('#app [data-t]').forEach(function(b){b.onclick=function(){if(window.FoxTrain)FoxTrain.start(b.getAttribute('data-t'))}});
  document.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){say(b.getAttribute('data-say'),'en-US')}});
  document.querySelectorAll('[data-q]').forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-q'),k=+b.getAttribute('data-k');if(k===CH2[i].q[2]){b.classList.add('sel');FoxAudio.sfx(FoxAudio.SND.ok)}else{FoxAudio.sfx(FoxAudio.SND.no)}}});
  document.querySelectorAll('[data-acc]').forEach(function(b){b.onclick=function(){S.acc=b.getAttribute('data-acc');save();render()}});
  document.querySelectorAll('[data-diff]').forEach(function(b){b.onclick=function(){S.diff=b.getAttribute('data-diff');save();render()}});
  document.querySelectorAll('[data-tm]').forEach(function(b){b.onclick=function(){S.timer=+b.getAttribute('data-tm');save();render()}});
  document.querySelectorAll('[data-goal]').forEach(function(b){b.onclick=function(){S.goal=+b.getAttribute('data-goal');save();render()}});
  document.querySelectorAll('[data-tr]').forEach(function(b){b.onclick=function(){FoxMusic.setTrack(+b.getAttribute('data-tr'));render()}});
  var mt=el('mtoggle');if(mt)mt.onclick=function(){FoxMusic.toggle();render()};
  var rr=el('rr');if(rr)rr.oninput=function(){S.rate=+rr.value;save()};
  var pp=el('pp');if(pp)pp.oninput=function(){S.pitch=+pp.value;save()};
  var vv=el('vv');if(vv)vv.oninput=function(){S.vol=+vv.value;save()};
  var cv=el('chkv');if(cv)cv.onclick=function(){say('Hello! I am your fox. Let us practice English.','en-US')};
  var ic=el('icsb');if(ic)ic.onclick=function(){if(window.FoxExtras)FoxExtras.ics()};
  var fb=el('fb');if(fb)fb.onclick=function(){if(window.FoxExtras)FoxExtras.feedback()};
  var eb=el('expb');if(eb)eb.onclick=function(){if(window.FoxExtras)FoxExtras.exportBase()};
  var ev=el('expv');if(ev)ev.onclick=function(){if(window.FoxExtras)FoxExtras.exportVocab()};
  var ej=el('expj');if(ej)ej.onclick=function(){if(window.FoxExtras)FoxExtras.exportJson()};
  var pi=el('pwaInstall');if(pi)pi.onclick=function(){if(window.FoxPWA)FoxPWA.install()};
  var nb=el('notifb');if(nb)nb.onclick=function(){if(window.FoxPWA)FoxPWA.askNotif()};
  if(window.FoxRecord&&FoxRecord.bindPanel)FoxRecord.bindPanel();
 }
 function render(){
  var a=el('app');if(!a)return;
  var paint=function(){
   var html='';
   if(tab==='home')html=home();
   else if(tab==='mat')html=mat();
   else if(tab==='trn')html=trn();
   else if(tab==='set')html=settings();
   else html=prof();
   a.innerHTML=html;a.scrollTop=0;nav();bind();
   if(tab==='home'&&window.Fox2D)Fox2D.mount();
   if(tab==='home'&&window.FoxChar&&FoxChar.greet)FoxChar.greet();
  };
  if(document.startViewTransition){try{document.startViewTransition(paint);return}catch(e){}}
  paint();
 }
 return{render:render,setNav:setNav,rank:rank};
})();
window.FoxScreens=FoxScreens;
