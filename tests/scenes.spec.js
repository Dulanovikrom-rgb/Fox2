/* Картинки-сцены: список сцен, показ скрыт до подбора стиля, отсутствие запросов к scenes/. */
'use strict';
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { openApp } = require('./helpers');

const list = require('../scenes/list.json');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWmjVgAAAABJRU5ErkJggg==', 'base64');

test('сцены: scenes.js совпадает с list.json, id есть в базе', async ({ page }) => {
  expect(list.length).toBeGreaterThanOrEqual(10);
  expect(list.length).toBeLessThanOrEqual(15);
  await openApp(page);
  const res = await page.evaluate(function (items) {
    const byId = {};
    window.PHRASES.forEach(function (p) { byId[p.id] = p; });
    return {
      pics: window.FoxScenes.PICS,
      bad: items.filter(function (x) {
        const p = byId[x.id];
        return !p || p.e.join(' ').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') !== x.slug;
      }).map(function (x) { return x.slug; })
    };
  }, list);
  expect(res.bad).toEqual([]);
  const want = {};
  list.forEach(function (x) { want[x.id] = 'scenes/' + x.slug + '.webp'; });
  expect(res.pics).toEqual(want);
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  expect(sw).not.toContain("'scenes/");
});

async function openTopic(page) {
  await page.evaluate(function () { window.FoxScreens.setNav('mat'); });
  await page.click('[data-m="lv"]');
  await page.click('[data-lv="Pre-A1"]');
  const topic = await page.evaluate(function () { return window.PHRASES.find(function (p) { return p.id === 5; }).topic || 'other'; });
  await page.click('[data-tp="' + topic + '"]');
}

test('сцены: показ картинок скрыт до подбора стиля, запросов к scenes/ нет', async ({ page }) => {
  const errors = await openApp(page);
  let reqs = 0;
  page.on('request', function (r) { if (/\/scenes\/[^/]+\.webp/.test(r.url())) reqs++; });
  await page.route('**/scenes/*.webp', function (r) { return r.fulfill({ status: 200, contentType: 'image/png', body: PNG }); });
  await page.evaluate(function () { window.FOX_SCENES_READY = Object.values(window.FoxScenes.PICS); });
  await openTopic(page);
  await expect(page.locator('#app td[data-say="It is cold"]')).toHaveText('It is cold');
  await expect(page.locator('img.scene-pic')).toHaveCount(0);
  /* «Слабые места» тоже без картинок */
  await page.evaluate(function () { FoxProgress.bad(0); FoxScreens.setNav('prof'); });
  await expect(page.locator('#weakbox')).toHaveCount(1);
  await expect(page.locator('img.scene-pic')).toHaveCount(0);
  expect(reqs).toBe(0);
  expect(errors).toEqual([]);
});

test('сцены: пока файла нет в сборке, картинка не выводится', async ({ page }) => {
  const errors = await openApp(page);
  await page.evaluate(function () { window.FOX_SCENES_READY = []; });
  await openTopic(page);
  await expect(page.locator('#app td[data-say="It is cold"]')).toHaveCount(1);
  await expect(page.locator('img.scene-pic')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('сцены: единый стиль всего набора или 0 — частичный показ запрещён', async ({ page }) => {
  await openApp(page);
  const res = await page.evaluate(function () {
    const pics = window.FoxScenes.PICS;
    const ids = Object.keys(pics);
    /* без подтверждённого единого стиля ни одна сцена не выводится */
    const none = ids.every(function (id) {
      const p = window.PHRASES.filter(function (x) { return String(x.id) === id; })[0];
      return window.FoxScenes.img(p, 'in-row') === '';
    });
    return { unified: window.FoxScenes.unified(), style: window.FoxScenes.SET_STYLE, count: ids.length, none: none };
  });
  expect(res.count).toBeGreaterThanOrEqual(10);
  expect(res.style).toBe('');
  expect(res.unified).toBe(false);
  expect(res.none).toBe(true);
});
