'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('B53: sliders have a real touch target and live filled track',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxScreens.setNav('set')});
  await page.waitForTimeout(500);
  await page.click('#voiceopen');
  await page.waitForTimeout(300);
  const box=await page.locator('#rr').boundingBox();
  expect(box.height,'высота зоны нажатия').toBeGreaterThanOrEqual(40);
  const before=await page.evaluate(function(){return document.getElementById('rr').style.getPropertyValue('--fill')});
  await page.evaluate(function(){var r=document.getElementById('rr');r.value='1.3';r.dispatchEvent(new Event('input'))});
  await page.waitForTimeout(200);
  const after=await page.evaluate(function(){
    return {fill:document.getElementById('rr').style.getPropertyValue('--fill'),
            label:document.getElementById('rrv').textContent,
            rate:S.rate};
  });
  expect(after.fill).not.toBe(before);
  expect(parseFloat(after.fill)).toBeGreaterThan(80);
  expect(after.label).toContain('1.3');
  expect(after.rate).toBeCloseTo(1.3,1);
});
