'use strict';
/* F01: порядок фраз в PHRASES определяет индексы прогресса (S.sr, S.cyc, S.learned, S.weak).
   Эталон tests/fixtures/phrase-ids.json снят с версии до сборки и ленивых паков.
   Проверяем: (1) после полной загрузки порядок и ID совпадают с эталоном,
   (2) то, что есть на первом экране, — начало итогового списка (индексы не съезжают при подгрузке). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { openApp } = require('./helpers');

const fx = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'phrase-ids.json'), 'utf8'));

test('F01: порядок и ID фраз не съехали, подгрузка только дописывает в конец', async ({ page }) => {
  await openApp(page);
  const early = await page.evaluate(function () { return PHRASES.map(function (p) { return p.id; }); });
  await page.waitForFunction(function (n) { return PHRASES.length >= n; }, fx.n, { timeout: 60000 });
  const fin = await page.evaluate(function () { return PHRASES.map(function (p) { return p.id; }); });
  expect(fin.length).toBe(fx.n);
  expect(fin).toEqual(fx.ids);
  expect(fin.slice(0, early.length)).toEqual(early);
});
