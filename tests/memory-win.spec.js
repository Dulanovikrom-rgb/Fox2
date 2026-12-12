'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B77: знаменатель равен числу пар + дружелюбный заголовок победы. */
test('B77: memory win headline and correct denominator', async ({ page }) => {
  const errors = await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(400);
  await page.click('#app button[data-train="memory"]');
  await expect(page.locator('#tn2.on')).toHaveCount(1);
  await expect(page.locator('#memg .memcard')).toHaveCount(8);
  const pairs = await page.evaluate(function () {
    const all = document.querySelectorAll('#memg .memcard');
    const seen = [];
    for (let i = 0; i < all.length; i++) {
      const p = all[i].getAttribute('data-pair');
      if (seen.indexOf(p) < 0) seen.push(p);
    }
    return seen;
  });
  for (const p of pairs) {
    const two = page.locator('#memg .memcard[data-pair="' + p + '"]');
    await two.nth(0).click();
    await two.nth(1).click();
    await expect(two.nth(0)).toHaveClass(/\bdone\b/);
    await expect(two.nth(1)).toHaveClass(/\bdone\b/);
    await page.waitForTimeout(150);
  }
  await expect(page.locator('#tnb')).toContainText('Все пары найдены!', { timeout: 8000 });
  await expect(page.locator('#tnb')).toContainText(pairs.length + ' / ' + pairs.length);
  await expect(page.locator('#tnagain')).toHaveCount(1);
  await expect(page.locator('#tnout')).toHaveCount(1);
  expect(errors).toEqual([]);
});
