#!/usr/bin/env python3
"""Генерация картинок-сцен по scenes/prompts.json. Запускается в GitHub Actions (нужен cwebp).
Готовые файлы не перегенерируются; ошибки пишутся в лог и не роняют задачу."""
import json
import os
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCENES = os.path.join(ROOT, 'scenes')
API = 'https://image.pollinations.ai/prompt/'
SEED = 4242
STYLE = ('flat vector illustration, thick orange outline, cream background, same fox character '
         '(orange fox, dark hoodie, orange sneakers), simple scene, no text, no letters, centered, minimal details')
PAUSE = 16          # пауза между запросами: бесплатный сервис ограничивает частоту
TRIES = 3
BUDGET = 40 * 60    # секунд; что не успели — догенерируется следующим запуском


def fetch(prompt, seed):
    url = (API + urllib.parse.quote(prompt + ', ' + STYLE, safe='')
           + '?width=512&height=512&nologo=true&seed=%d' % seed)
    req = urllib.request.Request(url, headers={'User-Agent': 'foxspeak-scenes'})
    with urllib.request.urlopen(req, timeout=120) as res:
        kind = res.headers.get('Content-Type', '')
        data = res.read()
    if not kind.startswith('image/') or len(data) < 1000:
        raise ValueError('не картинка: %s, %d байт' % (kind, len(data)))
    return data


def convert(data, target):
    with tempfile.TemporaryDirectory() as tmp:
        raw, out = os.path.join(tmp, 'raw'), os.path.join(tmp, 'out.webp')
        with open(raw, 'wb') as f:
            f.write(data)
        subprocess.run(['cwebp', '-quiet', '-q', '80', '-resize', '512', '512', raw, '-o', out], check=True)
        with open(out, 'rb') as src, open(target, 'wb') as dst:
            dst.write(src.read())


def main():
    with open(os.path.join(SCENES, 'prompts.json'), encoding='utf-8') as f:
        items = json.load(f)
    made = kept = failed = 0
    start = time.time()
    for item in items:
        target = os.path.join(SCENES, item['slug'] + '.webp')
        if os.path.exists(target):
            kept += 1
            continue
        for attempt in range(1, TRIES + 1):
            if time.time() - start > BUDGET:
                break
            try:
                convert(fetch(item['prompt'], item.get('seed', SEED)), target)
                made += 1
                print('OK   %s' % item['slug'], flush=True)
                break
            except Exception as err:  # noqa: BLE001 — любая ошибка только в лог
                print('SKIP %s (попытка %d): %s' % (item['slug'], attempt, err), flush=True)
                time.sleep(PAUSE * attempt)
        if not os.path.exists(target):
            failed += 1
        time.sleep(PAUSE)
    summary = 'Сцены: сгенерировано %d, уже были %d, пропущено %d, всего %d' % (made, kept, failed, len(items))
    print('::notice title=Scenes::' + summary)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(summary + '\n')


if __name__ == '__main__':
    main()
