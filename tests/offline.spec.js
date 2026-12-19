/* F01: офлайн («авиарежим») с настоящим service worker: бандл, паки, голос лиса, lo-fi, спринт, диалог, материалы. */
'use strict';
const { test, expect } = require('@playwright/test');
const fx = require('./fixtures/phrase-ids.json');
const BASE = 'http://127.0.0.1:4173';

test.use({ serviceWorkers: 'allow' });

async function waitFor(page, fn, arg, ms) {
  await page.waitForFunction(fn, arg, { timeout: ms || 60000 });
}

test('F01: после одного онлайн-визита приложение целиком работает без сети', async ({ page, context }) => {
  test.setTimeout(180000);
  const errors = [];
  page.on('pageerror', function (e) { errors.push(e.message); });
  await page.route('**/*', function (route) {
    if (route.request().url().startsWith(BASE + '/')) return route.continue();
    return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
  });
  await page.goto('/');
  await expect(page.locator('nav#nav button')).toHaveCount(5, { timeout: 15000 });

  /* SW установлен, оболочка и все паки в кэше */
  await waitFor(page, async function () {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg || !reg.active) return false;
    const keys = await caches.keys();
    return keys.length > 0;
  });
  await waitFor(page, function (n) { return window.PHRASES && window.PHRASES.length >= n; }, fx.n);
  await waitFor(page, async function () {
    const names = ['dist/app.min.js', 'dist/pack1.min.js', 'dist/pack2.min.js', 'dist/topup.min.js'];
    for (const k of await caches.keys()) {
      const c = await caches.open(k);
      const ok = [];
      for (const n of names) ok.push(!!(await c.match(n)));
      if (ok.every(Boolean)) return true;
    }
    return false;
  });

  /* голос лиса и lo-fi кэшируются по запросу */
  await page.evaluate(function () { return navigator.serviceWorker.ready.then(function (r) { r.active.postMessage({ type: 'voice', lang: 'ru' }); }); });
  await waitFor(page, async function () {
    const c = await caches.open('fxmedia-v1');
    return !!(await c.match('voice/ru-uhi.mp3'));
  });
  await page.evaluate(function () { return fetch('lofi_1.mp3').then(function (r) { return r.arrayBuffer(); }); });
  await waitFor(page, async function () {
    const c = await caches.open('fxmedia-v1');
    return !!(await c.match('lofi_1.mp3'));
  });

  /* страница под контролем SW, иначе офлайн-перезагрузка не проверит SW */
  await page.reload();
  await expect(page.locator('nav#nav button')).toHaveCount(5, { timeout: 15000 });
  await waitFor(page, function () { return !!navigator.serviceWorker.controller; });

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('nav#nav button')).toHaveCount(5, { timeout: 15000 });

  /* паки подгружаются из кэша, прогресс не сдвигается */
  await waitFor(page, function (n) { return window.PHRASES.length >= n; }, fx.n);
  const ids = await page.evaluate(function () { return PHRASES.map(function (p) { return p.id; }); });
  expect(ids).toEqual(fx.ids);

  /* голос и lo-fi по Range отдаются из кэша (206) */
  const st = await page.evaluate(async function () {
    const a = await fetch('voice/ru-uhi.mp3', { headers: { Range: 'bytes=0-9' } });
    const b = await fetch('lofi_1.mp3', { headers: { Range: 'bytes=0-9' } });
    return [a.status, b.status];
  });
  expect(st).toEqual([206, 206]);

  /* вкладки */
  for (const t of ['mat', 'trn', 'set', 'prof', 'home']) {
    await page.click('nav#nav button[data-t="' + t + '"]');
    await expect(page.locator('#app')).not.toBeEmpty();
  }

  /* спринт и диалог открываются */
  await page.evaluate(function () { S.amode = 'm'; S.smode = 'normal'; S.timer = 6; window.FoxSprint.open(); });
  await expect(page.locator('#sp')).toBeVisible();
  await page.evaluate(function () { window.FoxSprint.close(); });
  await page.evaluate(function () { window.FoxDialog.open('cafe'); });
  await expect(page.locator('#dg')).toBeVisible();

  expect(errors).toEqual([]);
});
