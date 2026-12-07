/* FoxSpeak 2.0 — audio.js: голос, тик, вибрация, сигналы, тосты. */
'use strict';
let ac=null;
const AC=()=>ac=ac||new(window.AudioContext||window.webkitAudioContext)();
function say(txt,lang){
 if(!window.speechSynthesis)return;
 const u=new SpeechSynthesisUtterance(txt);
 u.lang=lang||S.acc;u.rate=S.rate;u.pitch=S.pitch;u.volume=S.vol;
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
function confetti(){for(let i=0;i<28;i++){const e=document.createElement('span');e.className='cf';if(window.FoxIcons){e.innerHTML=FoxIcons.icon(['star','paw','fox','heart'][i%4]);}else{e.textContent=['\u{1F389}','\u2728','\u{1F98A}','\u2B50'][i%4];}e.style.left=Math.random()*100+'vw';e.style.animationDelay=Math.random()*.6+'s';document.body.append(e);setTimeout(()=>e.remove(),2800)}}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.btn,.pill,#nav button'))tick()},true);
const FoxAudio={say:say,hap:hap,tick:tick,beep:beep,sfx:sfx,SND:SND,toast:toast,drop:drop,confetti:confetti,AC:AC};
window.FoxAudio=FoxAudio;
