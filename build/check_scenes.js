/* FoxSpeak — build/check_scenes.js: проверка «единый стиль всего набора или 0».
   Пропускает показ сцен, только если подтверждён один стиль на весь набор:
   одна палитра, один контур, один маскот, и все файлы на месте.
   Пока scenes/style.json нет (или он неполный) — скрипт падает, SHOW_PICS остаётся false.
   Запуск: node build/check_scenes.js (npm run check:scenes). */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

function fail(m) { console.error('НЕ ПРОЙДЕНО: ' + m); process.exit(1); }

const listPath = path.join(root, 'scenes', 'list.json');
const stylePath = path.join(root, 'scenes', 'style.json');
if (!fs.existsSync(listPath)) fail('нет scenes/list.json');
const list = JSON.parse(fs.readFileSync(listPath, 'utf8'));
if (!Array.isArray(list) || !list.length) fail('scenes/list.json пуст');

if (!fs.existsSync(stylePath)) fail('нет scenes/style.json — единый стиль всего набора не подтверждён, сцены скрыты');
let st;
try { st = JSON.parse(fs.readFileSync(stylePath, 'utf8')); } catch (e) { fail('scenes/style.json не разбирается: ' + e.message); }
if (!st.style || typeof st.style !== 'string') fail('style.json: не указан style (имя единого стиля)');
if (!Array.isArray(st.palette) || !st.palette.length) fail('style.json: нет палитры (массив цветов)');
if (!st.outline) fail('style.json: не указан единый контур (outline)');
if (!st.mascot) fail('style.json: не указан единый маскот/персонаж (mascot)');

/* Каждая сцена — того же стиля; частичный показ запрещён. */
list.forEach(function (x) {
  if (x.style && x.style !== st.style) fail('сцена ' + x.slug + ' другого стиля (' + x.style + ' ≠ ' + st.style + ')');
  if (!fs.existsSync(path.join(root, 'scenes', x.slug + '.webp'))) fail('нет файла scenes/' + x.slug + '.webp');
});

console.log('ПРОЙДЕНО: единый стиль «' + st.style + '», палитра ' + st.palette.join(', ') + ', контур ' + st.outline + ', маскот ' + st.mascot + ', сцен ' + list.length);
console.log('Можно включить показ: SET_STYLE=\'' + st.style + '\' и SHOW_PICS=true в scenes.js.');