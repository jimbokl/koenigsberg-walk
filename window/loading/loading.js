// Classic defer. Independent of the renderer and of the module graph.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const screen = byId('load'), status = byId('status'), fallback = byId('fallback');
  if (!screen || !status || !fallback || window.klLoading) return;

  const ready = () => document.body.dataset.ready === 'true';
  const bar = screen.querySelector('.line > div');
  const copy = document.createElement('p');
  copy.id = 'wl-message';
  copy.setAttribute('role','status');
  copy.setAttribute('aria-atomic','true');
  const actions = document.createElement('div');
  actions.id = 'wl-actions';
  const button = label => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    actions.append(b);
    return b;
  };
  const play = button('Смотреть видеопрогулку');
  const retry = button('Попробовать снова');
  const isFlight = () => location.hash === '#fpv-film';
  actions.hidden = true;
  const paper=document.createElement('a');
  paper.id='wl-paper';paper.href='book/';paper.textContent='Шесть снимков · без 3D';
  paper.hidden=true;
  status.after(copy,actions,paper);
  screen.dataset.wl = 'start';

  let failed = false, loss = '', version = 0, stage = 0;
  let attached, timers = [], media;
  const started = performance.now();
  function clearTimers(){
    timers.forEach(clearTimeout);
    timers = [];
  }
  function message(text){
    if (text !== copy.textContent) copy.textContent = text;
  }
  function render(){
    if (ready() && !loss) return;
    const broken = !!loss || failed;
    screen.dataset.wl = broken ? 'error' : stage >= 2 ? 'slow' : 'start';
    actions.hidden = !broken && stage < 2;
    paper.hidden=actions.hidden||isFlight()||location.hash.startsWith('#ticket');
    retry.hidden = !broken && stage < 3;
    play.textContent = isFlight() ? 'Полёт над замком' : 'Смотреть видеопрогулку';
    retry.textContent = loss ? 'Восстановить прогулку' : 'Попробовать снова';
    if (loss) return message('Изображение прервалось. Можно вернуться к прогулке или посмотреть запись.');
    if (failed) return message('Не удалось открыть город. Проверьте соединение или посмотрите поездку в записи.');
    if (stage >= 3) return message('Загрузка затянулась. Можно посмотреть запись или попробовать ещё раз.');
    if (stage >= 2) return message('Город ещё загружается. Пока можно посмотреть поездку в записи.');
    const n = parseFloat(bar?.style.width) || 0;
    const flying=screen.hasAttribute('data-flight')||location.hash==='#fpv'||location.hash==='#flight';
    if(flying)return message(n>=85?'Взлетаем…':n>=48?'Зажигаем фонари…':'Готовим город к полёту…');
    message(n >= 85 ? 'Открываем двери…' :
      n >= 48 ? 'Зажигаем фонари…' :
      n >= 29 || stage ? 'Загружаем улицы и дома…' : 'Готовим вагон к отправлению…');
  }
  function fail(){
    if (ready() || failed) return;
    failed = true;
    clearTimers();
    render();
  }
  function sync(){
    if (ready()){
      clearTimers();
      progress.disconnect();
      actions.hidden = !loss;paper.hidden=actions.hidden;
      if (!loss) copy.removeAttribute('role');
    } else if (/не удалось|ошибка|не загруз/i.test(status.textContent)) fail();
    // The original 15 s timeout also unhides #fallback. It is not a failure.
    render();
  }
  const progress = new MutationObserver(sync);
  progress.observe(status,{childList:true, characterData:true, subtree:true});
  if (bar) progress.observe(bar,{attributes:true, attributeFilter:['style']});
  progress.observe(fallback,{attributes:true, attributeFilter:['hidden']});
  progress.observe(document.body,{attributes:true, attributeFilter:['data-ready']});
  // Start counting at navigation, even if the script itself was slow to arrive.
  for (const [i,ms] of [3000,6000,10000].entries()){
    const advance = () => { stage = i + 1; render() };
    if (ms <= started) advance();
    else timers.push(setTimeout(advance, ms - started));
  }

  // Controls behind the recovery screen must not receive Enter or Space.
  let resumeFocus;
  function redirectFocus(element){
    if (!loss || !element?.closest?.('#hud,#welcome')) return;
    resumeFocus ??= element;
    copy.tabIndex = -1;
    copy.focus({preventScroll:true});
  }
  addEventListener('focusin', e => redirectFocus(e.target));
  function lost(kind){
    if (loss === kind) return;
    version++;
    loss = kind;
    copy.setAttribute('role','status');
    screen.dataset.wlLost = kind;
    screen.hidden = false;
    render();
    redirectFocus(document.activeElement);
  }
  // Delegation also covers the replacement canvas if backend selection failed.
  addEventListener('webglcontextlost', e => {
    if (e.target !== byId('city')) return;
    e.preventDefault();
    lost('gl');
  }, true);
  addEventListener('webglcontextrestored', e => {
    if (e.target !== byId('city') || loss !== 'gl') return;
    const own = version;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (own !== version) return;
      loss = '';
      delete screen.dataset.wlLost;
      screen.hidden = ready();
      sync();
      if (ready() && !document.querySelector('dialog[open]')) resumeFocus?.focus({preventScroll:true});
      resumeFocus = null;
    }));
  }, true);
  function attach(world){
    const device = world?.gl?.backend?.device;
    if (!device?.lost || device === attached) return;
    attached = device;
    device.lost.then(info => {
      if (device === attached && info.reason !== 'destroyed') lost('gpu');
    });
  }
  retry.addEventListener('click', () => {
    const target = new URL(location.href);
    if (loss === 'gpu' || (failed && document.documentElement.dataset.engine === 'WebGPU'))
      target.searchParams.set('engine','webgl');
    if (target.href === location.href) location.reload();
    else location.replace(target.href);
  });

  // If the module failed, #film has no handlers. Keep the gift URL and the
  // loading process alive in this tab while the user watches a short recording.
  play.addEventListener('click', () => {
    if (media || document.querySelector('#film[open], #kl-ticket[open], #kt-early')) return;
    const watch = byId(isFlight() ? 'fallbackFpv' : 'watch');
    if (typeof watch?.onclick === 'function') { watch.click(); return }
    const href = watch?.href || new URL('media/evening.mp4', document.baseURI).href;
    const dialog = document.createElement('dialog');
    dialog.id = 'wl-film';
    dialog.setAttribute('aria-label',isFlight() ? 'Полёт над замком' : 'Зимний рейс');
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Закрыть видео';
    close.addEventListener('click', () => dialog.close());
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    const note = document.createElement('p');
    note.hidden = true;
    const file = document.createElement('a');
    file.href = href;
    file.target = '_blank';
    file.rel = 'noopener';
    file.textContent = 'Открыть файл';
    note.append('Видео не загрузилось. ', file);
    video.addEventListener('error', () => { note.hidden = false });
    dialog.addEventListener('close', () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      dialog.remove();
      media = null;
    }, {once:true});
    dialog.append(close,video,note);
    document.body.append(dialog);
    media = dialog;
    dialog.showModal();
    // Remember a closed preview too. The main module can arrive after it ends.
    if (isFlight()) window.klLoading.flightFilm = new Promise(resolve => {
      dialog.addEventListener('close', () => resolve(), {once:true});
    });
    video.src = href;
    video.play().catch(() => {}); // Native controls if the browser blocks playback.
  });
  addEventListener('hashchange', () => {
    if (ready()) return;
    media?.close();
    delete window.klLoading.flightFilm;
    render();
  });
  addEventListener('error', e => {
    if (e.target?.id === 'cityApp' || (!ready() && /\/app\.js(?:[?#]|$)/.test(e.filename || ''))) fail();
  }, true);
  window.klLoading = {attach,fail,render};
  sync();
})();
