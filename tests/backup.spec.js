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
