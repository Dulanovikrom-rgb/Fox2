/* Картинки-сцены: список сцен, показ в «Материалах», скрытие отсутствующих. */
'use strict';
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { openApp } = require('./helpers');

const list = require('../scenes/prompts.json');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWmjVgAAAABJRU5ErkJggg==', 'base64');

test('сцены: scenes.js совпадает с prompts.json, id есть в базе', async ({ page }) => {
  expect(list.length).toBeGreaterThanOrEqual(40);
  expect(list.length).toBeLessThanOrEqual(50);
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

test('сцены: картинка видна в «Материалах» с alt, без файла убирается', async ({ page }) => {
  await openApp(page);
  await page.route('**/scenes/*.webp', function (r) { return r.fulfill({ status: 200, contentType: 'image/png', body: PNG }); });
  await page.evaluate(function () { window.FOX_SCENES_READY = Object.values(window.FoxScenes.PICS); });
  await openTopic(page);
  const img = page.locator('img.scene-pic[alt="It is cold"]');
  await expect(img).toHaveCount(1);
  await expect(img).toHaveAttribute('loading', 'lazy');

  await page.unroute('**/scenes/*.webp');
  await page.route('**/scenes/*.webp', function (r) { return r.fulfill({ status: 404, body: '' }); });
  await page.reload();
  await expect(page.locator('nav#nav button')).toHaveCount(5);
  await page.evaluate(function () { window.FOX_SCENES_READY = Object.values(window.FoxScenes.PICS); });
  await openTopic(page);
  await expect(page.locator('#app td[data-say="It is cold"]')).toHaveText('It is cold');
  await page.locator('#app td[data-say="It is cold"]').scrollIntoViewIfNeeded();
  await expect(page.locator('img.scene-pic[alt="It is cold"]')).toHaveCount(0);
});

test('сцены: пока файла нет в сборке, картинка не выводится', async ({ page }) => {
  const errors = await openApp(page);
  await page.evaluate(function () { window.FOX_SCENES_READY = []; });
  await openTopic(page);
  await expect(page.locator('#app td[data-say="It is cold"]')).toHaveCount(1);
  await expect(page.locator('img.scene-pic')).toHaveCount(0);
  expect(errors).toEqual([]);
});
