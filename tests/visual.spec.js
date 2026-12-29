'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, dismissOverlays } = require('./helpers');

const SHOT = { animations: 'disabled', maxDiffPixelRatio: 0.01 };

test('visual: Home', async ({ page }) => {
  await openApp(page);
  await page.waitForTimeout(600);
  await dismissOverlays(page);
  /* План дня, лента и «Учитель» проверяются в отдельных тестах; для снимка скрываем, чтобы раскладка осталась прежней. */
  await page.addStyleTag({ content: '#plan,#feedopen,#teacheropen{display:none!important}' });
  await expect(page).toHaveScreenshot('home.png', {
    ...SHOT,
    mask: [page.locator('#fx'), page.locator('#fxb')]
  });
});

test('visual: Trainers', async ({ page }) => {
  await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(600);
  await dismissOverlays(page);
  await expect(page).toHaveScreenshot('trainers.png', SHOT);
});

test('visual: Settings', async ({ page }) => {
  await openApp(page);
  await page.click('nav#nav button[data-t="set"]');
  await page.waitForTimeout(600);
  await dismissOverlays(page);
  await expect(page).toHaveScreenshot('settings.png', SHOT);
});
