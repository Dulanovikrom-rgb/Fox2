'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('B14: learned and SR are written by the same event',async({page})=>{
  await openApp(page);
  await expect.poll(function(){return page.evaluate(function(){return window.PHRASES.length})},{timeout:20000}).toBeGreaterThanOrEqual(1000);
  const r=await page.evaluate(function(){
    const i=1,j=2;
    delete S.learned[i];delete S.sr[i];
    window.FoxProgress.ok(i,'new',false);
    const both=!!S.learned[i]&&!!S.sr[i];
    delete S.learned[j];delete S.sr[j];
    window.FoxProgress.bad(j);
    const afterBad=!S.learned[j]&&!!S.sr[j];
    delete S.learned[i];delete S.sr[i];delete S.learned[j];delete S.sr[j];
    return {both:both,afterBad:afterBad};
  });
  expect(r.both,'верный ответ пишет и learned и sr').toBe(true);
  expect(r.afterBad,'промах пишет только sr').toBe(true);
});
