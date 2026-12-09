/* FoxSpeak — общие хелперы тестов. */
'use strict';
const { expect } = require('@playwright/test');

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

module.exports = { BASE, TABS, openApp, dismissOverlays, readStoredLang };
