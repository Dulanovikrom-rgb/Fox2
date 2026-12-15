/* FoxSpeak 2.0 — audio.js: голос, тик, вибрация, сигналы, тосты. */
'use strict';
let ac=null;
const AC=()=>ac=ac||new(window.AudioContext||window.webkitAudioContext)();
/* Lively voice: prefer natural/neural voices, skip compact/robotic ones. */
let vcache={};
function vlist(){try{return speechSynthesis.getVoices()||[]}catch(e){return []}}
function hasLang(lang){
 const b=String(lang||'').slice(0,2).toLowerCase();
 return vlist().some(v=>v.lang&&v.lang.toLowerCase().replace('_','-').startsWith(b));
}
function pickVoice(lang){
 if(!window.speechSynthesis)return null;
 const key=lang||'en-US';
 if(vcache[key]!==undefined)return vcache[key];
 const all=vlist();
 if(!all.length)return null;
 const b=key.slice(0,2).toLowerCase();
 let list=all.filter(v=>v.lang&&v.lang.toLowerCase().replace('_','-').startsWith(b));
 if(!list.length)list=all;
 const score=v=>{
  const n=(v.name||'').toLowerCase();let sc=0;
  if(/natural|neural|online|premium|enhanced|siri/.test(n))sc+=60;
  if(/google/.test(n))sc+=30;
  if(/female|aria|jenny|sonia|zira|samantha|ava|zoe|nicky|karen|serena|moira|tessa|fiona|milena|katya/.test(n))sc+=18;
  if(/compact|espeak|robot|david|mark/.test(n))sc-=40;
  if(v.lang&&v.lang.toLowerCase().replace('_','-')===key.toLowerCase())sc+=12;
  if(v.localService)sc+=4;
  return sc;
 };
 vcache[key]=list.slice().sort((x,y)=>score(y)-score(x))[0]||null;
 return vcache[key];
}
try{if(window.speechSynthesis&&speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',()=>{vcache={}})}catch(e){}
function say(txt,lang,mood){
 if(!window.speechSynthesis)return;
 const u=new SpeechSynthesisUtterance(txt);
 u.lang=lang||S.acc;
 const v=pickVoice(u.lang);if(v)u.voice=v;
 const cheer=mood==='cheer';
 u.rate=Math.min(1.6,(S.rate||1)*(cheer?1.06:1));
 u.pitch=Math.min(2,(S.pitch||1)*(cheer?1.15:1));
 u.volume=S.vol;
 if(window.Fox2D)Fox2D.sync(u);
 const fx=$('#fx');
 if(fx){fx.classList.add('talk');u.onend=u.onerror=()=>fx.classList.remove('talk')}
 speechSynthesis.cancel();speechSynthesis.speak(u);
}
function hap(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function tick(){try{if(!S.vol)return;AC();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=620;g.gain.value=.05*S.vol;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.07);o.stop(ac.currentTime+.08)}catch(e){}}
function beep(accent){try{AC();ac.resume&&ac.resume();const T=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=accent?1200:800;g.gain.setValueAtTime(.2*S.vol,T);g.gain.exponentialRampToValueAtTime(.001,T+.06);o.connect(g);g.connect(ac.destination);o.start(T);o.stop(T+.07)}catch(e){}}
function sfx(list){try{AC();ac.resume&&ac.resume();const T=ac.currentTime;list.forEach(a=>{const f=a[0],d=a[1],s=a[2],y=a[3];const o=ac.createOscillator(),g=ac.createGain();o.type=y||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,T+s);g.gain.exponentialRampToValueAtTime(Math.max(.0002,.18*S.vol),T+s+.02);g.gain.exponentialRampToValueAtTime(.0001,T+s+d);o.connect(g);g.connect(ac.destination);o.start(T+s);o.stop(T+s+d+.03)})}catch(e){}}
const SND={on:[[660,.09,0],[880,.13,.1]],off:[[880,.09,0],[660,.13,.1]],ok:[[660,.1,0],[880,.1,.1],[1320,.24,.2]],no:[[330,.18,0,'triangle'],[247,.24,.17,'triangle']]};
function toast(msg,ms){const e=document.createElement('div');e.className='toast';e.textContent=msg;document.body.append(e);setTimeout(()=>e.remove(),ms||2200)}
function drop(msg,voice){toast(msg,3800);if(voice)say(voice)}
function clearConfetti(){const b=document.getElementById('cfbox');if(b)b.remove()}
function confetti(){clearConfetti();const box=document.createElement('div');box.id='cfbox';document.body.append(box);for(let i=0;i<28;i++){const e=document.createElement('span');e.className='cf';if(window.FoxIcons){e.innerHTML=FoxIcons.icon(['star','paw','fox','heart'][i%4]);}else{e.textContent=['\u{1F389}','\u2728','\u{1F98A}','\u2B50'][i%4];}e.style.left=Math.random()*100+'vw';e.style.animationDelay=Math.random()*.6+'s';box.append(e)}setTimeout(()=>{if(box.isConnected)box.remove()},2800)}
document.addEventListener('pointerdown',clearConfetti,true);
document.addEventListener('visibilitychange',clearConfetti);
/* Daily spoken greeting on first tap - iOS only allows speech after a gesture. */
let hiDone=false;
/* Fox lines are pre-generated neural mp3 (voice/<lang>-<key>.mp3); fallback to system TTS. */
function foxSay(key,lang){
 try{
  const a=new Audio('voice/'+(S.lang||'ru')+'-'+key+'.mp3');
  a.volume=S.vol;let fell=false;
  const fb=function(){if(fell)return;fell=true;try{say(t(key),lang||'ru-RU','cheer')}catch(e){}};
  a.addEventListener('error',fb);
  if(window.FoxMusic)FoxMusic.pause();
  const res=function(){if(window.FoxMusic)FoxMusic.resume()};
  a.addEventListener('ended',res);a.addEventListener('pause',res);
  const p=a.play();if(p&&p.catch)p.catch(fb);
 }catch(e){try{say(t(key),lang||'ru-RU','cheer')}catch(x){}}
}
/* Приветствие на языке интерфейса (записанный голос). Первый вход за день — uhi, дальше короткое подбадривание.
   Пробуем при открытии; если телефон не даёт звук без касания, играет при первом касании. */
let hiBusy=false,hiFull=false,voice=null;
const lip={};
/* Один и тот же проигрыватель: после первого касания iPhone разрешает ему звучать и при смене языка. */
function voiceEl(){
 if(voice)return voice;
 voice=new Audio();
 if(window.Fox2D)Fox2D.sync(lip);
 const end=function(){if(lip.onend)lip.onend();if(window.FoxMusic)FoxMusic.resume()};
 voice.addEventListener('playing',function(){if(window.FoxMusic)FoxMusic.pause();if(lip.onstart)lip.onstart()});
 voice.addEventListener('ended',end);voice.addEventListener('pause',end);
 return voice;
}
function hello(){
 if(hiDone||hiBusy||navigator.webdriver||!S.vol)return;
 const d=(typeof today==='function')?today():new Date().toISOString().slice(0,10);
 const first=S.hiDay!==d;
 const a=voiceEl();
 a.src='voice/'+(S.lang||'ru')+'-'+((first||hiFull)?'uhi':'fqok')+'.mp3';
 a.volume=S.vol;
 hiBusy=true;
 const src=a.src;
 const ok=function(){if(a.src!==src)return;hiDone=true;hiBusy=false;hiFull=false;if(first){S.hiDay=d;save()}};
 const p=a.play();
 if(p&&p.then)p.then(ok,function(){if(a.src===src)hiBusy=false});else ok();
}
/* Выбрали другой язык — Лис сразу здоровается на нём. */
function greetLang(){
 try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
 hiDone=false;hiBusy=false;hiFull=true;
 hello();
}
/* Остальные записанные фразы Лиса. Ждут, пока договорит диктор, и не перебивают друг друга. */
let lineQ=[],lineT=0;
function line(key){
 if(navigator.webdriver||!S.vol||lineQ.indexOf(key)>=0)return;
 lineQ.push(key);pump();
}
function pump(){
 if(lineT||!lineQ.length)return;
 const t0=Date.now();
 lineT=setInterval(function(){
  const a=voiceEl();
  const busy=(window.speechSynthesis&&speechSynthesis.speaking)||hiBusy||(!a.paused&&!a.ended);
  if(busy&&Date.now()-t0<9000)return;
  clearInterval(lineT);lineT=0;
  a.src='voice/'+(S.lang||'ru')+'-'+lineQ.shift()+'.mp3';a.volume=S.vol;
  const p=a.play();if(p&&p.catch)p.catch(function(){});
  pump();
 },300);
}
['touchend','click'].forEach(function(n){document.addEventListener(n,hello,true)});
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.btn,.pill,#nav button'))tick()},true);
/* Уход с карточки: всё, что относилось к ней (диктор и отложенные фразы Лиса), замолкает. */
function hush(){
 lineQ=[];if(lineT){clearInterval(lineT);lineT=0}
 if(voice&&!voice.paused)voice.pause();
 try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
}
/* Два действия после ошибки: «Повторить» и «Дальше». */
function choice(host,msg,retry,next){
 const d=document.createElement('div');d.className='fail';
 d.innerHTML=msg+'<div class="row" style="gap:8px;margin-top:10px"><button class="btn g redo" style="flex:1" type="button">'+t('redo')+'</button><button class="btn go" style="flex:1" type="button">'+t('unext')+'</button></div>';
 host.appendChild(d);
 d.querySelector('.redo').onclick=()=>{hush();retry()};
 d.querySelector('.go').onclick=()=>{hush();next()};
}
const FoxAudio={hush:hush,choice:choice,say:say,hello:hello,greetLang:greetLang,line:line,foxSay:foxSay,hap:hap,tick:tick,beep:beep,sfx:sfx,SND:SND,toast:toast,drop:drop,confetti:confetti,clearConfetti:clearConfetti,AC:AC};
window.FoxAudio=FoxAudio;
