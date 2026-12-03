/* FoxSpeak 2.0 — cheats.js: 27 шпаргалок + переводы. Только данные. */
'use strict';
const SH=[
"Отрицание: NOT — красный стоп-кран перед словом, NO — пустая полка перед вещью~не готов|not ready;не сегодня|not today;нет сил|no energy;нет шансов|no chance~«нет шансов» —|not chance|no chance|1",
"Инфинитив: TO — руль, он направляет действие. После can, must, will руль не нужен — они рулят сами~Прыгай!|Jump!;хочу прыгать|I want to jump;пора идти|time to go;я могу прыгать|I can jump~«Я могу идти» —|I can to go|I can go|1",
"Усилители very, so, too, how, super — неизменные~очень вкусно|very tasty;так круто|so cool;слишком горячо|too hot;супер быстро|super fast~«слишком громко» —|too loud|too louds|0",
"Some — «какой-то», any — «хоть какой»~немного чая|some tea;любой билет|any ticket;есть вопросы?|any questions?~«немного сыра» —|some cheese|any cheese|0",
"Печать -s: про одного «он / она / оно» глагол получает печать -s~он бежит|he runs;она читает|she reads;кот спит|the cat sleeps;вы спите|you sleep~«он ждёт» —|he wait|he waits|1",
"Why not + глагол: после why слово TO не нужно~Почему бы не поспать?|Why not sleep?;Почему бы не пойти?|Why not go?;Зачем ждать?|Why wait?~После why not —|Why not to go?|Why not go?|1",
"Глаголы чувств дружат с прилагательными~пахнет вкусно|smells good;звучит классно|sounds great;выглядит усталым|looks tired;кажется странным|seems strange~«на вкус сладко» —|tastes sweet|tastes sweetly|0",
"don't и doesn't: «он» всегда просит doesn't~он не любит|he doesn't love;я не знаю|I don't know;она не спит|she doesn't sleep~«он не ест» —|he don't eat|he doesn't eat|1",
"Слова-уточнения: about, exactly, else, which, whose~примерно в пять|about five;именно так|exactly so;что ещё?|what else?;который из них?|which one?;чей это шарф?|whose scarf is it?~«что ещё?» —|what else?|what other?|0",
"Местоимения: до глагола — «кто делает» (I, we, he, she, they), после глагола — приёмник «кто принимает» (me, us, him, her, them)~позови меня|call me;жди нас|wait for us;видишь её?|see her?;дай ему|give him;скажи им|tell them~«дай ему» —|give he|give him|1",
"Артикли — кинокамера: первый кадр a / an (новый), второй кадр the (знакомый). С номером артикль не нужен — номер уже всё указал~в кадре лис|a fox;лис снова|the fox;яблоко|an apple;единственное солнце|the sun;урок семь|lesson seven~Перед гласным —|a umbrella|an umbrella|1",
"To be — клей: am / is / are склеивают «кто» и «какой / где». В русском клей не нужен, в английском без него фраза рассыпается~я рад|I am glad;это круто|it is cool;мы дома|we are home;ты был|you were;он был|he was~«мы были» —|we was|we were|1",
"Like — «как» и «похож»~я похож на тебя|I look like you;звучит так, будто ты знаешь|sounds like you know;пахнет дождём|smells like rain~«выглядит как кот» —|looks like a cat|looks a cat|0",
"Прошедшее время: обычные глаголы отращивают лисий хвост -ed~любил|loved;работал|worked;хотел|wanted;играл|played;не работал|did not work~«он не играл» —|he did not played|he did not play|1",
"Союзы — мостики между фразами~и|and;но|but;или|or;потому что|because;тогда|then;поэтому|so~«но» —|but|so|0",
"Восклицания: How + прилагательное, What a + существительное~Как глупо!|How silly!;Какой милый пёс!|What a cute dog!;Сколько тебе лет?|How old are you?~«Какой день!» —|What a day!|How a day!|0",
"Неправильные глаголы: три семьи — меняют шубу, отращивают хвост -t / -d, близнецы (не меняются)~шуба: идти|go – went;шуба: брать|take – took;хвост: спать|sleep – slept;хвост: говорить|tell – told;близнецы: ударить|hit – hit~Прошедшее от sleep —|sleeped|slept|1",
"Принадлежность: 's — бирка на вещи (чья она), of — этикетка состава (чего это)~папин телефон|dad's phone;сумка Лены|Lena's bag;цена билета|the price of the ticket;вкус кофе|the taste of coffee;твой, наш, их|your, our, their~«цена билета» —|ticket's price|price of the ticket|1",
"Усиление «правда»: do, does, did~я правда знаю|I do know;он правда знает|he does know;он правда знал|he did know~«она правда знает» —|she do know|she does know|1",
"this/these: близко, that/those: далеко~этот, рядом|this;эти|these;тот, вдали|that;те|those~«эти» —|this|these|1",
"Сравнения: коротким — ER, длинным — MORE~холоднее|colder;красивее|more beautiful;лучше|better;хуже|worse~«счастливее» —|more happier|happier|1",
"Будущее: will — и глагол без TO~я побегу|I'll run;он не придёт|he won't come;ты позвонишь?|will you call?~После will —|will to go|will go|1",
"Схема вопросов: DID, DO, DOES, WILL берут «двойную работу» на себя~Ты спал?|Did you sleep?;Любишь кофе?|Do you like coffee?;Она знает?|Does she know?;Ты придёшь?|Will you come?~«Он знает?» —|Does he knows?|Does he know?|1",
"Время суток: AM — ночь и утро, PM — день и вечер~в два часа ночи|at two AM;в четыре дня|at four PM;к девяти|by nine~16:00 —|four AM|four PM|1",
"Present Continuous: be — камера включена, -ing — запись идёт (та же кинокамера, что в артиклях)~я лечу прямо сейчас|I am flying;он сейчас не бежит|he is not running;что ты делаешь?|what are you doing?~«я пою сейчас» —|I am singing|I singing|0",
"Get + прилагательное — диммер: get плавно крутит ручку от одного состояния к другому~они богатеют|they get rich;он умнеет|he gets smart;темнеет|it gets dark~«становится холодно» —|it gets cold|it gets coldly|0",
"Идиомы Лиса (47 живых выражений)~ни пуха|break a leg;проще простого|piece of cake;нездоровится|under the weather;пора на боковую|hit the hay;проболтаться|spill the beans;раз в сто лет|once in a blue moon;не вешай нос|chin up;льёт как из ведра|it's raining cats and dogs;попасть в точку|hit the nail on the head;ходить вокруг да около|beat around the bush;стоит целое состояние|cost an arm and a leg;выпустить кота из мешка|let the cat out of the bag;стиснуть зубы и сделать|bite the bullet;на сегодня хватит|call it a day;срезать углы|cut corners;растопить лёд|break the ice;теперь твой ход|the ball is in your court;струсить в последний момент|get cold feet;в одной лодке|in the same boat;убить двух зайцев|kill two birds with one stone;упустить шанс|miss the boat;разыгрывать|pull someone's leg;сидеть на двух стульях|sit on the fence;лёгок на помине|speak of the devil;затмить всех|steal the show;не напрягайся|take it easy;последняя капля|the last straw;сдаться|throw in the towel;время летит|time flies;всё с нуля|back to square one;лучше поздно, чем никогда|better late than never;не было бы счастья|blessing in disguise;работать до ночи|burn the midnight oil;плакать над пролитым|cry over spilled milk;легко сказать|easier said than done;выложиться сверх нормы|go the extra mile;держись|hang in there;коротко говоря|in a nutshell;присоединиться к модному|jump on the bandwagon;приглядывай|keep an eye on;решайся|make up your mind;без труда не вытащишь|no pain no gain;как гром среди ясного неба|out of the blue;расплачиваться|pay the price;в другой раз|rain check;смотреть одинаково|see eye to eye;ещё бы|you bet~«в другой раз» —|rain check|rain ticket|0"
];
/* парсер: разбираем строку по шагам, без сложных вложенных конструкций */
function chParse(s){
 var parts=s.split('~');
 var title=parts[0];
 var rows=parts[1];
 var quiz=parts[2];
 var qp=quiz.split('|');
 var j=title.indexOf(': ');
 var shortTitle=title;
 var rule='';
 if(j>=0){shortTitle=title.slice(0,j);rule=title.slice(j+2)}
 var examples=[];
 var list=rows.split(';');
 for(var i=0;i<list.length;i++){examples.push(list[i].split('|'))}
 return{t:title,ti:shortTitle,ru:rule,r:examples,q:[qp[0],[qp[1],qp[2]],Number(qp[3])]};
}
const CH2=SH.map(chParse);
