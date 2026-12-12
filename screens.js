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
  n.innerHTML=keys.map(function(k,i){return '<button data-t="'+k+'" type="button" class="'+(tab===k?'on':'')+'">'+labels[i]+'</button>'}).join('');
  n.querySelectorAll('button').forEach(function(b){b.onclick=function(){setNav(b.getAttribute('data-t'))}});
 }
 function setNav(k){tab=k;lvOpen=null;render()}
 function home(){
  var due=(window.FoxProgress)?FoxProgress.dueWords():0;
  var opts=Object.keys(LN).map(function(k){return '<option value="'+k+'"'+(S.lang===k?' selected':'')+'>'+LN[k]+'</option>'}).join('');
  return '<div class="stage">'
   +'<div class="hero"><b>'+t('heroh')+'</b><p>'+t('heros')+'</p></div>'
   +'<div class="row sp stg-top"><h1>FoxSpeak</h1><select id="lng" aria-label="'+t('ulang')+'">'+opts+'</select></div>'
   +'<div class="fxbubble glass" id="fxb"></div>'
   +'<div class="fox-full" id="fx"><img src="fox_full.webp" alt="Fox" id="fximg"></div>'
   +'<div class="hbar">'
   +'<div class="hrow sp home-stats">'
   +'<div class="chip streak">'+(window.FoxIcons?FoxIcons.icon('flame'):'')+'<b>'+((window.FoxRetention)?FoxRetention.streak():0)+'</b><span class="mut">'+t('streak')+'</span></div>'
   +'</div>'
   +(due?'<div class="hrow hrow-rep"><button class="btn g" id="hrep" type="button"><svg class="hic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/></svg>'+t('rep').replace('{n}',due)+'</button></div>':'')
   +'<button class="btn hgo" id="hgo" type="button">'+'<svg class="hic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>'+((N[S.lang]||N.ru)[3])+'</button>'
   +'</div></div>';
 }
 function mat(){
  var tabs=[['k1','k1'],['k2','k2'],['k3','k3'],['lv','lv'],['sl','sl']];
  /* B62: живая речь с уровня A2 */
  if(['Pre-A1','A0','A1'].indexOf(myLevel())>=0){tabs.pop();if(mtab==='sl')mtab='k1'}
  var head='<div class="tabs">'+tabs.map(function(x){
   return '<button class="pill'+(mtab===x[0]?' sel':'')+'" data-m="'+x[0]+'" type="button">'+t(x[1])+'</button>';
  }).join('')+'</div>';
  var body='';
  if(mtab==='k1'){
   /* B25: у каждого местоимения только своя форма */
   var rows=PR.map(function(p,i){var s=cf(p.charAt(0).toUpperCase()+p.slice(1),CO[i]);return '<button class="pill" data-say="'+esc(s)+'" type="button">'+esc(s)+'</button>'}).join('');
   var rows2=(typeof PR2!=='undefined')?PR2.map(function(p){return CO2.map(function(c){var s=cf2(p,c);return '<button class="pill" data-say="'+esc(s)+'" type="button">'+esc(s)+'</button>'}).join('')}).join(''):'';
   body='<h2>'+t('k1')+'</h2><p class="mut">'+t('k1p')+'</p><div class="pills">'+rows+rows2+'</div><h2>'+t('uq')+'</h2><div class="pills">'+QS.map(function(q){return '<button class="pill" data-say="'+esc(q)+'" type="button">'+esc(q)+'</button>'}).join('')+'</div>';
  }else if(mtab==='k2'){
   var alpha=(typeof ALPHA_IPA!=='undefined')?ALPHA_IPA:ALPHA;
   var dig=(typeof DIG_IPA!=='undefined')?DIG_IPA:DIG;
   body='<h2>'+t('k2')+'</h2><p class="mut">'+t('k2p')+'</p><div class="kb">'+alpha.map(function(a){var L=a.split(' ')[0];/* B61: без транскрипции, с кнопкой звука */var w=a.split(' ').pop(),sp=FoxIcons.icon('speaker');return '<button class="pill" data-say="'+esc(L+', '+w)+'" type="button">'+sp+' '+esc(L+' · '+w)+'</button>'}).join('')+'</div><h2>'+t('usnd')+'</h2><table>'+dig.map(function(d){return '<tr><td data-say="'+esc(d[2])+'">'+d[0]+'</td><td data-say="'+esc(d[2])+'">'+d[2]+'</td><td><button class="pill" data-say="'+esc(d[2])+'" type="button" aria-label="'+esc(d[2])+'">'+FoxIcons.icon('speaker')+'</button></td></tr>'}).join('')+'</table>';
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
    body='<div class="row sp"><h2>'+lvOpen+'</h2><button class="btn g" id="lvb" type="button">'+t('uback')+'</button></div><p class="mut">'+(LVLT[lvOpen]||'')+'</p><table>'+list.map(function(i){var p=PHRASES[i];var my=window.FoxMyTr&&FoxMyTr.get(p.id,S.lang);return '<tr><td data-say="'+esc(p.e.join(' '))+'">'+(window.FoxIcons?FoxIcons.icon('speaker','td-ic'):'')+esc(p.e.join(' '))+'</td><td>'+esc(P(p))+(my?' <span class="mut" style="font-size:11px">(ваш)</span>':'')+' <button class="pill" data-myt="'+p.id+'" type="button" style="font-size:11px;padding:3px 8px;margin-left:4px">'+(my?t('mytr_reset'):t('suggest'))+'</button></td></tr>'}).join('')+'</table>';
   }
  }
  return head+body;
 }
 function trn(){
  /* WCAG AA: белый текст требует фон с контрастом >=4.5:1 (оранж/зелень темнее). */
  var cards=[['dub','n1','#C2410C','film','g1s'],['rhy','n2','#047857','music','g2s']];
  var dl=(typeof DLG!=='undefined')?DLG:[];
  var dcards=dl.map(function(d){
   return '<button class="glass lvc" data-dlg="'+d.id+'" type="button" style="font-size:15px"><span class="dlg-ic">'+(window.FoxIcons?FoxIcons.emoji(d.em):d.em)+'</span><b>'+esc(d.name)+'</b><span class="mut">'+d.lvl+' · '+d.lines.length+' '+t('lines')+'</span></button>';
  }).join('');
  return '<h2>'+t('talk')+'</h2><p class="mut">'+t('talkp')+'</p>'
   +'<button class="btn big" id="talkopen" type="button">'+t('talkgo')+'</button>'
   +'<h2>'+t('trn')+'</h2><div class="trgrid">'+cards.map(function(c){
   return '<button class="trc" data-g="'+c[0]+'" type="button" style="background:'+c[2]+'"><span class="tre">'+(window.FoxIcons?FoxIcons.icon(c[3]):c[3])+'</span><b>'+t(c[1])+'</b><span style="font-size:12px;font-weight:600">'+t(c[4])+'</span></button>';
  }).join('')
  /* B57: один список, дубли убраны */
  +[['listen','speaker','#1E5FB8'],['memory','puzzle','#047857'],['lightning','flame','#DC2626'],['anagram','pen','#7C3AED'],['methods','bulb','#B45309'],['say','mic','#0F766E']].map(function(c){
    return '<button class="trc" data-train="'+c[0]+'" type="button" style="background:'+c[2]+'"><span class="tre">'+(window.FoxIcons?FoxIcons.icon(c[1]):'')+'</span><b>'+t('tr_'+c[0])+'</b></button>';
   }).join('')+'</div>'
   +'<h2>'+t('dlgh')+'</h2><p class="mut">'+t('dlgp')+'</p><div class="lvgrid">'+dcards+'</div>'
   +'<h2>'+t('vk')+'</h2><p class="mut">'+t('vkp')+'</p><button class="btn big" id="vopen" type="button">'+t('vk')+'</button>'
   +'<div style="margin-top:18px"><button class="btn g" id="fbtop" type="button">'+t('sgt')+'</button></div>';
 }
 /* B81: 5..30 секунд, дальше ∞ (0 = без таймера) */
 function secNow(){return S.timer==null?12:S.timer}
 function secTxt(){return secNow()?secNow()+' c':'∞'}
 function stepSec(d){
  var v=secNow()||31;v=Math.max(5,Math.min(31,v+d));S.timer=v>30?0:v;save();el('tmv').textContent=secTxt();
 }
 function x(v){return (+v).toFixed(1)+'×'}
 function pc(v){return Math.round(v*100)+'%'}
 function settings(){
  var accs=[['en-US','uv1'],['en-GB','uv2'],['en-CA','uv3'],['en-AU','uv4']];
  var diffs=[['low','d1'],['mid','d2'],['high','d3'],['auto','d4']];
  return '<h2>'+t('set')+'</h2>'
   +'<div class="glass setc"><h3>'+t('lesson')+'</h3><p class="mut">'+t('timerp')+'</p>'
   +'<div class="step"><button class="pill" id="tmm" type="button" aria-label="-">−</button><b id="tmv">'+secTxt()+'</b><button class="pill" id="tmp" type="button" aria-label="+">+</button></div>'
   +'<p class="mut" style="margin-top:12px">'+t('dtx')+'</p>'
   +'<div class="g2">'+diffs.map(function(d){return '<button class="pill'+(S.diff===d[0]?' sel':'')+'" data-diff="'+d[0]+'" type="button">'+t(d[1])+'</button>'}).join('')+'</div>'
   +'<p class="mut" style="margin-top:12px">'+t('smode')+'</p>'
   +'<div class="g2">'+[['normal','smn'],['calm','smc'],['fast','smf']].map(function(d){return '<button class="pill'+((S.smode||'normal')===d[0]?' sel':'')+'" data-smode="'+d[0]+'" type="button">'+t(d[1])+'</button>'}).join('')+'</div>'
   +'</div><div class="glass setc"><h3>'+t('voice')+'</h3>'
   +'<div class="g2">'+accs.map(function(a){return '<button class="pill'+(S.acc===a[0]?' sel':'')+'" data-acc="'+a[0]+'" type="button">'+t(a[1])+'</button>'}).join('')+'</div>'
   +'<label class="mut slab" for="rr"><span>'+t('sp')+'</span><b id="rrv">'+x(S.rate||1)+'</b></label><input type="range" id="rr" min="0.6" max="1.4" step="0.1" value="'+(S.rate||1)+'">'
   +'<label class="mut slab" for="pp"><span>'+t('pt')+'</span><b id="ppv">'+x(S.pitch||1)+'</b></label><input type="range" id="pp" min="0.6" max="1.6" step="0.1" value="'+(S.pitch||1)+'">'
   +'<label class="mut slab" for="vv"><span>'+t('vl')+'</span><b id="vvv">'+pc(S.vol==null?1:S.vol)+'</b></label><input type="range" id="vv" min="0" max="1" step="0.1" value="'+(S.vol==null?1:S.vol)+'">'
   +'<button class="btn g" id="chkv" type="button">'+t('chkv')+'</button>'
   +'</div><div class="glass setc"><h3>'+t('lf')+'</h3><div class="pills">'+[1,2,3,4,5].map(function(i){return '<button class="pill'+((S.lofiTrack||1)===i?' sel':'')+'" data-tr="'+i+'" type="button">'+i+'</button>'}).join('')+'</div>'
   +'<button class="btn g" id="mtoggle" type="button">'+(S.lofi?t('voff'):t('von'))+'</button>'
   +'</div><div class="glass setc"><h3>'+t('bell')+'</h3><button class="btn g" id="icsb" type="button">'+t('bell')+'</button>'
   +'</div><div class="glass setc"><h3>'+t('fbk')+'</h3><button class="btn g" id="fb" type="button">'+t('sgt')+'</button>'
   +'</div><div class="glass setc" id="appc" style="display:none"><h3>'+t('app')+'</h3><button class="btn g" id="pwaInstall" type="button" style="display:none">'+t('install')+'</button>'
   +'</div>';
 }
 function prof(){
  var done=(window.FoxProgress&&typeof PHRASES!=='undefined')?FoxProgress.doneCount():0;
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
  document.querySelectorAll('[data-train]').forEach(function(b){b.onclick=function(){if(window.FoxTrain)FoxTrain.start(b.getAttribute('data-train'))}});
  document.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){say(b.getAttribute('data-say'),'en-US')}});
 document.querySelectorAll('[data-myt]').forEach(function(b){b.onclick=function(){myTrDialog(+b.getAttribute('data-myt'))}});
  document.querySelectorAll('[data-q]').forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-q'),k=+b.getAttribute('data-k');if(k===CH2[i].q[2]){b.classList.add('sel');FoxAudio.sfx(FoxAudio.SND.ok)}else{FoxAudio.sfx(FoxAudio.SND.no)}}});
  document.querySelectorAll('[data-acc]').forEach(function(b){b.onclick=function(){S.acc=b.getAttribute('data-acc');save();document.querySelectorAll('[data-acc]').forEach(function(x){x.classList.toggle('sel',x===b)});if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on)}});
  document.querySelectorAll('[data-diff]').forEach(function(b){b.onclick=function(){S.diff=b.getAttribute('data-diff');save();document.querySelectorAll('[data-diff]').forEach(function(x){x.classList.toggle('sel',x===b)});if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on)}});
  document.querySelectorAll('[data-smode]').forEach(function(b){b.onclick=function(){S.smode=b.getAttribute('data-smode');save();document.querySelectorAll('[data-smode]').forEach(function(x){x.classList.toggle('sel',x===b)});if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.on)}});
  var tm=el('tmm');if(tm)tm.onclick=function(){stepSec(-1)};
  var tq=el('tmp');if(tq)tq.onclick=function(){stepSec(1)};
  document.querySelectorAll('[data-tr]').forEach(function(b){b.onclick=function(){FoxMusic.setTrack(+b.getAttribute('data-tr'));document.querySelectorAll('[data-tr]').forEach(function(x){x.classList.toggle('sel',x===b)})}});
  var mt=el('mtoggle');if(mt)mt.onclick=function(){FoxMusic.toggle();mt.textContent=S.lofi?t('voff'):t('von')};
  function fillTrack(r){if(!r)return;var mn=+r.min||0,mx=+r.max||100,v=+r.value;var p=mx>mn?((v-mn)/(mx-mn))*100:0;r.style.setProperty('--fill',p.toFixed(1)+'%')}
  ['rr','pp','vv'].forEach(function(id){var r=el(id);if(r)fillTrack(r)});
  var rr=el('rr');if(rr)rr.oninput=function(){S.rate=+rr.value;el('rrv').textContent=x(rr.value);fillTrack(rr);save()};
  var pp=el('pp');if(pp)pp.oninput=function(){S.pitch=+pp.value;el('ppv').textContent=x(pp.value);fillTrack(pp);save()};
  var vv=el('vv');if(vv)vv.oninput=function(){S.vol=+vv.value;el('vvv').textContent=pc(vv.value);fillTrack(vv);save()};
  var cv=el('chkv');if(cv)cv.onclick=function(){say('Hello! I am your fox. Let us practice English.','en-US')};
  var ic=el('icsb');if(ic)ic.onclick=function(){if(window.FoxExtras)FoxExtras.ics()};
  var fb=el('fb');if(fb)fb.onclick=function(){if(window.FoxExtras)FoxExtras.feedback()};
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
  d.className='ov';d.id='mytrov';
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
  var key=tab+'|'+mtab+'|'+lvOpen,same=key===shown,y=a.scrollTop;shown=key;
  var paint=function(){
   var html='';
   if(tab==='home')html=home();
   else if(tab==='mat')html=mat();
   else if(tab==='trn')html=trn();
   else if(tab==='set')html=settings();
   else html=prof();
   a.innerHTML=html;a.scrollTop=same?y:0;nav();bind();
   var nv=el('nav');if(nv){var nh=Math.ceil(nv.getBoundingClientRect().height);if(nh>0)document.documentElement.style.setProperty('--navh',nh+'px')}
   var pi2=el('pwaInstall'),ac=el('appc');if(pi2&&ac&&window.FoxPWA&&FoxPWA.canInstall&&FoxPWA.canInstall()){pi2.style.display='';ac.style.display=''}
   if(tab==='home'&&window.Fox2D)Fox2D.mount();
   if(tab==='home'&&window.FoxChar&&FoxChar.greet)FoxChar.greet();
  };
  if(!same&&document.startViewTransition){try{document.startViewTransition(paint);return}catch(e){}}
  paint();
 }
 return{render:render,setNav:setNav,rank:rank};
})();
window.FoxScreens=FoxScreens;
