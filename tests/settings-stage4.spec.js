'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');
test('Этап 4: таймер 12–20/∞, интересы, порядок тем, дни напоминаний',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){S.timer=20;FoxScreens.setNav('set')});
  await page.click('#tmp');
  await expect(page.locator('#tmv')).toHaveText('∞');
  await page.click('#tmm');
  await expect(page.locator('#tmv')).toHaveText('20 c');
  await page.click('#intopen');
  await page.click('[data-int="i2"]');
  await page.click('#freeord');
  await page.click('#shx2');
  await page.click('#icsb');
  await page.click('[data-rd="0"]');
  await page.click('#shx2');
  const r=await page.evaluate(function(){
    const q=FoxProgress.pick(-1,false);
    const topics=FoxProgress.IMAP.i2;
    return {ints:S.interests,free:S.freeOrder,days:S.remindDays,ok:!q||topics.indexOf(PHRASES[q.i].topic)>=0||q.k!=='new'};
  });
  expect(r.ints).toEqual(['i2']);
  expect(r.free).toBe(true);
  expect(r.days.indexOf(0)).toBe(-1);
  expect(r.ok).toBe(true);
  expect(errors).toEqual([]);
});
