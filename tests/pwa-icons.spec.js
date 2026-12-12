'use strict';
const { test, expect } = require('@playwright/test');

/* B30: PNG-иконки для экрана «Домой» должны быть в манифесте и отдаваться сервером. */
test('B30: PWA png icons declared and served', async ({ request, baseURL }) => {
  const base = baseURL || 'http://127.0.0.1:4173';
  const mr = await request.get(base + '/manifest.webmanifest');
  expect(mr.status()).toBe(200);
  const j = await mr.json();
  const srcs = (j.icons || []).map(function (i) { return i.src; });
  expect(srcs).toContain('icon-192.png');
  expect(srcs).toContain('icon-512.png');
  const sizes = (j.icons || []).filter(function (i) { return i.src === 'icon-192.png'; })[0];
  expect(sizes.sizes).toBe('192x192');
  for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png']) {
    const r = await request.get(base + '/' + f);
    expect(r.status(), f + ' должен отдаваться').toBe(200);
    expect(Number(r.headers()['content-length'] || '1')).toBeGreaterThan(1000);
  }
  const html = await (await request.get(base + '/')).text();
  expect(html).toContain('apple-touch-icon');
  expect(html).toContain('icon-180.png');
});
