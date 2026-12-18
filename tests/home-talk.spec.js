'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

test('план без слабых слов не показывает повтор; стрик считается с первого ответа',async({page})=>{
  await openApp(page);await dismissOverlays(page);
  await expect(page.locator('#plan [data-ps="weak"]')).toHaveCount(0);
  const n=await page.evaluate(function(){FoxProgress.good(PHRASES[0]);FoxScreens.render();return [FoxRetention.streak(),FoxRetention.best()]});
  expect(n).toEqual([1,1]);
  await expect(page.locator('.chip.streak b')).toHaveText('1');
});

for(const size of [[402,760],[375,667]]){
  test('главная '+size.join('x')+': реплика лиса не наезжает на текст и стрик',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width:size[0],height:size[1]});
    await openApp(page);await dismissOverlays(page);
    const r=await page.evaluate(function(){
      const b=document.getElementById('fxb');b.innerHTML='<span>She said she was tired and wanted to go home early today.</span>';b.classList.add('on');
      const q=function(s){return document.querySelector(s).getBoundingClientRect()};
      return {sub:q('#hgo').bottom,top:q('#fxb').top,bot:q('#fxb').bottom,right:q('#fxb').right,left:q('#fxb').left,w:innerWidth,chip:q('.hero2').bottom};
    });
    expect(r.top).toBeGreaterThanOrEqual(r.sub-1);
    expect(r.bot).toBeLessThanOrEqual(r.chip+1);
    expect(r.left).toBeGreaterThanOrEqual(0);
    expect(r.right).toBeLessThanOrEqual(r.w);
  });
}

test('разговор: ошибка даёт подсказку и только «Повторить» и «Дальше»',async({page})=>{
  await page.addInitScript(function(){
    window.__say='';
    window.SpeechRecognition=window.webkitSpeechRecognition=function(){const r=this;r.start=function(){r.onstart();r.onresult({results:[[{transcript:window.__say}]]});r.onend()};r.stop=function(){}};
  });
  await openApp(page);await dismissOverlays(page);
  await page.evaluate(function(){FoxTalk.open()});
  await page.click('#tkb [data-sc="meet"]');
  await page.evaluate(function(){window.__say='my name is Alex'});
  await page.click('#tkm');await page.click('#tkn');
  for(const bad of ['Nice to meet you','Where are you from']){
    await page.evaluate(function(s){window.__say=s},bad);
    await page.click('#tkm');
    await expect(page.locator('#tkh')).toContainText('I am from…');
    await expect(page.locator('#tkb button:visible')).toHaveCount(2);
    await page.click('#tkh .redo');
    await expect(page.locator('#tkm')).toBeVisible();
  }
  await page.evaluate(function(){window.__say='I am from Uzbekistan'});
  await page.click('#tkm');
  await expect(page.locator('#tkn')).toBeVisible();
});
