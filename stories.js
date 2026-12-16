/* FoxSpeak — stories.js: локальная лента мини-историй по интересам.
   Без сети. Выбор истории: интересы из настроек + слова, которые ученик сейчас закрепляет. */
'use strict';
const FoxStories=(()=>{
 const ST=[
  {id:'s1a',g:'i1',ti:'Утро дома',en:['I wake up at seven.','I make tea and eat breakfast.','Then I clean the kitchen.'],ru:['Я просыпаюсь в семь.','Я завариваю чай и завтракаю.','Потом я убираю кухню.']},
  {id:'s1b',g:'i1',ti:'Ужин',en:['My family eats dinner at six.','My mother cooks soup and rice.','We talk and drink tea together.'],ru:['Моя семья ужинает в шесть.','Мама готовит суп и рис.','Мы разговариваем и пьём чай вместе.']},
  {id:'s2a',g:'i2',ti:'В офисе',en:['I work in an office.','My day starts at nine.','I answer emails and call clients.'],ru:['Я работаю в офисе.','Мой день начинается в девять.','Я отвечаю на письма и звоню клиентам.']},
  {id:'s2b',g:'i2',ti:'Собеседование',en:['Today I have an interview.','I am ready and I am not afraid.','I say: I can learn fast.'],ru:['Сегодня у меня собеседование.','Я готов и не боюсь.','Я говорю: я быстро учусь.']},
  {id:'s3a',g:'i3',ti:'На вокзал',en:['I take the bus to the station.','The ticket is cheap.','The train leaves at noon.'],ru:['Я еду на автобусе на вокзал.','Билет дешёвый.','Поезд отправляется в полдень.']},
  {id:'s3b',g:'i3',ti:'Как пройти',en:['Excuse me, where is the airport?','Go straight and turn left.','It is near the big hotel.'],ru:['Извините, где аэропорт?','Идите прямо и поверните налево.','Он рядом с большим отелем.']},
  {id:'s4a',g:'i4',ti:'В магазине',en:['I need milk and bread.','The shop is near my house.','I pay by card.'],ru:['Мне нужны молоко и хлеб.','Магазин рядом с моим домом.','Я плачу картой.']},
  {id:'s4b',g:'i4',ti:'В кафе',en:['We sit in a small cafe.','I would like a coffee and a cake.','The waiter brings the bill.'],ru:['Мы сидим в маленьком кафе.','Я бы хотел кофе и торт.','Официант приносит счёт.']},
  {id:'s5a',g:'i5',ti:'Знакомство',en:['Hello! My name is Anna.','I am from Kazan.','Nice to meet you.'],ru:['Здравствуйте! Меня зовут Анна.','Я из Казани.','Приятно познакомиться.']},
  {id:'s5b',g:'i5',ti:'Мой друг',en:['This is my friend Tom.','He is kind and funny.','We often walk in the park.'],ru:['Это мой друг Том.','Он добрый и смешной.','Мы часто гуляем в парке.']},
  {id:'s6a',g:'i6',ti:'Плохое самочувствие',en:['I do not feel well today.','I have a headache and a cold.','I call the doctor.'],ru:['Сегодня мне нехорошо.','У меня болит голова и простуда.','Я звоню врачу.']},
  {id:'s6b',g:'i6',ti:'Нужна помощь',en:['Help! My friend is hurt.','Call an ambulance, please.','Stay with him and be calm.'],ru:['Помогите! Мой друг ранен.','Вызовите скорую, пожалуйста.','Оставайтесь с ним и будьте спокойны.']},
  {id:'s7a',g:'i7',ti:'Документы',en:['I need a new document.','I bring my passport and a photo.','The clerk says: wait here.'],ru:['Мне нужен новый документ.','Я приношу паспорт и фото.','Сотрудник говорит: ждите здесь.']},
  {id:'s7b',g:'i7',ti:'Жильё',en:['I look for a flat to rent.','The rent is five hundred dollars.','I sign the contract today.'],ru:['Я ищу квартиру в аренду.','Аренда пятьсот долларов.','Сегодня я подписываю договор.']},
  {id:'s8a',g:'i8',ti:'Погода',en:['It is cold and windy today.','I take a warm coat.','Tomorrow will be sunny.'],ru:['Сегодня холодно и ветрено.','Я беру тёплое пальто.','Завтра будет солнечно.']},
  {id:'s8b',g:'i8',ti:'Планы на неделю',en:['I plan my week on Sunday.','On Monday I study English.','On Friday I rest with my family.'],ru:['В воскресенье я планирую неделю.','В понедельник я учу английский.','В пятницу я отдыхаю с семьёй.']}
 ];
 const wr=s=>String(s).toLowerCase().replace(/[^a-z' ]/g,' ').split(/\s+/).filter(function(w){return w.length>2});
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function el(id){return document.getElementById(id)}
 /* Слова: target — из слабых и повторяемых фраз, known — из выученных. */
 function wordSets(){
  var target={},known={};
  if(typeof PHRASES==='undefined')return {target:target,known:known};
  function add(o,i){var p=PHRASES[i];if(p)wr(p.e.join(' ')).forEach(function(w){o[w]=1})}
  Object.keys(S.weak||{}).forEach(function(i){add(target,+i)});
  Object.keys(S.cyc||{}).forEach(function(i){add(target,+i)});
  Object.keys(S.sr||{}).forEach(function(i){if(S.sr[i].s>=1||(S.learned&&S.learned[i]))add(known,+i)});
  Object.keys(S.learned||{}).forEach(function(i){add(known,+i)});
  return {target:target,known:known};
 }
 /* Выбор: истории интересов (если выбраны), по числу целевых слов, затем изученных; без повтора подряд. */
 function pick(skip){
  var ws=wordSets(),ints=S.interests||[];
  var pool=ST.filter(function(s){return !ints.length||ints.indexOf(s.g)>=0});
  if(!pool.length)pool=ST;
  var scored=pool.filter(function(s){return s.id!==skip}).map(function(s){
   var tg=0,kn=0;wr(s.en.join(' ')).forEach(function(w){if(ws.target[w])tg++;else if(ws.known[w])kn++});
   return {s:s,v:tg*3+kn+Math.random()*0.5};
  }).sort(function(a,b){return b.v-a.v});
  return (scored[0]||{s:ST[0]}).s;
 }
 function html(s){
  var ws=wordSets();
  var en=s.en.map(function(line){
   return '<p class="fdl" data-line="'+esc(line)+'">'+line.split(/(\s+)/).map(function(tok){
    var w=tok.toLowerCase().replace(/[^a-z']/g,'');
    if(w&&ws.target[w])return '<mark class="fdt">'+esc(tok)+'</mark>';
    if(w&&ws.known[w])return '<span class="fdk">'+esc(tok)+'</span>';
    return esc(tok);
   }).join('')+'</p>';
  }).join('');
  return '<h2>'+esc(s.ti)+'</h2><div class="glass" style="padding:14px;text-align:left">'+en+'</div>'
   +'<div class="mut"><mark class="fdt">&nbsp;</mark> '+t('feedtg')+'</div>'
   +'<button class="sgt-s" id="fdtr" type="button">'+t('feedtr')+'</button><div id="fdru" class="note" hidden>'+s.ru.map(esc).join(' ')+'</div>'
   +'<button class="btn big" id="fdnext" type="button">'+t('feednew')+'</button>';
 }
 let cur=null;
 function show(s){
  cur=s;
  el('fdt').textContent=t('feedh');
  el('fdb').innerHTML=html(s);
  el('fdb').querySelectorAll('.fdl').forEach(function(p){p.onclick=function(){if(typeof say==='function')say(p.getAttribute('data-line'),'en-US')}});
  el('fdtr').onclick=function(){el('fdru').hidden=!el('fdru').hidden};
  el('fdnext').onclick=function(){show(pick(cur.id))};
  S.feedN=(S.feedN||0)+1;save();
 }
 function build(){
  var d=document.createElement('div');
  d.className='ov';d.id='fd';
  d.innerHTML='<div class="row sp"><button class="btn g" id="fdx" type="button">&#10005;</button><b id="fdt"></b><span class="mut"></span></div><div id="fdb"></div>';
  document.body.appendChild(d);
  el('fdx').onclick=close;
  return d;
 }
 function open(){var e=el('fd')||build();e.classList.add('on');show(pick(null))}
 function close(){try{speechSynthesis.cancel()}catch(e){}var e=el('fd');if(e)e.classList.remove('on')}
 return{open:open,close:close,pick:pick,stories:ST};
})();
window.FoxStories=FoxStories;
