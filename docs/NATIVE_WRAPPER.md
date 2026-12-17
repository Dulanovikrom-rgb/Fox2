# FoxSpeak: план нативной упаковки (Capacitor, iOS и Android)

Состояние на 2026-12-18. Только план, кода нет. Требования магазинов меняются: перед подачей перепроверить.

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

- Apple Developer Program: 99 USD в год. Из РФ заранее проверить, можно ли оплатить и зарегистрироваться.
- Google Play Console: 25 USD один раз. Новый личный аккаунт: закрытый тест минимум 12 человек 14 дней подряд до выхода в продакшен.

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
