'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B40: уровень в профиле берётся из того же источника, что и тренажёр. */
test('B40: profile level matches FoxProgress.curLvl', async ({ page }) => {
  await openApp(page);
  await expect.poll(
    function () { return page.evaluate(function () { return window.PHRASES.length; }); },
    { timeout: 20000 }
  ).toBeGreaterThanOrEqual(1000);
  await page.evaluate(function () { window.FoxScreens.setNav('prof'); });
  await page.waitForTimeout(500);
  const r = await page.evaluate(function () {
    const lvl = window.FoxProgress.curLvl();
    const card = document.querySelector('#app .glass');
    return { lvl: lvl, shown: !!card && card.textContent.indexOf(lvl) >= 0 };
  });
  expect(r.lvl).toBeTruthy();
  expect(r.shown, 'профиль должен показывать ' + r.lvl).toBe(true);
});

/* B78: шторка подсказки не остаётся на главной после выхода из спринта. */
test('B78: hint sheet is closed when sprint closes', async ({ page }) => {
  const errors = await openApp(page);
  await page.evaluate(function () { window.FoxSprint.open(); });
  await page.waitForTimeout(800);
  const hb = page.locator('#hb');
  if (await hb.count()) {
    await hb.click();
    await page.waitForTimeout(400);
  }
  await page.click('#spx');
  await page.waitForTimeout(500);
  await expect(page.locator('#sh.on')).toHaveCount(0);
  expect(errors).toEqual([]);
});
