'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

test('Профиль: пустые рекорды — «пока нет», стрик берётся из дней',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){
    var d=new Date();S.days={};S.days[today()]=5;d.setDate(d.getDate()-1);
    S.days[d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')]=5;
    S.words=57;FoxScreens.setNav('prof');
  });
  await expect(page.locator('#rec-speech')).toContainText('пока нет');
  await expect(page.locator('#rec-build')).toContainText('пока нет');
  expect(await page.evaluate(function(){return [FoxRecord.best('streak'),!!S.ach.ten,!!S.ach.hundred]})).toEqual([2,true,false]);
  expect(errors).toEqual([]);
});

test('Профиль: заход короче 30 секунд не считается, речь и сборка раздельно',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){
    var real=Date.now,now=real();Date.now=function(){return now};
    var s=FoxRecord.session();s.add('speech',40,30000);s.add('build',10,30000);
    now+=29000;s.commit();
    var short_=[FoxRecord.best('speech'),FoxRecord.best('build')];
    now+=2000;s.commit();Date.now=real;
    return {short_:short_,long_:[FoxRecord.best('speech'),FoxRecord.best('build')]};
  });
  expect(r.short_).toEqual([0,0]);
  expect(r.long_).toEqual([80,20]);
});

test('Настройки: время напоминания сохраняется после перезагрузки',async({page})=>{
  await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxScreens.setNav('set')});
  await page.click('#icsb');
  await page.fill('#icst','08:30');
  await page.click('#shx2');
  await expect(page.locator('#icsb')).toContainText('08:30');
  await page.reload();
  await expect.poll(function(){return page.evaluate(function(){return S.remindAt})}).toBe('08:30');
});

test('Словарь: одно слово не повторяется',async({page})=>{
  await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxExtras.voc()});
  for(const w of ['bus','Bus']){await page.fill('#vi1',w);await page.click('#vadd')}
  await expect(page.locator('#vsh td[data-vk] b',{hasText:/^bus$/i})).toHaveCount(1);
});
