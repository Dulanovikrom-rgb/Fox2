'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');

async function letters(page){
  return await page.evaluate(function(){return document.body.innerText.replace(/[0-9]/g,'')});
}
async function untilChange(page,limitMs){
  const base=await letters(page);const t0=Date.now();
  while(Date.now()-t0<limitMs){
    await page.waitForTimeout(250);
    if(await letters(page)!==base)return Date.now()-t0;
  }
  return -1;
}

test('B53: slider hit area and filled track',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxScreens.setNav('set')});
  await page.waitForTimeout(500);
  await page.click('#voiceopen');
  await page.waitForTimeout(300);
  const box=await page.locator('#rr').boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(40);
  await page.evaluate(function(){var r=document.getElementById('rr');r.value='1.3';r.dispatchEvent(new Event('input'))});
  await page.waitForTimeout(200);
  const r=await page.evaluate(function(){return {f:document.getElementById('rr').style.getPropertyValue('--fill'),l:document.getElementById('rrv').textContent,v:S.rate}});
  expect(parseFloat(r.f)).toBeGreaterThan(80);
  expect(r.l).toContain('1.3');
  expect(r.v).toBeCloseTo(1.3,1);
});

test('B54: mode pills switch and calm sprint never auto-advances',async({page})=>{
  test.setTimeout(60000);
  await openApp(page);
  await page.evaluate(function(){window.FoxScreens.setNav('set')});
  await page.waitForTimeout(500);
  await expect(page.locator('[data-smode="calm"]')).toHaveCount(1);
  await page.click('[data-smode="calm"]');
  await page.waitForTimeout(200);
  expect(await page.evaluate(function(){return S.smode})).toBe('calm');
  expect(await page.evaluate(function(){return document.querySelector('[data-smode="calm"]').classList.contains('sel')})).toBe(true);
  await page.evaluate(function(){S.secs=6;window.FoxSprint.open()});
  await page.waitForTimeout(900);
  expect(await untilChange(page,4000),'в спокойном режиме фраза не должна меняться сама').toBe(-1);
  await page.click('#spx');
});

test('B55: fast sprint advances noticeably sooner than normal',async({page})=>{
  test.setTimeout(90000);
  await openApp(page);
  await page.evaluate(function(){S.amode='m';S.smode='normal';S.secs=8;window.FoxSprint.open()});
  await page.waitForTimeout(900);
  const normal=await untilChange(page,14000);
  await page.click('#spx');
  await page.waitForTimeout(400);
  await page.evaluate(function(){S.amode='m';S.smode='fast';S.secs=8;window.FoxSprint.open()});
  await page.waitForTimeout(900);
  const fast=await untilChange(page,14000);
  await page.click('#spx');
  console.log('normal ms',normal,'fast ms',fast);
  expect(normal,'обычный режим должен дождаться таймера').toBeGreaterThan(6000);
  expect(fast,'скоростной должен сработать').toBeGreaterThan(0);
  expect(fast,'скоростной заметно быстрее').toBeLessThan(normal*0.8);
});
