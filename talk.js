/* FoxSpeak — talk.js: разговор с Лисом по сценариям. Распознавание речи, одна правка за раз. */
'use strict';
const FoxTalk=(()=>{
 const SC={
  meet:{name:'Знакомство',em:'🤝',steps:[
   {q:'Hello! What is your name?',ru:'Привет! Как тебя зовут?',want:['my','name','is'],alt:['i','am'],tip:'Скажи: My name is ... или I am ...'},
   {q:'Nice to meet you. Where are you from?',ru:'Приятно познакомиться. Откуда ты?',want:['i','am','from'],alt:['from'],tip:'Скажи: I am from…',need:'from',frame:'I am from…',noWeak:1},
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
 /* Образцы ответов: идут в «Слабые места» (как фразы) и связывают разговор со спринтом. */
 const OLD_ANS={
  meet:[['My name is Ikrom.','Меня зовут Икром.'],['I am from a small town.','Я из маленького города.'],['I work with computers.','Я работаю с компьютерами.'],['Yes, I like English.','Да, мне нравится английский.']],
  work:[['Yes, I am ready.','Да, я готов.'],['Yes, I can send it now.','Да, могу отправить сейчас.'],['I will finish today.','Я закончу сегодня.'],['Good idea. Let us take a break.','Хорошая идея. Давай сделаем перерыв.']],
  taxi:[['I want to go to the center.','Я хочу поехать в центр.'],['How much is it?','Сколько это стоит?'],['Yes, please.','Да, пожалуйста.'],['Please stop here.','Остановите здесь, пожалуйста.']]
 };
 Object.keys(OLD_ANS).forEach(function(k){SC[k].steps.forEach(function(s,i){s.ans=OLD_ANS[k][i]})});
 /* Короткие сценарии по темам: тот же формат, переводы вопросов — на русском. */
 Object.assign(SC,{
  shop:{name:'Магазин',em:'🛍️',steps:[
   {q:'Hello. Can I help you?',ru:'Здравствуйте. Могу помочь?',want:['i','want','buy'],alt:['looking','need','jacket'],tip:'Скажи: I want to buy a jacket.',ans:['I want to buy a jacket.','Я хочу купить куртку.']},
   {q:'What size do you need?',ru:'Какой размер нужен?',want:['my','size','is'],alt:['medium','small','large','size'],tip:'Скажи: My size is medium.',ans:['My size is medium.','Мой размер средний.']},
   {q:'Do you want to try it on?',ru:'Хотите примерить?',want:['yes','please','try'],alt:['yes','please','sure','okay'],tip:'Скажи: Yes, please.',ans:['Yes, please.','Да, пожалуйста.']},
   {q:'It is thirty dollars. Cash or card?',ru:'Тридцать долларов. Наличные или карта?',want:['card','please'],alt:['cash','card','pay'],tip:'Скажи: Card, please.',ans:['Card, please.','Картой, пожалуйста.']}
  ]},
  cafe:{name:'Кафе',em:'☕',steps:[
   {q:'Hi! What would you like to drink?',ru:'Привет! Что будете пить?',want:['i','would','like'],alt:['coffee','tea','water','please'],tip:'Скажи: I would like a coffee, please.',ans:['I would like a coffee, please.','Я бы хотел кофе, пожалуйста.']},
   {q:'Would you like something to eat?',ru:'Хотите что-нибудь поесть?',want:['yes','please','sandwich'],alt:['yes','no','thanks','cake'],tip:'Скажи: Yes, a sandwich, please.',ans:['Yes, a sandwich, please.','Да, сэндвич, пожалуйста.']},
   {q:'For here or to go?',ru:'Здесь или с собой?',want:['to','go'],alt:['here','take','away'],tip:'Скажи: To go, please.',ans:['To go, please.','С собой, пожалуйста.']},
   {q:'That is five dollars.',ru:'С вас пять долларов.',want:['here','you','are'],alt:['thank','thanks','here'],tip:'Скажи: Here you are.',ans:['Here you are.','Вот, пожалуйста.']}
  ]},
  doctor:{name:'У врача',em:'🩺',steps:[
   {q:'Hello. What is the problem?',ru:'Здравствуйте. Что беспокоит?',want:['i','have','a'],alt:['headache','pain','fever','sick'],tip:'Скажи: I have a headache.',ans:['I have a headache.','У меня болит голова.']},
   {q:'How long have you had it?',ru:'Как давно это у вас?',want:['since','yesterday'],alt:['two','days','week','today'],tip:'Скажи: Since yesterday.',ans:['Since yesterday.','Со вчерашнего дня.']},
   {q:'Do you have a fever?',ru:'У вас есть температура?',want:['no','i','do','not'],alt:['yes','fever','no','little'],tip:'Скажи: No, I do not have a fever.',ans:['No, I do not have a fever.','Нет, у меня нет температуры.']},
   {q:'Take this medicine twice a day.',ru:'Принимайте это лекарство два раза в день.',want:['okay','thank','you'],alt:['ok','thanks','sure'],tip:'Скажи: Okay, thank you.',ans:['Okay, thank you.','Хорошо, спасибо.']}
  ]},
  hotel:{name:'Отель',em:'🏨',steps:[
   {q:'Good evening. Do you have a reservation?',ru:'Добрый вечер. У вас есть бронь?',want:['yes','i','have'],alt:['reservation','booked','no'],tip:'Скажи: Yes, I have a reservation.',ans:['Yes, I have a reservation.','Да, у меня есть бронь.']},
   {q:'What is your name?',ru:'Как вас зовут?',want:['my','name','is'],alt:['name','i','am'],tip:'Скажи: My name is Ikrom.',ans:['My name is Ikrom.','Меня зовут Икром.']},
   {q:'How many nights are you staying?',ru:'Сколько ночей вы остановитесь?',want:['two','nights'],alt:['nights','night','three','one','for'],tip:'Скажи: Two nights, please.',ans:['Two nights, please.','Две ночи, пожалуйста.']},
   {q:'Breakfast is at seven.',ru:'Завтрак в семь.',want:['thank','you'],alt:['thanks','great','okay'],tip:'Скажи: Thank you very much.',ans:['Thank you very much.','Большое спасибо.']}
  ]}
 });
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
  stopListen();record();ses=null;
  try{speechSynthesis.cancel()}catch(e){}
  if(window.FoxMusic)FoxMusic.resume();
  var e=el('tk');if(e)e.classList.remove('on');
  if(window.FoxScreens)FoxScreens.render();
 }

 function build(){
  var d=document.createElement('div');
  d.className='ov';d.id='tk';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="row sp"><button class="btn g" id="tkx" type="button" aria-label="'+t('close')+'">&#10005;</button><b id="tkt"></b><span class="mut" id="tks"></span></div><div id="tkb"></div>';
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

 let ses=null,heardAt=0;
 /* Рекорды разговора: темп речи и число ответов, заход от 30 секунд. */
 function record(){
  if(!ses||!ses.long())return;
  ses.commit();
  FoxRecord.submit('talk',done);
 }
 function start(k){
  key=k;idx=0;tries=0;done=0;ses=window.FoxRecord?FoxRecord.session():null;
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
  el('tkb').classList.remove('fb');
  el('tkr').onclick=function(){say(st.q,'en-US')};
  el('tkm').onclick=listen;
  el('tka').onclick=function(){hint(st)};
  if(window.FoxHint)FoxHint.mount(el('tkb'));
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
   heardAt=Date.now();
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
   if(ses)ses.add('speech',words(best).length,Date.now()-heardAt);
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
  /* вопрос про себя: нужно ключевое слово, а повтор вопроса или приветствия не засчитывается */
  if(st.need&&(got.indexOf(st.need)<0||got[0]==='where'))return false;
  var pool=st.want.concat(st.alt||[]);
  var hit=0;
  for(var i=0;i<pool.length;i++){
   if(got.indexOf(pool[i])>=0)hit++;
  }
  return hit>=2||(got.length>=2&&hit>=1);
 }

 function pass(){
  done++;
  var cs=SC[key].steps[idx];if(cs.ans&&!cs.noWeak&&window.FoxProgress&&tries===0)FoxProgress.goodText(cs.ans[0]);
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
  if(tries===1&&st.ans&&!st.noWeak&&window.FoxProgress)FoxProgress.missText(st.ans[0]);
  if(window.FoxAudio)FoxAudio.sfx(FoxAudio.SND.no);
  var missing=[];
  for(var i=0;i<st.want.length;i++){
   if(got.indexOf(st.want[i])<0&&(st.alt||[]).indexOf(st.want[i])<0)missing.push(st.want[i]);
  }
  var one=missing.length?missing[0]:null;
  var msg;
  var frame=st.frame||(st.ans&&st.ans[0])||'';
  if(st.need||one==='i'){msg=t(/^I\b/.test(frame)?'fixi':'fixsay').replace('{a}',frame)}
  else if(!one){msg=t('almost')}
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
   /* пока идёт разбор ошибки — только подсказка, «Повторить» и «Дальше» */
   el('tkb').classList.add('fb');
   FoxAudio.choice(h,'',function(){stopListen();h.innerHTML=tip;el('tkb').classList.remove('fb')},function(){
    stopListen();tries=0;idx++;
    if(idx>=SC[key].steps.length){finish();return}
    ask();
   });
  }
  if(window.FoxChar&&FoxChar.speak)FoxChar.speak(msg.replace(/\s*\([^)]*\)|[“”…]/g,''));
 }

 function finish(){
  stopListen();record();ses=null;
  var total=SC[key].steps.length;
  el('tkt').textContent=t('sc'+key);
  el('tks').textContent='';
  el('tkb').innerHTML='<div class="em">'+(window.FoxIcons?FoxIcons.icon('trophy','em-ic'):'')+'</div><h2>'+done+' / '+total+'</h2>'
   +'<div class="note">'+t('talkdone')+'</div>'
   +'<button class="btn big" id="tkagain" type="button">'+t('aretry')+'</button>'
   +'<button class="btn g" id="tkmenu" type="button">'+t('othertheme')+'</button>';
  el('tkagain').onclick=function(){start(key)};
  el('tkmenu').onclick=menu;
  if(window.FoxPlan)FoxPlan.talk(120);
  S.today=(S.today||0)+done*3;S.talkDone=(S.talkDone||0)+1;S.days=S.days||{};S.days[today()]=S.today;touchDay();save();
  if(window.FoxRetention)FoxRetention.check();
  if(done>=total&&window.FoxAudio)FoxAudio.confetti();
  if(window.FoxChar&&FoxChar.react)FoxChar.react('win',done*3);
 }

 /* B95: переводы образцов ответов на 7 языков (не проверены носителями). Ключ — английский текст. */
 const ANS_TR={
  "I want to buy a jacket.":{"tt": "Мин куртка алырга телим.", "uz": "Men kurtka sotib olmoqchiman.", "tg": "Ман мехоҳам куртка харам.", "kk": "Мен күрте сатып алғым келеді.", "ky": "Мен куртка сатып алгым келет.", "tr": "Bir ceket almak istiyorum.", "tk": "Men gurtka satyn almak isleýärin."},
  "My size is medium.":{"tt": "Минем размер уртача.", "uz": "Mening o'lchamim o'rtacha.", "tg": "Андозаи ман миёна аст.", "kk": "Менің өлшемім орташа.", "ky": "Менин өлчөмүм орто.", "tr": "Bedenim orta.", "tk": "Meniň ölçegim orta."},
  "Yes, please.":{"tt": "Әйе, зинһар.", "uz": "Ha, iltimos.", "tg": "Ҳа, лутфан.", "kk": "Иә, өтінемін.", "ky": "Ооба, сураныч.", "tr": "Evet, lütfen.", "tk": "Hawa, haýyş."},
  "Card, please.":{"tt": "Карта белән, зинһар.", "uz": "Karta bilan, iltimos.", "tg": "Бо корт, лутфан.", "kk": "Картамен, өтінемін.", "ky": "Карта менен, сураныч.", "tr": "Kartla, lütfen.", "tk": "Kart bilen, haýyş."},
  "To go, please.":{"tt": "Үзем белән алып китәргә, зинһар.", "uz": "Olib ketish uchun, iltimos.", "tg": "Бо худ мебарам, лутфан.", "kk": "Алып кетуге, өтінемін.", "ky": "Алып кетүүгө, сураныч.", "tr": "Paket olsun, lütfen.", "tk": "Alyp gitmäge, haýyş."},
  "Here you are.":{"tt": "Мә, рәхим итегез.", "uz": "Marhamat.", "tg": "Марҳамат.", "kk": "Мә, алыңыз.", "ky": "Мына, алыңыз.", "tr": "Buyurun.", "tk": "Alyň."},
  "I have a headache.":{"tt": "Минем башым авырта.", "uz": "Boshim og'riyapti.", "tg": "Сарам дард мекунад.", "kk": "Басым ауырып тұр.", "ky": "Башым ооруп жатат.", "tr": "Başım ağrıyor.", "tk": "Kellem agyrýar."},
  "Since yesterday.":{"tt": "Кичәдән бирле.", "uz": "Kechadan beri.", "tg": "Аз дирӯз инҷониб.", "kk": "Кешеден бері.", "ky": "Кечээден бери.", "tr": "Dünden beri.", "tk": "Düýnden bäri."},
  "No, I do not have a fever.":{"tt": "Юк, минем температурам юк.", "uz": "Yo'q, haroratim yo'q.", "tg": "Не, ҳарорати ман нест.", "kk": "Жоқ, менің қызуым жоқ.", "ky": "Жок, менин табым жок.", "tr": "Hayır, ateşim yok.", "tk": "Ýok, meniň gyzgynym ýok."},
  "Okay, thank you.":{"tt": "Яхшы, рәхмәт.", "uz": "Yaxshi, rahmat.", "tg": "Хуб, раҳмат.", "kk": "Жақсы, рақмет.", "ky": "Макул, рахмат.", "tr": "Tamam, teşekkür ederim.", "tk": "Bolýar, sag boluň."},
  "Yes, I have a reservation.":{"tt": "Әйе, минем алдан заказым бар.", "uz": "Ha, mening bronim bor.", "tg": "Ҳа, ман брон дорам.", "kk": "Иә, менде броньдау бар.", "ky": "Ооба, менде бронь бар.", "tr": "Evet, rezervasyonum var.", "tk": "Hawa, meniň bronym bar."},
  "My name is Ikrom.":{"tt": "Минем исемем Икром.", "uz": "Mening ismim Ikrom.", "tg": "Номи ман Икром аст.", "kk": "Менің атым Икром.", "ky": "Менин атым Икром.", "tr": "Benim adım Ikrom.", "tk": "Meniň adym Ikrom."},
  "Two nights, please.":{"tt": "Ике төн, зинһар.", "uz": "Ikki kecha, iltimos.", "tg": "Ду шаб, лутфан.", "kk": "Екі түн, өтінемін.", "ky": "Эки түн, сураныч.", "tr": "İki gece, lütfen.", "tk": "Iki gije, haýyş."},
  "I am from a small town.":{"tt": "Мин кечкенә шәһәрдән.", "uz": "Men kichik shaharchadanman.", "tg": "Ман аз як шаҳраки хурд ҳастам.", "kk": "Мен шағын қаладанмын.", "ky": "Мен чакан шаардан болом.", "tr": "Küçük bir kasabadanım.", "tk": "Men kiçi şäherden."},
  "Yes, I like English.":{"tt": "Әйе, миңа инглиз теле ошый.", "uz": "Ha, menga ingliz tili yoqadi.", "tg": "Ҳа, ба ман забони англисӣ маъқул аст.", "kk": "Иә, маған ағылшын тілі ұнайды.", "ky": "Ооба, мага англис тили жагат.", "tr": "Evet, İngilizceyi seviyorum.", "tk": "Hawa, maňa iňlis dili ýaraýar."},
  "Yes, I can send it now.":{"tt": "Әйе, хәзер җибәрә алам.", "uz": "Ha, hozir yubora olaman.", "tg": "Ҳа, ҳозир фиристода метавонам.", "kk": "Иә, қазір жібере аламын.", "ky": "Ооба, азыр жиберем.", "tr": "Evet, şimdi gönderebilirim.", "tk": "Hawa, indi iberip bilerin."},
  "I will finish today.":{"tt": "Мин бүген тәмамлыйм.", "uz": "Bugun tugataman.", "tg": "Ман имрӯз ба анҷом мерасонам.", "kk": "Мен бүгін аяқтаймын.", "ky": "Мен бүгүн бүтүрөм.", "tr": "Bugün bitireceğim.", "tk": "Men şu gün tamamlaryn."},
  "Good idea. Let us take a break.":{"tt": "Яхшы идея. Аз ял итик.", "uz": "Yaxshi fikr. Tanaffus qilaylik.", "tg": "Фикри хуб. Танаффус кунем.", "kk": "Жақсы идея. Үзіліс жасайық.", "ky": "Жакшы идея. Танапис жасайлы.", "tr": "İyi fikir. Bir mola verelim.", "tk": "Gowy pikir. Dynç alalyň."},
  "I want to go to the center.":{"tt": "Мин үзәккә барырга телим.", "uz": "Men markazga bormoqchiman.", "tg": "Ман мехоҳам ба марказ равам.", "kk": "Мен орталыққа барғым келеді.", "ky": "Мен борборго баргым келет.", "tr": "Merkeze gitmek istiyorum.", "tk": "Men merkeze gitmek isleýärin."},
  "How much is it?":{"tt": "Бу күпме тора?", "uz": "Bu qancha turadi?", "tg": "Нархаш чанд аст?", "kk": "Бұл қанша тұрады?", "ky": "Бул канча турат?", "tr": "Bu ne kadar?", "tk": "Bu näçe durýar?"}
 };
 function samples(){
  var out=[];
  Object.keys(SC).forEach(function(k){SC[k].steps.forEach(function(s,i){if(s.ans)out.push({id:'tk_'+k+'_'+i,en:s.ans[0],ru:s.ans[1],lvl:'A1',em:'',tr:ANS_TR[s.ans[0]]})})});
  return out;
 }
 return{open:open,close:close,supported:supported,samples:samples};
})();
window.FoxTalk=FoxTalk;
