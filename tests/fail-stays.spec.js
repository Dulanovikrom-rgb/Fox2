'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');

/* Ошибка: задание стоит на месте, есть «Повторить» и «Дальше». */
async function stays(page,sel){
  const before=await page.locator(sel).innerText();
  await expect(page.locator('.fail .redo')).toBeVisible();
  await expect(page.locator('.fail .go')).toBeVisible();
  await page.waitForTimeout(2200);
  expect(await page.locator(sel).innerText()).toBe(before);
}

test('спринт: ошибка не меняет карточку, повтор сбрасывает выбор',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){S.amode='w';window.FoxSprint.open()});
  await page.locator('#pk .pill').first().click();
  await page.click('#ck');
  await stays(page,'#bk');
  expect(await page.evaluate(function(){return Object.keys(S.cyc).length})).toBe(1);
  await page.click('.fail .redo');
  await expect(page.locator('#ans')).toHaveText('');
  await expect(page.locator('#pk .pill.sel')).toHaveCount(0);
});

for(const [mode,opt] of [['listen','#lsopts .pill'],['lightning','#lgo .pill']]){
  test(mode+': ошибка не меняет задание',async({page})=>{
    await openApp(page);
    await page.evaluate(function(m){window.FoxTrain.start(m)},mode);
    const n=await page.locator(opt).count();
    for(let k=0;k<n;k++){
      const q=await page.locator('#tnb').innerText();
      await page.locator(opt).nth(k).click();
      if(await page.locator('.fail').count())break;
      if(mode==='listen')await page.click('#lsnext');
      else expect(await page.locator('#tnb').innerText()).not.toBe(q);
      k=-1;
    }
    await stays(page,'#tnb');
    await page.click('.fail .redo');
    await expect(page.locator('.fail')).toHaveCount(0);
  });
}

for(const [sub,pill,check] of [['chunks','#chl .pill','#chck'],['build','#bdl .pill','#bdck']]){
  test(sub+': неверная сборка показывает ответ и две кнопки',async({page})=>{
    await openApp(page);
    await page.evaluate(function(){window.FoxTrain.start('methods')});
    await page.click('[data-sub="'+sub+'"]');
    await page.locator(pill).first().click();
    await page.click(check);
    /* фраза из двух слов может собраться верно одной пилюлей только случайно */
    await stays(page,'#tnb');
    await page.click('.fail .redo');
    await expect(page.locator(pill+'.sel')).toHaveCount(0);
  });
}

test('анаграмма: ошибка, затем «Дальше»',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxTrain.start('anagram')});
  await page.locator('#anl .pill').first().click();
  await page.click('#anck');
  await stays(page,'#tnb');
  await page.click('.fail .go');
  await expect(page.locator('#tns')).toHaveText('2 / 6');
});

test('игра «перевод»: ошибка, повтор того же задания',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxGames.start('trl')});
  const head=await page.locator('#trb h2').innerText();
  for(let k=0;k<3;k++){
    await page.locator('#to .pill').nth(k).click();
    if(await page.locator('.fail').count())break;
    /* верный ответ листает задание через 900 мс: ждём, чтобы таймер не сработал позже */
    await page.waitForTimeout(1100);
    await page.evaluate(function(){window.FoxGames.start('trl')});
  }
  await stays(page,'#trb');
  const cur=await page.locator('#trb h2').innerText();
  await page.click('.fail .redo');
  await expect(page.locator('#trb h2')).toHaveText(cur);
  expect(head.length).toBeGreaterThan(0);
});
