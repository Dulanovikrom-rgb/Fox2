'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

/* Свайп по карточке истории настоящими pointer-событиями мыши. */
async function swipe(page,dx){
  const box=await page.locator('#fdb .fdsw .fdl').first().boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+dx,y,{steps:8});await page.mouse.up();
}
async function setup(page){
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){S.interests=['i6'];FoxStories.open()});
  await expect(page.locator('#fdb .fdl')).toHaveCount(3);
  /* Первый рендер идёт через View Transition и гасит pointer-события; ждём, как в swipe.spec.js. */
  await page.waitForTimeout(400);
  return errors;
}
const title=page=>page.locator('#fdb h2').textContent();
const saved=page=>page.evaluate(function(){return (S.savedStories||[]).slice()});

test('истории: свайп вправо — «Далее», история меняется',async({page})=>{
  const errors=await setup(page);
  const before=await title(page);
  await swipe(page,180);
  await expect(page.locator('#fdb .fdl')).toHaveCount(3);
  expect(await title(page)).not.toBe(before);
  expect(errors).toEqual([]);
});

test('истории: свайп влево — «Сохранить», список сохранённых открывает историю',async({page})=>{
  const errors=await setup(page);
  const ti=await title(page);
  await swipe(page,40);
  await expect(page.locator('#fdb .fdsw .sw-tray')).toBeHidden();
  await swipe(page,-150);
  const btn=page.locator('#fdb .fdsw .sw-save');
  await expect(btn).toBeVisible();
  await expect(btn).toHaveText('Сохранить');
  await btn.click();
  await expect(btn).toHaveText('Сохранено');
  expect((await saved(page)).length).toBe(1);
  await expect(page.locator('#fdsaved [data-fs]')).toHaveCount(1);
  /* уходим к другой истории и возвращаемся из сохранённых */
  await page.click('#fdnext');
  expect(await title(page)).not.toBe(ti);
  await page.click('#fdsaved [data-fs]');
  expect(await title(page)).toBe(ti);
  expect(errors).toEqual([]);
});

test('истории: меню «⋯» — «Далее» и «Сохранить»/«Убрать из сохранённых»; reduced-motion',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors=await setup(page);
  await page.click('#fdmore');
  for(const a of ['next','save','back'])await expect(page.locator('#fdb [data-fa="'+a+'"]')).toBeVisible();
  await page.click('#fdb [data-fa="save"]');
  expect((await saved(page)).length).toBe(1);
  await page.click('#fdmore');
  await expect(page.locator('#fdb [data-fa="save"]')).toHaveText('Убрать из сохранённых');
  await page.click('#fdb [data-fa="save"]');
  expect((await saved(page)).length).toBe(0);
  await page.click('#fdmore');
  await page.click('#fdb [data-fa="back"]');
  await expect(page.locator('#fdb .fdl')).toHaveCount(3);
  expect(errors).toEqual([]);
});