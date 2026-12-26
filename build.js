'use strict';
/* F01: сборка продакшен-бандлов. Нужен esbuild (ставится в CI; локально: npm i esbuild).
   Скрипты остаются классическими (не модули): общие глобалы между файлами сохраняются.
   dist/app.min.js — все скрипты первого экрана в прежнем порядке;
   dist/pack1.min.js, pack2.min.js, topup.min.js — ленивые паки фраз (подгружает packs.js).
   Порядок и состав списка — в build/scripts.json. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const esbuild = require('esbuild');

const root = __dirname;
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'build', 'scripts.json'), 'utf8'));
const out = path.join(root, 'dist');

function minify(file) {
  const src = fs.readFileSync(path.join(root, file), 'utf8');
  const r = esbuild.transformSync(src, { loader: 'js', minify: true, charset: 'utf8', legalComments: 'none', sourcefile: file });
  return r.code.trim();
}
function stripStrict(code) {
  return code.replace(/^(["'])use strict\1;?/, '');
}
function check(name, code) {
  /* V8 ловит повторное объявление const/let между файлами и любые синтаксические ошибки. */
  try { new vm.Script(code, { filename: name }); } catch (e) { throw new Error('Сборка ' + name + ' не разбирается: ' + e.message); }
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

/* Часть файлов раньше работала без 'use strict'. В бандле строгий режим один на всех:
   безопасно для кода, который не пишет в необъявленные переменные (проверено тестами). */
const parts = cfg.app.map(function (f) { return stripStrict(minify(f)); });
/* Список готовых картинок-сцен: приложение не запрашивает те, что ещё не сгенерированы. */
const scenesDir = path.join(root, 'scenes');
const ready = (fs.existsSync(scenesDir) ? fs.readdirSync(scenesDir) : [])
  .filter(function (f) { return /\.webp$/.test(f); }).sort()
  .map(function (f) { return 'scenes/' + f; });
const app = '"use strict";\nwindow.FOX_SCENES_READY=' + JSON.stringify(ready) + ';\n' + parts.join(';\n') + '\n';
check('dist/app.min.js', app);
fs.writeFileSync(path.join(out, 'app.min.js'), app);

const report = [['dist/app.min.js', app.length, cfg.app.length]];
Object.keys(cfg.lazy).forEach(function (k) {
  const code = minify(cfg.lazy[k]) + '\n';
  check('dist/' + k + '.min.js', code);
  fs.writeFileSync(path.join(out, k + '.min.js'), code);
  report.push(['dist/' + k + '.min.js', code.length, 1]);
});
report.forEach(function (r) { console.log(r[0] + ': ' + r[1] + ' байт, исходных файлов ' + r[2]); });
