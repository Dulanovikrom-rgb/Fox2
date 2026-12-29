'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

test('учитель: недельный отчёт в профиле — дни, шаги, ошибки, лучший день',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.click('#teacheropen');
  await page.click('#md [data-tl="A1"]');
  await page.click('#tsave');
  await expect(page.locator('#tc.on')).toHaveCount(1);
  const info=await page.evaluate(function(){
    var t=today(),day=S.teacher.week.days.filter(function(x){return x.d===t})[0];
    day.rest=0;day.steps=[{k:'sprint'},{k:'mic'}];
    S.teacher.done={};S.teacher.done[t]=[0,1];
    S.hist=[1,0,1,1];save();
    document.getElementById('tc').classList.remove('on');
    FoxScreens.setNav('prof');
    return {date:new Date().getDate(),err:Math.round(FoxTeacher.mode()==='rep'?0:25)};
  });
  await expect(page.locator('#tweekrep')).toHaveCount(1);
  await expect(page.locator('#tweekrep .stat')).toHaveCount(4);
  const rep=await page.evaluate(function(){return document.getElementById('tweekrep').textContent});
  expect(rep).toContain('Шаги за неделю');
  expect(rep).toContain('Лучший день');
  expect(rep).toContain('25%');
  expect(rep).toContain(String(info.date));
  expect(errors).toEqual([]);
});