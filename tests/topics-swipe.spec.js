'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

/* Свайп по карточке темы настоящими pointer-событиями мыши. */
async function swipe(page,k,dx){
  const box=await page.locator('.tsw[data-tp="'+k+'"] .tn').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+dx,y,{steps:8});await page.mouse.up();
}
async function setup(page){
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxScreens.setNav('mat')});
  await page.click('[data-m="lv"]');
  await page.click('[data-lv="Pre-A1"]');
  await expect(page.locator('.tsw').first()).toBeVisible();
  /* View Transition при смене экрана гасит pointer-события, пока идёт; ждём, как в swipe.spec.js. */
  await page.waitForTimeout(400);
  const k=await page.locator('.tsw').first().getAttribute('data-tp');
  return {errors,k};
}
const listOf=(page,k)=>page.evaluate(function(k){
  var out=[];for(var i=0;i<PHRASES.length;i++){if(PHRASES[i].lvl==='Pre-A1'&&(PHRASES[i].topic||'other')===k)out.push(i)}
  return out;
},k);
const learnedOf=(page,list)=>page.evaluate(function(list){return list.map(function(i){return S.learned[i]||0})},list);

test('темы: свайп вправо — «Тренировать», спринт по фразам темы',async({page})=>{
  const {errors,k}=await setup(page);
  const name=await page.evaluate(function(k){return FoxMentor.topicName(k)},k);
  await swipe(page,k,180);
  await expect(page.locator('#sp.on')).toHaveCount(1);
  await expect(page.locator('#hud')).toHaveText(name);
  await page.click('#spx');
  await expect(page.locator('.tsw[data-tp="'+k+'"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('темы: свайп влево — «Изучено», отмена возвращает прогресс',async({page})=>{
  const {errors,k}=await setup(page);
  const list=await listOf(page,k);
  expect(list.length).toBeGreaterThan(0);
  const before=await learnedOf(page,list);
  await swipe(page,k,40);
  await expect(page.locator('.tsw[data-tp="'+k+'"] .sw-tray')).toBeHidden();
  await swipe(page,k,-150);
  await expect(page.locator('.tsw[data-tp="'+k+'"] .sw-done')).toBeVisible();
  await page.click('.tsw[data-tp="'+k+'"] .sw-done');
  await expect(page.locator('#fxundob')).toBeVisible();
  expect(await learnedOf(page,list)).toEqual(list.map(function(){return 1}));
  await page.click('#fxundob');
  expect(await learnedOf(page,list)).toEqual(before);
  expect(errors).toEqual([]);
});

test('темы: меню «⋯» с клавиатуры даёт те же действия; reduced-motion',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const {errors,k}=await setup(page);
  const list=await listOf(page,k);
  const before=await learnedOf(page,list);
  const more=page.locator('.tsw[data-tp="'+k+'"] [data-tm]');
  await more.focus();await page.keyboard.press('Enter');
  for(const a of ['train','done'])await expect(page.locator('#md [data-ta="'+a+'"]')).toBeVisible();
  await page.click('#md [data-ta="done"]');
  expect(await learnedOf(page,list)).toEqual(list.map(function(){return 1}));
  await page.click('#fxundob');
  expect(await learnedOf(page,list)).toEqual(before);
  expect(errors).toEqual([]);
});

test('темы: тап и Enter по карточке открывают тему',async({page})=>{
  const {errors,k}=await setup(page);
  await page.click('.tsw[data-tp="'+k+'"] .tn');
  await expect(page.locator('#tpb')).toBeVisible();
  await page.click('#tpb');
  const card=page.locator('.tsw[data-tp="'+k+'"] .sw-card');
  await card.focus();await page.keyboard.press('Enter');
  await expect(page.locator('#tpb')).toBeVisible();
  expect(errors).toEqual([]);
});