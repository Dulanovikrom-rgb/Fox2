/* FoxSpeak — dialog.js: диалоги по ситуациям + живой сленг. НОВЫЙ ФАЙЛ. */
'use strict';
const DLG=[
{id:'cafe',name:'В кафе',em:'☕',lvl:'A1',lines:[
 {who:'waiter',en:'Good afternoon. What would you like?',ru:'Добрый день. Что будете заказывать?'},
 {who:'you',en:'I would like a coffee, please.',ru:'Мне кофе, пожалуйста.'},
 {who:'waiter',en:'Anything to eat?',ru:'Что-нибудь поесть?'},
 {who:'you',en:'Yes, a sandwich, please.',ru:'Да, сэндвич, пожалуйста.'},
 {who:'waiter',en:'Here you are. Enjoy your meal.',ru:'Вот, пожалуйста. Приятного аппетита.'},
 {who:'you',en:'Thank you. The bill, please.',ru:'Спасибо. Счёт, пожалуйста.'}
]},
{id:'shop',name:'В магазине',em:'🛍️',lvl:'A2',lines:[
 {who:'seller',en:'Hello. Can I help you?',ru:'Здравствуйте. Помочь вам?'},
 {who:'you',en:'I am just looking, thanks.',ru:'Я просто смотрю, спасибо.'},
 {who:'seller',en:'Sure. Let me know if you need anything.',ru:'Конечно. Скажите, если что-то нужно.'},
 {who:'you',en:'How much does this cost?',ru:'Сколько это стоит?'},
 {who:'seller',en:'It is twenty dollars.',ru:'Двадцать долларов.'},
 {who:'you',en:'Do you have a smaller size?',ru:'Есть размер поменьше?'}
]},
{id:'taxi',name:'Такси',em:'🚕',lvl:'A1',lines:[
 {who:'driver',en:'Hello. Where are we going?',ru:'Здравствуйте. Куда едем?'},
 {who:'you',en:'To the center, please.',ru:'В центр, пожалуйста.'},
 {who:'driver',en:'Do you know the way?',ru:'Знаете дорогу?'},
 {who:'you',en:'No. Please use the map.',ru:'Нет. Пожалуйста, по карте.'},
 {who:'driver',en:'We are here. That is fifteen.',ru:'Приехали. С вас пятнадцать.'},
 {who:'you',en:'Please stop here. Thank you.',ru:'Остановите здесь. Спасибо.'}
]},
{id:'metro',name:'Метро и автобус',em:'🚇',lvl:'A1',lines:[
 {who:'you',en:'Excuse me. Where is the nearest metro?',ru:'Извините. Где ближайшее метро?'},
 {who:'local',en:'Go straight and turn left.',ru:'Идите прямо и поверните налево.'},
 {who:'you',en:'Which line goes to the center?',ru:'Какая линия идёт в центр?'},
 {who:'local',en:'The red line. Two stops.',ru:'Красная. Две остановки.'},
 {who:'you',en:'When is the next train?',ru:'Когда следующий поезд?'},
 {who:'local',en:'In three minutes.',ru:'Через три минуты.'}
]},
{id:'meet',name:'Знакомство',em:'🤝',lvl:'Pre-A1',lines:[
 {who:'new',en:'Hi! I am Alex. What is your name?',ru:'Привет! Я Алекс. Как тебя зовут?'},
 {who:'you',en:'Nice to meet you. I am Ikrom.',ru:'Приятно познакомиться. Я Икром.'},
 {who:'new',en:'Where are you from?',ru:'Откуда ты?'},
 {who:'you',en:'I am from Russia. And you?',ru:'Я из России. А ты?'},
 {who:'new',en:'I am from Canada. What do you do?',ru:'Я из Канады. Чем занимаешься?'},
 {who:'you',en:'I work with computers.',ru:'Я работаю с компьютерами.'}
]},
{id:'work',name:'На работе',em:'💼',lvl:'A2',lines:[
 {who:'boss',en:'Good morning. Are you ready for the meeting?',ru:'Доброе утро. Готов к встрече?'},
 {who:'you',en:'Yes, I am ready.',ru:'Да, я готов.'},
 {who:'boss',en:'Can you send me the file?',ru:'Можешь прислать файл?'},
 {who:'you',en:'Sure. I will send it now.',ru:'Конечно. Сейчас отправлю.'},
 {who:'boss',en:'Let us take a break at three.',ru:'Сделаем перерыв в три.'},
 {who:'you',en:'Good idea. See you then.',ru:'Хорошая идея. До встречи.'}
]},
{id:'doctor',name:'У врача',em:'🩺',lvl:'A2',lines:[
 {who:'doctor',en:'What is the problem?',ru:'Что беспокоит?'},
 {who:'you',en:'My head hurts and I feel weak.',ru:'Болит голова и слабость.'},
 {who:'doctor',en:'How long have you felt like this?',ru:'Как давно это началось?'},
 {who:'you',en:'Since yesterday morning.',ru:'Со вчерашнего утра.'},
 {who:'doctor',en:'Drink more water and rest today.',ru:'Пейте больше воды и отдохните сегодня.'},
 {who:'you',en:'Thank you, doctor.',ru:'Спасибо, доктор.'}
]},
{id:'hotel',name:'В отеле',em:'🏨',lvl:'A2',lines:[
 {who:'desk',en:'Good evening. Do you have a reservation?',ru:'Добрый вечер. У вас забронировано?'},
 {who:'you',en:'Yes, under the name Ikrom.',ru:'Да, на имя Икром.'},
 {who:'desk',en:'Two nights. Is that right?',ru:'Две ночи. Верно?'},
 {who:'you',en:'Yes. Is breakfast included?',ru:'Да. Завтрак включён?'},
 {who:'desk',en:'Yes, from seven to ten.',ru:'Да, с семи до десяти.'},
 {who:'you',en:'What is the wifi password?',ru:'Какой пароль от вайфая?'}
]},
{id:'phone',name:'По телефону',em:'📱',lvl:'A2',lines:[
 {who:'caller',en:'Hello. Is this Ikrom?',ru:'Здравствуйте. Это Икром?'},
 {who:'you',en:'Yes, speaking.',ru:'Да, слушаю.'},
 {who:'caller',en:'I am calling about your order.',ru:'Звоню по вашему заказу.'},
 {who:'you',en:'Could you speak slower, please?',ru:'Говорите медленнее, пожалуйста.'},
 {who:'caller',en:'Of course. Your order is ready.',ru:'Конечно. Ваш заказ готов.'},
 {who:'you',en:'Great. I will come tomorrow.',ru:'Отлично. Приду завтра.'}
]},
{id:'friends',name:'С друзьями',em:'🎉',lvl:'B1',lines:[
 {who:'friend',en:'Hey! Wanna grab a coffee?',ru:'Эй! Хочешь взять кофе?'},
 {who:'you',en:'Sure. I am gonna finish work at five.',ru:'Конечно. Я закончу работу в пять.'},
 {who:'friend',en:'Cool. We gotta try that new place.',ru:'Круто. Надо попробовать то новое место.'},
 {who:'you',en:"Sounds good. I ain't been there yet.",ru:'Звучит хорошо. Я там ещё не был.'},
 {who:'friend',en:'You are gonna love it.',ru:'Тебе понравится.'},
 {who:'you',en:'Alright. See you at five.',ru:'Ладно. До пяти.'}
]}
];

const SLANG=[
{full:'want to',short:'wanna',ru:'хотеть',ex:'I wanna go home.',exru:'Я хочу домой.'},
{full:'going to',short:'gonna',ru:'собираться',ex:'I am gonna call you.',exru:'Я тебе позвоню.'},
{full:'got to',short:'gotta',ru:'надо',ex:'I gotta run.',exru:'Мне надо бежать.'},
{full:'am not / is not / are not',short:"ain't",ru:'не (разговорное)',ex:"I ain't sure.",exru:'Я не уверен.'},
{full:'let me',short:'lemme',ru:'дай мне',ex:'Lemme see.',exru:'Дай посмотреть.'},
{full:'give me',short:'gimme',ru:'дай мне',ex:'Gimme a minute.',exru:'Дай минутку.'},
{full:'kind of',short:'kinda',ru:'вроде',ex:'It is kinda cold.',exru:'Вроде холодновато.'},
{full:'sort of',short:'sorta',ru:'типа',ex:'I sorta understand.',exru:'Типа понимаю.'},
{full:'out of',short:'outta',ru:'из',ex:'Get outta here.',exru:'Убирайся отсюда.'},
{full:'a lot of',short:'lotta',ru:'много',ex:'A lotta people came.',exru:'Пришло много людей.'},
{full:'do not know',short:'dunno',ru:'не знаю',ex:'I dunno.',exru:'Не знаю.'},
{full:'because',short:'cuz',ru:'потому что',ex:'I stayed cuz it rained.',exru:'Остался, потому что дождь.'}
];

window.DLG=DLG;
window.SLANG=SLANG;
