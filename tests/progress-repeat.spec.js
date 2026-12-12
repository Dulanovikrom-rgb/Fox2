/* FoxSpeak — B88: ошибочная фраза не возвращается раньше 4-й после ошибки. */
'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('B88: после ошибки на X следующие 3 фразы не X, X возвращается не раньше 4-й', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(function () {
    var last, k;
    /* разогрев: 6 новых фраз выучены правильно */
    for (k = 0; k < 6; k++) { var w = FoxProgress.pick(last); FoxProgress.ok(w.i, w.k); last = w.i; }
    var x = FoxProgress.pick(last);
    FoxProgress.bad(x.i);
    last = x.i;
    var after = [], backAt = -1;
    for (k = 1; k <= 12; k++) {
      var p = FoxProgress.pick(last);
      after.push({ i: p.i, k: p.k });
      if (p.i === x.i && backAt < 0) backAt = k;
      if (p.k === 'new') FoxProgress.ok(p.i, p.k);
      else if (p.i === x.i) FoxProgress.ok(p.i, p.k, false);
      last = p.i;
      if (backAt > 0) break;
    }
    /* новые фразы одного уровня идут по возрастанию id */
    var ids = after.filter(function (p) { return p.k === 'new'; }).map(function (p) { return PHRASES[p.i].id; });
    var asc = ids.every(function (v, i) { return i === 0 || v > ids[i - 1]; });
    return { xi: x.i, backAt: backAt, first3: after.slice(0, 3).map(function (p) { return p.i; }), asc: asc, newCount: ids.length };
  });
  expect(r.first3).not.toContain(r.xi);
  expect(r.backAt, 'ошибочная фраза должна вернуться').toBeGreaterThan(0);
  expect(r.backAt).toBeGreaterThanOrEqual(4);
  expect(r.asc).toBe(true);
});
