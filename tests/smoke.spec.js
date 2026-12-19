/* FoxSpeak — smoke-тесты: загрузка, база фраз, навигация, сохранение настроек, a11y. */
'use strict';
const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');
const { TABS, openApp, dismissOverlays, readStoredLang } = require('./helpers');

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
  await page.click('#app button[data-train="listen"]');
  await expect(page.locator('#tn2.on')).toHaveCount(1);
  await page.click('#tnx');
  await expect(page.locator('#tn2.on')).toHaveCount(0);
  expect(errors).toEqual([]);
});

/* Регресс B01: «Найди пару» открывается и играется. Причина бага: var t в шаффле
   карт (initMemory) из-за hoisting перекрывал i18n-функцию t() — TypeError на head(). */
test('тренажёр «Найди пару» открывается, карты играются', async ({ page }) => {
  const errors = await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(400);
  await page.click('#app button[data-train="memory"]');
  await expect(page.locator('#tn2.on')).toHaveCount(1);
  await expect(page.locator('#tnt')).toHaveText('Найди пару');
  await expect(page.locator('#memg .memcard')).toHaveCount(8);
  /* Открываем две карты одной пары — обе должны зафиксироваться как done. */
  const pair = page.locator('#memg .memcard[data-pair="0"]');
  await pair.nth(0).click();
  await pair.nth(1).click();
  await expect(pair.nth(0)).toHaveClass(/\bdone\b/);
  await expect(pair.nth(1)).toHaveClass(/\bdone\b/);
  await page.click('#tnx');
  await expect(page.locator('#tn2.on')).toHaveCount(0);
  expect(errors).toEqual([]);
});

/* Регресс B02: «Анаграмма» открывается и собирается. Та же причина, что у B01:
   var t в шаффле букв (anagram) перекрывал i18n t() — TypeError на t('an_ins'). */
test('тренажёр «Анаграмма» открывается, слово собирается', async ({ page }) => {
  const errors = await openApp(page);
  await page.click('nav#nav button[data-t="trn"]');
  await page.waitForTimeout(400);
  await page.click('#app button[data-train="anagram"]');
  await expect(page.locator('#tn2.on')).toHaveCount(1);
  await expect(page.locator('#tnt')).toHaveText('Анаграмма');
  await expect(page.locator('#anl button')).not.toHaveCount(0);
  /* Целевое слово восстанавливаем по подсказке-переводу; дубли переводов
     разрешаем сверкой набора букв с кнопками. */
  const data = await page.evaluate(function () {
    const hint = document.querySelector('#tnb .note').textContent;
    const letters = Array.prototype.map.call(document.querySelectorAll('#anl button'), function (b) { return b.textContent; });
    const sorted = letters.slice().sort().join('');
    const cands = window.PHRASES.filter(function (x) { return window.P(x) === hint; });
    for (let i = 0; i < cands.length; i++) {
      const p = cands[i];
      const word = (p.e.filter(function (w) { return w.replace(/[^a-zA-Z']/g, '').length >= 4; })[0] || p.e[0]).replace(/[^a-zA-Z']/g, '').toLowerCase();
      if (word.split('').sort().join('') === sorted) return { word: word, letters: letters };
    }
    return null;
  });
  expect(data, 'целевое слово должно находиться по переводу и буквам').not.toBeNull();
  const used = [];
  for (const ch of data.word) {
    const k = data.letters.findIndex(function (l, i) { return l === ch && used.indexOf(i) < 0; });
    used.push(k);
    await page.click('#anl button[data-i="' + k + '"]');
  }
  await expect(page.locator('#anb')).toHaveText(data.word);
  await page.click('#anck');
  /* Верный ответ → step() через 600мс: счётчик переходит на 2 / 6. */
  await expect(page.locator('#tns')).toHaveText('2 / 6', { timeout: 5000 });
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

/* Регресс B50 (исправлен 2026-12-10): boot.js ждёт FoxState.init() до первого
   рендера — сохранённый язык виден в UI сразу после перезагрузки. */
test('выбранный язык отображается в UI сразу после перезагрузки', async ({ page }) => {
  const errors = await openApp(page);
  await page.selectOption('#lng', 'tt');
  await expect.poll(function () { return readStoredLang(page); }, { timeout: 5000 }).toBe('tt');
  await page.reload();
  await expect(page.locator('nav#nav button')).toHaveCount(5, { timeout: 15000 });
  await expect(page.locator('#lng')).toHaveValue('tt');
  expect(errors).toEqual([]);
});

/* Аудит доступности: на главных экранах не должно быть критических/серьёзных
   нарушений WCAG (имена кнопок/селектов, контраст и т.п.). */
test('a11y: нет критических нарушений WCAG на главных экранах', async ({ page }) => {
  await openApp(page);
  for (const tab of ['home', 'trn', 'set']) {
    await page.evaluate(function (k) { window.FoxScreens.setNav(k); }, tab);
    await page.waitForTimeout(400);
    await dismissOverlays(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const bad = results.violations.filter(function (v) {
      return v.impact === 'critical' || v.impact === 'serious';
    });
    const report = bad.map(function (v) {
      return v.id + ' (' + v.impact + '): ' + v.nodes.map(function (n) { return n.target.join(' '); }).join('; ');
    }).join('\n');
    expect(bad.length, 'Нарушения WCAG на вкладке ' + tab + ':\n' + report).toBe(0);
  }
});

test('esc(): пять замен, одна общая функция', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(function () { return esc('<a href="x" t=\'y\'>&</a>'); });
  expect(r).toBe('&lt;a href=&quot;x&quot; t=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
});

test('Y02: кнопки «✕» подписаны, модалки и тосты размечены', async ({ page }) => {
  await openApp(page);
  const r = await page.evaluate(function () {
    const unl = Array.from(document.querySelectorAll('button')).filter(function (b) {
      return b.textContent.trim() === '✕' && !b.getAttribute('aria-label');
    }).length;
    FoxAudio.toast('x');
    const toast = document.querySelector('.toast').getAttribute('role');
    const dlg = ['sp', 'tr', 'md', 'vm'].every(function (i) {
      const e = document.getElementById(i);
      return e && e.getAttribute('role') === 'dialog' && e.getAttribute('aria-modal') === 'true';
    });
    return [unl, toast, dlg];
  });
  expect(r).toEqual([0, 'status', true]);
});
