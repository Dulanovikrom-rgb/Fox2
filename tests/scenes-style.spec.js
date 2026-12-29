'use strict';
const {test,expect}=require('@playwright/test');
const {execFileSync}=require('child_process');
const {openApp}=require('./helpers');

test('сцены: скрипт единого стиля пока не проходит — стиль не подтверждён',()=>{
  let code=0;
  try{execFileSync(process.execPath,['build/check_scenes.js'],{stdio:'pipe'});}catch(e){code=e.status;}
  expect(code).toBe(1);
});

test('сцены: SHOW_PICS выключен, unified=false — показ скрыт до единого стиля',async({page})=>{
  await openApp(page);
  const r=await page.evaluate(function(){return {unified:window.FoxScenes.unified(),style:window.FoxScenes.SET_STYLE};});
  expect(r.unified).toBe(false);
  expect(r.style).toBe('');
});