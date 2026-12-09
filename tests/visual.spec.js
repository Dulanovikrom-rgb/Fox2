/* FoxSpeak — визуальная регрессия: эталонные скриншоты ключевых экранов.
   Обновить эталоны после осознанных изменений UI: npm run test:update-snapshots */
'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, dismissOverlays } = require('./helpers');

/* Лис (#fx) анимируется через rAF, реплика (#fxb) случайна и живёт 5с — маскируем. */
const SHOT = { animations: 'disabled', maxDiffPixelRatio: 0.01 };

test('визуальная регрессия: Главная', async ({ page }) => {
  await openApp(page);
  await page.waitForTimeout(600);
  await dismissOverlays(page);
  await expect(page).toHaveScreenshot('home.png', {
    ...SHOT,
    mask: [page.locator('#fx'), page.locator('#fxb')]
  });
});

test('визуальная регрессия: Тренажёры', async ({ page }) => {
  await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(600);
  await dismissOverlays(page);
  await expect(page).toHaveScreenshot('trainers.png', SHOT);
});

test('визуальная регрессия: Настройки', async ({ page }) => {
  await openApp(page);
  await page.click('nav#nav button[data-t="set"]');
  await page.waitForTimeout(600);
  await dismissOverlays(page);
  await expect(page).toHaveScreenshot('settings.png', SHOT);
});
