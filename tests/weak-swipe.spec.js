'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

/* Свайп по строке «Слабых мест» настоящими pointer-событиями мыши. */
async function swipe(page,i,dx){
  const box=await page.locator('#weakbox [data-wk="'+i+'"] .wt').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+dx,y,{steps:8});await page.mouse.up();
}
async function setup(page){
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxProgress.bad(0);FoxScreens.setNav('prof')});
  await expect(page.locator('#weakbox [data-wk="0"]')).toHaveCount(1);
  /* View Transition при смене вкладки гасит pointer-события, пока идёт; ждём, как в swipe.spec.js. */
  await page.waitForTimeout(400);
  return errors;
}
const state=page=>page.evaluate(function(){return {weak:S.weak[0]===undefined?null:S.weak[0],base:S.base[0]||0,learned:S.learned[0]||0,cyc:S.cyc[0]===undefined?null:S.cyc[0],sr:!!S.sr[0]}});

test('слабые: свайп вправо — «Повторить», открывается спринт по слабым',async({page})=>{
  const errors=await setup(page);
  await swipe(page,0,180);
  await expect(page.locator('#sp.on')).toHaveCount(1);
  await expect(page.locator('#hud')).toHaveText('Слабые места');
  await page.click('#spx');
  await expect(page.locator('#weakbox [data-wk="0"]')).toHaveCount(1);
  expect(await state(page)).toMatchObject({weak:0});
  expect(errors).toEqual([]);
});

test('слабые: свайп влево — «В базу» и «Убрать из слабых»; короткий жест ничего не делает',async({page})=>{
  const errors=await setup(page);
  const before=await state(page);
  await swipe(page,0,40);
  await expect(page.locator('#weakbox [data-wk="0"] .sw-tray')).toBeHidden();
  await swipe(page,0,-150);
  const row=page.locator('#weakbox [data-wk="0"]');
  await expect(row.locator('.sw-base')).toBeVisible();
  await expect(row.locator('.sw-drop')).toBeVisible();
  await row.locator('.sw-base').click();
  await expect(page.locator('#weakbox [data-wk="0"]')).toHaveCount(0);
  expect(await state(page)).toMatchObject({weak:null,base:1,learned:1});
  await page.click('#fxundob');
  expect(await state(page)).toEqual(before);
  expect(errors).toEqual([]);
});

test('слабые: «Убрать из слабых» снимает только метку, отмена возвращает',async({page})=>{
  const errors=await setup(page);
  const before=await state(page);
  await swipe(page,0,-150);
  await page.click('#weakbox [data-wk="0"] .sw-drop');
  await expect(page.locator('#weakbox [data-wk="0"]')).toHaveCount(0);
  const after=await state(page);
  expect(after.weak).toBeNull();
  expect(after.cyc).toBe(0);
  expect(after.sr).toBe(true);
  await page.click('#fxundob');
  expect(await state(page)).toEqual(before);
  expect(errors).toEqual([]);
});

test('слабые: меню «⋯» с клавиатуры даёт те же действия; reduced-motion',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors=await setup(page);
  const more=page.locator('#weakbox [data-wk="0"] [data-wm]');
  await more.focus();await page.keyboard.press('Enter');
  for(const a of ['rep','base','drop'])await expect(page.locator('#md [data-wa="'+a+'"]')).toBeVisible();
  await page.click('#md [data-wa="drop"]');
  expect(await state(page)).toMatchObject({weak:null});
  await page.click('#fxundob');
  expect(await state(page)).toMatchObject({weak:0});
  expect(errors).toEqual([]);
});