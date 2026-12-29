/* FoxSpeak — boot.js: запуск приложения. */
(function () {
  'use strict';
  var app = document.getElementById('app');

  function box(title, text, list) {
    if (!app) return;
    var h = '<div class="boot-err"><h2>' + title + '</h2><p>' + text + '</p>';
    if (list) h += '<code>' + list + '</code>';
    h += '</div>';
    app.innerHTML = h;
  }

  function has(name) { return typeof window[name] !== 'undefined'; }

  function diag() {
    var names = ['LN','METH','CH2','PHRASES','FoxState','FoxAudio',
                 'FoxMusic','FoxProgress','FoxSprint','FoxGames',
                 'FoxScreens','FoxExtras'];
    return names.map(function (n) { return n + ':' + (has(n) ? 'ok' : 'НЕТ'); }).join(' · ');
  }

  var tries = 0;
  /* B50: async — состояние из IndexedDB должно загрузиться ДО первого рендера. */
  async function start() {
    var missing = [];
    if (!has('LN'))         missing.push('i18n.js');
    if (!has('METH'))       missing.push('content.js');
    if (!has('CH2'))        missing.push('cheats.js');
    if (!has('PHRASES'))    missing.push('phrases.js');
    if (!has('FoxState'))   missing.push('state.js');
    if (!has('FoxAudio'))   missing.push('audio.js');
    if (!has('FoxMusic'))   missing.push('music.js');
    if (!has('FoxProgress'))missing.push('progress.js');
    if (!has('FoxSprint'))  missing.push('sprint.js');
    if (!has('FoxGames'))   missing.push('games.js');
    if (!has('FoxScreens')) missing.push('screens.js');
    if (!has('FoxExtras'))  missing.push('extras.js');

    if (missing.length) {
      /* Дадим скриптам ещё шанс — иногда Safari выполняет их позже. */
      if (tries < 5) {
        tries++;
        console.warn('[boot] missing:', missing.join(','), '· try', tries, '·', diag());
        return setTimeout(start, 300);
      }
      box(
        'Каркас работает',
        'Не видно файлов:',
        missing.join('<br>') +
        '<br><br><b>Диагностика:</b><br>' + diag() +
        '<br><br>Открой сайт в Safari (иконка на домашнем экране), ' +
        'не через GitHub. Открой консоль: Safari → Разработка → Показать консоль JavaScript — ' +
        'и пришли красные строки.'
      );
      console.error('[boot] FAILED. Missing:', missing, '· Diag:', diag());
      return;
    }

    try { await FoxState.init(); } catch (e) { box('Ошибка запуска','state.js',String(e&&e.message||e)); return; }
    try { FoxProgress.init(); } catch (e) { box('Ошибка запуска','progress.js',String(e&&e.message||e)); return; }
    try { FoxGames.init(); }    catch (e) { box('Ошибка запуска','games.js',String(e&&e.message||e)); return; }
    try { if (window.FoxRecord) FoxRecord.init(); } catch (e) {}
    try { if (window.FoxIcons) FoxIcons.inject(); } catch (e) {}
    try { if (window.FoxScenes) FoxScenes.inject(); } catch (e) {}
    try { FoxScreens.render(); } catch (e) { box('Ошибка запуска','screens.js',String(e&&e.message||e)); return; }
    try { if (window.FoxChar) FoxChar.init(); } catch (e) {}
    try { if (window.Fox2D) Fox2D.init(); } catch (e) {}
    try { if (window.FoxNotify) FoxNotify.init(); } catch (e) {}
    try { if (window.FoxTeacher) FoxTeacher.init(); } catch (e) {}
    try { if (window.FoxPacks) FoxPacks.loadAll(); } catch (e) {}
    try { if (window.FoxPWA) FoxPWA.init(); } catch (e) {}
    try { if (window.FoxPro) FoxPro.init(); } catch (e) {}
    try { if (window.FoxOnb) FoxOnb.maybe(); } catch (e) {}
  }

  window.FoxBoot = { box: box, start: start };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
