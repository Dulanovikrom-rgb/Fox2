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
/* SHT: переводы шпаргалок. Ключ -> {tt,uz,tg,kk,ky,tr,tk}. Русский остаётся в SH. */
const SHT={
"SH[1].title":{"tt":"Юклык","uz":"Inkor","tg":"Инкор","kk":"Болымсыздық","ky":"Тануу","tr":"Olumsuzluk","tk":"Inkär"},
"SH[1].rule":{"tt":"NOT — сүз алдында кызыл туктаткыч, NO — әйбер алдында буш киштә","uz":"NOT — so‘z oldidagi qizil to‘xtatgich, NO — narsa oldidagi bo‘sh javon","tg":"NOT — пеш аз калима чароғаки сурх, NO — рафи холии пеши ашё","kk":"NOT — сөз алдындағы қызыл тоқтатқыш, NO — зат алдындағы бос сөре","ky":"NOT — сөздүн алдындагы кызыл токтоткуч, NO — буюмдун алдындагы бош текче","tr":"NOT — kelimenin önündeki kırmızı stop lambası, NO — eşyanın önündeki boş raf","tk":"NOT — sözüň öňündäki gyzyl saklaýjy, NO — zadyň öňündäki boş tekje"},
"SH[1].ex1":{"tt":"әзер түгел","uz":"tayyor emas","tg":"тайёр нест","kk":"дайын емес","ky":"даяр эмес","tr":"hazır değil","tk":"taýýar däl"},
"SH[1].ex2":{"tt":"бүген түгел","uz":"bugun emas","tg":"имрӯз не","kk":"бүгін емес","ky":"бүгүн эмес","tr":"bugün değil","tk":"bu gün däl"},
"SH[1].ex3":{"tt":"көч юк","uz":"kuch yo‘q","tg":"қувват нест","kk":"күш жоқ","ky":"күч жок","tr":"güç yok","tk":"güýç ýok"},
"SH[1].ex4":{"tt":"шанс юк","uz":"imkon yo‘q","tg":"шанс нест","kk":"мүмкіндік жоқ","ky":"мүмкүнчүлүк жок","tr":"şans yok","tk":"mümkinçilik ýok"},
"SH[1].quiz":{"tt":"«шанс юк» —","uz":"«imkon yo‘q» —","tg":"«шанс нест» —","kk":"«мүмкіндік жоқ» —","ky":"«мүмкүнчүлүк жок» —","tr":"«şans yok» —","tk":"«mümkinçilik ýok» —"},
"SH[2].title":{"tt":"Инфинитив","uz":"Infinitiv","tg":"Инфинитив","kk":"Инфинитив","ky":"Инфинитив","tr":"İnfinitif","tk":"Infinitiw"},
"SH[2].rule":{"tt":"TO — руль, ул эшне юнәлтә. can, must, will-дән соң руль кирәкми — алар үзләре руль тоталар","uz":"TO — rul, u harakatni boshqaradi. can, must, will dan keyin rul kerak emas — ular o‘zi boshqaradi","tg":"TO — рул, он амалро равона мекунад. Пас аз can, must, will рул лозим нест — онҳо худашон идора мекунанд","kk":"TO — рөл, ол әрекетті бағыттайды. can, must, will сөздерінен кейін рөл қажет емес — олар өздері басқарады","ky":"TO — руль, ал аракетти багыттайт. can, must, will дан кийин руль керек эмес — алар өздөрү башкарат","tr":"TO — direksiyon, hareketi yönlendirir. can, must, will'den sonra direksiyona gerek yok — onlar kendileri yönetiyor","tk":"TO — rul, ol hereketi ugrukdyrýar. can, must, will-den soň rul gerek däl — olar özleri dolandyrýar"},
"SH[2].ex1":{"tt":"Сикер!","uz":"Sakra!","tg":"Ҷаҳиш!","kk":"Секір!","ky":"Секир!","tr":"Zıpla!","tk":"Bök!"},
"SH[2].ex2":{"tt":"сикергә телим","uz":"sakramoqchiman","tg":"ҷаҳидан мехоҳам","kk":"секіргім келеді","ky":"секиргим келет","tr":"zıplamak istiyorum","tk":"bökmek isleýärin"},
"SH[2].ex3":{"tt":"китәр вакыт","uz":"ketish vaqti keldi","tg":"вакти рафтан аст","kk":"кететін уақыт","ky":"кетер убакыт болду","tr":"gitme zamanı","tk":"gitmeli wagt"},
"SH[2].ex4":{"tt":"мин сикерә алам","uz":"men sakray olaman","tg":"ман ҷаҳида метавонам","kk":"мен секіре аламын","ky":"мен секире алам","tr":"zıplayabilirim","tk":"men bökip bilýärin"},
"SH[2].quiz":{"tt":"«Мин бара алам» —","uz":"«Men bora olaman» —","tg":"«Ман рафта метавонам» —","kk":"«Мен жүре аламын» —","ky":"«Мен бара алам» —","tr":"«Gidebilirim» —","tk":"«Men gidip bilýärin» —"},
"SH[3].title":{"tt":"Көчәйткечләр very, so, too, how, super — үзгәрми","uz":"Kuchaytirgichlar very, so, too, how, super — o‘zgarmaydi","tg":"Пурқувваткунандаҳои very, so, too, how, super — тағйир намеёбанд","kk":"Күшейткіштер very, so, too, how, super — өзгермейді","ky":"Күчөткүчтөр very, so, too, how, super — өзгөрбөйт","tr":"very, so, too, how, super güçlendiricileri — değişmez","tk":"Güýçlendirijiler very, so, too, how, super — üýtgemeýär"},
"SH[3].ex1":{"tt":"бик тәмле","uz":"juda mazali","tg":"хеле бомаза","kk":"өте дәмді","ky":"абдан даамдуу","tr":"çok lezzetli","tk":"örän tagamly"},
"SH[3].ex2":{"tt":"шулкадәр круто","uz":"shunchalik zo‘r","tg":"ин қадар олиҷаноб","kk":"сондай керемет","ky":"ушунчалык сонун","tr":"çok havalı","tk":"şeýle ajaýyp"},
"SH[3].ex3":{"tt":"артык кайнар","uz":"juda issiq","tg":"аз ҳад зиёд гарм","kk":"тым ыстық","ky":"өтө ысык","tr":"fazla sıcak","tk":"aşaýry yssy"},
"SH[3].ex4":{"tt":"супер тиз","uz":"super tez","tg":"супер тез","kk":"супер жылдам","ky":"супер тез","tr":"süper hızlı","tk":"super çalt"},
"SH[3].quiz":{"tt":"«артык каты» —","uz":"«juda baland» —","tg":"«аз ҳад зиёд баланд» —","kk":"«тым қатты» —","ky":"«өтө катуу» —","tr":"«fazla gürültülü» —","tk":"«aşaýry gaty» —"},
"SH[4].title":{"tt":"Some — «ниндидер», any — «теләсә нинди»","uz":"Some — «qandaydir», any — «har qanday»","tg":"Some — «ягон», any — «ҳар гуна»","kk":"Some — «қандай да бір», any — «кез келген»","ky":"Some — «кандайдыр», any — «каалаган»","tr":"Some — «bir çeşit», any — «herhangi bir»","tk":"Some — «nähilidir», any — «islendik»"},
"SH[4].ex1":{"tt":"бераз чәй","uz":"biroz choy","tg":"камтар чой","kk":"аздап шай","ky":"бир аз чай","tr":"biraz çay","tk":"biraz çaý"},
"SH[4].ex2":{"tt":"теләсә нинди билет","uz":"har qanday bilet","tg":"ҳар гуна чипта","kk":"кез келген билет","ky":"каалаган билет","tr":"herhangi bir bilet","tk":"islendik bilet"},
"SH[4].ex3":{"tt":"сораулар бармы?","uz":"savollar bormi?","tg":"саволҳо ҳаст?","kk":"сұрақтар бар ма?","ky":"суроолор барбы?","tr":"sorular var mı?","tk":"soraglar barmy?"},
"SH[4].quiz":{"tt":"«бераз сыр» —","uz":"«biroz pishloq» —","tg":"«камтар панир» —","kk":"«аздап ірімшік» —","ky":"«бир аз сыр» —","tr":"«biraz peynir» —","tk":"«biraz peýnir» —"},
"SH[5].title":{"tt":"-s мөһере","uz":"-s muhri","tg":"Мӯҳри -s","kk":"-s мөрі","ky":"-s мөөрү","tr":"-s mührü","tk":"-s möhüri"},
"SH[5].rule":{"tt":"бер генә «ул» турында сүз барганда фигыль -s мөһере ала","uz":"faqat bitta «u» haqida gap borganda fe'l -s muhrini oladi","tg":"вақте сухан дар бораи як «ӯ» меравад, феъл мӯҳри -s мегирад","kk":"«ол» (he/she/it) туралы айтқанда етістік -s мөрін алады","ky":"жалгыз «ал» жөнүндө сөз болгондо этиш -s мөөрүн алат","tr":"tek bir «o» için konuşurken fiil -s mührünü alır","tk":"diňe bir «ol» barada gürrüň gidende işlik -s möhürini alýar"},
"SH[5].ex1":{"tt":"ул йөгерә","uz":"u yuguradi","tg":"ӯ медавад","kk":"ол жүгіреді","ky":"ал чуркайт","tr":"o koşuyor","tk":"ol ylgaýar"},
"SH[5].ex2":{"tt":"ул укый","uz":"u o‘qiydi","tg":"ӯ мехонад","kk":"ол оқиды","ky":"ал окуйт","tr":"o okuyor","tk":"ol okaýar"},
"SH[5].ex3":{"tt":"мәче йоклый","uz":"mushuk uxlaydi","tg":"гурба хоб мекунад","kk":"мысық ұйықтайды","ky":"мышык уктайт","tr":"kedi uyuyor","tk":"pişik uklýar"},
"SH[5].ex4":{"tt":"син йоклыйсың","uz":"sen uxlaysan","tg":"ту хоб мекунӣ","kk":"сіз ұйықтайсыз","ky":"сен уктайсың","tr":"sen uyuyorsun","tk":"sen uklýarsyň"},
"SH[5].quiz":{"tt":"«ул көтә» —","uz":"«u kutadi» —","tg":"«ӯ интизор мешавад» —","kk":"«ол күтеді» —","ky":"«ал күтөт» —","tr":"«o bekliyor» —","tk":"«ol garaşýar» —"},
"SH[6].title":{"tt":"Why not + фигыль","uz":"Why not + fe'l","tg":"Why not + феъл","kk":"Why not + етістік","ky":"Why not + этиш","tr":"Why not + fiil","tk":"Why not + işlik"},
"SH[6].rule":{"tt":"why-дан соң TO сүзе кирәкми","uz":"why dan keyin TO so‘zi kerak emas","tg":"пас аз why калимаи TO лозим нест","kk":"why сөзінен кейін TO сөзі қажет емес","ky":"why дан кийин TO сөзү керек эмес","tr":"why'dan sonra TO kelimesi gerekmez","tk":"why-dan soň TO sözi gerek däl"},
"SH[6].ex1":{"tt":"Ни өчен йокламаска?","uz":"Nega uxlamaslik?","tg":"Чаро хоб накунем?","kk":"Неге ұйықтамасқа?","ky":"Эмнеге уктабаска?","tr":"Neden uyumayasın?","tk":"Näme üçin uklamaýaň?"},
"SH[6].ex2":{"tt":"Ни өчен бармаска?","uz":"Nega bormaslik?","tg":"Чаро наравем?","kk":"Неге бармасқа?","ky":"Эмнеге барбаска?","tr":"Neden gitmeyesin?","tk":"Näme üçin gitmeýäň?"},
"SH[6].ex3":{"tt":"Нигә көтәргә?","uz":"Nega kutish kerak?","tg":"Чаро интизор шавем?","kk":"Неге күту?","ky":"Эмнеге күтөсүң?","tr":"Niye bekleyesin?","tk":"Näme üçin garaşmaly?"},
"SH[6].quiz":{"tt":"Why not-тан соң —","uz":"why not dan keyin —","tg":"Пас аз why not —","kk":"why not сөзінен кейін —","ky":"Why not дан кийин —","tr":"why not'tan sonra —","tk":"Why not-dan soň —"},
"SH[7].title":{"tt":"Хис фигыльләре сыйфатлар белән дус","uz":"His fe'llari sifatlar bilan do‘st","tg":"Феълҳои ҳиссиёт бо сифатҳо дӯстанд","kk":"Сезім етістіктері сын есімдермен тіркеседі","ky":"Сезим этиштери сын атоочтор менен дос","tr":"Duyu fiilleri sıfatlarla dost","tk":"Duýgy işlikleri sypatlar bilen dost"},
"SH[7].ex1":{"tt":"тәмле ис чыга","uz":"mazali hid keladi","tg":"бӯи хуш меояд","kk":"дәмді иіс шығарады","ky":"даамдуу жыттанат","tr":"güzel kokuyor","tk":"tagamly ys gelýär"},
"SH[7].ex2":{"tt":"класс яңгырый","uz":"zo‘r eshitiladi","tg":"олиҷаноб садо медиҳад","kk":"керемет естіледі","ky":"сонун угулат","tr":"harika duyuluyor","tk":"ajaýyp eşidilýär"},
"SH[7].ex3":{"tt":"арыган күренә","uz":"charchagan ko‘rinadi","tg":"хаста менамояд","kk":"шаршаған көрінеді","ky":"чаарчаган көрүнөт","tr":"yorgun görünüyor","tk":"ýadan görünýär"},
"SH[7].ex4":{"tt":"сәер тоела","uz":"g‘alati tuyuladi","tg":"аҷиб менамояд","kk":"біртүрлі көрінеді","ky":"кызыктай сезилет","tr":"tuhaf görünüyor","tk":"geň duýulýar"},
"SH[7].quiz":{"tt":"«тәме баллы» —","uz":"«ta'mi shirin» —","tg":"«мазаи ширин» —","kk":"«дәмі тәтті» —","ky":"«даамы таттуу» —","tr":"«tadı tatlı» —","tk":"«tagamy süýji» —"},
"SH[8].title":{"tt":"don't һәм doesn't","uz":"don't va doesn't","tg":"don't ва doesn't","kk":"don't және doesn't","ky":"don't жана doesn't","tr":"don't ve doesn't","tk":"don't we doesn't"},
"SH[8].rule":{"tt":"«ул» һәрвакыт doesn't сорый","uz":"«u» har doim doesn't so‘raydi","tg":"«ӯ» ҳамеша doesn't талаб мекунад","kk":"«ол» үшін әрқашан doesn't қолданылады","ky":"«ал» ар дайым doesn't сурайт","tr":"«o» her zaman doesn't ister","tk":"«ol» hemişe doesn't soraýar"},
"SH[8].ex1":{"tt":"ул яратмый","uz":"u sevmaydi","tg":"ӯ дӯст намедорад","kk":"ол ұнатпайды","ky":"ал сүйбөйт","tr":"o sevmiyor","tk":"ol söýmeýär"},
"SH[8].ex2":{"tt":"мин белмим","uz":"men bilmayman","tg":"ман намедонам","kk":"мен білмеймін","ky":"мен билбейм","tr":"ben bilmiyorum","tk":"men bilemok"},
"SH[8].ex3":{"tt":"ул йокламый","uz":"u uxlamaydi","tg":"ӯ хоб намекунад","kk":"ол ұйықтамайды","ky":"ал уктабайт","tr":"o uyumuyor","tk":"ol uklamaýar"},
"SH[8].quiz":{"tt":"«ул ашамый» —","uz":"«u yemaydi» —","tg":"«ӯ намехӯрад» —","kk":"«ол жемейді» —","ky":"«ал жебейт» —","tr":"«o yemiyor» —","tk":"«ol iýmeýär» —"},
"SH[9].title":{"tt":"Ачыклау сүзләре","uz":"Aniqlashtiruvchi so‘zlar","tg":"Калимаҳои дақиқкунанда","kk":"Нақтылау сөздері","ky":"Тактоочу сөздөр","tr":"Netleştirme kelimeleri","tk":"Anyklaýjy sözler"},
"SH[9].ex1":{"tt":"якынча биштә","uz":"taxminan beshda","tg":"тақрибан дар панҷ","kk":"шамамен бесте","ky":"болжол менен беште","tr":"yaklaşık beşte","tk":"takmynan bäşde"},
"SH[9].ex2":{"tt":"нәкъ шулай","uz":"aynan shunday","tg":"маҳз ҳамин тавр","kk":"дәл солай","ky":"так ушундай","tr":"tam olarak böyle","tk":"hut şeýle"},
"SH[9].ex3":{"tt":"тагын нәрсә?","uz":"yana nima?","tg":"боз чӣ?","kk":"тағы не?","ky":"дагы эмне?","tr":"başka ne?","tk":"ýene näme?"},
"SH[9].ex4":{"tt":"кайсысы?","uz":"qaysi biri?","tg":"кадомашон?","kk":"қайсысы?","ky":"кайсынысы?","tr":"hangisi?","tk":"haýsysy?"},
"SH[9].ex5":{"tt":"бу кемнең шарфы?","uz":"bu kimning sharfi?","tg":"ин шарфи кист?","kk":"бұл шарф кімдікі?","ky":"бул кимдин шарфы?","tr":"bu kimin atkısı?","tk":"bu kimiň şarfy?"},
"SH[9].quiz":{"tt":"«тагын нәрсә?» —","uz":"«yana nima?» —","tg":"«боз чӣ?» —","kk":"«тағы не?» —","ky":"«дагы эмне?» —","tr":"«başka ne?» —","tk":"«ýene näme?» —"},
