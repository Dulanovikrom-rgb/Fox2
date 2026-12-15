/* FoxSpeak 2.0 — guide.js: шпаргалки под фразы Pre-A1. *слово* в тексте = подсветка. */
'use strict';
const FoxGuide=(()=>{
 /* t: заголовок; r: правило; rows: [RU,EN]; x: [неверно,верно]; say: разговорное; re: фразы для практики */
 const B=[
  {t:'noT или no',r:'*noT* — перед действием или признаком. *NO* — перед вещью («ноль вещи»).',
   rows:[['не плохо','*noT* bad'],['не сейчас','*noT* now'],['я не знаю','I do *noT* know'],['нет денег','*NO* money'],['нет времени','*NO* time']],
   x:[['I have not money','I have *NO* money'],['I no know','I do *noT* know']],say:'В речи: do not → *don’t*, is not → *isn’t*. Not really — не особо.',re:/\b(not|no)\b|n't\b/i},
  {t:'to be: «я есмь» → I AM',r:'По-русски «я готов», по-английски «я ЕСМЬ готов». *I AM*, you / we / they *ARE*, he / she / it *IS*.',
   rows:[['Я готов','I *AM* ready'],['Ты прав','You *ARE* right'],['Он занят','He *IS* busy'],['Мы дома','We *ARE* home'],['Холодно','It *IS* cold']],
   x:[['I ready','I *AM* ready'],['He are busy','He *IS* busy']],say:'В речи: *I’m*, *you’re*, *it’s*. Вопрос — *ARE* you ready?',re:/^(I am|I'm|You are|We are|They are|He is|She is|It is)\b/i},
  {t:'Артикли a / an / the',r:'*A / AN* — один из многих. *THE* — тот самый, понятно какой. Имена людей и городов — без артикля.',
   rows:[['кот (какой-то)','*A* cat'],['яблоко','*AN* apple'],['тот самый кот','*THE* cat'],['Анна в Лондоне','Anna is in London'],['я люблю котов','I like cats']],
   x:[['I have cat','I have *A* cat'],['The Anna is here','Anna is here'],['a hour','*AN* hour']],say:'*AN* — перед гласным ЗВУКОМ: an hour, но a university.',re:/\b(a|an|the) \w+/i},
  {t:'После глагола: ME, US',r:'Меня и мне → *ME*. Нас и нам → *US*. Он → *HIM*, она → *HER*, они → *THEM*.',
   rows:[['помоги мне','help *ME*'],['позвони нам','call *US*'],['я вижу его','I see *HIM*'],['спроси её','ask *HER*'],['я знаю их','I know *THEM*']],
   x:[['Help I','Help *ME*'],['Call we','Call *US*']],say:'Let *ME* see — дай гляну. Give *ME* a second — секунду. *ME* too — я тоже.',re:/\b(me|us|him|them)\b/i},
  {t:'Прошедшее -ED',r:'Было → глагол + *ED*. Читается *d*, *t* или *id*. Отрицание: *diD noT* + глагол без ED.',
   rows:[['любил [d]','lov*ED*'],['помог [t]','help*ED*'],['хотел [id]','want*ED*'],['я не работал','I *diD noT* work']],
   x:[['I did not worked','I did not *work*'],['help-ed (два слога)','helpt (один слог)']],say:'*id* только после t и d: wanted, needed. В речи: did not → *didn’t*. Неправильные глаголы без ED: go → went.',re:/\b(worked|asked|called|wanted|liked|helped|loved|watched|played|finished|started|lived|talked|looked|moved|stopped|arrived|cooked|visited|opened|closed|missed|needed)\b|\bdid not\b|\bdidn't\b/i},
  {t:'Вопросы DO / DOES / DID / WILL',r:'Помощник встаёт вперёд, *глагол не меняется*: Does he see? (не sees).',
   rows:[['Ты видишь?','*DO* you see?'],['Он видит?','*DOES* he see?'],['Она видела?','*DID* she see?'],['Они увидят?','*WILL* they see?']],
   x:[['Does he sees?','Does he *see*?'],['Did you saw?','Did you *see*?']],say:'Коротко: Yes, I do. No, he doesn’t. Sure, I will.',re:/^(Do|Does|Did|Will) /},
  {t:'like: «как», «похож»',r:'*LIKE* — не только «нравится», но и «как, похож на».',
   rows:[['Я похож на тебя','I look *LIKE* you'],['люди вроде тебя','people *LIKE* you'],['Звучит как план','Sounds *LIKE* a plan'],['Мне нравится чай','I *LIKE* tea']],
   x:[['I look as you','I look *LIKE* you'],['I am like coffee','I *LIKE* coffee']],say:'People like you. — ещё и «Ты нравишься людям»: смысл по ситуации. What is he like? — Какой он?',re:/\blikes?\b/i},
  {t:'Сейчас: I’m flying',r:'«Я являюсь летящим» → *AM / IS / ARE* + глагол + *ING*. Действие идёт прямо сейчас.',
   rows:[['Я лечу','I’*M* fly*ING*'],['Она спит','She *IS* sleep*ING*'],['Они ждут','They *ARE* wait*ING*'],['Идёт дождь','It *IS* rain*ING*']],
   x:[['I flying','I’*M* flying'],['I am fly','I am fly*ING*']],say:'I’m coming! — Иду! What are you doing? — Что делаешь?',re:/\b(am|is|are|I'm)( not)? \w+ing\b/i},
  {t:'get + признак = становиться',r:'*GET* + прилагательное: состояние меняется.',
   rows:[['Холодает','It *GETS* cold'],['Они богатеют','They *GET* rich'],['Я устаю','I *GET* tired'],['Темнеет','It’s *GETTING* dark']],
   x:[['It is get cold','It *GETS* cold'],['I am getting tire','I am getting *tired*']],say:'Get ready! — Готовься! Get well! — Поправляйся!',re:/\b(get|gets|getting)\b/i},
  {t:'all / some / each of us + have',r:'*ALL* of us — все мы, *SOME* of us — некоторые из нас, *EACH* of us — каждый из нас. *HAVE* + 3-я форма часто звучит как наше «же».',
   rows:[['Я же тебе говорил','I *HAVE* told you'],['Мы все это видели','*ALL* of us have seen it'],['Некоторые из нас готовы','*SOME* of us are ready'],['У каждого из нас есть план','*EACH* of us has a plan']],
   x:[['All of we','All of *US*'],['I have tell you','I have *TOLD* you'],['Each of us have','Each of us *HAS*']],say:'«Же» — подсказка для памяти, а не точный перевод. В речи: I have → *I’ve*.',re:/\b(have|has) (been|done|seen|told|finished|lived|already|\w+ed)\b/i}
 ];
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const hl=s=>esc(s).replace(/\*([^*]+)\*/g,'<b class="hl">$1</b>');
 const plain=s=>s.replace(/\*/g,'');
 /* Фразы темы: сначала младшие уровни, не больше шести. */
 function phrases(n){
  var b=B[n];if(!b)return [];
  var out=[];
  PHRASES.forEach(function(p,i){if(b.re.test(p.e.join(' ')))out.push(i)});
  out.sort(function(a,c){return LVL.indexOf(PHRASES[a].lvl)-LVL.indexOf(PHRASES[c].lvl)||a-c});
  return out.slice(0,6);
 }
 function box(title,body,attr){
  return '<details class="glass gd" style="padding:12px;margin-bottom:8px"><summary><b>'+title+'</b></summary>'+body
   +'<button class="btn" '+attr+' type="button" style="width:100%;margin-top:10px">'+t('topicgo')+'</button></details>';
 }
 function html(){
  return '<h2>Основы Pre-A1</h2>'+B.map(function(b,n){
   return box(esc(b.t),'<p>'+hl(b.r)+'</p><table>'+b.rows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td data-say="'+esc(plain(r[1]).toLowerCase())+'">'+hl(r[1])+'</td></tr>'}).join('')+'</table>'
    +b.x.map(function(x){return '<div style="margin-top:6px">&#10060; <s>'+esc(x[0])+'</s><br>&#9989; '+hl(x[1])+'</div>'}).join('')
    +'<p class="mut" style="margin-top:8px">'+hl(b.say)+'</p>','data-gd="'+n+'"');
  }).join('')
  +box('Контроль памяти',
   '<p><b class="hl">Активная речь, а не узнавание:</b> фразу собираешь и произносишь сам, без подглядывания.</p>'
   +'<p><b>Ловушка памяти:</b> увидел ответ — кажется, что знаешь. Проверка одна: скажи сам.</p>'
   +'<p>Ошибся — фраза попадает в «Слабые места» и возвращается, пока не ответишь верно 3 раза подряд.</p>','data-gd="mem"');
 }
 function bind(){
  document.querySelectorAll('[data-gd]').forEach(function(btn){
   btn.onclick=function(){
    if(!window.FoxSprint)return;
    var k=btn.getAttribute('data-gd');
    if(k==='mem'){FoxSprint.open(FoxProgress.weakList().length?'weak':undefined);return}
    FoxSprint.open('topic',phrases(+k),B[+k].t);
   };
  });
 }
 return{html:html,bind:bind,phrases:phrases,count:B.length};
})();
window.FoxGuide=FoxGuide;
