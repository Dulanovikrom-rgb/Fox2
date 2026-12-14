'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

/* Верификация уже сделанных UI-пунктов: B26 B79 B27 B64 B65 B68 B81 B82 B61 B62 B72. */
test('UI: home has no goal ring or gline, fox bubble present', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('.gline')).toHaveCount(0);
  await expect(page.locator('#fxb')).toHaveCount(1);
  await expect(page.locator('.chip.streak')).toHaveCount(1);
});

test('UI: settings grouped in cards, stepper, single bell, no export', async ({ page }) => {
  await openApp(page);
  await page.evaluate(function () { window.FoxScreens.setNav('set'); });
  await page.waitForTimeout(400);
  expect(await page.locator('.glass.setc').count()).toBeGreaterThanOrEqual(4);
  await expect(page.locator('#tmm')).toHaveCount(1);
  await expect(page.locator('#tmp')).toHaveCount(1);
  const html = await page.locator('#app').innerHTML();
  expect(html.toLowerCase()).not.toContain('csv');
  expect(html.toLowerCase()).not.toContain('экспорт');
  await expect(page.locator('#icsb')).toHaveCount(1);
});

test('UI: alphabet has speaker buttons and no IPA brackets', async ({ page }) => {
  await openApp(page);
  await page.evaluate(function () { window.FoxScreens.setNav('mat'); });
  await page.waitForTimeout(400);
  await page.click('[data-m="k2"]');
  await page.waitForTimeout(400);
  const html = await page.locator('#app').innerHTML();
  expect(html).not.toContain('[æ]');
  expect(await page.locator('.kb .pill').count()).toBeGreaterThan(20);
});

test('UI: trainers screen starts with a heading, no empty spacer', async ({ page }) => {
  await openApp(page);
  await page.evaluate(function () { window.FoxScreens.setNav('trn'); });
  await page.waitForTimeout(400);
  const first = await page.locator('#app > *').first().evaluate(function (n) { return n.tagName; });
  expect(first).toBe('HEADER');
  await expect(page.locator('#app > header.top h1')).toBeVisible();
});

/* B48: отсутствующие ресурсы не должны ломать приложение. */
test('B48: missing asset returns 404 and app still boots', async ({ page, request, baseURL }) => {
  const base = baseURL || 'http://127.0.0.1:4173';
  const r = await request.get(base + '/definitely-missing-file-xyz.js');
  expect(r.status()).toBe(404);
  const errors = await openApp(page);
  await expect(page.locator('.boot-err')).toHaveCount(0);
  expect(errors).toEqual([]);
});
