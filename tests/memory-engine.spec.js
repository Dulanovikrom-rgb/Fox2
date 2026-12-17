'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');

test('слабая фраза закрывается тремя верными подряд',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){
    FoxProgress.bad(0);
    var a=[FoxProgress.weakList().length];
    FoxProgress.ok(0,'weak',true);a.push(S.weak[0]);
    FoxProgress.ok(0,'weak');FoxProgress.ok(0,'weak');a.push(S.weak[0]);
    FoxProgress.bad(0);a.push(S.weak[0]);
    for(var k=0;k<3;k++)FoxProgress.ok(0,'weak');
    a.push(FoxProgress.weakList().length);
    return a;
  });
  expect(r).toEqual([1,0,2,0,0]);
});

test('при трёх слабых новые фразы не выдаются',async({page})=>{
  await openApp(page);
  const kinds=await page.evaluate(function(){
    [0,1,2].forEach(function(i){FoxProgress.bad(i)});
    var last,out=[];
    for(var k=0;k<6;k++){var p=FoxProgress.pick(last);out.push(p.k);last=p.i;FoxProgress.ok(p.i,p.k,true)}
    return out;
  });
  expect(kinds).not.toContain('new');
});

test('крестик закрывает спринт сразу; повтор слабых — в плане и в профиле',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){S.amode='w';FoxSprint.open()});
  await page.locator('#pk .pill').first().click();
  await page.click('#ck');
  await page.click('#spx');
  await expect(page.locator('#sp')).not.toHaveClass(/\bon\b/);
  await expect(page.locator('#plrep')).toHaveCount(1);
  await expect(page.locator('#hrep,#wkgo')).toHaveCount(0);
  await expect(page.locator('#sp')).not.toHaveClass(/\bon\b/);
  await page.click('nav#nav button:nth-child(5)');
  await expect(page.locator('#weakbox #wkrep')).toBeVisible();
});
