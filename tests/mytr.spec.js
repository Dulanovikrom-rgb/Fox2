'use strict';
const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

test('B24: local translation overrides base and can be reset', async ({ page }) => {
  await openApp(page);
  await expect.poll(
    function () { return page.evaluate(function () { return window.PHRASES.length; }); },
    { timeout: 20000 }
  ).toBeGreaterThanOrEqual(1000);
  const r1 = await page.evaluate(function () {
    var p = window.PHRASES[0];
    var orig = window.P(p);
    window.FoxMyTr.set(p.id, 'ru', 'TEST OVERRIDE 123');
    return { orig: orig, after: window.P(p), stored: window.FoxMyTr.get(p.id, 'ru') };
  });
  expect(r1.stored).toBe('TEST OVERRIDE 123');
  expect(r1.after).toBe('TEST OVERRIDE 123');
  expect(r1.orig).not.toBe(r1.after);
  const r2 = await page.evaluate(function () {
    var p = window.PHRASES[0];
    window.FoxMyTr.set(p.id, 'ru', null);
    return { stored: window.FoxMyTr.get(p.id, 'ru'), back: window.P(p) };
  });
  expect(r2.stored).toBeNull();
  expect(r2.back).toBe(r1.orig);
});

test('B24: suggest dialog works from level phrase list', async ({ page }) => {
  const errors = await openApp(page);
  await page.evaluate(function () { window.FoxScreens.setNav('mat'); });
  await page.waitForTimeout(400);
  await page.click('[data-m="lv"]');
  await page.waitForTimeout(400);
  await page.locator('[data-lv]').first().click();
  await page.waitForTimeout(400);
  await page.locator('[data-tp]').first().click();
  await page.waitForTimeout(400);
  const btns = page.locator('[data-myt]');
  expect(await btns.count()).toBeGreaterThan(0);
  await btns.first().click();
  await expect(page.locator('#mytrov.on')).toHaveCount(1);
  await expect(page.locator('#myttext')).toBeVisible();
  await page.fill('#myttext', 'MY VARIANT');
  await page.click('#mytsave');
  await expect(page.locator('#mytrov')).toHaveCount(0);
  expect(await page.evaluate(function () { return window.FoxMyTr.count(); })).toBeGreaterThan(0);
  await page.locator('[data-myt]').first().click();
  await expect(page.locator('#mytrov.on')).toHaveCount(1);
  await page.click('#mytcancel');
  await expect(page.locator('#mytrov')).toHaveCount(0);
  expect(errors).toEqual([]);
});
