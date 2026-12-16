'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');
test('Материалы: 10 блоков + контроль памяти, практика по каждой теме',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){window.FoxScreens.setNav('mat')});
  await page.click('[data-m="mem"]');
  await expect(page.locator('details.gd')).toHaveCount(1);
  await page.click('[data-m="gd"]');
  await expect(page.locator('details.gd')).toHaveCount(10);
  const n=await page.evaluate(function(){return Array.from({length:FoxGuide.count},function(_,i){return FoxGuide.phrases(i).length})});
  expect(n.filter(function(x){return x>0}).length).toBe(10);
  await page.locator('details.gd summary').first().click();
  await page.click('[data-gd="0"]');
  await expect(page.locator('#sp.on')).toHaveCount(1);
  await expect(page.locator('#hud')).toHaveText('Отрицание: not и no');
  expect(errors).toEqual([]);
});
