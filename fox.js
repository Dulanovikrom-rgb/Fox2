/* FoxSpeak 2.0 — fox.js: Лис целиком. Вид, характер, поведение. Падение не убивает приложение. */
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
  C:{ru:['Начнём с лёгкого? Одна фраза.','Пять минут — и день засчитан.','Я готов. Ты?'],
     tt:['Җиңелдән башлыйкмы? Бер фраза.','Биш минут — көн исәпләнә.','Мин әзер. Син?'],
     uz:['Osonidan boshlaymizmi? Bitta ibora.','Besh daqiqa — kun hisoblanadi.','Men tayyorman. Sen?'],
     tg:['Аз осон оғоз мекунем? Як ибора.','Панҷ дақиқа — рӯз ҳисоб мешавад.','Ман тайёрам. Ту?'],
     kk:['Жеңілден бастайық па? Бір фраза.','Бес минут — күн есептеледі.','Мен дайынмын. Сен?'],
     ky:['Жеңилден баштайлыбы? Бир фраза.','Беш мүнөт — күн эсептелет.','Мен даярмын. Сен?'],
     tr:['Kolaydan başlayalım mı? Tek cümle.','Beş dakika — gün sayılır.','Ben hazırım. Sen?'],
     tk:['Ýeňilden başlalyňmy? Bir sözlem.','Bäş minut — gün hasaplanýar.','Men taýýar. Sen?']},
  D:{ru:['Давно не виделись. Я не сердюсь.','Вернулся? Отлично. Начнём заново.','Я тут ждал. Пойдём?'],
     tt:['Күптән күрешмәдек. Мин ачуланмыйм.','Кайттыңмы? Бик яхшы.','Мин көттем. Киттекме?'],
     uz:['Ko‘rishmaganimizga ancha bo‘ldi.','Qaytdingmi? Ajoyib.','Kutdim. Ketdikmi?'],
     tg:['Дирӯз надида будем.','Баргаштӣ? Аъло.','Интизор будам. Рафтем?'],
     kk:['Көріспегелі көп болды.','Қайттың ба? Тамаша.','Күттім. Кеттік пе?'],
     ky:['Көрүшпөгөнүбүзгө көп болду.','Кайттыңбы? Сонун.','Күттүм. Кеттикпи?'],
     tr:['Görüşmeyeli uzun zaman oldu.','Döndün mü? Harika.','Bekledim. Başlayalım mı?'],
     tk:['Görüşmänimize köp boldy.','Gaýtdyňmy? Ajaýyp.','Garaşdym. Başlalyňmy?']},
  E:{ru:['{n} слов за спринт. Красиво!','Вот это темп! Ещё заход?','Ты растёшь. Я вижу.'],
     tt:['Спринтта {n} сүз. Матур!','Менә темп! Тагын бер?','Син үсәсең. Күрәм.'],
     uz:['Sprintda {n} ta so‘z. Zo‘r!','Ana tempo! Yana bir?','Sen o‘syapsan. Ko‘ryapman.'],
     tg:['Дар спринт {n} калима. Зебо!','Ин суръат! Боз як?','Ту месабзӣ. Мебинам.'],
     kk:['Спринтте {n} сөз. Керемет!','Міне қарқын! Тағы бір?','Сен өсіп келесің. Көремін.'],
     ky:['Спринтте {n} сөз. Сонун!','Мына ылдамдык! Дагы бир?','Сен өсүп жатасың. Көрөм.'],
     tr:['Sprintte {n} kelime. Harika!','İşte tempo! Bir daha?','Büyüyorsun. Görüyorum.'],
     tk:['Sprintde {n} söz. Ajaýyp!','Ine temp! Ýene bir?','Sen ösýärsiň. Görýärin.']}
 };
 let lastPick={},nudgeCount=0,typeTimer=null;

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
 function state(){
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
 function type(text){
  var q=el('fq');if(!q)return;
  if(typeTimer){clearInterval(typeTimer);typeTimer=null}
  q.textContent='';
  var i=0;
  typeTimer=setInterval(function(){
   if(i>=text.length){clearInterval(typeTimer);typeTimer=null;return}
   q.textContent+=text.charAt(i);i++;
  },26);
 }
 function speak(text){
  try{
   if(!window.speechSynthesis)return;
   var u=new SpeechSynthesisUtterance(text);
   u.lang=(S.lang==='ru')?'ru-RU':'en-US';
   u.rate=S.rate||1;u.pitch=(S.pitch||1)*1.1;u.volume=S.vol||1;
   var f=el('fx');
   if(f){f.classList.add('talk');u.onend=u.onerror=function(){f.classList.remove('talk')}}
   speechSynthesis.cancel();speechSynthesis.speak(u);
  }catch(e){}
 }
 function greet(){
  try{
   var st=state();
   var txt=pick(st.k).replace('{n}',String(st.n));
   var name=S.name?(''+S.name+', '):'';
   txt=name+txt.charAt(0).toLowerCase()+txt.slice(1);
   type(txt);
   var tm=el('tm');if(tm)tm.style.display='block';
   bindFox();
  }catch(e){}
 }
 function gift(){
  try{
   hop();
   var tm=el('tm');if(tm)tm.style.display='none';
   if(typeof PHRASES==='undefined'||!PHRASES.length)return;
   var day=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5);
   var p=PHRASES[day%PHRASES.length];
   var label=t('pod')+': '+p.e.join(' ');
   type(label);
   speak(p.e.join(' '));
   setTimeout(function(){type(P(p))},2200);
  }catch(e){}
 }
 function react(kind,n){
  try{
   if(kind==='win'){
    hop();
    var txt=pick('E').replace('{n}',String(n||0));
    type(txt);
    if(window.FoxAudio)FoxAudio.confetti();
   }
  }catch(e){}
 }
 function nudge(){
  try{
   if(nudgeCount>=3)return;
   var st=state();
   if(st.k!=='A'&&st.k!=='D')return;
   nudgeCount++;
   var txt=pick(st.k).replace('{n}',String(st.n));
   if(window.FoxAudio)FoxAudio.drop(txt);
   type(txt);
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
   setTimeout(nudge,45000);
   setInterval(nudge,180000);
  }catch(e){}
 }
 return{init:init,greet:greet,gift:gift,react:react,hop:hop,nudge:nudge};
})();
window.FoxChar=FoxChar;
