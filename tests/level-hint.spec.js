'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('B67: lower-level phrases stay reachable when level is higher',async({page})=>{
  await openApp(page);
  await expect.poll(function(){return page.evaluate(function(){return window.PHRASES.length})},{timeout:20000}).toBeGreaterThanOrEqual(1000);
  const r=await page.evaluate(function(){
    const bak={sr:S.sr,ln:S.learned,cy:S.cyc,cl:S.curLvl};
    S.sr={};S.learned={};S.cyc={};
    const keep=[];
    for(let i=0;i<window.PHRASES.length;i++){
      if(window.PHRASES[i].lvl==='Pre-A1'&&keep.length<3){keep.push(i);continue}
      S.sr[i]={s:2,e:2.5,d:Date.now()+1e9,iv:1e9};
      S.learned[i]=1;
    }
    S.curLvl='B2';
    const got=window.FoxProgress.pick(-1,false);
    const res={keep:keep,got:got?got.i:null,lvl:got?window.PHRASES[got.i].lvl:null,kind:got?got.k:null};
    S.sr=bak.sr;S.learned=bak.ln;S.cyc=bak.cy;S.curLvl=bak.cl;
    return res;
  });
  console.log('B67',JSON.stringify(r));
  expect(r.keep.length).toBe(3);
  expect(r.got,'фраза должна найтись').not.toBeNull();
  expect(r.keep).toContain(r.got);
  expect(r.lvl).toBe('Pre-A1');
  expect(r.kind).toBe('new');
});
