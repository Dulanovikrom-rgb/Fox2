'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');

test('B90: tap during animation gives feedback, card stays closed',async({page})=>{
  await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(400);
  await page.click('#app button[data-train="memory"]');
  await expect(page.locator('#memg .memcard')).toHaveCount(8);
  const pair=page.locator('#memg .memcard[data-pair="0"]');
  await pair.nth(0).click();
  await pair.nth(1).click();
  const other=page.locator('#memg .memcard[data-pair="1"]').first();
  await other.click();
  expect(await page.locator('#memg .memcard.nudge').count()).toBeGreaterThan(0);
  expect((await other.getAttribute('class'))||'').not.toContain('open');
});

test('B80: settings toggles do not rebuild the screen',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxScreens.setNav('set')});
  await page.waitForTimeout(500);
  await page.evaluate(function(){var c=document.querySelector('#app .setc');if(c)c.__keep=1});
  await page.click('[data-diff="low"]');
  await page.waitForTimeout(250);
  const kept=await page.evaluate(function(){var c=document.querySelector('#app .setc');return !!(c&&c.__keep)});
  expect(kept,'узел не должен пересоздаваться').toBe(true);
  const sel=await page.evaluate(function(){var b=document.querySelector('[data-diff="low"]');return !!b&&b.classList.contains('sel')});
  expect(sel).toBe(true);
});
