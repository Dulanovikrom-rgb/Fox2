const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'allow'});
/* Авиарежим: приложение и локальные шрифты берутся из кэша, наружу запросов за шрифтами нет. */
test('шрифты: системный стек, локальные файлы работают без сети',async({page,context})=>{
  const ext=[];
  page.on('request',r=>{if(/fonts\.(googleapis|gstatic)/.test(r.url()))ext.push(r.url())});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  const r=await page.evaluate(async()=>{
    const a=await document.fonts.load("700 16px 'Plus Jakarta Sans'",'Fox');
    const b=await document.fonts.load("700 21px Caveat",'Fox Лис');
    return {body:getComputedStyle(document.body).fontFamily,jak:a.map(f=>f.status),cav:b.map(f=>f.status),phrases:PHRASES.length};
  });
  expect(r.body.startsWith('-apple-system')).toBe(true);
  expect(r.jak.length).toBeGreaterThan(0);
  expect(r.cav.length).toBeGreaterThan(0);
  expect([...r.jak,...r.cav].every(s=>s==='loaded')).toBe(true);
  expect(r.phrases).toBeGreaterThan(500);
  expect(ext).toEqual([]);
});
