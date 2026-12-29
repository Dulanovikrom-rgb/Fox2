'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('fs');
const {openApp,dismissOverlays}=require('./helpers');

test('регрессия: все вкладки без Pro и цен',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  for(const tab of ['home','mat','trn','set','prof']){
    await page.evaluate(function(t){FoxScreens.setNav(t)},tab);
    await page.waitForTimeout(300);
    const r=await page.evaluate(function(){return {proc:!!document.getElementById('proc'),txt:document.getElementById('app').textContent};});
    expect(r.proc).toBe(false);
    expect(r.txt).not.toContain('₽');
    expect(r.txt).not.toContain('Pro');
  }
  expect(errors).toEqual([]);
});

test('регрессия: свайпы живы после «Учителя» — слабые, истории, темы',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  /* слабые: свайп вправо открывает спринт */
  await page.evaluate(function(){FoxProgress.bad(0);FoxScreens.setNav('prof')});
  await page.waitForTimeout(400);
  let box=await page.locator('#weakbox [data-wk="0"] .wt').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
  await page.mouse.move(box.x+box.width/2+180,box.y+box.height/2,{steps:8});await page.mouse.up();
  await expect(page.locator('#sp.on')).toHaveCount(1);
  await page.click('#spx');
  /* истории: свайп влево — «Сохранить» */
  await page.evaluate(function(){S.interests=['i6'];FoxStories.open()});
  await page.waitForTimeout(400);
  box=await page.locator('#fdb .fdsw .fdl').first().boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
  await page.mouse.move(box.x+box.width/2-150,box.y+box.height/2,{steps:8});await page.mouse.up();
  await expect(page.locator('#fdb .sw-save')).toBeVisible();
  await page.evaluate(function(){FoxStories.close()});
  /* темы: свайп вправо — спринт по теме */
  await page.evaluate(function(){FoxScreens.setNav('mat')});
  await page.click('[data-m="lv"]');
  await page.click('[data-lv="Pre-A1"]');
  await page.waitForTimeout(400);
  const k=await page.locator('.tsw').first().getAttribute('data-tp');
  box=await page.locator('.tsw[data-tp="'+k+'"] .tn').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
  await page.mouse.move(box.x+box.width/2+180,box.y+box.height/2,{steps:8});await page.mouse.up();
  await expect(page.locator('#sp.on')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('регрессия: офлайн-ядро содержит «Учитель», свайп и скрытие Pro',async()=>{
  const app=fs.readFileSync('dist/app.min.js','utf8');
  expect(app).toContain('FoxTeacher');
  expect(app).toContain('FoxSwipe');
  expect(app).toContain('FoxScenes');
});