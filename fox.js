/* FoxSpeak — fox.js: Лис говорит сам, приветствие по ситуации. */
'use strict';
const FoxChar=(()=>{
 const R={
  A:{ru:['{n} слов ждут повтора. Займёт пару минут.','Повторим {n} слов? Я рядом.','Твои {n} слов заскучали.'],
     tt:['{n} сүз кабатлау көтә.','{n} сүзне кабатлыйкмы?','{n} сүзең сагынды.'],
     uz:['{n} ta so‘z takror kutmoqda.','{n} ta so‘zni takrorlaymizmi?','{n} ta so‘zing sog‘indi.'],
     tg:['{n} калима такрорро интизор аст.','{n} калимаро такрор мекунем?','{n} калимаат дилтанг шуд.'],
     kk:['{n} сөз қайталауды күтіп тұр.','{n} сөзді қайталайық па?','{n} сөзің сағынды.'],
     ky:['{n} сөз кайталоону күтүп жатат.','{n} сөздү кайталайлыбы?','{n} сөзүң сагынды.'],
     tr:['{n} kelime tekrar bekliyor.','{n} kelimeyi tekrar edelim mi?','{n} kelimen seni özledi.'],
     tk:['{n} söz gaýtalamaga garaşýar.','{n} sözi gaýtalalyňmy?','{n} sözüň küýsedi.']},
  B:{ru:['Ты сегодня уже занимался. Молодец.','Хороший темп. Продолжим?','Я видел твою работу сегодня.'],
     tt:['Син бүген шөгыльләндең. Молодец.','Яхшы темп. Дәвам итәбезме?','Бүгенге эшеңне күрдем.'],
     uz:['Bugun shug‘ullanding. Barakalla.','Yaxshi tempo. Davom etamizmi?','Bugungi ishingni ko‘rdim.'],
     tg:['Имрӯз машғул шудӣ. Офарин.','Суръати хуб. Идома медиҳем?','Кори имрӯзаатро дидам.'],
     kk:['Бүгін дайындалдың. Жарайсың.','Жақсы қарқын. Жалғастырамыз ба?','Бүгінгі жұмысыңды көрдім.'],
     ky:['Бүгүн машыктың. Азаматсың.','Жакшы ылдамдык. Улантабызбы?','Бүгүнкү ишиңди көрдүм.'],
     tr:['Bugün çalıştın. Aferin.','İyi tempo. Devam edelim mi?','Bugünkü çalışmanı gördüm.'],
     tk:['Şu gün meşgullandyň. Berekella.','Gowy temp. Dowam edeliňmi?','Şu günki işiňi gördüm.']},
  C:{ru:['Привет! Начнём с лёгкого?','Пять минут — и день засчитан.','Я готов. Ты?'],
     tt:['Сәлам! Җиңелдән башлыйкмы?','Биш минут — көн исәпләнә.','Мин әзер. Син?'],
     uz:['Salom! Osonidan boshlaymizmi?','Besh daqiqa — kun hisoblanadi.','Men tayyorman. Sen?'],
     tg:['Салом! Аз осон оғоз мекунем?','Панҷ дақиқа — рӯз ҳисоб мешавад.','Ман тайёрам. Ту?'],
     kk:['Сәлем! Жеңілден бастайық па?','Бес минут — күн есептеледі.','Мен дайынмын. Сен?'],
     ky:['Салам! Жеңилден баштайлыбы?','Беш мүнөт — күн эсептелет.','Мен даярмын. Сен?'],
     tr:['Merhaba! Kolaydan başlayalım mı?','Beş dakika — gün sayılır.','Ben hazırım. Sen?'],
     tk:['Salam! Ýeňilden başlalyňmy?','Bäş minut — gün hasaplanýar.','Men taýýar. Sen?']},
  D:{ru:['Давно не виделись. Я не сердюсь.','Рад снова тебя видеть. Начнём?','Я тут ждал. Пойдём?'],
     tt:['Күптән күрешмәдек. Мин ачуланмыйм.','Сине яңадан күрүемә шат.','Мин көттем. Киттекме?'],
     uz:['Ko‘rishmaganimizga ancha bo‘ldi.','Seni yana ko‘rganimdan xursandman.','Kutdim. Ketdikmi?'],
     tg:['Дирӯз надида будем.','Аз дидани дубораат шодам.','Интизор будам. Рафтем?'],
     kk:['Көріспегелі көп болды.','Сені қайта көргеніме қуаныштымын.','Күттім. Кеттік пе?'],
     ky:['Көрүшпөгөнүбүзгө көп болду.','Сени кайра көргөнүмө кубанычтамын.','Күттүм. Кеттикпи?'],
     tr:['Görüşmeyeli uzun zaman oldu.','Seni tekrar görmek güzel.','Bekledim. Başlayalım mı?'],
     tk:['Görüşmänimize köp boldy.','Seni ýene görenime şat.','Garaşdym. Başlalyňmy?']},
  E:{ru:['{n} слов за спринт. Красиво!','Вот это темп! Ещё заход?','Ты растёшь. Я вижу.'],
     tt:['Спринтта {n} сүз. Матур!','Менә темп! Тагын бер?','Син үсәсең. Күрәм.'],
     uz:['Sprintda {n} ta so‘z. Zo‘r!','Ana tempo! Yana bir?','Sen o‘syapsan. Ko‘ryapman.'],
     tg:['Дар спринт {n} калима. Зебо!','Ин суръат! Боз як?','Ту месабзӣ. Мебинам.'],
     kk:['Спринтте {n} сөз. Керемет!','Міне қарқын! Тағы бір?','Сен өсіп келесің. Көремін.'],
     ky:['Спринтте {n} сөз. Сонун!','Мына ылдамдык! Дагы бир?','Сен өсүп жатасың. Көрөм.'],
     tr:['Sprintte {n} kelime. Harika!','İşte tempo! Bir daha?','Büyüyorsun. Görüyorum.'],
     tk:['Sprintde {n} söz. Ajaýyp!','Ine temp! Ýene bir?','Sen ösýärsiň. Görýärin.']},
  F:{ru:['Привет! Я твой лис. Научу говорить по-английски.','Первый раз здесь? Начнём с простого.','Здравствуй! Пять минут — и ты скажешь первую фразу.'],
     tt:['Сәлам! Мин синең төлкең. Инглизчә сөйләргә өйрәтәм.','Беренче тапкырмы? Гади генәдән башлыйк.','Сәлам! Биш минут — һәм беренче фраза.'],
     uz:['Salom! Men sening tulkiringman. Inglizcha gapirishni o‘rgataman.','Birinchimi? Osonidan boshlaymiz.','Salom! Besh daqiqa — va birinchi ibora.'],
     tg:['Салом! Ман рӯбоҳи ту ҳастам. Англисӣ меомӯзам.','Бори аввал? Аз осон оғоз мекунем.','Салом! Панҷ дақиқа — ва ҷумлаи аввал.'],
     kk:['Сәлем! Мен сенің түлкіңмін. Ағылшынша үйретемін.','Бірінші рет пе? Жеңілден бастайық.','Сәлем! Бес минут — және алғашқы сөйлем.'],
     ky:['Салам! Мен сенин түлкүңмүн. Англисче үйрөтөм.','Биринчи жолубу? Жеңилден баштайлы.','Салам! Беш мүнөт — жана биринчи сүйлөм.'],
     tr:['Merhaba! Ben senin tilkinim. İngilizce öğretirim.','İlk kez mi? Kolaydan başlayalım.','Merhaba! Beş dakika — ve ilk cümle.'],
     tk:['Salam! Men seniň tilkiň. Iňlisçe öwrederin.','Ilkinji gezekmi? Ýeňilden başlalyň.','Salam! Bäş minut — we ilkinji sözlem.']}
 };
 let lastPick={},spoke=false,bubTimer=null;

 function el(id){return document.getElementById(id)}
 function pick(state){
  var arr=(R[state]&&R[state][S.lang])||(R[state]&&R[state].ru)||[];
  if(!arr.length)return '';
  var prev=lastPick[state];
  var i=Math.floor(Math.random()*arr.length);
  if(arr.length>1&&i===prev)i=(i+1)%arr.length;
  lastPick[state]=i;
  return arr[i];
 }
 function daysAway(){
  var d=S.days||{},n=0,t=new Date();
  for(var i=1;i<=10;i++){
   var x=new Date(t.getTime()-i*864e5);
   var k=x.toISOString().slice(0,10);
   if(d[k])break;
   n++;
  }
  return n;
 }
 function everStudied(){
  if((S.words||0)>0)return true;
  if((S.secs||0)>0)return true;
  var d=S.days||{};
  for(var k in d){if(d[k])return true}
  return false;
 }
 function state(){
  if(!everStudied())return {k:'F',n:0};
  var due=(window.FoxProgress)?FoxProgress.dueWords():0;
  if(due>0)return {k:'A',n:due};
  if(daysAway()>3)return {k:'D',n:0};
  if((S.today||0)>0)return {k:'B',n:S.today};
  return {k:'C',n:0};
 }
 function hop(){
  var f=el('fx');if(!f)return;
  f.classList.remove('hop');
  void f.offsetWidth;
  f.classList.add('hop');
  setTimeout(function(){f.classList.remove('hop')},900);
 }
 function speak(text){
  try{
   if(!window.speechSynthesis)return;
   var map={ru:'ru-RU',tr:'tr-TR',uz:'uz-UZ',kk:'kk-KZ',ky:'ky-KG',tg:'ru-RU',tt:'ru-RU',tk:'tr-TR'};
   var u=new SpeechSynthesisUtterance(text);
   u.lang=map[S.lang]||'ru-RU';
   u.rate=S.rate||1;
   u.pitch=(S.pitch||1)*1.15;
   u.volume=S.vol||1;
   if(window.Fox2D)Fox2D.sync(u);
   var f=el('fx');
   if(f){f.classList.add('talk');u.onend=u.onerror=function(){f.classList.remove('talk')}}
   speechSynthesis.cancel();
   speechSynthesis.speak(u);
  }catch(e){}
 }
 function bubble(text,ms){
  var b=el('fxb');if(!b)return;
  if(bubTimer){clearTimeout(bubTimer);bubTimer=null}
  b.innerHTML=(window.FoxIcons?FoxIcons.icon('fox','bub-fox'):'')+'<span>'+String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>';
  b.classList.add('on');
  bubTimer=setTimeout(function(){b.classList.remove('on');bubTimer=null},ms||6000);
 }
 function greet(){
  try{
   bindFox();
   if(!spoke){
    spoke=true;
    setTimeout(function(){
     if(window.Fox2D&&Fox2D.active()){
      Fox2D.greet();
      bubble(Fox2D.GREETING,5000);
     }else{
      var st=state();
      speak(pick(st.k).replace('{n}',String(st.n)));
     }
     var due=(window.FoxProgress)?FoxProgress.dueWords():0;
     if(due>0)setTimeout(function(){bubble(t('rep').replace('{n}',due),7000)},5200);
    },400);
   }
  }catch(e){}
 }
 function gift(){
  try{
   hop();
   if(typeof PHRASES==='undefined'||!PHRASES.length)return;
   var day=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5);
   var p=PHRASES[day%PHRASES.length];
   say(p.e.join(' '),'en-US');
   bubble(p.e.join(' ')+' — '+P(p),6500);
  }catch(e){}
 }
 function react(kind,n){
  try{
   if(kind==='win'){
    hop();
    var txt=pick('E').replace('{n}',String(n||0));
    speak(txt);
    bubble(txt,5000);
    if(window.FoxAudio)FoxAudio.confetti();
   }
  }catch(e){}
 }
 function bindFox(){
  var f=el('fx');
  if(f&&!f.dataset.bound){
   f.dataset.bound='1';
   f.onclick=gift;
  }
 }
 function init(){
  try{
   if(window.FoxMusic)FoxMusic.init();
   bindFox();
  }catch(e){}
 }
 return{init:init,greet:greet,gift:gift,react:react,hop:hop,speak:speak,bubble:bubble};
})();
window.FoxChar=FoxChar;
