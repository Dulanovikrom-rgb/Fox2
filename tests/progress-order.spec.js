/* FoxSpeak — B67: новые фразы идут строго по уровням CEFR и по возрастанию id. */
'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('B67: новые фразы идут по уровню и по возрастанию id, потом следующий уровень', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(function () {
    var LVL = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
    var picks = [], last, changedAt = -1, startLvl = FoxProgress.curLvl();
    for (var n = 0; n < 700; n++) {
      var p = FoxProgress.pick(last);
      if (!p) break;
      /* повторения (rep, due) не проверяем: случайность в них задумана */
      if (p.k === 'new') {
        picks.push({ id: PHRASES[p.i].id, lvl: PHRASES[p.i].lvl, cur: FoxProgress.curLvl() });
        if (changedAt < 0 && PHRASES[p.i].lvl !== startLvl) changedAt = picks.length - 1;
      }
      FoxProgress.ok(p.i, p.k);
      last = p.i;
      if (changedAt >= 0 && picks.length - changedAt >= 5) break;
    }
    var minNext = null;
    if (changedAt >= 0) {
      var nl = picks[changedAt].lvl;
      PHRASES.forEach(function (x) { if (x.lvl === nl && (minNext === null || x.id < minNext)) minNext = x.id; });
    }
    return { picks: picks, startLvl: startLvl, changedAt: changedAt, minNext: minNext, order: LVL };
  });

  expect(r.picks.length, 'должны быть новые фразы').toBeGreaterThan(15);
  expect(r.changedAt, 'уровень должен смениться после прохождения текущего').toBeGreaterThan(0);

  /* 1) пока уровень не сменился: все new из текущего уровня и совпадают с curLvl() */
  const first = r.picks.slice(0, r.changedAt);
  first.forEach(function (p) {
    expect(p.lvl).toBe(r.startLvl);
    expect(p.cur).toBe(r.startLvl);
  });
  /* 2) id строго возрастают */
  for (let i = 1; i < first.length; i++) expect(first[i].id).toBeGreaterThan(first[i - 1].id);

  /* 3) смена уровня: следующий по шкале, curLvl() сдвинулся, первая фраза — минимальный id уровня */
  const sw = r.picks[r.changedAt];
  expect(sw.lvl).toBe(r.order[r.order.indexOf(r.startLvl) + 1]);
  expect(sw.cur).toBe(sw.lvl);
  expect(sw.id).toBe(r.minNext);
  const rest = r.picks.slice(r.changedAt);
  for (let i = 1; i < rest.length; i++) {
    expect(rest[i].lvl).toBe(sw.lvl);
    expect(rest[i].id).toBeGreaterThan(rest[i - 1].id);
  }
});
