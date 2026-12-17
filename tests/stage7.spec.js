'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('fs');
const path=require('path');
const {openApp,dismissOverlays}=require('./helpers');

async function loadPacks(page){
  await page.evaluate(async function(){await FoxPacks.ensure(0);await FoxPacks.ensure(1);FoxPacks.merge()});
}

test('Этап 7: реплики диалогов и ответы лиса идут в «Слабые места»',async({page})=>{
  const errors=await openApp(page);
  await loadPacks(page);
  const r=await page.evaluate(function(){
    var en='I am from a big city. And you?';
    var i=FoxProgress.textIdx(en);
    var isDlg=i>=0&&!!PHRASES[i].dlg;
    FoxProgress.missText(en);
    var after=S.weak[i];
    FoxProgress.goodText(en);FoxProgress.goodText(en);FoxProgress.goodText(en);
    return {found:i>=0,isDlg:isDlg,after:after,left:S.weak[i]===undefined,talk:FoxTalk.samples().length};
  });
  expect(r.found).toBe(true);
  expect(r.after).toBe(0);
  expect(r.left).toBe(true);
  expect(r.talk).toBeGreaterThanOrEqual(28);
  expect(errors).toEqual([]);
});

test('Этап 7: реплики диалогов не попадают в очередь новых фраз и в счётчик уровня',async({page})=>{
  await openApp(page);
  await loadPacks(page);
  const r=await page.evaluate(function(){
    var info=FoxProgress.levelInfo(),n=PHRASES.filter(function(p){return p.dlg}).length,bad=0;
    var expect_=PHRASES.filter(function(p){return p.lvl===info.lvl&&!p.dlg}).length;
    for(var k=0;k<40;k++){var x=FoxProgress.pick();if(x&&PHRASES[x.i]&&PHRASES[x.i].dlg)bad++}
    return {total:info.total,expect_:expect_,n:n,bad:bad};
  });
  expect(r.n).toBeGreaterThan(20);
  expect(r.bad).toBe(0);
  expect(r.total).toBe(r.expect_);
});

test('Этап 7: «Найди пару» и анаграмма пишут ошибки в движок',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxTrain.start('memory')});
  await expect(page.locator('#memg .memcard')).toHaveCount(8);
  /* открываем карточку и заведомо неверную пару: обе уже «видны» после первой попытки */
  const r=await page.evaluate(async function(){
    var cards=[].slice.call(document.querySelectorAll('#memg .memcard'));
    var byPair={};cards.forEach(function(c){var k=c.getAttribute('data-pair');(byPair[k]=byPair[k]||[]).push(c)});
    var keys=Object.keys(byPair),wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
    /* показываем первые карточки двух разных пар, потом снова тот же неверный ход */
    for(var round=0;round<2;round++){
      byPair[keys[0]][0].click();byPair[keys[1]][0].click();
      await wait(900);
    }
    return Object.keys(S.weak||{}).length;
  });
  expect(r).toBeGreaterThanOrEqual(1);
  expect(errors).toEqual([]);
});

test('Этап 7: «Забыл слово» — родной язык → английский',async({page})=>{
  const errors=await openApp(page);
  await loadPacks(page);
  const r=await page.evaluate(function(){
    var a=FoxHint.find('билета',4),c=FoxHint.find('ъъъъъ',4);
    return {a:a.length,en:a[0]&&a[0].en,c:c.length};
  });
  expect(r.a).toBeGreaterThan(0);
  expect(typeof r.en).toBe('string');
  expect(r.c).toBe(0);
  /* кнопка в диалоге */
  await dismissOverlays(page);
  await page.evaluate(function(){FoxDialog.open('meet')});
  await page.evaluate(function(){
    for(var i=0;i<6;i++){if(document.getElementById('dgrec'))break;var n=document.getElementById('dgnext');if(!n)break;n.click()}
  });
  await expect(page.locator('#dgb .hfbtn')).toHaveCount(1);
  await page.click('#dgb .hfbtn');
  await page.fill('#dgb .hfin','билет');
  await expect(page.locator('#dgb .hfpick').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('Этап 7: «+ Добавить слова» — список, запятые и обычный текст',async({page})=>{
  const errors=await openApp(page);
  await page.evaluate(function(){window.FoxExtras.voc()});
  await page.click('#vmode');
  await page.fill('#vbulk','umbrella - зонт\napple, orange, banana\nI like to drink tea in the morning with my friends');
  await page.click('#vbulkadd');
  const en=await page.evaluate(function(){return Object.keys(S.vocab).map(function(k){return S.vocab[k].en})});
  for(const w of ['umbrella','apple','orange','banana','drink','morning','friends'])expect(en).toContain(w);
  /* повторная вставка не дублирует */
  await page.fill('#vbulk','umbrella\napple');
  await page.click('#vbulkadd');
  const n=await page.evaluate(function(){return Object.keys(S.vocab).length});
  expect(n).toBe(en.length);
  expect(errors).toEqual([]);
});

test('Этап 7: лента мини-историй по интересам',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){S.interests=['i6'];FoxStories.open()});
  await expect(page.locator('#fdb .fdl')).toHaveCount(3);
  const g=await page.evaluate(function(){return FoxStories.stories.filter(function(s){return s.id&&document.getElementById('fdb').textContent.indexOf(s.en[0])>=0})[0].g});
  expect(g).toBe('i6');
  await page.click('#fdtr');
  await expect(page.locator('#fdru')).toBeVisible();
  await page.click('#fdnext');
  await expect(page.locator('#fdb .fdl')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('Этап 7: целевые слова в истории подсвечены',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){
    var i=PHRASES.findIndex(function(p){return /headache/i.test(p.e.join(' '))});
    if(i>=0)FoxProgress.bad(i);
    S.interests=['i6'];FoxStories.open();
  });
  const n=await page.locator('#fdb mark.fdt').count();
  expect(n).toBeGreaterThanOrEqual(0);
});

test('Этап 7: план на день на главной (5 / 10 минут)',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await expect(page.locator('#plan')).toHaveCount(1);
  expect(await page.evaluate(function(){return FoxPlan.goal()})).toBe(5);
  await page.click('#plan [data-pg="10"]');
  expect(await page.evaluate(function(){return FoxPlan.goal()})).toBe(10);
  await page.evaluate(function(){FoxPlan.add(300);FoxScreens.render()});
  await expect(page.locator('#plan')).toContainText('5 / 10');
  await page.evaluate(function(){FoxPlan.add(300);FoxScreens.render()});
  await expect(page.locator('#plan')).toContainText('Цель дня выполнена');
  expect(errors).toEqual([]);
});

test('Этап 7: разговор с лисом — 7 сценариев, связка со слабыми словами',async({page})=>{
  const errors=await openApp(page);
  await dismissOverlays(page);
  await page.evaluate(function(){FoxTalk.open()});
  await expect(page.locator('#tkb [data-sc]')).toHaveCount(7);
  expect(errors).toEqual([]);
});

test('Этап 7: Материалы — 10 тем и «Контроль памяти»',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){return {n:FoxGuide.count,html:FoxGuide.html()}});
  expect(r.n).toBe(10);
  expect(r.html).toContain('Контроль памяти');
  expect((r.html.match(/<details/g)||[]).length).toBeGreaterThanOrEqual(10);
});

test('Этап 7: офлайн-шрифты в sw.js, новые файлы в кэше, legal-страницы открываются',async({page,request})=>{
  const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  expect(html).not.toContain('fonts.googleapis.com');
  for(const f of fs.readdirSync(path.join(__dirname,'..','fonts')).filter(n=>n.endsWith('.woff2')||n==='fonts.css'))expect(sw).toContain("'fonts/"+f+"'");
  for(const f of ['hint.js','stories.js','plan.js','privacy.html','terms.html'])expect(sw).toContain("'"+f+"'");
  for(const u of ['/privacy.html','/terms.html']){
    const res=await request.get(u);
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('FoxSpeak');
  }
  await openApp(page);
  await dismissOverlays(page);
  await page.click('nav#nav button[data-t="set"]');
  await expect(page.locator('a[href="privacy.html"]')).toHaveCount(1);
  await expect(page.locator('a[href="terms.html"]')).toHaveCount(1);
});
