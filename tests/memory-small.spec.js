'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* B89: победа должна наступать при любом числе пар, а не только при четырёх.
   PHRASES объявлен через let, поэтому режем массив НА МЕСТЕ (splice) и сразу
   запускаем тренажёр в том же evaluate — иначе lazy-паки дозаполнят базу. */
test('B89: memory finishes when there are fewer than four pairs', async ({ page }) => {
  const errors = await openApp(page);
  await expect.poll(
    function () { return page.evaluate(function () { return window.PHRASES.length; }); },
    { timeout: 20000 }
  ).toBeGreaterThanOrEqual(3);

  const info = await page.evaluate(function () {
    window.PHRASES.splice(3);
    window.FoxTrain.start('memory');
    const all = document.querySelectorAll('#memg .memcard');
    const seen = [];
    for (let i = 0; i < all.length; i++) {
      const v = all[i].getAttribute('data-pair');
      if (seen.indexOf(v) < 0) seen.push(v);
    }
    return { len: window.PHRASES.length, pairs: seen };
  });
  console.log('base:', info.len, 'pairs:', info.pairs.length);
  expect(info.pairs.length, 'нужно меньше четырёх пар').toBeLessThan(4);
  expect(info.pairs.length).toBeGreaterThan(0);
  await expect(page.locator('#tn2.on')).toHaveCount(1);

  async function cls(loc) { return (await loc.getAttribute('class')) || ''; }

  for (const v of info.pairs) {
    const two = page.locator('#memg .memcard[data-pair="' + v + '"]');
    let done = false;
    for (let k = 0; k < 10 && !done; k++) {
      const c0 = await cls(two.nth(0));
      if (c0.indexOf('done') >= 0) { done = true; break; }
      if (c0.indexOf('open') < 0) {
        await two.nth(0).click();
        await page.waitForTimeout(300);
      }
      const c1 = await cls(two.nth(1));
      if (c1.indexOf('open') < 0 && c1.indexOf('done') < 0) await two.nth(1).click();
      await page.waitForTimeout(400);
      done = (await cls(two.nth(0))).indexOf('done') >= 0;
    }
    await expect(two.nth(0)).toHaveClass(/\bdone\b/, { timeout: 8000 });
    await page.waitForTimeout(250);
  }

  await expect(page.locator('#tnagain')).toHaveCount(1, { timeout: 8000 });
  await expect(page.locator('#tnb')).toContainText(info.pairs.length + ' / ' + info.pairs.length);
  expect(errors).toEqual([]);
});

test('B94: закрытие «Найди пару» гасит таймеры, finish не срабатывает после выхода', async ({ page }) => {
  await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(400);
  await page.click('#app button[data-train="memory"]');
  await expect(page.locator('#memg .memcard')).toHaveCount(8);
  const r = await page.evaluate(async function () {
    const cards = Array.from(document.querySelectorAll('#memg .memcard'));
    const a = cards[0], b = cards.find(function (c, i) { return i > 0 && c.getAttribute('data-pair') !== a.getAttribute('data-pair'); });
    a.click(); b.click();
    FoxTrain.close();
    await new Promise(function (res) { setTimeout(res, 1000); });
    return (document.querySelector('#tn2.on') ? 'open' : 'closed') + ':' + a.classList.contains('open');
  });
  expect(r).toBe('closed:true');
});
