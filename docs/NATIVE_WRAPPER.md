# FoxSpeak: план нативной упаковки (Capacitor, iOS и Android)

Состояние на 2026-12-22. Каркас native/ и сборка в GitHub Actions добавлены; плагины речи, озвучки и напоминаний ещё не подключены в коде приложения. Требования магазинов меняются: перед подачей перепроверить.

## Что уже готово из PWA

- Статическое приложение без сборки: все файлы можно положить в webDir.
- Офлайн-контент, локальные шрифты (fonts/), озвучка лиса в voice/.
- Иконки 192 и 512, maskable, manifest; безопасные отступы (safe-area).
- privacy.html и terms.html; тесты Playwright и CI.

## Чего не хватает

| Тема | Что сделать |
|---|---|
| Распознавание речи | Web Speech API в нативном WebView не работает: плагин распознавания (например @capacitor-community/speech-recognition), общий интерфейс для sprint/talk/trainers |
| Озвучка | В Android WebView нет speechSynthesis: плагин TTS (@capacitor-community/text-to-speech) |
| Напоминания | Вместо Notification и .ics: @capacitor/local-notifications |
| Прогресс | localStorage PWA в приложение сам не переедет: нужны экспорт и импорт прогресса (сейчас их нет) |
| Service worker | В приложении файлы локальные: регистрацию SW отключать в нативной сборке |
| Внешние ссылки | «Сообщить об ошибке» (GitHub) и mymemory открывать через @capacitor/browser; для отзывов лучше почта без аккаунта GitHub |
| Иконки и заставка | Исходник 1024x1024 без прозрачности, @capacitor/assets; скриншоты для магазинов |

## Инструменты (Capacitor 8)

- Node 22+, iOS: Xcode 26+, минимум iOS 15. Android: Android Studio Otter 2025.2.1+, minSdk 24, targetSdk 36.
- Нужен macOS: свой Mac, аренда облачного или macOS-раннер GitHub Actions (для публичного репозитория стандартные раннеры бесплатны).
- Проект держать отдельно от корня PWA: native/ с package.json и скриптом, копирующим веб-файлы в native/www. Корень репозитория и GitHub Pages не меняются.

## Аккаунты

- Apple Developer Program (платный, годовой). Из РФ заранее проверить, можно ли оплатить и зарегистрироваться.
- Google Play Console (разовый взнос). Новый личный аккаунт: закрытый тест минимум 12 человек 14 дней подряд до выхода в продакшен.

## Разрешения

- iOS Info.plist: NSMicrophoneUsageDescription («Микрофон нужен, чтобы проверить вашу фразу»), NSSpeechRecognitionUsageDescription («Распознавание речи сравнивает сказанное с образцом»).
- AndroidManifest: RECORD_AUDIO, POST_NOTIFICATIONS, INTERNET; в queries — android.speech.RecognitionService.

## Privacy и Terms

- Опубликованные URL (GitHub Pages) в карточках магазинов и ссылка внутри приложения.
- Дописать: кто и где распознаёт речь, отправка слова в MyMemory, контакт для связи, удаление данных.
- Заполнить App Privacy (Apple) и Data safety (Google). Если приложение для детей — отдельные правила, решить до подачи.

## Сборка через GitHub Actions

1. android (ubuntu): npm ci, cap sync, gradle bundleRelease; keystore в Secrets; артефакт .aab.
2. ios (macos): cap sync, xcodebuild archive, экспорт и загрузка в TestFlight по ключу App Store Connect API из Secrets.
3. Запуск по тегу или вручную, отдельно от check.yml. Ключи в репозиторий не класть.

## Риски модерации

- Apple 4.2 (Minimum Functionality): «сайт в обёртке» могут отклонить. Снижение риска: нативные распознавание и озвучка, локальные напоминания, полный офлайн, вибрация, никаких переходов на сайт вместо функций.
- Микрофон без понятного объяснения или без работы при отказе — частая причина отказа: тренажёры должны работать и без микрофона.
- Контент и переводы не проверены (B95): ошибки увидят тестеры и рецензенты.
- Название и персонаж: проверить, что FoxSpeak не занят в магазинах.

## Порядок

1. Экспорт и импорт прогресса.
2. Общий слой для речи, озвучки и напоминаний (веб и натив).
3. native/ и Android-сборка, закрытый тест.
4. iOS и TestFlight, затем подача.

## Сделано (2026-12-18)

- native/: package.json (Capacitor 8), capacitor.config.json (appId app.foxspeak.learn, webDir www), scripts/copy-web.js (копирует PWA в native/www без тестов, docs и sw.js), scripts/patch-native.js (Info.plist и AndroidManifest: разрешения и queries), resources/icon.png (1024, без прозрачности) и splash.png.
- .github/workflows/native.yml: вручную или по тегу v*. Android: cap add, иконки через capacitor-assets, debug .apk всегда, .aab при наличии ключа в Secrets. iOS: сборка под симулятор без подписи; архив и TestFlight после появления аккаунта и ключей.
- Папки native/android и native/ios не хранятся в репозитории: CI создаёт их заново (cap add), затем применяет patch-native.js.
- В нативной сборке регистрация service worker отключена (pwa.js).
- Экспорт и импорт прогресса: backup.js, кнопки в Настройках, тест tests/backup.spec.js.
- Версии community-плагинов (речь, озвучка) стоят как latest: перед подачей зафиксировать версии и проверить совместимость с Capacitor 8.
- Версии плагинов речи и озвучки закреплены на ^8.0.0 (latest требовал Capacitor 9, npm install падал).

## Статус нативной сборки (2026-12-22)

Запуск native.yml (вручную) зелёный, оба задания.

Что работает без аккаунтов:
- Android: отладочный APK (около 9,7 МБ в архиве артефакта). После запуска он лежит в релизе android-latest: https://github.com/Dulanovikrom-rgb/Fox2/releases/tag/android-latest (скачивается без входа в GitHub, ставится на телефон из файла). Также артефакт «android» в самом запуске Actions (нужен вход в GitHub, хранится 90 дней).
- iOS: сборка для симулятора без подписи (CODE_SIGNING_ALLOWED=NO). Файла .ipa нет и без аккаунта Apple не будет. Это нормально до появления аккаунта Apple Developer; сейчас шаг только проверяет, что проект компилируется.

Что нужно для подписи Android (релизный .aab для Google Play):
- keystore (создаётся один раз командой keytool, файл хранить в надёжном месте, потеря = нельзя обновлять приложение);
- в Settings, Secrets репозитория: ANDROID_KEYSTORE_B64 (keystore в base64), ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD. Когда ключ задан, CI сам соберёт .aab;
- аккаунт Google Play Console (разовый взнос) и закрытый тест перед продакшеном.

Что нужно для iOS (TestFlight, App Store):
- платный Apple Developer Program;
- Secrets: APPSTORE_KEY_ID, APPSTORE_ISSUER_ID, APPSTORE_KEY_P8, APPLE_TEAM_ID;
- сертификат распространения и provisioning profile (или автоподпись через ключ App Store Connect API); шаги archive, export и загрузка в TestFlight в native.yml ещё не добавлены.

## Дальше

1. Общий слой речи, озвучки и напоминаний (веб и натив): talk.js, trainers.js, audio.js, fox.js, pwa.js.
2. Внешние ссылки через @capacitor/browser, почта для отзывов вместо GitHub.
3. Дописать privacy.html (кто распознаёт речь, MyMemory, контакт, удаление данных).
4. Аккаунты магазинов, закрытый тест, TestFlight.
