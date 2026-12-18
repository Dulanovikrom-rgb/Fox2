'use strict';
/* Добавляет разрешения в Info.plist (iOS) и AndroidManifest.xml (Android). Повторный запуск безопасен. */
const fs = require('fs');
const path = require('path');
const base = path.resolve(__dirname, '..');

function patchPlist() {
  const f = path.join(base, 'ios', 'App', 'App', 'Info.plist');
  if (!fs.existsSync(f)) return console.log('iOS: Info.plist нет, пропуск');
  let s = fs.readFileSync(f, 'utf8');
  const add = {
    NSMicrophoneUsageDescription: 'Микрофон нужен, чтобы проверить вашу фразу.',
    NSSpeechRecognitionUsageDescription: 'Распознавание речи сравнивает сказанное с образцом.'
  };
  for (const k of Object.keys(add)) {
    if (s.includes('<key>' + k + '</key>')) continue;
    s = s.replace(/<\/dict>\s*<\/plist>\s*$/, '\t<key>' + k + '</key>\n\t<string>' + add[k] + '</string>\n</dict>\n</plist>\n');
  }
  fs.writeFileSync(f, s);
  console.log('iOS: Info.plist обновлён');
}

function patchManifest() {
  const f = path.join(base, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
  if (!fs.existsSync(f)) return console.log('Android: манифеста нет, пропуск');
  let s = fs.readFileSync(f, 'utf8');
  const perms = ['android.permission.INTERNET', 'android.permission.RECORD_AUDIO', 'android.permission.POST_NOTIFICATIONS'];
  let add = '';
  for (const p of perms) if (!s.includes('"' + p + '"')) add += '    <uses-permission android:name="' + p + '" />\n';
  if (add) s = s.replace('</manifest>', add + '</manifest>');
  if (!s.includes('android.speech.RecognitionService')) {
    const q = '    <queries>\n        <intent>\n            <action android:name="android.speech.RecognitionService" />\n        </intent>\n    </queries>\n';
    s = s.replace('</manifest>', q + '</manifest>');
  }
  fs.writeFileSync(f, s);
  console.log('Android: AndroidManifest.xml обновлён');
}

patchPlist();
patchManifest();
