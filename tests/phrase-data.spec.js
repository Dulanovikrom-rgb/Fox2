'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B17/B21/B22: качество данных всей базы фраз. */
test('phrase data: articles, distractors, capitalization', async ({ page }) => {
  await openApp(page);
  await expect.poll(
    function () { return page.evaluate(function () { return window.PHRASES.length; }); },
    { timeout: 20000 }
  ).toBeGreaterThanOrEqual(1000);
  const bad = await page.evaluate(function () {
    const EX_AN = ['hour','honest','honor','honour','heir','herb'];
    const EX_A = ['uni','use','usu','util','unit','ufo','eur','one','once','ubiq'];
    function starts(w, list) { return list.some(function (p) { return w.indexOf(p) === 0; }); }
    function needsAn(w) {
      w = String(w).toLowerCase().replace(/[^a-z']/g, '');
      if (!w) return false;
      if (starts(w, EX_AN)) return true;
      if (starts(w, EX_A)) return false;
      return 'aeiou'.indexOf(w[0]) >= 0;
    }
    function norm(w) { return String(w).toLowerCase().replace(/[^a-z0-9']/g, ''); }
    const out = { art: [], dup: [], cap: [] };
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
    });
    return out;
  });
  expect(bad.art.slice(0, 8), 'артикли a/an').toEqual([]);
  expect(bad.dup.slice(0, 8), 'лишнее слово совпадает с правильным').toEqual([]);
  expect(bad.cap.slice(0, 8), 'перевод с маленькой буквы').toEqual([]);
});
