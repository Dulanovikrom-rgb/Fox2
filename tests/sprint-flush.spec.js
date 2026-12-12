'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B13: слова и время пишутся не только при выходе крестиком.
   Сворачивание приложения (pagehide) должно сохранить статистику. */
test('B13: sprint stats flush on pagehide without closing', async ({ page }) => {
  await openApp(page);
  await page.evaluate(function () { window.FoxSprint.open(); });
  await page.waitForTimeout(1500);
  const before = await page.evaluate(function () { return S.secs || 0; });
  await page.evaluate(function () { window.dispatchEvent(new Event('pagehide')); });
  await page.waitForTimeout(400);
  const after = await page.evaluate(function () { return S.secs || 0; });
  expect(after, 'время занятия должно записаться при сворачивании').toBeGreaterThan(before);
  await expect(page.locator('#spx')).toHaveCount(1);
});
