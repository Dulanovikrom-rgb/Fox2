'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');

test('Резервная копия: экспорт и импорт прогресса',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){
    S.words=123;var p=FoxBackup.pack();S.words=1;
    var bad=FoxBackup.apply('{"x":1}');
    var ok=FoxBackup.apply(p);
    return [bad,ok,S.words];
  });
  expect(r).toEqual([false,true,123]);
});

test('Резервная копия: белый список полей, pro/codes/analytics и __proto__ не импортируются',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){
    S.words=5;S.pro={life:0};S.codes={used:{}};
    var evil='{"app":"foxspeak-progress","v":1,"S":{"words":77,"rate":"fast","pro":{"life":true},"codes":{"used":{"x":1}},"analytics":{"ev":[1]},"learned":{"__proto__":{"polluted":1},"3":1},"hacked":1}}';
    var ok=FoxBackup.apply(evil);
    var none=FoxBackup.apply('{"app":"foxspeak-progress","v":1,"S":{"pro":{"life":true}}}');
    return [ok,none,S.words,S.rate,!!(S.pro&&S.pro.life),S.hacked,({}).polluted,S.learned[3],S.bakImport&&S.bakImport.S.words,JSON.stringify(S.codes)];
  });
  expect(r[0]).toBe(true);
  expect(r[1]).toBe(false);
  expect(r[2]).toBe(77);
  expect(r[3]).toBe(1);
  expect(r[4]).toBe(false);
  expect(r[5]).toBeUndefined();
  expect(r[6]).toBeUndefined();
  expect(r[7]).toBe(1);
  expect(r[8]).toBe(5);
  expect(r[9]).toBe('{"used":{}}');
});
