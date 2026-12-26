#!/usr/bin/env python3
"""Картинки-сцены из набора Pastelki (MIT, https://github.com/tobob/pastelki-assets):
SVG → палитра FoxSpeak → WebP 512. Запускается в GitHub Actions (нужны rsvg-convert и cwebp).
Готовые файлы не перегенерируются. --force — перегенерировать все."""
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCENES = os.path.join(ROOT, 'scenes')
REF = '3840fa2c47cc9e1e1fd993e29eef65a4abe1370b'   # фиксированная версия набора
RAW = 'https://raw.githubusercontent.com/tobob/pastelki-assets/%s/svg/%s.svg'
OUTLINE = '#E85D04'
BACK = '#FFF4E6'
# яркость исходной заливки (до) → цвет палитры
TONES = ((0.36, '#C2410C'), (0.50, '#F48C06'), (0.65, '#FFA23A'),
         (0.77, '#FFC170'), (0.90, '#FFDDB5'), (1.01, '#FFFCF7'))


def tone(match):
    h = match.group(1)
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    if h.upper() == '4B4453':          # контур набора
        return OUTLINE
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    return next(color for limit, color in TONES if y < limit)


def recolor(svg):
    svg = re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b', tone, svg)
    return re.sub(r'(<svg\b[^>]*>)', r'\1<rect width="100" height="100" fill="%s"/>' % BACK, svg, count=1)


def fetch(src):
    with urllib.request.urlopen(RAW % (REF, src), timeout=60) as res:
        return res.read().decode('utf-8')


def convert(svg, target):
    with tempfile.TemporaryDirectory() as tmp:
        raw, png, out = (os.path.join(tmp, n) for n in ('in.svg', 'out.png', 'out.webp'))
        with open(raw, 'w', encoding='utf-8') as f:
            f.write(svg)
        subprocess.run(['rsvg-convert', '-w', '512', '-h', '512', raw, '-o', png], check=True)
        subprocess.run(['cwebp', '-quiet', '-q', '85', png, '-o', out], check=True)
        with open(out, 'rb') as a, open(target, 'wb') as b:
            b.write(a.read())


def main():
    with open(os.path.join(SCENES, 'list.json'), encoding='utf-8') as f:
        items = json.load(f)
    force = '--force' in sys.argv
    made = kept = 0
    for item in items:
        target = os.path.join(SCENES, item['slug'] + '.webp')
        if os.path.exists(target) and not force:
            kept += 1
            continue
        convert(recolor(fetch(item['src'])), target)
        made += 1
        print('OK   %s' % item['slug'], flush=True)
    summary = 'Сцены: сгенерировано %d, уже были %d, всего %d' % (made, kept, len(items))
    print('::notice title=Scenes::' + summary)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(summary + '\n')


if __name__ == '__main__':
    main()
