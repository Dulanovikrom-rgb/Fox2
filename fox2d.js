/* FoxSpeak — fox2d.js: 2D-лис (fox_full.webp) + липсинк.
   Рот — SVG-эллипс поверх картинки (область морды ~74%/19%).
   Web Audio API: speechSynthesis не отдаёт звук напрямую, поэтому AnalyserNode
   читает огибающую осциллятора, синхронную с событиями речи (onstart/onboundary/onend);
   RMS сигнала открывает рот в такт громкости. Сигнал не выводится на колонки. */
'use strict';
const Fox2D=(()=>{
 const GREETING='Привет! Как дела? Готов учиться?';
 let mounted=false,raf=0,mouth=null,ell=null,tongue=null;
 let actx=null,analyser=null,gain=null,dataArr=null;
 let speaking=false,syllTimer=null,open=0;

 function mount(){
  var host=document.getElementById('fx');
  if(!host)return false;
  var img=document.getElementById('fximg');
  if(img)img.style.display='';
  if(!mouth){
   mouth=document.createElementNS('http://www.w3.org/2000/svg','svg');
   mouth.setAttribute('class','fox-mouth');
   mouth.setAttribute('viewBox','0 0 100 70');
   mouth.setAttribute('aria-hidden','true');
   mouth.innerHTML='<ellipse id="fm-out" cx="50" cy="35" rx="26" ry="0" fill="#5B1F0E"/><ellipse id="fm-in" cx="50" cy="42" rx="15" ry="0" fill="#C2410C"/>';
   host.appendChild(mouth);
   ell=mouth.querySelector('#fm-out');
   tongue=mouth.querySelector('#fm-in');
  }else if(mouth.parentNode!==host){
   host.appendChild(mouth);
  }
  mounted=true;
  if(!raf)raf=requestAnimationFrame(loop);
  return true;
 }
 function loop(){
  raf=requestAnimationFrame(loop);
  if(document.hidden||!mouth||!mouth.isConnected)return;
  var level=0;
  if(speaking){
   if(analyser){
    analyser.getByteTimeDomainData(dataArr);
    var s=0;
    for(var i=0;i<dataArr.length;i++){var v=(dataArr[i]-128)/128;s+=v*v}
    level=Math.min(1,Math.sqrt(s/dataArr.length)*3.2);
   }else{
    level=0.3+0.35*Math.abs(Math.sin(performance.now()/70));
   }
  }
  open+=(level-open)*0.35;
  var ry=open*26;
  ell.setAttribute('ry',ry.toFixed(2));
  ell.setAttribute('opacity',open>0.03?'0.95':'0');
  tongue.setAttribute('ry',(ry*0.45).toFixed(2));
  tongue.setAttribute('opacity',open>0.12?'0.9':'0');
 }
 function ensureAudio(){
  if(actx)return true;
  try{
   var AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return false;
   actx=new AC();
   analyser=actx.createAnalyser();analyser.fftSize=512;
   dataArr=new Uint8Array(analyser.fftSize);
   var osc=actx.createOscillator();osc.type='sawtooth';osc.frequency.value=110;
   gain=actx.createGain();gain.gain.value=0;
   osc.connect(gain);gain.connect(analyser);
   osc.start();
   return true;
  }catch(e){actx=null;analyser=null;return false}
 }
 function lipStart(){
  speaking=true;
  if(!ensureAudio())return;
  if(actx.state==='suspended')actx.resume().catch(function(){});
  if(syllTimer)clearInterval(syllTimer);
  syllTimer=setInterval(function(){
   if(!speaking||!gain)return;
   var t=actx.currentTime;
   gain.gain.cancelScheduledValues(t);
   gain.gain.setTargetAtTime(0.25+Math.random()*0.5,t,0.03);
   gain.gain.setTargetAtTime(0.06,t+0.09,0.05);
  },130);
 }
 function lipAccent(){
  if(!actx||!gain)return;
  var t=actx.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setTargetAtTime(0.9,t,0.02);
  gain.gain.setTargetAtTime(0.06,t+0.12,0.06);
 }
 function lipStop(){
  speaking=false;
  if(syllTimer){clearInterval(syllTimer);syllTimer=null}
  if(actx&&gain){
   var t=actx.currentTime;
   gain.gain.cancelScheduledValues(t);
   gain.gain.setTargetAtTime(0,t,0.05);
  }
 }
 function sync(u){
  var s=u.onstart,b=u.onboundary,e=u.onend,er=u.onerror;
  u.onstart=function(ev){lipStart();if(s)s(ev)};
  u.onboundary=function(ev){if(ev&&ev.name==='word')lipAccent();if(b)b(ev)};
  u.onend=function(ev){lipStop();if(e)e(ev)};
  u.onerror=function(ev){lipStop();if(er)er(ev)};
 }
 function greet(){
  if(!mounted&&!mount())return;
  var started=false,fb=0;
  try{
   var u=new SpeechSynthesisUtterance(GREETING);
   u.lang='ru-RU';
   u.rate=(window.S&&S.rate)||1;
   u.pitch=((window.S&&S.pitch)||1)*1.1;
   u.volume=(window.S&&S.vol!=null)?S.vol:1;
   sync(u);
   var s0=u.onstart;
   u.onstart=function(ev){started=true;if(fb)clearTimeout(fb);if(s0)s0(ev)};
   speechSynthesis.cancel();
   speechSynthesis.speak(u);
   fb=setTimeout(function(){if(!started){lipStart();setTimeout(lipStop,2800)}},350);
  }catch(e){
   lipStart();setTimeout(lipStop,2800);
  }
 }
 function init(){
  document.addEventListener('pointerdown',function(){
   if(actx&&actx.state==='suspended')actx.resume().catch(function(){});
  });
 }
 function active(){return mounted&&!!mouth&&mouth.isConnected}
 return{init:init,mount:mount,active:active,sync:sync,greet:greet,GREETING:GREETING};
})();
window.Fox2D=Fox2D;