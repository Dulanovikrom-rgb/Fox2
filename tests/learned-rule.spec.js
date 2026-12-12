'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('B39: correct answer without hint marks phrase learned',async({page})=>{
  await openApp(page);
  await expect.poll(function(){return page.evaluate(function(){return window.PHRASES.length})},{timeout:20000}).toBeGreaterThanOrEqual(1000);
  const r=await page.evaluate(function(){
    const i=0;
    delete S.learned[i];
    window.FoxProgress.ok(i,'new',false);
    const plain=S.learned[i];
    delete S.learned[i];
    window.FoxProgress.ok(i,'new',true);
    const hinted=S.learned[i];
    delete S.learned[i];
    return {plain:plain,hinted:hinted===undefined?null:hinted};
  });
  expect(r.plain,'без подсказки должно засчитаться').toBe(1);
  expect(r.hinted,'с подсказкой не засчитывается').toBeNull();
});
