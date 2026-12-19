'use strict';
const {test,expect}=require('@playwright/test');
const {openApp}=require('./helpers');
test('контент: уникальные id и тексты; у каждого интереса есть фразы на каждом уровне',async({page})=>{
  await openApp(page);
  await expect.poll(function(){return page.evaluate(function(){return PHRASES.some(function(p){return p.id>=6000&&!p.dlg})})},{timeout:20000}).toBe(true);
  const r=await page.evaluate(function(){
    const ids={},txt={},dup=[];
    PHRASES.forEach(function(p){const t=p.e.join(' ').toLowerCase().replace(/[^a-z0-9]/g,'');if(ids[p.id]||txt[t])dup.push(p.id);ids[p.id]=txt[t]=1});
    const empty=[];
    ['i1','i2','i3','i4','i5','i6','i7','i8'].forEach(function(k){
      S.interests=[k];
      LVL.forEach(function(l){S.curLvl=l;S.sr={};S.learned={};
        const set={};FoxProgress.IMAP[k].forEach(function(x){set[x]=1});
        if(!PHRASES.some(function(p){return !p.dlg&&p.lvl===l&&set[p.topic]}))empty.push(k+'/'+l)});
    });
    const cells={};
    PHRASES.forEach(function(p){if(!p.dlg)cells[p.topic+'/'+p.lvl]=(cells[p.topic+'/'+p.lvl]||0)+1});
    return {dup:dup,empty:empty,small:Object.keys(cells).filter(function(k){return cells[k]<5})};
  });
  expect(r.dup).toEqual([]);
  expect(r.empty).toEqual([]);
  expect(r.small).toEqual([]);
});

test('B95: у каждой фразы есть перевод на все 8 языков',async({page})=>{
  await openApp(page);
  await expect.poll(function(){return page.evaluate(function(){return PHRASES.some(function(p){return p.id>=6000&&!p.dlg})})},{timeout:20000}).toBe(true);
  const gaps=await page.evaluate(function(){
    const need=['ru','tt','uz','tg','kk','ky','tr','tk'],g=[];
    PHRASES.forEach(function(p){need.forEach(function(k){if(!p[k]||!String(p[k]).trim())g.push(p.id+':'+k)})});
    return g;
  });
  expect(gaps.slice(0,10)).toEqual([]);
});
