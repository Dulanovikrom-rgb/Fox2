/* FoxSpeak — fox3d.js: 3D-лис из примитивов Three.js. Дыхание, моргание, хвост, челюсть.
   Липсинк: speechSynthesis не отдаёт свой звук напрямую, поэтому Web Audio API анализирует
   синхронный с речью proxy-сигнал: осциллятор → огибающая (события onstart/onboundary/onend)
   → AnalyserNode (без вывода на колонки). RMS сигнала управляет открытием челюсти.
   Если THREE не загрузился (CDN недоступен) — остаётся картинка fox_full.webp. */
'use strict';
const Fox3D=(()=>{
 const GREETING='Привет! Как дела? Готов учиться?';
 const BASE_YAW=-0.45;
 let renderer=null,scene=null,camera=null,canvas=null;
 let fox=null,body=null,head=null,jaw=null,eyeL=null,eyeR=null,tail=null;
 let raf=0,blinkAt=2.5,blinkT=-1,turnT=-1;
 let actx=null,analyser=null,gain=null,dataArr=null;
 let speaking=false,syllTimer=null,jawOpen=0;

 function supported(){return !!window.THREE}
 function active(){return !!(renderer&&canvas&&canvas.isConnected)}
 function now(){return performance.now()/1000}

 function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.85,metalness:0})}
 function ball(r,c,sx,sy,sz,x,y,z){
  var m=new THREE.Mesh(new THREE.SphereGeometry(r,22,16),mat(c));
  m.scale.set(sx||1,sy||1,sz||1);m.position.set(x||0,y||0,z||0);return m;
 }
 function build(){
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(38,1,0.1,100);
  camera.position.set(0,1.25,5.8);camera.lookAt(0,0.95,0);
  scene.add(new THREE.HemisphereLight(0xFFF4E6,0x3A2A1A,0.95));
  var dl=new THREE.DirectionalLight(0xFFFFFF,0.75);dl.position.set(3,5,4);scene.add(dl);
  var OR=0xE85D14,WH=0xFFF4E6,DK=0x2A1200,IN=0x6B2A0C;
  fox=new THREE.Group();fox.rotation.y=BASE_YAW;scene.add(fox);
  body=ball(0.75,OR,1,0.9,1.25,0,0.78,-0.15);fox.add(body);
  fox.add(ball(0.5,WH,0.8,0.72,0.9,0,0.66,0.42));
  var legG=new THREE.CylinderGeometry(0.11,0.13,0.5,10);
  [[-0.32,0.5],[0.32,0.5],[-0.32,-0.62],[0.32,-0.62]].forEach(function(p){
   var l=new THREE.Mesh(legG,mat(IN));l.position.set(p[0],0.25,p[1]);fox.add(l);
  });
  head=new THREE.Group();head.position.set(0,1.38,0.5);fox.add(head);
  head.add(ball(0.48,OR,1,0.95,0.95,0,0,0));
  head.add(ball(0.3,WH,1,0.78,0.9,0,-0.13,0.26));
  head.add(ball(0.2,WH,0.8,0.66,1.45,0,-0.08,0.5));
  head.add(ball(0.07,DK,1,0.8,1,0,-0.05,0.76));
  jaw=new THREE.Group();jaw.position.set(0,-0.2,0.22);head.add(jaw);
  jaw.add(ball(0.17,WH,0.72,0.46,1.2,0,-0.03,0.22));
  jaw.add(ball(0.11,DK,0.66,0.36,1,0,0.01,0.2));
  eyeL=ball(0.075,DK,1,1,0.6,-0.2,0.08,0.4);head.add(eyeL);
  eyeR=ball(0.075,DK,1,1,0.6,0.2,0.08,0.4);head.add(eyeR);
  head.add(ball(0.022,0xFFFFFF,1,1,1,-0.18,0.11,0.45));
  head.add(ball(0.022,0xFFFFFF,1,1,1,0.22,0.11,0.45));
  var earG=new THREE.ConeGeometry(0.16,0.4,12);
  [-1,1].forEach(function(s){
   var e=new THREE.Mesh(earG,mat(OR));e.position.set(0.26*s,0.44,-0.04);e.rotation.z=-0.22*s;head.add(e);
   var i=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.24,10),mat(IN));
   i.position.set(0.26*s,0.42,0.03);i.rotation.z=-0.22*s;head.add(i);
  });
  tail=new THREE.Group();tail.position.set(0,0.85,-0.95);fox.add(tail);
  tail.add(ball(0.22,OR,1,1,1.1,0,0.08,-0.12));
  tail.add(ball(0.26,OR,1,1,1.1,0,0.28,-0.3));
  tail.add(ball(0.2,WH,1,1,1.1,0,0.5,-0.44));
 }
 function initGL(){
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  canvas=renderer.domElement;
  canvas.style.width='100%';canvas.style.height='100%';canvas.style.display='block';
  build();
 }
 function resize(){
  if(!renderer||!canvas||!canvas.parentNode)return;
  var host=canvas.parentNode,w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 function mount(){
  if(!supported())return false;
  var host=document.getElementById('fx');
  if(!host)return false;
  if(!renderer){try{initGL()}catch(e){renderer=null;return false}}
  var img=document.getElementById('fximg');
  if(img)img.style.display='none';
  host.classList.add('fx3d');
  if(canvas.parentNode!==host)host.appendChild(canvas);
  resize();
  if(!raf)raf=requestAnimationFrame(loop);
  return true;
 }
 function loop(ts){
  raf=requestAnimationFrame(loop);
  if(document.hidden||!canvas||!canvas.isConnected)return;
  var t=ts/1000;
  var br=Math.sin(t*1.8);
  body.scale.y=0.9+0.02*br;
  head.position.y=1.38+0.015*br;
  head.rotation.y=Math.sin(t*0.7)*0.08;
  head.rotation.z=Math.sin(t*0.5)*0.03;
  tail.rotation.y=Math.sin(t*2.2)*0.25;
  if(t>=blinkAt){blinkT=t;blinkAt=t+2.5+Math.random()*3.5}
  var sy=1;
  if(blinkT>=0){
   var p=(t-blinkT)/0.15;
   if(p>=1)blinkT=-1;else sy=1-Math.sin(p*Math.PI)*0.92;
  }
  eyeL.scale.y=eyeR.scale.y=sy;
  if(turnT>=0){
   var tp=(t-turnT)/2.2;
   if(tp>=1){turnT=-1;fox.rotation.y=BASE_YAW}
   else fox.rotation.y=BASE_YAW+Math.sin(tp*Math.PI)*0.85;
  }
  var level=0;
  if(speaking){
   if(analyser){
    analyser.getByteTimeDomainData(dataArr);
    var sum=0;
    for(var i=0;i<dataArr.length;i++){var v=(dataArr[i]-128)/128;sum+=v*v}
    level=Math.min(1,Math.sqrt(sum/dataArr.length)*3.2);
   }else{
    level=0.3+0.35*Math.abs(Math.sin(t*13));
   }
  }
  jawOpen+=(level-jawOpen)*0.35;
  jaw.rotation.x=jawOpen*0.55;
  renderer.render(scene,camera);
 }

 /* ---- липсинк: Web Audio analyser читает огибающую, синхронную с речью ---- */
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
  if(!active()&&!mount())return;
  turnT=now();
  var started=false,fb=0;
  try{
   var u=new SpeechSynthesisUtterance(GREETING);
   u.lang='ru-RU';
   u.rate=(window.S&&S.rate)||1;
   u.pitch=((window.S&&S.pitch)||1)*1.1;
   u.volume=(window.S&&S.vol)||1;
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
  window.addEventListener('resize',function(){if(active())resize()});
  document.addEventListener('pointerdown',function(){
   if(actx&&actx.state==='suspended')actx.resume().catch(function(){});
  });
 }
 return{init:init,mount:mount,active:active,supported:supported,sync:sync,greet:greet};
})();
window.Fox3D=Fox3D;