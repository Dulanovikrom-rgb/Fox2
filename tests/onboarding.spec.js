'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('onboarding: язык → слайды → интересы', async({page})=>{
 await openApp(page);
 await page.evaluate(()=>FoxOnb.open());
 await expect(page.locator('#onb.on')).toHaveCount(1);
 expect(await page.locator('#onb [data-lg]').count()).toBeGreaterThanOrEqual(8);
 await page.click('#onb [data-lg="uz"]');
 await page.click('#onbgo');
 for(let k=0;k<3;k++) await page.click('#onbgo');
 await page.click('#onbgo');
 await page.click('#onb [data-int="i1"]');
 await page.click('#onbgo');
 await expect(page.locator('#onb.on')).toHaveCount(0);
 expect(await page.evaluate(()=>S.lang)).toBe('uz');
 expect(await page.evaluate(()=>S.interests.indexOf('i1')>=0)).toBe(true);
});
