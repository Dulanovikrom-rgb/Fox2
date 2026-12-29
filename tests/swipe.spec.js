'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');

/* Жест настоящими pointer-событиями мыши: вниз на карточке, ведём по горизонтали, отпускаем. */
async function swipe(page,key,dx){
  const box=await page.locator('#vsh [data-vk="'+key+'"] .sw-tx').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+dx,y,{steps:8});await page.mouse.up();
}
async function setup(page){
  const errors=await openApp(page);
  await page.evaluate(function(){FoxProgress.bad(0);FoxExtras.voc()});
  await page.waitForTimeout(400);
  return errors;
}
const state=page=>page.evaluate(function(){return {learned:S.learned[0]||0,base:S.base[0]||0,sr:!!S.sr[0],weak:S.weak[0]===undefined?null:S.weak[0]}});

test('свайп вправо — «Выучено», «Отменить» возвращает прогресс',async({page})=>{
  const errors=await setup(page);
  const before=await state(page);
  await swipe(page,'p0',180);
  await expect(page.locator('#vsh [data-vk="p0"]')).toHaveCount(0);
  expect((await state(page)).learned).toBe(1);
  await page.click('#vundob');
  await expect(page.locator('#vsh [data-vk="p0"]')).toHaveCount(1);
  expect(await state(page)).toEqual(before);
  expect(errors).toEqual([]);
});
test('свайп влево открывает «Усилить повтор», «В базу» и «Удалить»; короткий жест ничего не делает',async({page})=>{
  const errors=await setup(page);
  const row=page.locator('#vsh [data-vk="p0"]');
  await swipe(page,'p0',40);
  await expect(row).toHaveCount(1);
  await expect(row.locator('.sw-tray')).toBeHidden();
  await expect(page.locator('#vsh [data-va]')).toHaveCount(await page.locator('#vsh .sw-tray button').count());
  await swipe(page,'p0',-150);
  await expect(row.locator('.sw-rep')).toBeVisible();
  await expect(row.locator('.sw-base')).toBeVisible();
  await expect(row.locator('.sw-del')).toBeVisible();
  await row.locator('.sw-base').click();
  await expect(row).toHaveCount(0);
  expect((await state(page)).base).toBe(1);
  expect(errors).toEqual([]);
});
test('«Усилить повтор» из свайпа: выученная фраза уходит в повтор, «Отменить» возвращает',async({page})=>{
  const errors=await setup(page);
  await page.evaluate(function(){FoxProgress.ok(1,'new')});
  await page.click('[data-vt="done"]');
  const before=await page.evaluate(function(){return {learned:S.learned[1]||0,weak:S.weak[1]===undefined?null:S.weak[1],sr:JSON.stringify(S.sr[1]||null)}});
  await swipe(page,'p1',-150);
  await page.click('#vsh [data-vk="p1"] .sw-rep');
  await expect(page.locator('#vsh [data-vk="p1"]')).toHaveCount(0);
  const after=await page.evaluate(function(){return {weak:S.weak[1],cyc:S.cyc[1]}});
  expect(after).toEqual({weak:0,cyc:0});
  await page.click('#vundob');
  expect(await page.evaluate(function(){return {learned:S.learned[1]||0,weak:S.weak[1]===undefined?null:S.weak[1],sr:JSON.stringify(S.sr[1]||null)}})).toEqual(before);
  expect(errors).toEqual([]);
});
test('без свайпа: меню «⋯» с клавиатуры даёт те же действия; reduced-motion',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors=await setup(page);
  const more=page.locator('#vsh [data-vk="p0"] [data-vm]');
  await more.focus();await page.keyboard.press('Enter');
  for(const a of ['rep','done','base','del'])await expect(page.locator('#vsh [data-va="'+a+'"]')).toBeVisible();
  await page.click('#vsh [data-va="done"]');
  expect((await state(page)).learned).toBe(1);
  await page.click('[data-vt="done"]');
  expect(await page.locator('#vsh [data-vk="p0"] .sw').getAttribute('data-go')).toBe('');
  await swipe(page,'p0',-150);
  await page.click('#vsh [data-vk="p0"] .sw-del');
  await expect(page.locator('#vsh [data-vk="p0"]')).toHaveCount(0);
  expect((await state(page)).sr).toBe(false);
  expect(errors).toEqual([]);
});
