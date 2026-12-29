'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

test('диалог: своя реплика — бейдж «Ты», без оранжевой иконки человека',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxDialog.open('cafe')});
  await expect(page.locator('#dg.on')).toHaveCount(1);
  /* первая реплика собеседника: эмодзи, не бейдж */
  await expect(page.locator('#dgb .you-badge')).toHaveCount(0);
  /* доходим до своей реплики */
  for(let i=0;i<8;i++){
    if(await page.locator('#dgb .you-badge').count())break;
    const nx=page.locator('#dgnext');
    if(await nx.count())await nx.click();else break;
  }
  const badge=page.locator('#dgb .you-badge');
  await expect(badge).toHaveCount(1);
  await expect(badge).toHaveText('Ты');
  await expect(page.locator('#dgb .em .em-ic')).toHaveCount(0);
  expect(errors).toEqual([]);
});