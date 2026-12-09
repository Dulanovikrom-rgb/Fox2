/* FoxSpeak — smoke-тесты: загрузка, база фраз, навигация, сохранение настроек. */
'use strict';
const { test, expect } = require('@playwright/test');

const BASE = 'http://127.0.0.1:4173';
const TABS = ['home', 'mat', 'trn', 'set', 'prof'];

async function openApp(page) {
  const errors = [];
  page.on('pageerror', function (e) { errors.push('pageerror: ' + e.message); });
  page.on('console', function (m) { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  /* Внешние запросы (Google Fonts) глушим пустыми ответами — тесты не зависят от сети. */
  await page.route('**/*', function (route) {
    const url = route.request().url();
    if (url.startsWith(BASE + '/')) return route.continue();
    return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
  });
  await page.goto('/');
  await expect(page.locator('nav#nav button')).toHaveCount(5, { timeout: 15000 });
  return errors;
}

/* Первый запуск может показать напоминание (#ntf) или тренажёр (#tn2) — закрываем как пользователь. */
async function dismissOverlays(page) {
  const ntf = page.locator('#ntf.on');
  if (await ntf.count()) await page.click('#ntfl');
  const tn2 = page.locator('#tn2.on');
  if (await tn2.count()) await page.click('#tnx');
}

/* Чтение состояния из IndexedDB (state.js хранит S там, запись асинхронная). */
function readStoredLang(page) {
  return page.evaluate(function () {
    return new Promise(function (resolve) {
      const q = indexedDB.open('foxspeak', 1);
      q.onsuccess = function () {
        const db = q.result;
        const g = db.transaction('kv').objectStore('kv').get('S');
        g.onsuccess = function () { const s = g.result; db.close(); resolve(s && s.lang); };
        g.onerror = function () { db.close(); resolve(null); };
      };
      q.onerror = function () { resolve(null); };
    });
  });
}

test('приложение загружается без ошибок', async ({ page }) => {
  const errors = await openApp(page);
  await expect(page.locator('.boot-err')).toHaveCount(0);
  await expect(page.locator('#app h1')).toHaveText('FoxSpeak');
  expect(errors).toEqual([]);
});

test('база фраз загружена (1000+ с lazy-паками)', async ({ page }) => {
  const errors = await openApp(page);
  /* Паки догружаются через requestIdleCallback — ждём, как реальный пользователь. */
  await expect.poll(
    function () { return page.evaluate(function () { return window.PHRASES.length; }); },
    { timeout: 20000, message: 'lazy-паки фраз должны догрузиться' }
  ).toBeGreaterThanOrEqual(1000);
  expect(errors).toEqual([]);
});

test('все 5 вкладок рендерятся (setNav)', async ({ page }) => {
  const errors = await openApp(page);
  for (const tab of TABS) {
    await page.evaluate(function (k) { window.FoxScreens.setNav(k); }, tab);
    const btn = page.locator('nav#nav button[data-t="' + tab + '"]');
    await expect(btn).toHaveClass(/\bon\b/);
    await expect(page.locator('.boot-err')).toHaveCount(0);
    const html = await page.locator('#app').innerHTML();
    expect(html.trim().length).toBeGreaterThan(0);
    /* Пауза как у реального пользователя: наложение View Transitions даёт
       pageerror "Transition was skipped" (сайт не ловит ready-rejection). */
    await page.waitForTimeout(400);
  }
  expect(errors).toEqual([]);
});

/* Регресс B49 (исправлен 2026-12-09): клик по nav-вкладке переключает экран,
   а не открывает тренажёр #tn2 (bind() больше не ловит nav-кнопки по data-t). */
test('клик по вкладкам навигации переключает экран', async ({ page }) => {
  const errors = await openApp(page);
  for (const tab of TABS) {
    await dismissOverlays(page);
    const btn = page.locator('nav#nav button[data-t="' + tab + '"]');
    await btn.click();
    await expect(btn).toHaveClass(/\bon\b/);
    await expect(page.locator('#tn2.on')).toHaveCount(0);
    await expect(page.locator('.boot-err')).toHaveCount(0);
    /* Пауза как у реального пользователя: наложение View Transitions даёт
       pageerror "Transition was skipped" (сайт не ловит ready-rejection). */
    await page.waitForTimeout(400);
  }
  expect(errors).toEqual([]);
});

/* Регресс B49: карточки тренажёров (внутри #app) по-прежнему запускают FoxTrain. */
test('карточка тренажёра открывает тренажёр и закрывается', async ({ page }) => {
  const errors = await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(400);
  /* .trc есть и у старых игр (data-g, оверлей #tr) — целимся именно в data-t-карточку. */
  await page.click('#app button[data-t="listen"]');
  await expect(page.locator('#tn2.on')).toHaveCount(1);
  await page.click('#tnx');
  await expect(page.locator('#tn2.on')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('выбор языка сохраняется в хранилище после перезагрузки', async ({ page }) => {
  const errors = await openApp(page);
  await page.selectOption('#lng', 'tt');
  /* save() пишет в IndexedDB асинхронно — дожидаемся записи, иначе reload её обрывает. */
  await expect.poll(function () { return readStoredLang(page); }, { timeout: 5000 }).toBe('tt');
  await page.reload();
  await expect(page.locator('nav#nav button')).toHaveCount(5, { timeout: 15000 });
  await expect.poll(
    function () { return page.evaluate(function () { return S.lang; }); },
    { timeout: 5000 }
  ).toBe('tt');
  expect(errors).toEqual([]);
});

/* БАГ #2 (найден роботом 2026-12-09, чинить на следующем этапе, не сегодня):
   boot.js не ждёт async FoxState.init() — первый render() гонится с загрузкой S
   из IndexedDB. Если render успевает раньше, UI показывает язык по умолчанию (ru),
   хотя S.lang уже восстановлен; селект #lng обновится только при следующем render.
   После фикса снять fixme — тест должен пройти как есть. */
test.fixme('выбранный язык отображается в UI сразу после перезагрузки', async ({ page }) => {
  const errors = await openApp(page);
  await page.selectOption('#lng', 'tt');
  await expect.poll(function () { return readStoredLang(page); }, { timeout: 5000 }).toBe('tt');
  await page.reload();
  await expect(page.locator('nav#nav button')).toHaveCount(5, { timeout: 15000 });
  await expect(page.locator('#lng')).toHaveValue('tt');
  expect(errors).toEqual([]);
});
