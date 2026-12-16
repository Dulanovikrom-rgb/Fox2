'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('Мои слова: группы, действия, список',async({page})=>{
  const errors=await openApp(page);
  await page.evaluate(function(){FoxProgress.bad(0);FoxProgress.ok(1,'new');window.FoxExtras.voc()});
  await expect(page.locator('#vsh [data-vk="p0"]')).toHaveCount(1);
  await page.click('#vsh [data-vk="p0"]');
  await page.click('[data-va="base"]');
  const st=await page.evaluate(function(){return {base:S.base[0],weak:S.weak[0],cyc:S.cyc[0],due:FoxProgress.dueWords()}});
  expect(st).toEqual({base:1,due:0});
  await page.click('[data-vt="base"]');
  await page.click('#vsh [data-vk="p0"]');
  await page.click('[data-va="del"]');
  await expect(page.locator('#vsh [data-vk="p0"]')).toHaveCount(0);
  await page.click('#vmode');
  await page.fill('#vbulk','umbrella - зонт\nred apple = яблоко\n123');
  await page.click('#vbulkadd');
  await expect(page.locator('#vsh')).toContainText('red apple');
  await page.click('#vdir');
  await expect(page.locator('#vdir')).toContainText('RU → EN');
  expect(errors).toEqual([]);
});
test('склонения, конфетти не перехватывает нажатия, шапка «Слабые места»',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){
    FoxAudio.confetti();
    const pe=getComputedStyle(document.getElementById('cfbox')).pointerEvents;
    FoxAudio.clearConfetti();
    const gone=!document.getElementById('cfbox');
    FoxProgress.bad(0);FoxSprint.open('weak');
    return {a:ruN('2 слов'),b:ruN('1 дней подряд'),c:ruN('11 слов'),pe:pe,gone:gone,
      hud:document.getElementById('hud').textContent,lv:document.getElementById('lvbadge').textContent};
  });
  expect(r).toEqual({a:'2 слова',b:'1 день подряд',c:'11 слов',pe:'none',gone:true,hud:'Слабые места',lv:''});
});
