/* FoxSpeak — talk.js: разговор с Лисом по сценариям. Распознавание речи, одна правка за раз. */
'use strict';
const FoxTalk=(()=>{
 const SC={
  meet:{name:'Знакомство',em:'🤝',steps:[
   {q:'Hello! What is your name?',ru:'Привет! Как тебя зовут?',want:['my','name','is'],alt:['i','am'],tip:'Скажи: My name is ... или I am ...'},
   {q:'Nice to meet you. Where are you from?',ru:'Приятно познакомиться. Откуда ты?',want:['i','am','from'],alt:['from'],tip:'Скажи: I am from Russia.'},
   {q:'What do you do?',ru:'Чем занимаешься?',want:['i','work','am'],alt:['work','student','engineer','teacher'],tip:'Скажи: I work ... или I am a student.'},
   {q:'Do you like English?',ru:'Тебе нравится английский?',want:['yes','i','like'],alt:['like','love','yes'],tip:'Скажи: Yes, I like English.'}
  ]},
  work:{name:'Работа',em:'💼',steps:[
   {q:'Good morning. Are you ready for the meeting?',ru:'Доброе утро. Готов к встрече?',want:['yes','i','am','ready'],alt:['ready','yes'],tip:'Скажи: Yes, I am ready.'},
   {q:'Can you send me the file?',ru:'Можешь прислать файл?',want:['yes','i','can','send'],alt:['send','can','sure'],tip:'Скажи: Yes, I can send it now.'},
   {q:'When will you finish?',ru:'Когда закончишь?',want:['i','will','finish'],alt:['finish','tomorrow','today'],tip:'Скажи: I will finish today.'},
   {q:'Let us take a break.',ru:'Давай сделаем перерыв.',want:['good','idea','let'],alt:['ok','good','yes','break'],tip:'Скажи: Good idea. Let us take a break.'}
  ]},
  taxi:{name:'Такси',em:'🚕',steps:[
   {q:'Hello. Where do you want to go?',ru:'Здравствуйте. Куда поедем?',want:['i','want','to','go'],alt:['go','to','take'],tip:'Скажи: I want to go to the center.'},
   {q:'How much is it?',ru:'Сколько стоит?',want:['how','much','is'],alt:['much','cost','price'],tip:'Спроси: How much is it?'},
   {q:'Do you need a receipt?',ru:'Нужен чек?',want:['yes','please','no'],alt:['receipt','yes','no','thank'],tip:'Скажи: Yes, please. или No, thank you.'},
   {q:'Please stop here.',ru:'Остановите здесь.',want:['please','stop','here'],alt:['stop','here'],tip:'Скажи: Please stop here.'}
  ]}
 };
 /* Перевод вопросов и слова подсказки на остальные 7 языков (порядок: meet, work, taxi) */
 const TQ={"tt": ["Сәлам! Синең исемең ничек?", "Танышуыбызга шатмын. Син кайдан?", "Син нәрсә эшлисең?", "Сиңа инглиз теле ошыймы?", "Хәерле иртә. Очрашуга әзерсеңме?", "Миңа файлны җибәрә аласыңмы?", "Кайчан бетерәсең?", "Әйдә, тәнәфес ясыйк.", "Исәнмесез. Кая барабыз?", "Күпме тора?", "Чек кирәкме?", "Монда туктатыгыз."], "uz": ["Salom! Isming nima?", "Tanishganimdan xursandman. Qayerdansan?", "Nima ish qilasan?", "Ingliz tili senga yoqadimi?", "Xayrli tong. Uchrashuvga tayyormisan?", "Menga faylni yubora olasanmi?", "Qachon tugatasan?", "Kel, tanaffus qilamiz.", "Assalomu alaykum. Qayerga boramiz?", "Qancha turadi?", "Chek kerakmi?", "Shu yerda to‘xtating."], "tg": ["Салом! Номи ту чист?", "Аз шиносоӣ шодам. Ту аз куҷоӣ?", "Ту чӣ кор мекунӣ?", "Забони англисӣ ба ту маъқул аст?", "Субҳ ба хайр. Ба вохӯрӣ тайёрӣ?", "Метавонӣ файлро фиристӣ?", "Кай тамом мекунӣ?", "Биё, танаффус мекунем.", "Салом. Куҷо меравем?", "Нархаш чанд?", "Чек лозим аст?", "Дар ҳамин ҷо нигоҳ доред."], "kk": ["Сәлем! Сенің атың кім?", "Танысқаныма қуаныштымын. Сен қайдансың?", "Немен айналысасың?", "Саған ағылшын тілі ұнай ма?", "Қайырлы таң. Кездесуге дайынсың ба?", "Файлды жібере аласың ба?", "Қашан бітіресің?", "Кел, үзіліс жасайық.", "Сәлеметсіз бе. Қайда барамыз?", "Бағасы қанша?", "Чек керек пе?", "Осы жерге тоқтатыңыз."], "ky": ["Салам! Атың ким?", "Таанышканыма кубанычтамын. Кайдансың?", "Эмне иш кыласың?", "Сага англис тили жагабы?", "Кутман таң. Жолугушууга даярсыңбы?", "Файлды жибере аласыңбы?", "Качан бүтөсүң?", "Кел, тыныгуу кылалы.", "Саламатсызбы. Кайда барабыз?", "Канча турат?", "Чек керекпи?", "Ушул жерге токтотуңуз."], "tr": ["Merhaba! Adın ne?", "Tanıştığımıza memnun oldum. Nerelisin?", "Ne iş yapıyorsun?", "İngilizceyi seviyor musun?", "Günaydın. Toplantıya hazır mısın?", "Dosyayı gönderebilir misin?", "Ne zaman bitireceksin?", "Hadi bir mola verelim.", "Merhaba. Nereye gidiyoruz?", "Ne kadar?", "Fiş ister misiniz?", "Burada durun lütfen."], "tk": ["Salam! Adyň näme?", "Tanyşanyma şat. Sen nireden?", "Näme iş edýärsiň?", "Iňlis dili saňa ýaraýarmy?", "Ertiriňiz haýyrly. Duşuşyga taýýarmyň?", "Faýly iberip bilersiňmi?", "Haçan gutararsyň?", "Geliň, arakesme edeliň.", "Salam. Nirä gidýäris?", "Bahasy näçe?", "Çek gerekmi?", "Şu ýerde saklaň."]};
 const TW={"tt": ["Әйт", "Сора", "яки"], "uz": ["Ayt", "So‘ra", "yoki"], "tg": ["Бигӯ", "Пурс", "ё"], "kk": ["Айт", "Сұра", "немесе"], "ky": ["Айт", "Сура", "же"], "tr": ["Söyle", "Sor", "veya"], "tk": ["Aýt", "Sora", "ýa-da"]};
 const ORDER=['meet','work','taxi'];
 function lang(){return (typeof S!=='undefined'&&S.lang)||'ru'}
 function qtr(st){
  var a=TQ[lang()];if(!a)return st.ru;
  var n=0;for(var i=0;i<ORDER.length;i++){var s=SC[ORDER[i]].steps,j=s.indexOf(st);if(j>=0)return a[n+j]||st.ru;n+=s.length}
  return st.ru;
 }
 function tipTr(st){
  var w=TW[lang()];if(!w)return st.tip;
  var ask=st.tip.indexOf('Спроси:')===0;
  return w[ask?1:0]+': '+st.tip.replace(/^[^:]+:\s*/,'').replace(' или ',' '+w[2]+' ');
 }
 let key=null,idx=0,tries=0,rec=null,listening=false,done=0;

 function el(id){return document.getElementById(id)}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function norm(w){return String(w).toLowerCase().replace(/[^a-z0-9']/g,'')}
 function words(s){return String(s).split(/\s+/).map(norm).filter(Boolean)}

 function supported(){
  return !!(window.SpeechRecognition||window.webkitSpeechRecognition);
 }

 function open(){
  var e=el('tk');if(!e)e=build();
  e.classList.add('on');
  menu();
 }
 function close(){
  stopListen();
  try{speechSynthesis.cancel()}catch(e){}
  if(window.FoxMusic)FoxMusic.resume();
  var e=el('tk');if(e)e.classList.remove('on');
  if(window.FoxScreens)FoxScreens.render();
 }

 function build(){
  var d=document.createElement('div');
  d.className='ov';d.id='tk';
  d.innerHTML='<div class="row sp"><button class="btn g" id="tkx" type="button">&#10005;</button><b id="tkt"></b><span class="mut" id="tks"></span></div><div id="tkb"></div>';
  document.body.appendChild(d);
  el('tkx').onclick=close;
  return d;
 }

 function menu(){
  key=null;idx=0;done=0;
  el('tkt').textContent=t('talk');
  el('tks').textContent='';
  var warn=supported()?'':'<p class="mut">'+t('talkwarn')+'</p>';
  var cards=Object.keys(SC).map(function(k){
   return '<button class="trc" data-sc="'+k+'" type="button" style="background:var(--or)"><span class="tre">'+(window.FoxIcons?FoxIcons.emoji(SC[k].em):SC[k].em)+'</span><b>'+t('sc'+k)+'</b><span style="font-size:12px;font-weight:600;opacity:.9">'+t('q4')+'</span></button>';
  }).join('');
  el('tkb').innerHTML='<div class="ins">'+t('talkins')+'</div>'+warn+'<div class="trgrid">'+cards+'</div>';
  el('tkb').querySelectorAll('[data-sc]').forEach(function(b){
   b.onclick=function(){start(b.getAttribute('data-sc'))};
  });
 }

 function start(k){
  key=k;idx=0;tries=0;done=0;
  ask();
 }

 function ask(){
  var sc=SC[key],st=sc.steps[idx];
  el('tkt').textContent=t('sc'+key);
  el('tks').textContent=(idx+1)+' / '+sc.steps.length;
  el('tkb').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.emoji(sc.em):sc.em)+'</div>'
   +'<h2>'+esc(st.q)+'</h2>'
   +'<div class="note">'+esc(qtr(st))+'</div>'
   +'<div id="tkh" class="mut"></div>'
   +'<button class="btn g" id="tkr" type="button">'+t('repeatq')+'</button>'
   +'<button class="btn big abtn" id="tkm" type="button">'+t('answer')+'</button>'
   +'<button class="sgt-s" id="tka" type="button">'+t('showans')+'</button>';
  el('tkr').onclick=function(){say(st.q,'en-US')};
  el('tkm').onclick=listen;
  el('tka').onclick=function(){hint(st)};
  say(st.q,'en-US');
 }

 function hint(st){
  var h=el('tkh');
  if(h)h.innerHTML='<div class="ins">'+esc(tipTr(st))+'</div>';
  if(window.FoxChar&&FoxChar.speak)FoxChar.speak(tipTr(st));
 }

 function listen(){
  if(listening){stopListen();return}
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){hint(SC[key].steps[idx]);return}
  if(window.FoxMusic)FoxMusic.pause();
  try{speechSynthesis.cancel()}catch(e){}
  rec=new SR();
  rec.lang='en-US';
  rec.interimResults=false;
  rec.maxAlternatives=3;
  rec.continuous=false;
  rec.onstart=function(){
   listening=true;
   var b=el('tkm');
   if(b){b.textContent=t('listening');b.classList.add('rec')}
  };
  rec.onerror=function(ev){
   listening=false;
   resetBtn();
   var m=(ev&&ev.error)||'';
   var msg=t('nospeech');
   if(m==='not-allowed'||m==='service-not-allowed')msg=t('micblocked');
   if(m==='no-speech')msg=t('silence');
   if(window.FoxAudio)FoxAudio.toast(msg);
   if(window.FoxMusic)FoxMusic.resume();
  };
  rec.onend=function(){
   listening=false;
   resetBtn();
   if(window.FoxMusic)FoxMusic.resume();
  };
  rec.onresult=function(ev){
   var best='',alts=[];
   try{
    for(var i=0;i<ev.results[0].length;i++){
     var txt=ev.results[0][i].transcript;
     alts.push(txt);
     if(i===0)best=txt;
    }
   }catch(e){}
   judge(best,alts);
  };
  try{rec.start()}catch(e){
   listening=false;resetBtn();
   if(window.FoxAudio)FoxAudio.toast(t('micbusy'));
  }
 }

 function stopListen(){
  if(rec&&listening){try{rec.stop()}catch(e){}}
  listening=false;
  resetBtn();
 }
 function resetBtn(){
  var b=el('tkm');
  if(b){b.textContent=t('answer');b.classList.remove('rec')}
 }

 function judge(text,alts){
  var st=SC[key].steps[idx];
  var got=words(text);
  var h=el('tkh');
  if(!got.length){hint(st);return}
  var ok=match(got,st);
  if(!ok&&alts){
   for(var i=1;i<alts.length;i++){
    if(match(words(alts[i]),st)){ok=true;got=words(alts[i]);break}
   }
  }
  if(h)h.innerHTML='<div class="mut">'+t('yousaid')+'</div><div class="ins">'+esc(text)+'</div>';
  if(ok){pass()}else{fix(got,st,text)}
 }

 function match(got,st){
  var pool=st.want.concat(st.alt||[]);
  var hit=0;
  for(var i=0;i<pool.length;i++){
   if(got.indexOf(pool[i])>=0)hit++;
  }
  return hit>=2||(got.length>=2&&hit>=1);
 }

 function pass(){
  done++;
  tries=0;
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.ok);
  var praise=['Good!','Nice.','Well done.','Exactly.'][idx%4];
  var box=el('tkb');
  var extra=document.createElement('div');
  extra.innerHTML='<div class="note">'+praise+'</div><button class="btn big" id="tkn" type="button">'+(idx+1<SC[key].steps.length?t('unext'):t('result'))+'</button>';
  box.appendChild(extra);
  el('tkm').disabled=true;
  el('tka').disabled=true;
  say(praise,'en-US');
  el('tkn').onclick=function(){
   FoxAudio.hush();idx++;
   if(idx>=SC[key].steps.length){finish();return}
   ask();
  };
 }

 function fix(got,st,text){
  tries++;
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.no);
  var missing=[];
  for(var i=0;i<st.want.length;i++){
   if(got.indexOf(st.want[i])<0&&(st.alt||[]).indexOf(st.want[i])<0)missing.push(st.want[i]);
  }
  var one=missing.length?missing[0]:null;
  var msg;
  if(!one){msg=t('almost')}
  else if(one==='i'){msg=t('fixi')}
  else if(one==='am'||one==='is'||one==='are'){msg=t('fixbe').replace('{w}',one)}
  else if(one==='to'){msg=t('fixto')}
  else if(one==='the'||one==='a'){msg=t('fixart').replace('{w}',one)}
  else{msg=t('fixword').replace('{w}',one)}
  var h=el('tkh');
  if(h)h.innerHTML='<div class="mut">'+t('yousaid')+' '+esc(text)+'</div><div class="ins">'+esc(msg)+'</div>';
  /* после двух промахов образец виден сразу, без отложенного таймера */
  var tip=tries>=2?'<div class="ins">'+esc(tipTr(st))+'</div>':'';
  if(h){
   h.innerHTML+=tip;
   FoxAudio.choice(h,'',function(){stopListen();h.innerHTML=tip},function(){
    stopListen();tries=0;idx++;
    if(idx>=SC[key].steps.length){finish();return}
    ask();
   });
  }
  if(window.FoxChar&&FoxChar.speak)FoxChar.speak(msg);
 }

 function finish(){
  stopListen();
  var total=SC[key].steps.length;
  el('tkt').textContent=t('sc'+key);
  el('tks').textContent='';
  el('tkb').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon('trophy','em-ic'):'')+'</div><h2>'+done+' / '+total+'</h2>'
   +'<div class="note">'+t('talkdone')+'</div>'
   +'<button class="btn big" id="tkagain" type="button">'+t('aretry')+'</button>'
   +'<button class="btn g" id="tkmenu" type="button">'+t('othertheme')+'</button>';
  el('tkagain').onclick=function(){start(key)};
  el('tkmenu').onclick=menu;
  S.today=(S.today||0)+done*3;S.talkDone=(S.talkDone||0)+1;S.days=S.days||{};S.days[today()]=S.today;save();
  if(window.FoxRetention)FoxRetention.check();
  if(done>=total&&window.FoxAudio)FoxAudio.confetti();
  if(window.FoxChar&&FoxChar.react)FoxChar.react('win',done*3);
 }

 return{open:open,close:close,supported:supported};
})();
window.FoxTalk=FoxTalk;
