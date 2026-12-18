'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');
test('Этап 5: статистика и ранги',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxProgress.ok(0,'new',false);FoxProgress.bad(1);FoxProgress.good(PHRASES[2]);FoxRecord.submit('speech',75);FoxScreens.setNav('prof')});
  const st=await page.evaluate(function(){return S.stat.tot});
  expect(st).toEqual({t:3,r:2,w:1,n:1});
  await expect(page.locator('#app')).toContainText('Беглый');
  await expect(page.locator('#app')).toContainText('слов/мин (wpm)');
  expect(await page.evaluate(function(){return [29,30,70,90,110].map(FoxStats.rankIdx)})).toEqual([0,1,2,3,4]);
  expect(errors).toEqual([]);
});
test('Этап 6: онбординг: язык, 4 слайда, интересы, ошибка, privacy и terms',async({page,request})=>{
  const errors=await openApp(page);
  await page.evaluate(function(){FoxOnb.open()});
  await expect(page.locator('#onb [data-lg]').first()).toBeVisible();
  await page.click('#onbgo');
  for(let i=0;i<4;i++){await expect(page.locator('#onb .odots i')).toHaveCount(4);await page.click('#onbgo')}
  await page.click('#onbgo');
  await expect(page.locator('#onb.on')).toHaveCount(0);
  expect(await page.evaluate(function(){return S.onb})).toBe(1);
  await page.evaluate(function(){FoxScreens.setNav('set')});
  await expect(page.locator('#repbug')).toHaveCount(1);
  for(const u of ['/privacy.html','/terms.html']){expect((await request.get(u)).status()).toBe(200)}
  expect(errors).toEqual([]);
});
