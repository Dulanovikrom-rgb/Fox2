/* FoxSpeak 2.0 — guide.js: шпаргалки под фразы Pre-A1. *слово* в тексте = подсветка. */
'use strict';
const FoxGuide=(()=>{
 /* t: заголовок; r: правило; rows: [RU,EN]; x: [неверно,верно]; say: разговорное; re: фразы для практики */
 const B=[
  {t:'Отрицание: not и no',r:'*NOT* отрицает действие или признак. *NO* стоит перед существительным и значит «ни одного, никакого».',
   rows:[['Я не устал','I am *NOT* tired'],['Мы не едем','We do *NOT* go'],['Нет хлеба','There is *NO* bread'],['Нет вопросов','I have *NO* questions']],
   x:[['I have not time','I have *NO* time'],['I no like it','I do *NOT* like it']],say:'В речи: do not → *don’t*, is not → *isn’t*.',re:/\b(not|no)\b|n't\b/i},
  {t:'Глагол to be',r:'В английском связка обязательна: *AM* (с I), *IS* (он, она, оно), *ARE* (ты, мы, вы, они).',
   rows:[['Я дома','I *AM* home'],['Она рада','She *IS* happy'],['Мы готовы','We *ARE* ready'],['Они здесь','They *ARE* here']],
   x:[['She happy','She *IS* happy'],['We is ready','We *ARE* ready']],say:'В речи: *I’m*, *she’s*, *we’re*. Вопрос — *ARE* you ready?',re:/^(I am|I'm|You are|We are|They are|He is|She is|It is)\b/i},
  {t:'Артикли a / an / the',r:'*A* / *AN* — один из многих, впервые. *THE* — уже известный, конкретный. Имена и города — без артикля.',
   rows:[['У меня есть кот','I have *A* cat'],['Это яблоко','It is *AN* apple'],['Кот спит (тот, что у нас)','*THE* cat is asleep'],['Я живу в Риге','I live in Riga']],
   x:[['I have dog','I have *A* dog'],['The Maria is here','Maria is here']],say:'*AN* ставят перед гласным ЗВУКОМ: an hour, но a university.',re:/\b(a|an|the) \w+/i},
  {t:'Местоимения после глагола',r:'После глагола я → *ME*, мы → *US*, он → *HIM*, она → *HER*, они → *THEM*.',
   rows:[['Позови меня','Call *ME*'],['Он ждёт нас','He waits for *US*'],['Я знаю её','I know *HER*'],['Я им помогаю','I help *THEM*']],
   x:[['Call I','Call *ME*'],['He waits we','He waits for *US*']],say:'Let *ME* try — дай я попробую. Come with *US* — пойдём с нами.',re:/\b(me|us|him|them)\b/i},
  {t:'Прошедшее время: -ed',r:'Правильный глагол + *ED* = было. Окончание звучит как [t], [d] или [id]. В отрицании и вопросе глагол без ED: *DID* … *NOT* walk.',
   rows:[['Я гулял [t]','I walk*ED*'],['Она играла [d]','She play*ED*'],['Мы заехали [id]','We visit*ED*'],['Я не готовил','I *DID NOT* cook']],
   x:[['I did not cooked','I did not *cook*'],['visit-ed (два слога)','visit-id']],say:'[id] — после t и d. В речи: did not → *didn’t*. У неправильных глаголов формы свои: go → went.',re:/\b(worked|asked|called|wanted|liked|helped|loved|watched|played|finished|started|lived|talked|looked|moved|stopped|arrived|cooked|visited|opened|closed|missed|needed)\b|\bdid not\b|\bdidn't\b/i},
  {t:'Вопросы: do / does / did / will',r:'Помощник выходит вперёд, а смысловой глагол остаётся в начальной форме.',
   rows:[['Ты любишь чай?','*DO* you like tea?'],['Она работает здесь?','*DOES* she work here?'],['Ты спал?','*DID* you sleep?'],['Ты придёшь?','*WILL* you come?']],
   x:[['Does she works?','Does she *work*?'],['Did you slept?','Did you *sleep*?']],say:'Короткие ответы: Yes, I do. No, she doesn’t. Sure, I will.',re:/^(Do|Does|Did|Will) /},
  {t:'Слово like',r:'*LIKE* — это и «нравиться», и «как, похожий на». Смысл ясен из места в предложении.',
   rows:[['Мне нравится кофе','I *LIKE* coffee'],['Он похож на отца','He looks *LIKE* his dad'],['Ведёшь себя как ребёнок','You act *LIKE* a kid'],['Какая она?','What is she *LIKE*?']],
   x:[['He looks as his dad','He looks *LIKE* his dad'],['I am like coffee','I *LIKE* coffee']],say:'Would like — вежливое «хотел бы»: I would like tea.',re:/\blikes?\b/i},
  {t:'Present Continuous: действие сейчас',r:'*AM / IS / ARE* + глагол с *ING* — то, что происходит в эту минуту.',
   rows:[['Я пишу','I am writ*ING*'],['Он готовит','He is cook*ING*'],['Мы ждём','We are wait*ING*'],['Идёт снег','It is snow*ING*']],
   x:[['I writing','I am *writing*'],['He is cook','He is cook*ING*']],say:'I’m coming! — уже иду. What are you doing? — чем занят?',re:/\b(am|is|are|I'm)( not)? \w+ing\b/i},
  {t:'get + прилагательное',r:'*GET* + признак = становиться каким-то. Время и форма — по ситуации.',
   rows:[['Темнеет','It *GETS* dark'],['Я мёрзну','I *GET* cold'],['Они стали старше','They *GET* older'],['Темнеет (идёт процесс)','It is *GETTING* dark']],
   x:[['It is get dark','It *GETS* dark'],['I get tire','I get *TIRED*']],say:'Get ready! — приготовься. Get well soon! — выздоравливай.',re:/\b(get|gets|getting)\b/i},
  {t:'have в разговоре',r:'*HAVE / HAS* + 3-я форма глагола: результат важен сейчас. В речи сокращается до *’ve* и *’s*.',
   rows:[['Я уже поел','I *HAVE* eaten'],['Они приехали','They *HAVE* arrived'],['Она закончила','She *HAS* finished'],['Мы все это видели','*ALL* of us have seen it']],
   x:[['I have eat','I have *EATEN*'],['She have finished','She *HAS* finished']],say:'*ALL* of us — все мы; *SOME* of us — некоторые из нас; *EACH* of us — каждый из нас.',re:/\b(have|has) (been|done|seen|told|finished|lived|already|\w+ed)\b/i}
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
  var n=attr.replace(/\D/g,'');
  return '<details class="glass gd" style="padding:12px;margin-bottom:8px"><summary><b>'+title+'</b></summary>'+body
   +'<div class="row" style="gap:8px;margin-top:10px">'+(n!==''?'<button class="btn g" data-gl="'+n+'" type="button" style="flex:1">'+t('listen')+'</button>':'')+'<button class="btn" '+attr+' type="button" style="flex:1">'+t('train')+'</button></div></details>';
 }
 /* part: 'base' — 10 тем, 'mem' — контроль памяти, без аргумента — всё. */
 function html(part){
  var base=part==='mem'?'':'<h2>Основы Pre-A1</h2>'+B.map(function(b,n){
   return box(esc(b.t),'<p>'+hl(b.r)+'</p><table>'+b.rows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td data-say="'+esc(plain(r[1]).toLowerCase())+'">'+hl(r[1])+'</td></tr>'}).join('')+'</table>'
    +b.x.map(function(x){return '<div style="margin-top:6px">&#10060; <s>'+esc(x[0])+'</s><br>&#9989; '+hl(x[1])+'</div>'}).join('')
    +'<p class="mut" style="margin-top:8px">'+hl(b.say)+'</p>','data-gd="'+n+'"');
  }).join('');
  if(part==='base')return base;
  return base+box('Контроль памяти',
   '<p><b class="hl">Активная речь, а не узнавание:</b> фразу собираешь и произносишь сам, без подглядывания.</p>'
   +'<p><b>Ловушка памяти:</b> увидел ответ — кажется, что знаешь. Проверка одна: скажи сам.</p>'
   +'<p>Ошибся — фраза попадает в «Слабые места» и возвращается, пока не ответишь верно 3 раза подряд.</p>','data-gd="mem"');
 }
 function bind(){
  document.querySelectorAll('[data-gl]').forEach(function(btn){
   btn.onclick=function(){var b=B[+btn.getAttribute('data-gl')];if(b&&window.say)say(b.rows.map(function(r){return plain(r[1])}).join('. '),'en-US')};
  });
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
