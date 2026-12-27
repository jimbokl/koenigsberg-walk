(() => {
  'use strict';

  // These switches hide each optional group before any network requests.
  const enabled = { photos: true, comparison: true, video: true, archives: true };
  const photos = [
    ['01-castle.jpg', 'Королевский замок'],
    ['02-tram.jpg', 'Трамвай № 27'],
    ['03-cathedral.jpg', 'Кафедральный собор'],
    ['04-altstadt.jpg', 'Улицы Альтштадта'],
    ['05-tram-interior.jpg', 'Из кабины вагона'],
    ['06-market.jpg', 'Новогодняя ярмарка'],
    ['07-bridge.jpg', 'Медовый мост'],
    ['08-fireworks.jpg', 'Салют над городом'],
    ['09-then-now.jpg', 'Тогда и сейчас'],
    ['10-panorama.jpg', 'Панорама города']
  ].map(([file, title]) => ({
    url: 'photos/' + file, title, number: file.slice(0, 2), comparison: file === '09-then-now.jpg'
  })).filter(item => enabled.comparison || !item.comparison);

  const clips = [
    ['era.mp4', 'Здесь были улицы', '12 секунд · 9∶16 · Остров Канта'],
    ['gift.mp4', 'Я оставил тебе место', '15 секунд · 9∶16 · Билет'],
    ['night.mp4', 'Если праздник ещё не пришёл', '18 секунд · 9∶16 · Ночной рейс'],
    ['broll-clean.mp4', 'Для монтажа', '45 секунд · Без звука и интерфейса'],
    ['horizontal-30s.mp4', 'Последний трамвай года · 16∶9', '30 секунд'],
    ['vertical-15s.mp4', 'Последний трамвай года · 9∶16', '15 секунд'],
    ['vertical-30s.mp4', 'Последний трамвай года · 9∶16', '30 секунд']
  ].map(([file, title, note]) => ({url: 'video/' + file, title, note, video: true}));

  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.setAttribute('aria-hidden', 'true');
    svg.append(use);
    return svg;
  }
  function link(path, text, cls) {
    const a = el('a', cls, text);
    a.href = path;
    return a;
  }

  // Text always has a regular TXT link. The short version is also in the HTML.
  function copyAction(button, source, status, getText) {
    button.hidden = false;
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(getText());
        status.textContent = 'Скопировано';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Текст выделен. Выберите «Копировать» или нажмите Ctrl+C / ⌘C.';
      }
    };
  }
  const body = $('copy-body');
  const tabs = [...$('documents').children];
  const initial = [...body.children].map(p => p.textContent).join('\n\n');
  const texts = new Map([[tabs[0].href, initial]]);
  let currentText = initial;
  let activeTab = tabs[0];
  let pending;
  function showCount() {
    const n = currentText.length;
    const word = new Intl.PluralRules('ru').select(n);
    $('count').textContent = n.toLocaleString('ru') + ' ' + ({one:'знак', few:'знака', many:'знаков'})[word];
  }
  function renderText(text) {
    body.dataset.kind = activeTab.dataset.kind;
    body.replaceChildren();
    for (const [i, block] of text.split('\n\n').entries()) {
      let lines = block.split('\n');
      if (activeTab.dataset.kind !== 'short' && (i === 0 || (lines[0].length < 55 && !lines[0].includes('—') && !/[.!?]$/.test(lines[0]))) && !lines[0].includes('https://')) {
        body.append(el('h3', '', lines.shift()));
      }
      if (!lines.length) continue;
      const p = el('p');
      lines.forEach((line, index) => {
        if (index) p.append(el('br'));
        const url = line.indexOf('https://kenigsberg.live/');
        if (url < 0) p.append(line);
        else p.append(line.slice(0, url), link(line.slice(url), line.slice(url)));
      });
      body.append(p);
    }
  }
  async function select(tab) {
    pending?.abort();
    pending = new AbortController();
    const {signal} = pending;
    const message = $('copy-message');
    message.replaceChildren();
    if (tab === activeTab) {
      body.removeAttribute('aria-busy');
      return;
    }
    body.setAttribute('aria-busy', 'true');
    try {
      if (!texts.has(tab.href)) {
        const res = await fetch(tab.href, {signal});
        if (!res.ok || !res.headers.get('Content-Type')?.startsWith('text/plain')) throw Error();
        const text = (await res.text()).trim().replace(/\r\n/g, '\n');
        if (!text) throw Error();
        texts.set(tab.href, text);
      }
      if (signal.aborted) return;
      activeTab.removeAttribute('aria-current');
      activeTab = tab;
      tab.setAttribute('aria-current', 'true');
      currentText = texts.get(tab.href);
      renderText(currentText);
      $('download').href = tab.href;
      showCount();
    } catch {
      if (!signal.aborted) message.append('Не удалось загрузить текст. ', link(tab.href, 'Открыть файл TXT'));
    } finally {
      if (!signal.aborted) body.removeAttribute('aria-busy');
    }
  }
  for (const [i, tab] of tabs.entries()) {
    tab.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(tab);
    };
    tab.onkeydown = event => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      select(next);
    };
  }
  showCount();
  copyAction($('copy'), body, $('copy-message'), () => currentText);
  copyAction($('copy-credit'), $('credit'), $('credit-message'), () => $('credit').textContent);
  $('print').hidden = false;
  $('print').onclick = () => window.print();

  // Standard uncompressed ZIP records. Only small, same-origin files from the
  // lists above are packed, sequentially and only on a reader's request.
  const notes = ['captions', 'credits', 'usage-rights'].map(name => 'text/' + name + '.txt');
  const releases = ['short','medium','full','facts','midnight','dawn','letter'].map(name => 'text/' + name + '.txt');
  async function archive(files, name, button, status) {
    if (button.hasAttribute('aria-busy')) return;
    button.setAttribute('aria-busy','true');
    try {
      const data = [], directory = [];
      let offset = 0, dirSize = 0;
      const crcTable = Uint32Array.from({length: 256}, (_, n) => {
        for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
        return n;
      });
      for (const [i, path] of files.entries()) {
        status.textContent = 'Готовим архив · ' + (i + 1) + ' из ' + files.length;
        const res = await fetch(path);
        const type = path.endsWith('.jpg') ? 'image/jpeg' : 'text/plain';
        if (!res.ok || !res.headers.get('Content-Type')?.startsWith(type)) throw Error();
        const bytes = new Uint8Array(await res.arrayBuffer());
        if (!bytes.length || offset + bytes.length > 64 * 1024 * 1024) throw Error();
        if (type === 'image/jpeg' && (bytes[0] !== 255 || bytes[1] !== 216)) throw Error();
        const filename = new TextEncoder().encode(path.split('/').pop());
        let crc = -1;
        for (let j = 0; j < bytes.length; j++) crc = crcTable[(crc ^ bytes[j]) & 255] ^ (crc >>> 8);
        const header = new DataView(new ArrayBuffer(30));
        header.setUint32(0, 0x04034b50, true);
        header.setUint16(4, 20, true);
        header.setUint16(12, 33, true); // DOS minimum date
        header.setUint32(14, ~crc, true);
        header.setUint32(18, bytes.length, true);
        header.setUint32(22, bytes.length, true);
        header.setUint16(26, filename.length, true);
        data.push(header, filename, bytes);
        const entry = new DataView(new ArrayBuffer(46));
        entry.setUint32(0, 0x02014b50, true);
        entry.setUint16(4, 20, true);
        new Uint8Array(entry.buffer, 6, 26).set(new Uint8Array(header.buffer, 4));
        entry.setUint32(42, offset, true);
        directory.push(entry, filename);
        dirSize += entry.byteLength + filename.length;
        offset += header.byteLength + filename.length + bytes.length;
      }
      const end = new DataView(new ArrayBuffer(22));
      end.setUint32(0, 0x06054b50, true);
      end.setUint16(8, files.length, true);
      end.setUint16(10, files.length, true);
      end.setUint32(12, dirSize, true);
      end.setUint32(16, offset, true);
      const zip = new Blob([...data, ...directory, end], {type:'application/zip'});
      const url = URL.createObjectURL(zip);
      const a = link(url, 'Скачать ZIP');
      a.download = 'kenigsberg-live-' + name + '.zip';
      status.replaceChildren('Архив готов · ', a, ' (' + size(zip.size) + ')');
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
        if (a.isConnected) status.replaceChildren();
      }, 60000);
    } catch {
      status.textContent = 'Не удалось собрать архив. Скачайте материалы по отдельности.';
    } finally {
      button.removeAttribute('aria-busy');
    }
  }
  if (enabled.archives) {
    const pack = $('text-pack');
    pack.querySelector('.format').hidden = false;
    pack.onclick = event => {
      event.preventDefault();
      archive([...releases, ...notes], 'text', pack, $('pack-message'));
    };
  }

  function size(bytes) {
    if (!bytes) return '';
    return bytes < 1000000 ? Math.ceil(bytes / 1000) + ' КБ'
      : (bytes / 1000000).toLocaleString('ru',{maximumFractionDigits:1}) + ' МБ';
  }
  function details(item) {
    return [item.note, item.dimensions, size(item.bytes)].filter(Boolean).join(' · ');
  }
  function creditLink() {
    const a = link('text/credits.txt', 'Сторонние снимки · Источники', 'rights-link');
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  const viewer = $('viewer');
  const stage = $('stage');
  let current;
  let captions;
  function showCaption(item) {
    $('view-caption').textContent = item.caption || '';
    $('copy-caption').hidden = !item.caption;
    $('caption-message').replaceChildren();
  }
  // File names are the keys in the downloadable caption sheet. Never apply
  // the reconstruction credit to the photographic comparison.
  async function loadCaptions() {
    try {
      const res = await fetch('text/captions.txt');
      if (!res.ok) return;
      const blocks = (await res.text()).trim().split(/\r?\n\r?\n/);
      for (const block of blocks) {
        const [file, ...lines] = block.split(/\r?\n/);
        const item = photos.find(image => image.url === 'photos/' + file);
        if (!item || item.comparison || !lines.length) continue;
        item.caption = lines.join(' ') + ' Кадр 3D-прогулки, kenigsberg.live.';
      }
      if (viewer.open && !current.video) showCaption(current);
    } catch {
      // The title, download, and credit information remain available offline.
    }
  }
  copyAction($('copy-caption'), $('view-caption'), $('caption-message'), () => current.caption);
  function showInfo(item) {
    const info = $('view-info');
    info.replaceChildren(details(item));
    if (item.comparison) info.append(creditLink());
    if (item.video && !item.url.endsWith('broll-clean.mp4')) info.append(' · Права на звук уточняйте отдельно');
  }
  function preview(item) {
    if (!viewer.showModal) {
      location.href = item.url;
      return;
    }
    // The comparison has a credits link instead of a copy button. Preserve a
    // visible keyboard focus when either control disappears on an arrow key.
    if (viewer.open && ($('view-info').contains(document.activeElement)
      || (document.activeElement === $('copy-caption') && !item.caption))) {
      $('close').focus({preventScroll:true});
    }
    current = item;
    const media = el(item.video ? 'video' : 'img');
    if (item.video) {
      media.controls = true;
      media.setAttribute('aria-label', item.title + ' · ' + item.note);
      media.playsInline = true;
      media.preload = 'metadata';
      media.muted = true;
    } else {
      media.alt = item.title;
    }
    media.onerror = () => {
      if (!stage.contains(media)) return;
      if (document.activeElement === media) $('close').focus({preventScroll:true});
      stage.replaceChildren(el('p', 'view-error', 'Просмотр недоступен. Попробуйте скачать файл.'));
    };
    stage.replaceChildren(media);
    media.src = item.url;
    $('view-title').textContent = item.title;
    showInfo(item);
    showCaption(item);
    if (!item.video && !captions) captions = loadCaptions();
    $('position').textContent = item.video ? 'Видео · MP4'
      : 'Фоторепортаж · ' + (visible.indexOf(item) + 1) + ' / ' + visible.length;
    $('pager').hidden = item.video || visible.length < 2;
    $('save').href = item.url;
    if (!viewer.open) viewer.showModal();
    if (item.video) {
      media.focus({preventScroll:true});
      // Start on this user gesture. The native controls remain available if
      // playback is blocked, e.g. by power saving on a mobile device.
      media.play().catch(() => {});
    }
  }
  function step(delta) {
    if (current.video || visible.length < 2) return;
    preview(visible[(visible.indexOf(current) + delta + visible.length) % visible.length]);
  }
  $('back').onclick = () => step(-1);
  $('forward').onclick = () => step(1);
  $('close').onclick = () => viewer.close();
  viewer.onclose = () => {
    if (viewer.open) return;
    start = null;
    const video = stage.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    stage.replaceChildren();
  };
  viewer.onkeydown = event => {
    if (current.video || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  let start;
  stage.onpointerdown = event => { if (event.isPrimary && !current.video) start = event };
  stage.onpointercancel = () => { start = null };
  stage.onpointerup = event => {
    if (!start || !event.isPrimary) return;
    const x = event.clientX - start.clientX;
    const y = event.clientY - start.clientY;
    if (Math.abs(x) > Math.max(50, Math.abs(y) * 2)) step(x < 0 ? 1 : -1);
    start = null;
  };

  function download(item) {
    const kind = item.video ? 'MP4' : 'JPG';
    const a = link(item.url, kind, 'link');
    a.prepend(icon('down'));
    a.setAttribute('aria-label', 'Скачать ' + [item.title,item.note,kind].filter(Boolean).join(' · '));
    a.download = '';
    return a;
  }
  function showVideo(item) {
    const row = el('div', 'clip');
    const open = el('button', 'clip-open');
    const label = el('span', '', item.title);
    label.append(el('small', '', details(item)));
    open.append(icon('play'), label);
    open.setAttribute('aria-label', 'Смотреть · ' + item.title + ' · ' + item.note);
    open.setAttribute('aria-haspopup','dialog');
    open.onclick = () => preview(item);
    row.append(open, download(item));
    $('clips').append(row);
  }
  const visible = [];
  function updatePack() {
    const frames = visible.filter(item => !item.comparison);
    const pack = $('photo-pack');
    const total = frames.reduce((sum, item) => sum + item.bytes, 0);
    pack.hidden = !enabled.archives || frames.length < 2 || total > 63 * 1024 * 1024;
    $('pack-note').hidden = pack.hidden || !visible.some(item => item.comparison);
    pack.title = [frames.length + ' JPG', size(total), 'подписи, источники и условия'].filter(Boolean).join(' · ');
    pack.onclick = () => archive([...frames.map(item => item.url), ...notes], 'photos', pack, $('photo-message'));
  }
  function showPhoto(item) {
    visible.push(item);
    const card = el('figure','still');
    const open = el('button','expand');
    const image = el('img');
    const meta = el('p','details',details(item));
    open.setAttribute('aria-label', 'Рассмотреть · ' + item.title);
    open.setAttribute('aria-haspopup','dialog');
    open.onclick = () => preview(item);
    open.append(image, icon('zoom'));
    image.alt = item.title;
    image.decoding = 'async';
    image.onload = () => {
      item.dimensions = image.naturalWidth + ' × ' + image.naturalHeight;
      meta.textContent = details(item);
      if (viewer.open && current === item) showInfo(item);
    };
    image.onerror = () => {
      card.remove();
      visible.splice(visible.indexOf(item), 1);
      if (!visible.length) $('photo-status').hidden = false;
      updatePack();
    };
    const caption = el('figcaption');
    const row = el('div','caption');
    const title = el('h3', '', item.title);
    title.prepend(el('small', '', item.number));
    row.append(title, download(item));
    caption.append(row, meta);
    if (item.comparison) caption.append(creditLink());
    card.append(open, caption);
    $('stills').append(card);
    near(image, () => { image.src = item.url });
  }

  // No MP4 payload until preview, and no full-size JPG until close to the viewport.
  function near(node, load) {
    if (!window.IntersectionObserver) return load();
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, {rootMargin:'160px 0px'});
    observer.observe(node);
  }
  async function probe(item) {
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 6000);
    try {
      const res = await fetch(item.url, {method:'HEAD', signal:abort.signal});
      const type = item.video ? 'video/mp4' : 'image/jpeg';
      if (res.ok && res.headers.get('Content-Type')?.startsWith(type) && res.headers.get('Content-Length') !== '0') {
        item.bytes = Number(res.headers.get('Content-Length')) || 0;
        return item;
      }
    } catch {
      // A missing file must not disable the rest of the kit.
    } finally {
      clearTimeout(timeout);
    }
  }
  function discover(id, files, add, status) {
    if (!enabled[id]) {
      $(id).hidden = true;
      document.querySelector('nav a[href="#' + id + '"]').hidden = true;
      return;
    }
    near($(id), async () => {
      status.setAttribute('aria-busy','true');
      const available = (await Promise.all(files.map(probe))).filter(Boolean);
      // A late group above the anchor or inside it changes its position. Only
      // keep the anchor aligned while the visitor is still parked there.
      const target = document.querySelector('#video:target, #rights:target');
      const top = target?.getBoundingClientRect().top;
      const align = target && top >= -1 && (top <= 21 ||
        (top < innerHeight && document.documentElement.scrollHeight - scrollY - innerHeight <= 1));
      available.forEach(add);
      status.hidden = available.length > 0;
      status.removeAttribute('aria-busy');
      if (id === 'photos') updatePack();
      if (align) target.scrollIntoView({block:'start'});
    });
  }
  discover('photos',photos,showPhoto,$('photo-status'));
  discover('video',clips,showVideo,$('video-status'));
})();
