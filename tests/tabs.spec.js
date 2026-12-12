'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('B50/B63/B91: tabs reachable and sound button never overlaps',async({page})=>{
  await openApp(page);
  await page.evaluate(function(){window.FoxScreens.setNav('mat')});
  await page.waitForTimeout(500);
  const r=await page.evaluate(function(){
    var box=document.querySelector('#app .tabs'),snd=document.getElementById('fxsnd');
    if(!box)return{err:'no tabs'};
    var b=box.getBoundingClientRect(),s=snd?snd.getBoundingClientRect():null;
    var overlap=false;
    if(s)overlap=!(b.right<=s.left||b.left>=s.right||b.bottom<=s.top||b.top>=s.bottom);
    var bad=0,n=0;
    box.querySelectorAll('button').forEach(function(el){
      n++;el.scrollIntoView({inline:'center',block:'nearest'});
      var q=el.getBoundingClientRect();
      if(q.right>b.right+2||q.left<b.left-2)bad++;
    });
    return {overlap:overlap,bad:bad,n:n};
  });
  expect(r.err||'').toBe('');
  expect(r.n).toBeGreaterThan(2);
  expect(r.overlap,'кнопка звука не должна перекрывать вкладки').toBe(false);
  expect(r.bad,'все вкладки достижимы прокруткой').toBe(0);
});
test('B91: sprint button sits fully above the nav',async({page})=>{
  await openApp(page);
  await page.waitForTimeout(600);
  const r=await page.evaluate(function(){
    var go=document.getElementById('hgo'),nv=document.querySelector('nav');
    if(!go||!nv)return{err:'missing'};
    var g=go.getBoundingClientRect(),n=nv.getBoundingClientRect();
    return {gap:Math.round(n.top-g.bottom),h:Math.round(g.height)};
  });
  expect(r.err||'').toBe('');
  expect(r.h).toBeGreaterThan(30);
  expect(r.gap,'зазор между Sprint и меню').toBeGreaterThanOrEqual(4);
});
