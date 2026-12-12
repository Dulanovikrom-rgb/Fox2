'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
function clip(sel){
  var box=document.querySelector(sel);if(!box)return -1;
  var r=box.getBoundingClientRect(),bad=0;
  box.querySelectorAll('button').forEach(function(b){
    var q=b.getBoundingClientRect();
    if(q.right>r.right+1||q.left<r.left-1)bad++;
  });
  return bad;
}
test('B50/B63: tabs not clipped in materials and vocab',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxScreens.setNav('mat')});
  await page.waitForTimeout(400);
  expect(await page.evaluate(clip,'#app .tabs')).toBe(0);
  await page.evaluate(function(){window.FoxExtras.voc()});
  await page.waitForTimeout(300);
  expect(await page.evaluate(clip,'#vsh .tabs')).toBe(0);
});
test('B63: no stray dash for word without translation',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxExtras.voc()});
  await page.fill('#vi1','kettle');
  await page.click('#vadd');
  await page.waitForTimeout(300);
  const html=await page.locator('#vsh table').innerHTML();
  expect(html).toContain('kettle');
  expect(html).not.toContain('—');
});
