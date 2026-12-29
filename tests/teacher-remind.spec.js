'use strict';
const {test,expect,devices}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

async function program(page){
  await page.click('#teacheropen');
  await page.click('#md [data-tl="A1"]');
  await page.click('#tsave');
  await expect(page.locator('#tc.on')).toHaveCount(1);
  await page.evaluate(function(){document.getElementById('tc').classList.remove('on')});
}

test('учитель: напоминание приходит в свой день/время и не приходит в чужой день',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await program(page);
  const wd=await page.evaluate(function(){return new Date().getDay()});
  /* свой день, время уже наступило */
  await page.evaluate(function(wd){
    S.remindAt='00:00';S.remindDays=[wd];S.today=0;S.ntfDay='';S.ntfSnooze=0;save();
    FoxNotify.check();
  },wd);
  await expect(page.locator('#ntf.on')).toHaveCount(1);
  /* чужой день — не показываем */
  await page.evaluate(function(wd){
    document.getElementById('ntf').classList.remove('on');
    S.remindDays=[(wd+1)%7];S.ntfDay='';save();
    FoxNotify.check();
  },wd);
  expect(await page.locator('#ntf.on').count()).toBe(0);
  /* свой день, но время ещё не наступило */
  await page.evaluate(function(wd){
    S.remindDays=[wd];S.remindAt='23:59';S.ntfDay='';save();
    FoxNotify.check();
  },wd);
  expect(await page.locator('#ntf.on').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('pwa: разовая подсказка «на экран Домой» только на iPhone и один раз',async({browser})=>{
  const ctx=await browser.newContext({ ...devices['iPhone 13'], baseURL:'http://127.0.0.1:4173' });
  const page=await ctx.newPage();
  await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4173/')?r.continue():r.fulfill({status:200,contentType:'text/css',body:''}));
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForSelector('nav#nav button');
  await expect(page.locator('#pwahint')).toHaveCount(1);
  expect(await page.evaluate(function(){return S.pwaHint})).toBe(1);
  expect(await page.evaluate(function(){return FoxPWA.hintIOS()})).toBe(false);
  await page.click('#pwahintx');
  await expect(page.locator('#pwahint')).toHaveCount(0);
  await ctx.close();
});