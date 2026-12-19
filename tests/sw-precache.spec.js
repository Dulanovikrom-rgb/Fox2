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


/* Общий мини-стенд для service worker в Node. */
function loadSw(opts) {
  opts = opts || {};
  const code = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  const stores = opts.stores || {};
  const handlers = {};
  function mk(name) {
    const m = stores[name] = stores[name] || {};
    return {
      add: async function (req) {
        const url = new URL(typeof req === 'string' ? req : req.url, 'http://local.test/').href;
        if (opts.fail && opts.fail(url)) throw new Error('404');
        m[url] = { url: url, status: 200 };
      },
      put: async function (req, res) { m[new URL(typeof req === 'string' ? req : req.url, 'http://local.test/').href] = res; },
      match: async function (req) { return m[new URL(typeof req === 'string' ? req : req.url, 'http://local.test/').href]; }
    };
  }
  function FakeRequest(u, o) { this.url = new URL(u, 'http://local.test/').href; this.method = 'GET'; this.mode = 'cors'; if (o) Object.assign(this, o); }
  const ctx = {
    URL: URL, Request: FakeRequest, Response: opts.Response || { error: function () { return { error: true }; } },
    fetch: async function () { return { headers: { get: function () { return '"stamp123"'; } } }; },
    caches: {
      open: async function (n) { return mk(n); },
      keys: async function () { return Object.keys(stores); },
      delete: async function (n) { delete stores[n]; return true; },
      match: async function (req) {
        const u = new URL(typeof req === 'string' ? req : req.url, 'http://local.test/').href;
        for (const n of Object.keys(stores)) if (stores[n][u]) return stores[n][u];
      }
    },
    location: { origin: 'http://local.test' },
    console: { warn: function () {} },
    setTimeout: setTimeout
  };
  ctx.self = {
    addEventListener: function (k, fn) { (handlers[k] = handlers[k] || []).push(fn); },
    skipWaiting: function () { return Promise.resolve(); },
    clients: { claim: function () { return Promise.resolve(); }, matchAll: async function () { return []; } },
    registration: { showNotification: function () {} }
  };
  vm.createContext(ctx);
  vm.runInContext(code + '\n;globalThis.__SHELL = SHELL;', ctx);
  return { ctx: ctx, handlers: handlers, stores: stores };
}

test('O01: озвучка выбранного языка кэшируется по запросу, а не все 8 сразу', async () => {
  const sw = loadSw();
  let waited = null;
  sw.handlers.message[0]({ data: { type: 'voice', lang: 'uz' }, waitUntil: function (p) { waited = p; } });
  await waited;
  const keys = Object.keys(sw.stores['fxmedia-v1'] || {});
  expect(keys.length).toBe(10);
  expect(keys.every(function (u) { return u.indexOf('/voice/uz-') >= 0; })).toBe(true);
  sw.handlers.message[0]({ data: { type: 'voice', lang: '../x' }, waitUntil: function (p) { waited = p; } });
  await waited;
  expect(Object.keys(sw.stores['fxmedia-v1']).length).toBe(10);
});

test('O02: Range-запрос к mp3 из кэша получает 206 с нужным срезом', async () => {
  const sw = loadSw({ Response: Response });
  const cache = await sw.ctx.caches.open('fxmedia-v1');
  await cache.put('voice/ru-uhi.mp3', new Response(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), { status: 200, headers: { 'Content-Type': 'audio/mpeg' } }));
  async function ask(range) {
    let p = null;
    const req = { url: 'http://local.test/voice/ru-uhi.mp3', method: 'GET', mode: 'cors', headers: new Headers(range ? { range: range } : {}) };
    sw.handlers.fetch[0]({ request: req, respondWith: function (x) { p = x; } });
    return p;
  }
  const a = await ask('bytes=2-5');
  expect(a.status).toBe(206);
  expect(a.headers.get('Content-Range')).toBe('bytes 2-5/10');
  expect(Array.from(new Uint8Array(await a.arrayBuffer()))).toEqual([2, 3, 4, 5]);
  const b = await ask('bytes=7-');
  expect(b.headers.get('Content-Range')).toBe('bytes 7-9/10');
  const c = await ask('bytes=-3');
  expect(Array.from(new Uint8Array(await c.arrayBuffer()))).toEqual([7, 8, 9]);
  expect((await ask('bytes=50-60')).status).toBe(416);
  expect((await ask(null)).status).toBe(200);
});

test('O03: имя кэша переживает перезапуск service worker и activate не стирает свежий кэш', async () => {
  const sw1 = loadSw({ Response: Response });
  let waited = null;
  sw1.handlers.install[0]({ waitUntil: function (p) { waited = p; } });
  await waited;
  const current = Object.keys(sw1.stores).filter(function (k) { return k.indexOf('foxspeak-') === 0; });
  expect(current.length).toBe(1);
  sw1.stores['foxspeak-old'] = {};
  /* «Перезапуск»: новый экземпляр sw.js без памяти, те же хранилища. */
  const sw2 = loadSw({ Response: Response, stores: sw1.stores });
  sw2.handlers.activate[0]({ waitUntil: function (p) { waited = p; } });
  await waited;
  const left = Object.keys(sw1.stores);
  expect(left).toContain(current[0]);
  expect(left).not.toContain('foxspeak-old');
  expect(left).toContain('fxmedia-v1');
});
