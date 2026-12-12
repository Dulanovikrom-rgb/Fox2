'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B77: знаменатель равен числу пар + дружелюбный заголовок победы.
   Игра проглатывает клик во время анимации предыдущей пары, поэтому
   кликаем только по неоткрытым картам, с паузой и повтором. */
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
  expect(pairs.length).toBeGreaterThan(0);

  async function cls(loc) {
    return (await loc.getAttribute('class')) || '';
  }

  for (const p of pairs) {
    const two = page.locator('#memg .memcard[data-pair="' + p + '"]');
    let done = false;
    for (let attempt = 0; attempt < 10 && !done; attempt++) {
      const c0 = await cls(two.nth(0));
      if (c0.indexOf('done') >= 0) { done = true; break; }
      if (c0.indexOf('open') < 0) {
        await two.nth(0).click();
        await page.waitForTimeout(300);
      }
      const c1 = await cls(two.nth(1));
      if (c1.indexOf('open') < 0 && c1.indexOf('done') < 0) {
        await two.nth(1).click();
      }
      await page.waitForTimeout(400);
      done = (await cls(two.nth(0))).indexOf('done') >= 0;
    }
    await expect(two.nth(0)).toHaveClass(/\bdone\b/, { timeout: 8000 });
    await expect(two.nth(1)).toHaveClass(/\bdone\b/, { timeout: 8000 });
    await page.waitForTimeout(250);
  }

  await expect(page.locator('#tnb')).toContainText('Все пары найдены!', { timeout: 8000 });
  await expect(page.locator('#tnb')).toContainText(pairs.length + ' / ' + pairs.length);
  await expect(page.locator('#tnagain')).toHaveCount(1);
  await expect(page.locator('#tnout')).toHaveCount(1);
  expect(errors).toEqual([]);
});
