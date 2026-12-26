/* FoxSpeak — scenes.js: акварельные SVG-сцены-ассоциации к фразам (Вариант B).
   Сцена = бумажная подложка + акварельные пятна (feTurbulence/feDisplacementMap)
   + крупный глиф из единого спрайта иконок. Детерминирована по id фразы.
   Использование: FoxScenes.forPhrase(p) → строка SVG для innerHTML. */
'use strict';
const FoxScenes=(()=>{
 /* Картинки-сцены: id фразы → файл. Список держится в scenes/prompts.json (tests/scenes.spec.js сверяет). */
 const PICS={
 5:'scenes/it_is_cold.webp',
 3:'scenes/he_is_busy.webp',
 4:'scenes/she_is_happy.webp',
 7:'scenes/they_are_friends.webp',
 15:'scenes/she_reads_books.webp',
 37:'scenes/i_can_swim.webp',
 44:'scenes/i_want_to_sleep.webp',
 117:'scenes/nice_to_meet_you.webp',
 1001:'scenes/he_is_tired.webp',
 1075:'scenes/i_am_hungry.webp',
 1076:'scenes/i_want_water.webp',
 1079:'scenes/she_has_a_cat.webp',
 1106:'scenes/she_has_a_dog.webp',
 1125:'scenes/i_like_green_apples.webp',
 1155:'scenes/the_cat_is_sleeping.webp',
 1165:'scenes/the_dog_is_hungry.webp',
 1174:'scenes/we_have_a_car.webp',
 1194:'scenes/i_am_a_doctor.webp',
 2071:'scenes/one_ticket_please.webp',
 2076:'scenes/i_need_bread_and_milk.webp',
 152:'scenes/i_have_breakfast_at_eight.webp',
 153:'scenes/i_go_to_work_by_bus.webp',
 155:'scenes/i_watch_tv_in_the_evening.webp',
 156:'scenes/i_go_to_bed_at_eleven.webp',
 161:'scenes/turn_left_at_the_corner.webp',
 167:'scenes/it_is_sunny_today.webp',
 168:'scenes/it_is_raining_outside.webp',
 175:'scenes/i_will_pay_cash.webp',
 48:'scenes/do_you_want_tea.webp',
 97:'scenes/the_book_is_on_the_table.webp',
 121:'scenes/i_would_like_a_coffee.webp',
 122:'scenes/can_i_see_the_menu.webp',
 123:'scenes/the_bill_please.webp',
 124:'scenes/is_this_seat_free.webp',
 1136:'scenes/he_plays_football_every_day.webp',
 1144:'scenes/i_get_up_at_seven.webp',
 1157:'scenes/can_i_open_the_window.webp',
 1176:'scenes/i_play_the_guitar.webp',
 2018:'scenes/i_go_to_the_gym.webp',
 2049:'scenes/we_play_tennis_on_sundays.webp',
 2089:'scenes/the_sink_is_broken.webp',
 2090:'scenes/where_is_the_washing_machine.webp',
 3005:'scenes/i_lost_my_passport.webp',
 3026:'scenes/my_phone_battery_is_dead.webp',
 3011:'scenes/stop_the_car_here_please.webp'
 };
 const PAL={
  warm:['#E85D14','#F2A65A','#C2410C'],
  cool:['#2F7FD9','#7FB6E8','#1E5AA8'],
  green:['#0E9F6E','#7BD4B0','#0B7A55'],
  plum:['#7C3AED','#B79CF0','#5B21B6'],
  gold:['#B45309','#E8B04B','#8A3E06'],
  rose:['#DC2626','#F0908D','#991B1B']
 };
 const TOPIC={
  'restaurant':['food','warm'],'emergency':['warn','rose'],'transport':['bus','cool'],
  'interview':['briefcase','plum'],'shopping':['cart','gold'],'tech':['gear','cool'],
  'bank':['coin','gold'],'everyday':['chat','warm'],'housing':['home','green'],
  'to-be':['fox','warm'],'present-simple':['sun','gold'],'negation':['cross','rose'],
  'modal':['question','plum'],'past-simple':['clock','cool'],'past-continuous':['clock','cool'],
  'future':['rocket','plum'],'present-perfect':['check','green'],
  'passive':['scales','cool'],
  'conditional':['think','plum'],'reported-speech':['chat','cool'],'gerund':['repeat','green'],
  'phrasal-verb':['puzzle','plum'],
  'migrant-arrival':['passport','cool'],
  'navigation':['map','green'],'work':['briefcase','plum'],'health':['doctor','rose'],
  'admin':['form','cool'],'needs':['heart','rose'],'now':['clock','warm'],'plans':['rocket','plum'],
  'past':['clock','cool'],'perfect':['check','green'],'place':['pin','green'],
  'conditions':['think','plum'],'compare':['scales','gold'],'basics':['fox','warm'],
  'routine':['sun','gold'],'extra':['star','plum'],'greeting':['wave','warm'],
  'cafe':['coffee','warm'],'food':['food','warm'],'home':['home','green'],
  'people':['people','plum'],'feelings':['heart','rose'],'weather':['rain','cool'],
  'time':['clock','gold'],'science':['bulb','cool'],'travel':['plane','cool'],
  'care':['heart','rose'],'help':['handshake','green'],'study':['book','plum'],
  'questions':['question','cool'],'directions':['map','green']
 };
 const KW=[
  [/rain|дожд/i,'rain','cool'],[/snow|снег/i,'snow','cool'],[/sun|солн|sunny/i,'sun','gold'],
  [/night|ноч|moon/i,'moon','plum'],[/coffee|кофе/i,'coffee','warm'],[/tea|чай/i,'cup','warm'],
  [/cake|торт|пирог/i,'cake','rose'],[/apple|яблок/i,'apple','green'],[/bread|хлеб/i,'bread','gold'],
  [/milk|молок/i,'cup','cool'],[/eat|food|еда|голод|hungry|lunch|обед|ужин|dinner/i,'food','warm'],
  [/sleep|спать|устал|tired|bed/i,'sleep','plum'],[/home|дом|room|комнат|квартир/i,'home','green'],
  [/door|двер|войти|come in/i,'home','green'],[/key|ключ/i,'key','gold'],
  [/work|работ|job|office/i,'briefcase','plum'],[/interview|собесед/i,'handshake','plum'],
  [/book|книг|read|чита/i,'book','plum'],[/study|учи|school|школ|exam|экзамен/i,'book','plum'],
  [/music|музык|guitar|гитар|song|песн/i,'music','plum'],[/film|movie|кино|фильм|cinema/i,'film','rose'],
  [/speak|say|говор|скаж|tell/i,'mic','warm'],[/phone|телефон|call|звон/i,'phone','cool'],
  [/wi-?fi|вай/i,'wifi','cool'],[/battery|батаре|заряд/i,'battery','green'],
  [/money|деньг|cost|стоит|price|цен|pay|плат|much/i,'coin','gold'],
  [/card|карт(?!ин)|bank|банк|atm|банкомат/i,'card','gold'],
  [/shop|магазин|buy|куп|size|размер|discount|скидк/i,'cart','gold'],
  [/shirt|dress|плать|одежд|size/i,'shirt','rose'],[/bus|автобус/i,'bus','cool'],
  [/train|поезд|metro|метро|subway|platform/i,'train','cool'],[/taxi|такси/i,'taxi','gold'],
  [/plane|fly|лет|аэропорт|airport/i,'plane','cool'],[/map|карт(?!а)|center|центр/i,'map','green'],
  [/where|где|far|далек|near|близ/i,'pin','green'],[/doctor|врач|больн|hospital|ambulance|скорая/i,'doctor','rose'],
  [/pill|аптек|pharmacy|лекарств/i,'pill','rose'],[/police|полици/i,'police','cool'],
  [/fire|пожар|огонь/i,'flame','rose'],[/passport|паспорт/i,'passport','cool'],
  [/luggage|suitcase|чемодан|багаж/i,'luggage','gold'],[/ticket|билет/i,'ticket','gold'],
  [/hotel|отел|гостиниц/i,'hotel','plum'],[/menu|меню/i,'menu','warm'],[/bill|счёт|счет|receipt|квитанц/i,'bill','gold'],
  [/spicy|остр|pepper/i,'pepper','rose'],[/nut|орех|allergic|аллерг/i,'nut','gold'],
  [/love|like|люб|нрав/i,'heart','rose'],[/friend|друг|people|люди|family|семь/i,'people','plum'],
  [/dog|собак|пёс|пес/i,'dog','gold'],[/cat|кот|кошк|котёнок/i,'cat','warm'],
  [/bird|птиц|fly|летат/i,'bird','cool'],[/tree|дерев|парк|park|forest/i,'tree','green'],
  [/flower|цвет/i,'flower','rose'],[/beach|пляж|море|sea|отпуск|vacation/i,'beach','cool'],
  [/city|город|building|здани|мост|bridge/i,'building','cool'],
  [/time|час|врем|clock|wait|жду|late|опозд/i,'clock','gold'],
  [/tomorrow|завтра|later|позже|will|буду/i,'rocket','plum'],
  [/yesterday|вчера|was|был|did/i,'clock','cool'],
  [/gift|подар|сюрприз/i,'gift','rose'],[/ring|жен|married|кольц/i,'ring','rose'],
  [/ball|мяч|football|футбол|tennis|теннис|sport|спорт|gym|зал/i,'ball','green'],
  [/game|игр|play|игра/i,'game','plum'],[/computer|комп|tv|телевизор/i,'tv','cool'],
  [/password|пароль|lock|замок/i,'lock','cool'],[/form|форм|document|документ|contract|контракт|договор/i,'form','cool'],
  [/lawyer|юрист|law|закон/i,'scales','plum'],[/help|помощ|помог|help me/i,'handshake','green'],
  [/think|дума|понима|understand|know|знаю/i,'think','plum'],
  [/happy|счастлив|рад|glad|smile|улыб/i,'smile','gold'],[/sad|груст|жаль|sorry/i,'sad','cool'],
  [/cold|холод|замёрз|мерзн/i,'cold','cool'],[/hot|жарк|горяч/i,'hot','rose'],
  [/run|беж|бег|walk|идти|гуля|ход/i,'run','green'],[/swim|плава/i,'swim','cool'],
  [/drive|водит|машин|car|park|парков/i,'drive','cool'],
  [/write|писа|pen|ручк/i,'write','plum'],[/search|ищу|looking for|най/i,'search','green'],
  [/idea|идея|bulb|лампоч/i,'bulb','gold'],[/goal|цель|target|рекорд/i,'target','rose'],
  [/thank|спасибо|please|пожалуйста/i,'wave','warm'],[/english|английск/i,'globe','cool'],
  [/russia|росси|from|откуда/i,'globe','green'],[/restroom|туалет|wc/i,'home','cool'],
  [/slowly|медлен|slow/i,'wait','green'],[/safe|безопас|danger|опасн/i,'police','rose'],
  [/reservation|бронь/i,'calendar','plum'],[/condition|если|if/i,'think','plum'],
  [/wind|ветер|cloud|облак|облач/i,'rain','cool'],[/water|вод|drink|пить|thirst|жажд/i,'cup','cool']
 ];
 let injected=false;
 function inject(){
  if(injected)return;injected=true;
  var d=document.createElement('div');
  d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';d.setAttribute('aria-hidden','true');
  d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg"><defs><filter id="wc-edge" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.07" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10"/></filter><filter id="wc-grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.05"/></feComponentTransfer><feComposite operator="over" in2="SourceGraphic"/></filter></defs></svg>';
  document.body.appendChild(d);
 }
 function pick(p){
  var en=p.e.join(' '),ru=p.ru||'';
  for(var i=0;i<KW.length;i++){if(KW[i][0].test(en)||KW[i][0].test(ru))return [KW[i][1],KW[i][2]]}
  var t=TOPIC[p.topic];
  return t||['fox','warm'];
 }
 function forPhrase(p){
  if(!p)return '';
  var sel=pick(p),motif=sel[0],pal=PAL[sel[1]]||PAL.warm;
  return '<svg class="scene-svg" viewBox="0 0 240 160" role="img" aria-label="scene">'
   +'<rect width="240" height="160" rx="14" fill="var(--surface)"/>'
   +'<circle cx="120" cy="80" r="66" fill="'+pal[0]+'" opacity=".14"/>'
   +'<g color="'+pal[0]+'"><use href="#i-'+(window.FoxIcons&&FoxIcons.has(motif)?motif:'chat')+'" x="76" y="36" width="88" height="88"/></g>'
   +'</svg>';
 }
 /* FOX_SCENES_READY пишет build.js: только реально существующие файлы, без запросов за отсутствующими. */
 function src(p){
  var u=(p&&PICS[p.id])||'',ready=window.FOX_SCENES_READY;
  return u&&(!ready||ready.indexOf(u)>=0)?u:'';
 }
 /* img: разметка картинки для списков и подсказок; нет сцены — пустая строка. */
 function img(p,cls){
  var u=src(p);if(!u)return '';
  return '<img class="scene-pic'+(cls?' '+cls:'')+'" loading="lazy" decoding="async" width="512" height="512" src="'+u+'" alt="'+String(p.e.join(' ')).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')+'">';
 }
 /* Файла нет или он не загрузился — убираем картинку, вёрстка остаётся прежней. */
 if(typeof document!=='undefined')document.addEventListener('error',function(e){var x=e.target;if(x&&x.classList&&x.classList.contains('scene-pic'))x.remove()},true);
 return{inject:inject,forPhrase:forPhrase,src:src,img:img,PICS:PICS};
})();
window.FoxScenes=FoxScenes;
