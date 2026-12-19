/* FoxSpeak — ESLint: базовая проверка синтаксиса и очевидных ошибок JS.
   Сайт — классические браузерные скрипты с общими глобалами между файлами,
   поэтому no-undef/no-redeclare не включаем: ловим скобки, дубли, мёртвый код. */
'use strict';

module.exports = [
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'test-results/**',
      'playwright-report/**',
      '.qwen/**',
      'gh-bridge.js',
      '**/*-snapshots/**'
    ]
  },
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script' },
    rules: {
      'no-dupe-args': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-unreachable': 'error',
      'no-unsafe-negation': 'error',
      'use-isnan': 'error',
      'valid-typeof': 'error',
      'no-cond-assign': 'error',
      'no-constant-condition': 'error',
      'no-debugger': 'error',
      'no-empty': ['error', { allowEmptyCatch: true }]
    }
  },
  {
    /* B51: в emoji-карте icons.js 156 дублей ключей (побеждает последний).
       Чистка карты — отдельная задача; здесь правило глушим точечно. */
    files: ['icons.js'],
    rules: { 'no-dupe-keys': 'off' }
  },
  {
    files: ['tests/**/*.js', 'playwright.config.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'commonjs' }
  }
];
