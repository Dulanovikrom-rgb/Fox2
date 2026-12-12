'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B23: каждая реплика каждого диалога переведена на 7 языков + фолбэк. */
test('B23: dialog lines translated into all interface languages', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(function () {
    const need = ['tt','uz','tg','kk','ky','tr','tk'];
    const missing = [];
    let lines = 0;
    window.DLG.forEach(function (d) {
      d.lines.forEach(function (l, i) {
        lines++;
        need.forEach(function (k) {
          if (!l.t || !l.t[k] || !String(l.t[k]).trim()) missing.push(d.id + '#' + i + ':' + k);
        });
      });
    });
    return { missing: missing, lines: lines, dialogs: window.DLG.length };
  });
  expect(r.dialogs).toBeGreaterThan(10);
  expect(r.lines).toBeGreaterThan(60);
  expect(r.missing.slice(0, 8)).toEqual([]);
});

test('B23: dialog shows translation for selected language', async ({ page }) => {
  await openApp(page);
  await page.evaluate(function () { S.lang = 'uz'; window.FoxDialog.open('cafe'); });
  await expect(page.locator('#dg.on')).toHaveCount(1);
  const note = await page.locator('#dgb .note').first().textContent();
  expect(note).toContain('Xayrli kun');
  await page.evaluate(function () { S.lang = 'ru'; window.FoxDialog.open('cafe'); });
  const ru = await page.locator('#dgb .note').first().textContent();
  expect(ru).toContain('Добрый день');
});
