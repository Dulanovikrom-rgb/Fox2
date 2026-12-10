const { webkit, devices } = require('playwright');

(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices['iPhone 15 Pro'] });
  const page = await context.newPage();

  page.on('pageerror', err => console.log('❌ FAIL JS Error:', err.message));
  page.on('console', msg => { if (msg.type() === 'error') console.log('❌ Console Error:', msg.text()); });

  try {
    console.log('⏳ Открываю сайт...');
    await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });

    console.log('⏳ Ищу кнопку "Тренажёры"...');
    await page.getByText('Тренажёры').first().click({ timeout: 5000 });

    console.log('⏳ Открываю "Найди пару"...');
    await page.getByText('Найди пару').first().click({ timeout: 5000 });

    // Ждем появления карточек
    await page.locator('.memcard').first().waitFor({ state: 'visible', timeout: 5000 });

    console.log('✅ Карточки видны!');
    await page.screenshot({ path: 'webkit-test-result.png' });
  } catch (err) {
    console.log('❌ Ошибка на шаге:', err.message);
    console.log('📄 Текст на экране сейчас:\n', await page.locator('body').innerText().catch(() => 'нет текста'));
    await page.screenshot({ path: 'webkit-test-error.png' });
    console.log('📸 Скриншот ошибки сохранён в файл webkit-test-error.png');
  } finally {
    await browser.close();
  }
})();
