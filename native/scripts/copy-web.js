'use strict';
/* Копирует файлы PWA из корня репозитория в native/www. Служебные файлы и тесты не берём. */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const out = path.resolve(__dirname, '..', 'www');
const skipDir = new Set(['.git', '.github', '.qwen', 'node_modules', 'native', 'tests', 'docs', '_backup', '_probe', 'mms', 'test-results', 'playwright-report']);
const skipFile = /^(gh-bridge.*|fix\.py|probe\.py|check\.py|package(-lock)?\.json|eslint\.config\.js|playwright\.config\.js|webkit-test.*\.png|.*\.md|.*\.csv|sw\.js|\.gitignore)$/;
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (const e of fs.readdirSync(root, { withFileTypes: true })) {
  const src = path.join(root, e.name);
  if (e.isDirectory()) {
    if (skipDir.has(e.name)) continue;
    fs.cpSync(src, path.join(out, e.name), { recursive: true });
    n++;
  } else if (!skipFile.test(e.name)) {
    fs.copyFileSync(src, path.join(out, e.name));
    n++;
  }
}
console.log('native/www: скопировано элементов ' + n);
