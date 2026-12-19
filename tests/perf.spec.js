'use strict';
/* F01: замер загрузки в эмуляции iPhone (Chromium, мобильный профиль, CPU x4).
   Два сценария: «сеть без задержек» и «4G» (RTT 150 мс, 1,6 Мбит/с). Холодный кэш на каждый прогон.
   Тест ничего не сравнивает с эталоном: печатает строки PERF для журнала и docs/AUDIT.md. */
const { test, expect, devices } = require('@playwright/test');

const BASE = 'http://127.0.0.1:4173';
const RUNS = 5;
const phone = Object.assign({}, devices['iPhone 13']);
delete phone.defaultBrowserType;

function median(a) {
  const s = a.slice().sort(function (x, y) { return x - y; });
  return s[Math.floor(s.length / 2)];
}

async function once(browser, net4g) {
  const ctx = await browser.newContext(Object.assign({}, phone, { serviceWorkers: 'block' }));
  const page = await ctx.newPage();
  let requests = 0;
  let bytes = 0;
  page.on('request', function (r) { if (r.url().indexOf(BASE) === 0) requests++; });
  page.on('response', async function (r) {
    if (r.url().indexOf(BASE) !== 0) return;
    try { const b = await r.body(); bytes += b.length; } catch (e) { /* ignore */ }
  });
  await ctx.route('**/*', function (route) {
    if (route.request().url().indexOf(BASE) === 0) return route.continue();
    return route.abort();
  });
  await page.addInitScript(function () {
    window.__t = { render: 0 };
    const iv = setInterval(function () {
      if (document.querySelectorAll('nav#nav button').length === 5) {
        window.__t.render = performance.now();
        clearInterval(iv);
      }
    }, 5);
  });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  if (net4g) {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8
    });
  }
  await page.goto('/');
  await page.waitForFunction(function () { return window.__t && window.__t.render > 0; }, null, { timeout: 90000 });
  const m = await page.evaluate(function () {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    return { render: Math.round(window.__t.render), fcp: fcp ? Math.round(fcp.startTime) : 0, dcl: Math.round(nav.domContentLoadedEventEnd) };
  });
  await page.waitForTimeout(500);
  m.requests = requests;
  m.kb = Math.round(bytes / 1024);
  await ctx.close();
  return m;
}

for (const net4g of [false, true]) {
  test('F01 perf: ' + (net4g ? '4G' : 'без задержек сети'), async ({ browser }) => {
    test.setTimeout(240000);
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push(await once(browser, net4g));
    const out = {
      net: net4g ? '4G' : 'local',
      render_ms_median: median(runs.map(function (r) { return r.render; })),
      fcp_ms_median: median(runs.map(function (r) { return r.fcp; })),
      dcl_ms_median: median(runs.map(function (r) { return r.dcl; })),
      requests: runs[0].requests,
      kb_loaded: runs[0].kb,
      runs: runs.map(function (r) { return r.render; })
    };
    console.log('PERF ' + JSON.stringify(out));
    expect(out.render_ms_median).toBeGreaterThan(0);
  });
}
