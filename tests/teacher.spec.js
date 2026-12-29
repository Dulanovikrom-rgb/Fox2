'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('fs');
const {openApp,dismissOverlays}=require('./helpers');

async function setup(page){
  const errors=await openApp(page);
  await dismissOverlays(page);
  return errors;
}
/* Программа через интерфейс: уровень A1, темп 10, дни по умолчанию (Пн–Пт). */
async function program(page){
  await page.click('#teacheropen');
  await expect(page.locator('#md.on')).toHaveCount(1);
  await page.click('#md [data-tl="A1"]');
  await page.click('#md [data-tp="10"]');
  await page.click('#tsave');
  await expect(page.locator('#tc.on')).toHaveCount(1);
}

test('учитель: программа сохраняется, неделя из конкретных шагов, дни/время уходят в напоминания',async({page})=>{
  const errors=await setup(page);
  await program(page);
  const r=await page.evaluate(function(){
    var c=S.teacher;
    return {on:c.on,lvl:c.lvl,pace:c.pace,remindAt:S.remindAt,remindDays:S.remindDays,
      week:c.week.days.length,
      study:c.week.days.filter(function(x){return !x.rest}).map(function(x){return x.steps.length}),
      rest:c.week.days.filter(function(x){return x.rest}).length,
      kinds:c.week.days.reduce(function(a,x){return a.concat(x.steps.map(function(s){return s.k}))},[])};
  });
  expect(r.on).toBe(1);
  expect(r.lvl).toBe('A1');
  expect(r.remindAt).toBe('19:00');
  expect(r.remindDays).toEqual([1,2,3,4,5]);
  expect(r.week).toBe(7);
  expect(r.rest).toBe(2);
  r.study.forEach(function(n){expect(n).toBeGreaterThanOrEqual(3);expect(n).toBeLessThanOrEqual(5)});
  const known=['sprint','weak','topic','mic','train','dialog','talk','mat','mentor','stories'];
  r.kinds.forEach(function(k){expect(known).toContain(k)});
  expect(errors).toEqual([]);
});

test('учитель: шаг запускает конкретное действие и засчитывается после практики',async({page})=>{
  const errors=await setup(page);
  await program(page);
  /* детерминированный шаг на сегодня: спринт; перерисовка через выбор дня (без автоадаптации) */
  const t0=await page.evaluate(function(){
    var t=today(),day=S.teacher.week.days.filter(function(x){return x.d===t})[0];
    day.rest=0;day.steps=[{k:'sprint'}];S.teacher.done={};S.teacher.cur=null;save();
    return t;
  });
  await page.click('#tcb [data-td="'+t0+'"]');
  await page.click('#tcb [data-ti="0"]');
  await expect(page.locator('#sp.on')).toHaveCount(1);
  await page.click('#spx');
  await page.evaluate(function(){S.secs=(S.secs||0)+60;FoxTeacher.tick()});
  const done=await page.evaluate(function(){var t=today();return {done:(S.teacher.done[t]||[]).slice(),total:S.teacher.totalDone}});
  expect(done.done).toEqual([0]);
  expect(done.total).toBe(1);
  expect(errors).toEqual([]);
});

test('учитель: автокоррекция — ошибки дают повторы, успехи — новые темы',async({page})=>{
  const errors=await setup(page);
  await program(page);
  const rep=await page.evaluate(function(){
    S.hist=[0,0,0,0,0,1];FoxProgress.bad(0);FoxProgress.bad(1);FoxProgress.bad(2);
    var m=FoxTeacher.mode();FoxTeacher.ensureWeek();
    S.teacher.week=null;FoxTeacher.genWeek();
    var n=0;S.teacher.week.days.forEach(function(x){x.steps.forEach(function(s){if(s.k==='weak')n++})});
    return {m:m,weak:n};
  });
  expect(rep.m).toBe('rep');
  const nw=await page.evaluate(function(){
    S.hist=[1,1,1,1,1,1];S.weak={};S.cyc={};
    var m=FoxTeacher.mode();
    S.teacher.week=null;FoxTeacher.genWeek();
    var n=0,t=0;S.teacher.week.days.forEach(function(x){x.steps.forEach(function(s){if(s.k==='weak')n++;if(s.k==='topic'||s.k==='sprint')t++})});
    return {m:m,weak:n,neww:t};
  });
  expect(nw.m).toBe('new');
  expect(rep.weak).toBeGreaterThan(nw.weak);
  expect(nw.neww).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('учитель: дедлайн — «осталось N дней», просрочка — мягкое сообщение',async({page})=>{
  const errors=await setup(page);
  await program(page);
  const r=await page.evaluate(function(){
    function plus(n){var d=new Date(Date.now()+n*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
    function set(dl){S.teacher.deadline=dl;save();return FoxTeacher.reminderText()}
    var a=set(plus(3)),b=set(plus(1)),c=set(plus(-2));
    return {a:a,b:b,c:c,left:FoxTeacher.daysLeft()};
  });
  expect(r.a).toContain('осталось 3 дней');
  expect(r.b).toContain('остался 1 день');
  expect(r.c).toContain('ничего страшного');
  expect(r.left).toBe(-2);
  expect(errors).toEqual([]);
});

test('учитель: напоминание через notify.js показывает дедлайн и ведёт в «Учитель»',async({page})=>{
  const errors=await setup(page);
  await program(page);
  await page.evaluate(function(){
    var d=new Date(Date.now()+3*864e5);
    S.teacher.deadline=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    S.remindAt='00:00';S.remindDays=[];S.today=0;S.ntfDay='';S.ntfSnooze=0;save();
    document.getElementById('tc').classList.remove('on');
    FoxNotify.check();
  });
  await expect(page.locator('#ntf.on')).toHaveCount(1);
  await expect(page.locator('#ntfb')).toContainText('осталось 3 дней');
  await page.click('#ntfgo');
  await expect(page.locator('#tc.on')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('учитель: просроченные шаги прошлых дней считаются, сброс очищает программу',async({page})=>{
  const errors=await setup(page);
  await program(page);
  const od=await page.evaluate(function(){
    var y=new Date(Date.now()-864e5);
    var ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
    S.teacher.week.days[0]={d:ys,rest:0,steps:[{k:'sprint'},{k:'mic'}]};
    S.teacher.done={};save();
    return FoxTeacher.overdueNow();
  });
  expect(od).toBeGreaterThanOrEqual(2);
  await page.evaluate(function(){FoxTeacher.open()});
  await page.click('#treset');
  expect(await page.evaluate(function(){return S.teacher})).toBeNull();
  expect(errors).toEqual([]);
});

test('учитель: модуль в бандле (офлайн-ядро)',async()=>{
  const app=fs.readFileSync('dist/app.min.js','utf8');
  expect(app).toContain('FoxTeacher');
});

test('учитель: «Сегодня» — прогресс-бар, «Продолжить», фидбек и переход к следующему',async({page})=>{
  const errors=await setup(page);
  await program(page);
  const t0=await page.evaluate(function(){
    var t=today(),day=S.teacher.week.days.filter(function(x){return x.d===t})[0];
    day.rest=0;day.steps=[{k:'sprint'},{k:'mat',a:'k3'}];S.teacher.done={};S.teacher.cur=null;S.teacher.fb=null;save();
    return t;
  });
  await page.click('#tcb [data-td="'+t0+'"]');
  await expect(page.locator('#tcb .tdayprog .bar')).toHaveCount(1);
  await expect(page.locator('#tcont')).toBeVisible();
  await expect(page.locator('#tcb .tsteps .plst.next')).toHaveCount(1);
  /* «Продолжить» запускает первый шаг (спринт) */
  await page.click('#tcont');
  await expect(page.locator('#sp.on')).toHaveCount(1);
  await page.click('#spx');
  /* шаг засчитан → фидбек и прогресс, «Продолжить» ведёт к следующему (материалы) */
  await page.evaluate(function(){S.secs=(S.secs||0)+60;FoxTeacher.tick();FoxTeacher.open()});
  await expect(page.locator('#tcb .tfb')).toHaveCount(1);
  expect(await page.evaluate(function(){return document.querySelector('#tcb .tdayprog .bar').getAttribute('aria-valuenow')})).toBe('1');
  await page.click('#tcont');
  await expect.poll(function(){return page.evaluate(function(){var b=document.querySelector('#nav button.on');return b?b.getAttribute('data-t'):''})}).toBe('mat');
  expect(errors).toEqual([]);
});
