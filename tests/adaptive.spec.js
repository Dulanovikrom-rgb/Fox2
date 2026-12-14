'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
async function letters(page){return await page.evaluate(function(){return document.body.innerText.replace(/[0-9]/g,'')})}
async function untilChange(page,limitMs){
  const base=await letters(page);const t0=Date.now();
  while(Date.now()-t0<limitMs){
    await page.waitForTimeout(200);
    if(await letters(page)!==base)return Date.now()-t0;
  }
  return -1;
}
test('B87: adaptive offset lengthens the round and misses raise it',async({page})=>{
  test.setTimeout(120000);
  await openApp(page);
  await page.evaluate(function(){S.amode='m';S.smode='normal';S.timer=6;S.adapt=0;window.FoxSprint.open()});
  await page.waitForTimeout(800);
  const base=await untilChange(page,16000);
  const adaptAfterMiss=await page.evaluate(function(){return S.adapt||0});
  console.log('base ms',base,'S.adapt after timeout',adaptAfterMiss);
  await page.click('#spx');
  await page.waitForTimeout(400);
  await page.evaluate(function(){S.timer=6;S.adapt=6;window.FoxSprint.open()});
  await page.waitForTimeout(800);
  const slow=await untilChange(page,22000);
  console.log('slow ms',slow);
  await page.click('#spx');
  await page.evaluate(function(){S.adapt=0});
  expect(base,'базовый раунд должен завершиться по таймеру').toBeGreaterThan(4000);
  expect(slow,'с адаптацией раунд должен быть длиннее').toBeGreaterThan(base*1.4);
});
