'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B69: звук должен реально срабатывать на ответ, а не просто лежать в коде. */
test('B69: answering in a trainer fires a sound effect', async ({ page }) => {
  await openApp(page);
  await page.evaluate(function () {
    window.__sfx = 0;
    const orig = window.FoxAudio.sfx;
    window.FoxAudio.sfx = function () { window.__sfx++; return orig.apply(this, arguments); };
  });
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(400);
  await page.click('#app button[data-train="listen"]');
  await expect(page.locator('#tn2.on')).toHaveCount(1);
  await expect(page.locator('#lsopts button').first()).toBeVisible();
  await page.locator('#lsopts button').first().click();
  await expect.poll(
    function () { return page.evaluate(function () { return window.__sfx; }); },
    { timeout: 5000 }
  ).toBeGreaterThan(0);
  await page.click('#tnx');
});
