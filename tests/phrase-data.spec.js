'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B16/B18/B19/B20/B22/B17/B21: качество данных всей базы + диалоги B29/B66. */
test('phrase data: articles, distractors, capitalization, grammar, questions', async ({ page }) => {
  await openApp(page);
  await expect.poll(
    function () { return page.evaluate(function () { return window.PHRASES.length; }); },
    { timeout: 20000 }
  ).toBeGreaterThanOrEqual(1000);
  const bad = await page.evaluate(function () {
    const EX_AN = ['hour','honest','honor','honour','heir','herb'];
    const EX_A = ['uni','use','usu','util','unit','ufo','eur','one','once','ubiq'];
    function starts(w, l) { return l.some(function (p) { return w.indexOf(p) === 0; }); }
    function needsAn(w) {
      w = String(w).toLowerCase().replace(/[^a-z']/g, '');
      if (!w) return false;
      if (starts(w, EX_AN)) return true;
      if (starts(w, EX_A)) return false;
      return 'aeiou'.indexOf(w[0]) >= 0;
    }
    function norm(w) { return String(w).toLowerCase().replace(/[^a-z0-9']/g, ''); }
    const UNAMB = ['what','where','when','why','who','which','how'];
    const AUX = ['is','are','am','was','were','do','does','did','can','could','would','will','shall','may','have','has'];
    const PRON = ['you','i','we','they','he','she','it','this','that','there','your','my'];
    const STOP = ['два','оба','всегда','никогда','сейчас','сегодня','завтра','вчера','домой','сюда','туда','пожалуйста','немного','много','мало','спать','есть','пить'];
    const out = { art: [], dup: [], cap: [], plur: [], acc: [], uz: [], q: [] };
    window.PHRASES.forEach(function (p) {
      const e = p.e || [];
      for (let i = 0; i < e.length - 1; i++) {
        const lw = String(e[i]).toLowerCase();
        if ((lw === 'a' || lw === 'an') && /^[A-Za-z']/.test(e[i + 1])) {
          const want = needsAn(e[i + 1]) ? 'an' : 'a';
          if (lw !== want) out.art.push(p.id + ': ' + e.join(' '));
        }
      }
      const en = e.map(norm);
      (p.d || []).forEach(function (w) {
        if (en.indexOf(norm(w)) >= 0) out.dup.push(p.id + ': ' + w);
      });
      ['tr', 'tk'].forEach(function (lg) {
        const v = p[lg];
        if (v && /^[a-zışçğöü]/.test(v)) out.cap.push(p.id + ' ' + lg + ': ' + v);
      });
      const ru = p.ru || '';
      if (/(нравится|стоит|нужен|нужна|лежит)\s+(часы|очки|деньги|ножницы|брюки|джинсы)/i.test(ru)) out.plur.push(p.id + ': ' + ru);
      const m = ru.match(/\b(хочу|купить|возьму|потерял|потеряла|забыл|забыла|ищу|заказать|можно мне)\s+([а-я]+(?:а|я))\b/i);
      if (m && STOP.indexOf(m[2].toLowerCase()) < 0) out.acc.push(p.id + ': ' + ru);
      const uz = p.uz || '';
      const mu = uz.match(/\bMening\s+([a-z‘’']+)\s+bor\b/);
      if (mu && !/(im|um|m)$/.test(mu[1])) out.uz.push(p.id + ': ' + uz);
      if (e.length >= 3) {
        const a = norm(e[0]), b = norm(e[1]);
        const isQ = UNAMB.indexOf(a) >= 0 || (AUX.indexOf(a) >= 0 && PRON.indexOf(b) >= 0);
        if (isQ && !e.join(' ').trim().endsWith('?')) out.q.push(p.id + ': ' + e.join(' '));
      }
    });
    return out;
  });
  expect(bad.art.slice(0, 6), 'артикли a/an').toEqual([]);
  expect(bad.dup.slice(0, 6), 'лишнее слово дублирует правильное').toEqual([]);
  expect(bad.cap.slice(0, 6), 'перевод с маленькой буквы').toEqual([]);
  expect(bad.plur.slice(0, 6), 'B19 множественное число').toEqual([]);
  expect(bad.acc.slice(0, 6), 'B16 винительный падеж').toEqual([]);
  expect(bad.uz.slice(0, 6), 'B18 узбекская принадлежность').toEqual([]);
  expect(bad.q.slice(0, 6), 'B20 вопрос без знака').toEqual([]);
});

/* B29/B66: диалоги без дублей и по уровням. */
test('dialogs: unique ids and sorted by level', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(function () {
    const order = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
    const ids = window.DLG.map(function (d) { return d.id; });
    const uniq = ids.filter(function (x, i) { return ids.indexOf(x) === i; }).length === ids.length;
    const lv = window.DLG.map(function (d) { return order.indexOf(d.lvl); });
    let sorted = true;
    for (let i = 1; i < lv.length; i++) if (lv[i] < lv[i - 1]) sorted = false;
    return { uniq: uniq, sorted: sorted, n: ids.length };
  });
  expect(r.n).toBeGreaterThan(10);
  expect(r.uniq, 'B29 дубли диалогов').toBe(true);
  expect(r.sorted, 'B66 порядок по уровням').toBe(true);
});
