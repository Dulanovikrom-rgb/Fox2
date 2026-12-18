'use strict';
const {test,expect}=require('@playwright/test');
const {openApp,dismissOverlays}=require('./helpers');

/* Отвечает верно на текущее задание Ментора (по данным базы). */
async function answer(page){
  return page.evaluate(function(){
    function norm(s){return String(s).toLowerCase().replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim()}
    var box=document.getElementById('mtb');
    var words=box.querySelectorAll('#mtwords [data-k]');
    if(words.length){
      var txt=document.querySelector('#mtb .note').textContent,p=PHRASES.find(function(x){return P(x)===txt});
      p.e.forEach(function(w){
        var b=[].find.call(box.querySelectorAll('#mtwords [data-k]:not([disabled])'),function(x){return x.textContent===w});
        b.click();
      });
      return 'build';
    }
    var opts=box.querySelectorAll('[data-o]');
    if(!opts.length)return null;
    var q=box.querySelector('.mt-q').textContent;
    if(q.indexOf('_____')>=0){
      var cand=[].find.call(opts,function(o){
        var s=norm(q.replace('_____',o.getAttribute('data-o')));
        return PHRASES.some(function(p){return norm(p.e.join(' '))===s});
      });
      cand.click();return 'gap';
    }
    var p2=PHRASES.find(function(x){return P(x)===q});
    [].find.call(opts,function(o){return o.getAttribute('data-o')===p2.e.join(' ')}).click();
    return 'tr';
  });
}

test('ментор: меню, подпись, режимы открываются без ошибок',async({page})=>{
  const errors=await openApp(page);await dismissOverlays(page);
  await page.evaluate(function(){FoxMentor.open()});
  await expect(page.locator('#mt.on')).toBeVisible();
  await expect(page.locator('#mt .mt-label')).toHaveText('Локальный ментор: работает офлайн, без внешних сервисов');
  for(const m of ['grammar','prep']){
    await page.click('[data-mode="'+m+'"]');
    await page.locator('[data-tp]').first().click();
    await page.click('#mtgo');
    await expect(page.locator('#mtb .mt-q').first()).toBeVisible();
    await page.evaluate(function(){FoxMentor.close();FoxMentor.open()});
  }
  await page.click('[data-mode="talk"]');
  await page.locator('[data-dlg]').first().click();
  await expect(page.locator('#mtin')).toBeVisible();
  const sw=await page.evaluate(function(){return document.documentElement.scrollWidth<=innerWidth});
  expect(sw).toBe(true);
  expect(errors).toEqual([]);
});

test('ментор: слабая фраза уходит после 3 верных подряд, ошибка сбрасывает',async({page})=>{
  const errors=await openApp(page);await dismissOverlays(page);
  const i=await page.evaluate(function(){var k=5;S.weak[k]=0;S.cyc[k]=0;FoxMentor.open('weak');return k});
  /* правило показывается перед упражнениями */
  await expect(page.locator('#mtgo')).toBeVisible();
  await page.click('#mtgo');
  await answer(page);await page.click('#mtb .btn.big');
  await answer(page);await page.click('#mtb .btn.big');
  expect(await page.evaluate(function(k){return S.weak[k]},i)).toBe(2);
  /* второй заход: ещё один верный ответ — фраза убрана из слабых */
  await page.click('#mtagain');
  await page.click('#mtgo');
  await answer(page);
  expect(await page.evaluate(function(k){return S.weak[k]==null},i)).toBe(true);
  expect(errors).toEqual([]);
});

test('ментор: «Забыл слово» находит английский, иначе — «повторим позже»',async({page})=>{
  const errors=await openApp(page);await dismissOverlays(page);
  await page.evaluate(function(){FoxMentor.open('forgot')});
  await page.fill('#mtin','билет');await page.click('#mtfind');
  await expect(page.locator('#mtres [data-say]').first()).toContainText(/ticket/i);
  await page.fill('#mtin','абракадабраqq');await page.click('#mtfind');
  await expect(page.locator('#mtres')).toContainText('повторим позже');
  expect(await page.evaluate(function(){return S.mentorLater.length})).toBe(1);
  expect(errors).toEqual([]);
});

test('ментор: вход с главной и из «Тренажёров»',async({page})=>{
  await openApp(page);await dismissOverlays(page);
  await page.click('#mentoropen');
  await expect(page.locator('#mt.on')).toBeVisible();
  await page.click('#mtx');
  await page.click('nav#nav button[data-t="trn"]');
  await page.click('#mentoropen2');
  await expect(page.locator('#mt.on')).toBeVisible();
});
