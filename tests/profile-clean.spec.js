'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

test('профиль: лишняя иконка озвучки скрыта, на главной видна; без Pro и цен',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxScreens.setNav('home')});
  expect(await page.evaluate(function(){var b=document.getElementById('fxsnd');return b?getComputedStyle(b).display:'none'})).not.toBe('none');
  await page.evaluate(function(){FoxScreens.setNav('prof')});
  expect(await page.evaluate(function(){var b=document.getElementById('fxsnd');return b?getComputedStyle(b).display:'none'})).toBe('none');
  const txt=await page.evaluate(function(){return document.getElementById('app').textContent});
  expect(txt).not.toContain('Pro');
  expect(txt).not.toContain('₽');
  expect(await page.locator('#proc').count()).toBe(0);
  expect(errors).toEqual([]);
});