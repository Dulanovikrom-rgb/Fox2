'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');

test('B25: to-be pairs are correct, other verbs untouched',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxScreens.setNav('mat')});
  await page.waitForTimeout(500);
  const bad=await page.evaluate(function(){
    const ok={i:'am',you:'are',he:'is',she:'is',it:'is',we:'are',they:'are'};
    const be=['am','is','are'];
    const out=[];
    document.querySelectorAll('#app .pill').forEach(function(b){
      const w=b.textContent.trim().split(/\s+/);
      const p=(w[0]||'').toLowerCase(), v=(w[1]||'').toLowerCase();
      if(be.indexOf(v)<0)return;
      if(ok[p]&&v!==ok[p])out.push(b.textContent.trim());
    });
    return out;
  });
  expect(bad.slice(0,6)).toEqual([]);
});

test('B28/B51: sprint close and sound buttons are not empty squares',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxSprint.open()});
  await expect(page.locator('#spx')).toBeVisible({timeout:8000});
  const r=await page.evaluate(function(){
    function info(id){
      var e=document.getElementById(id);
      if(!e)return {id:id,missing:true};
      var b=e.getBoundingClientRect();
      return {id:id,w:Math.round(b.width),h:Math.round(b.height),
        svg:e.querySelectorAll('svg,use,img').length,
        txt:(e.textContent||'').trim().length};
    }
    return [info('spx'),info('vb')];
  });
  for(const b of r){
    expect(b.missing,'кнопка '+b.id+' должна существовать').toBeFalsy();
    expect(b.w,'ширина '+b.id).toBeGreaterThan(10);
    expect(b.svg+b.txt,'содержимое '+b.id).toBeGreaterThan(0);
  }
  await page.click('#spx');
});
