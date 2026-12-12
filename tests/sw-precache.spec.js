'use strict';
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* B37: один недоступный файл не должен обнулять весь офлайн-кэш.
   В браузерных тестах service worker заблокирован, поэтому install
   проверяется напрямую в Node с подставными caches/Request/fetch. */
test('B37: precache survives a missing file', async () => {
  const code = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8')
    + '\n;globalThis.__SHELL = SHELL;';
  const stored = [];
  const warned = [];
  const handlers = {};
  const cache = {
    add: async function (req) {
      const url = typeof req === 'string' ? req : req.url;
      if (url.endsWith('/icon.svg')) throw new Error('404');
      stored.push(url);
    },
    put: async function () {},
    match: async function () { return undefined; }
  };
  function FakeRequest(u, o) {
    this.url = new URL(u, 'http://local.test/').href;
    this.method = 'GET';
    this.mode = 'cors';
    if (o) Object.assign(this, o);
  }
  const ctx = {
    URL: URL,
    Request: FakeRequest,
    Response: { error: function () { return { error: true }; } },
    fetch: async function () {
      return { headers: { get: function () { return '"stamp123"'; } } };
    },
    caches: {
      open: async function () { return cache; },
      keys: async function () { return []; },
      delete: async function () { return true; },
      match: async function () { return undefined; }
    },
    location: { origin: 'http://local.test' },
    console: { warn: function () { warned.push(Array.prototype.join.call(arguments, ' ')); } },
    setTimeout: setTimeout
  };
  ctx.self = {
    addEventListener: function (k, fn) { (handlers[k] = handlers[k] || []).push(fn); },
    skipWaiting: function () { return Promise.resolve(); },
    clients: {
      claim: function () { return Promise.resolve(); },
      matchAll: async function () { return []; }
    },
    registration: { showNotification: function () {} }
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);

  const shell = ctx.__SHELL;
  expect(Array.isArray(shell)).toBe(true);
  expect(shell.length).toBeGreaterThan(50);

  let waited = null;
  handlers.install[0]({ waitUntil: function (p) { waited = p; } });
  await waited;

  expect(stored.length).toBe(shell.length - 1);
  expect(stored.some(function (u) { return u.endsWith('/i18n.js'); })).toBe(true);
  expect(stored.some(function (u) { return u.endsWith('/index.html'); })).toBe(true);
  expect(warned.join(' ')).toContain('not cached');
});
