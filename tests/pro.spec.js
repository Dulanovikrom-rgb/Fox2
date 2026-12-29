'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('fs');
const {openApp}=require('./helpers');

test('Pro: в репозитории нет открытого списка кодов',async()=>{
  const data=fs.readFileSync('promo-data.js','utf8');
  expect(data).toContain('PROMO_TABLE');
  expect(data).not.toMatch(/"(code|offer|d|lim)"\s*:/);
  expect(fs.existsSync('docs/PROMO.md')).toBe(false);
});

test('Pro: проверка кода по хэшу, один раз на устройство, остаток уменьшается',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(async function(){
    window.PROMO_TEST=[await FoxPro.make('zz-test',{d:2,lim:3,ad:1}),await FoxPro.make('zz-offer',{offer:'тест',lim:1})];
    var a=await FoxPro.apply('zz-test'),b=await FoxPro.apply('ZZ-TEST'),c=await FoxPro.apply('nope');
    var o1=await FoxPro.apply('zz-offer');
    S.codes.used={};var o2=await FoxPro.apply('zz-offer');
    return [a.ok,a.msg,b.ok,b.msg,c.ok,c.msg,o1.ok,o2.msg,FoxPro.isPro()];
  });
  expect(r[0]).toBe(1);
  expect(r[1]).toContain('осталось мест: 2');
  expect(r[2]).toBe(0);
  expect(r[3]).toContain('уже применён');
  expect(r[4]).toBe(0);
  expect(r[5]).toBe('Такого кода нет');
  expect(r[6]).toBe(1);
  expect(r[7]).toBe('Код закончился');
  expect(r[8]).toBe(true);
});

test('Pro: код «для вернувшихся» (back) работает по локальному календарю',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(async function(){
    window.PROMO_TEST=[await FoxPro.make('zz-back',{who:'back',d:1})];
    function ago(n){var d=new Date();d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
    S.active={};S.days={};S.active[ago(3)]=1;
    var a=await FoxPro.apply('zz-back');
    S.active={};S.days={};S.active[ago(10)]=1;S.codes.used={};
    var b=await FoxPro.apply('zz-back');
    return [a.ok,b.ok,FoxPro.isPro()];
  });
  expect(r[0]).toBe(0);
  expect(r[1]).toBe(1);
  expect(r[2]).toBe(true);
});

test('Pro: сырой промокод не хранится в S.codes',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(async function(){
    window.PROMO_TEST=[await FoxPro.make('zz-secret',{d:1})];
    await FoxPro.apply('zz-secret');
    return JSON.stringify(S.codes);
  });
  expect(r.toUpperCase()).not.toContain('ZZ-SECRET');
});

test('F02: открытие спринта и диалога считается узкими наблюдателями',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(async function(){
    function wait(ms){return new Promise(function(res){setTimeout(res,ms)})}
    var before=(S.pro&&S.pro.day&&S.pro.day.sprint)||0;
    document.getElementById('sp').classList.add('on');await wait(100);
    var d=document.createElement('div');d.id='dg';document.body.appendChild(d);d.classList.add('on');await wait(100);
    return [S.pro.day.sprint-before,S.pro.day.dialog];
  });
  expect(r).toEqual([1,1]);
});

test('F03: window.fetch не подменяется, перевод слова считается из doAutoTr',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){return String(window.fetch).indexOf('[native code]')>=0});
  expect(r).toBe(true);
});

test('платное скрыто: экранов Pro нет, лимитов нет, всё открыто',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){
    var weak=[];for(var i=0;i<12;i++){FoxProgress.bad(i);weak.push(i)}
    var capped=FoxPro.weakCap(weak).length;
    for(var k=0;k<25;k++)FoxPro.hit('sprint');
    FoxScreens.setNav('home');
    var homeProc=!!document.getElementById('proc');
    FoxScreens.setNav('set');
    var setProc=!!document.getElementById('proc');
    return {ui:FoxPro.uiOn(),chip:FoxPro.card('chip'),row:FoxPro.card('row'),homeCard:FoxPro.card('home'),
      capped:capped,banner:!!document.getElementById('probn'),survey:!!document.getElementById('prosv'),
      homeProc:homeProc,setProc:setProc};
  });
  expect(r.ui).toBe(false);
  expect(r.chip).toBe('');
  expect(r.row).toBe('');
  expect(r.homeCard).toBe('');
  expect(r.capped).toBe(12);
  expect(r.banner).toBe(false);
  expect(r.survey).toBe(false);
  expect(r.homeProc).toBe(false);
  expect(r.setProc).toBe(false);
});

test('платное скрыто: в публичном pro.js нет цен',async()=>{
  const src=fs.readFileSync('pro.js','utf8');
  expect(src).not.toContain('₽');
  expect(src).toContain('PAID=false');
});
