// One local, fixed-schema aggregate. No event log, identifiers or transport.
(() => {
 'use strict';
 const report = document.currentScript?.hasAttribute('data-report');
 const mode = report ? 'export' : new URLSearchParams(location.search).get('stats');
 const installed = Symbol.for('kenigsberg.window27.measure');
 if (mode === '0' || document[installed]) return;
 document[installed] = true;

 const channels=['tram','island','gift','window','night','history','midnight','morning','hoffmann','about'];
 const campaign=channels.find(s=>s===new URLSearchParams(location.search).get('utm_source'))||'other';
 const key = 'kenigsberg.window27.measure.v1';
 const $ = id => document.getElementById(id);
 const on = (name, fn) => window.addEventListener(name, fn, true);
 const journeys = ['night_start','fpv_start','flight_start','walk_start','boat_start',
  'car_start','dawn_start','present_open','programme_start'];
 const names = [
  'landing_view','first_scene_visible','interactive','return_visit',
  'ride_start','started_visits','ride_30s','ride_story_moment','ride_complete','ride_exit',
  ...journeys,
  'camera_change','sound_enabled','subtitles_enabled','era_start','era_complete',
  'archive_open','archive_to_city','gift_start','gift_created','gift_share',
  'gift_share_open','gift_link_copy','gift_received','gift_board','gift_boarded_visits',
  'gift_reply_created','fallback_shown','fallback_started','scene_error','scene_error_visits',
  'module_error','runtime_error','promise_error','webgl_loss','webgpu_loss'
 ];
 const counts = () => Object.fromEntries(names.map(name => [name, 0]));
 const group = list => Object.fromEntries(list.map(name => [name, counts()]));
 const timing = () => ({count:0, sumMs:0, maxMs:0, under3s:0, under8s:0, under15s:0, atLeast15s:0});
 function blank() {
  return {
   events:counts(), byDevice:group(['mobile','desktop']),
   byEntry:group(['home','deep','gift']), byVisit:group(['first','returning']),
   bySource:group(['campaign','referred','direct']),byCampaign:group([...channels,'other']),
   byMode:group(['pending','webgl','webgpu','lite','fallback','other']),
   interactiveMs:{all:timing(), mobile:timing(), desktop:timing()}
  };
 }

 // Rebuild every branch from known keys even when storage has been modified.
 function restore(out, input) {
  if (!input || typeof input !== 'object') return;
  for (const k of Object.keys(out)) {
   const n = input[k];
   if (typeof out[k] === 'object') restore(out[k], n);
   else if (Number.isSafeInteger(n) && n >= 0 && n < 1e15) out[k] = n;
  }
 }
 let totals = blank(), memory = false, previous;
 function sync() {
  if (memory) return;
  try {
   const raw = localStorage.getItem(key);
   if (raw === previous) return;
   previous = raw;
   totals = blank();
   if (raw && raw.length < 65536) {
    try { restore(totals, JSON.parse(raw)); } catch {}
   }
  } catch { memory = true; }
 }
 function persist() {
  if (memory) return;
  try {
   const raw = JSON.stringify(totals, (_, n) => n === 0 ? undefined : n);
   localStorage.setItem(key, raw);
   previous = raw;
  } catch { memory = true; }
 }
 sync();
 const device = matchMedia('(max-width:760px), (pointer:coarse)').matches ? 'mobile' : 'desktop';
 const visit = totals.events.landing_view ? 'returning' : 'first';
 // Match the cover routing without ever keeping a path, query value or hash.
 const entry = /^#(?:gift|ticket|glass)=/.test(location.hash) ? 'gift'
  : (!location.hash || location.hash === '#story' || location.hash === '#night')
   && !/[?&](?:card(?:=|&|$)|season=classic(?:&|$))/.test(location.search) ? 'home' : 'deep';
 const source = /[?&]utm_source=/.test(location.search) ? 'campaign'
  : document.referrer ? 'referred' : 'direct';
 let experience = 'pending', refresh = () => {};
 const seen = new Set();

 function record(...events) {
  sync();
  const t = totals;
  for (const name of events) {
   for (const row of [t.events, t.byDevice[device], t.byEntry[entry], t.byVisit[visit],
    t.bySource[source], t.byCampaign[campaign], t.byMode[experience]]) row[name]++;
   if (name === 'interactive') {
    // performance.now starts at navigation. Do not retain time origins or samples.
    const ms = Math.min(600000, Math.max(0, Math.round(performance.now())));
    for (const a of [t.interactiveMs.all, t.interactiveMs[device]]) {
     a.count++; a.sumMs += ms; a.maxMs = Math.max(a.maxMs, ms);
     a[ms < 3000 ? 'under3s' : ms < 8000 ? 'under8s' : ms < 15000 ? 'under15s' : 'atLeast15s']++;
    }
   }
  }
  persist();
  refresh();
 }
 function once(name) {
  if (seen.has(name)) return;
  seen.add(name);
  record(name);
 }

 // The standalone report and export mode never count their own views.
 if (mode === '1' || mode === 'export') {
  function snapshot() {
   sync();
   const copy = JSON.parse(JSON.stringify(totals));
   const e = copy.events, home = copy.byEntry.home, time = copy.interactiveMs.all;
   const rate = (n, d) => d ? +(n / d).toFixed(4) : null;
   return {
    version:1, storage:memory ? 'memory' : 'local',
    funnel:{
     homeStart:rate(home.started_visits, home.landing_view),
     retained30:rate(e.ride_30s, e.ride_start),
     completion:rate(e.ride_complete, e.ride_start),
     giftBoard:rate(e.gift_boarded_visits, e.gift_received),
     meanInteractiveMs:time.count ? Math.round(time.sumMs / time.count) : null
    }, ...copy
   };
  }
  snapshot.export = () => JSON.stringify(snapshot(), null, 2);
  window.klStats = snapshot;
  if (report) return;
  const panel = document.createElement('details');
  panel.id = 'kl-local-stats';
  panel.style.cssText = 'position:fixed;right:8px;top:32vh;max-width:94vw;max-height:62vh;overflow:auto;z-index:2147483646;background:#102123;color:#f8eed9;padding:9px 14px;border:1px solid #736953;border-radius:14px;font:13px/1.5 Golos,system-ui;user-select:text';
  const label = document.createElement('summary'), save = document.createElement('button');
  const view = document.createElement('pre');
  label.textContent = 'Статистика на устройстве';
  label.style.cursor = 'pointer';
  save.textContent = 'Скачать JSON';
  save.type = 'button';
  save.style.cssText = 'margin-block:8px;color:#ffda8d;min-height:36px';
  save.onclick = () => {
   const link = document.createElement('a');
   link.href = URL.createObjectURL(new Blob([snapshot.export()], {type:'application/json'}));
   link.download = 'window27-stats.json';
   link.click();
   setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
  panel.append(label, save, view);
  panel.open = mode === 'export';
  document.body.append(panel);
  refresh = () => { if (panel.open) view.textContent = snapshot.export(); };
  panel.ontoggle = refresh;
  refresh();
  if (mode === 'export') return;
 }

 record(...(visit === 'returning' ? ['landing_view','return_visit'] : ['landing_view']));
 const bind = (suffix, handler) => on('kl:' + suffix, handler);
 for (const action of journeys) bind(action, () => record(action));
 let ride = false, passed = false, moment = false;
 bind('story_start', () => {
  if (ride) return;
  ride = true; passed = moment = false;
  record('ride_start'); once('started_visits');
 });
 bind('story_30', () => {
  if (ride && !passed) { passed = true; record('ride_30s'); }
 });
 bind('story_moment', () => {
  if (ride && !moment) { moment = true; record('ride_story_moment'); }
 });
 function end(name) {
  if (!ride) return;
  ride = false;
  record(name);
 }
 bind('story_complete', () => end('ride_complete'));
 bind('story_exit', () => end('ride_exit'));
 on('pagehide', event => { if (!event.persisted) end('ride_exit'); });

 // A preview or the presence of a hash alone is not receipt of a gift.
 let recipient = false, replying = false;
 bind('gift_ready', () => {
  record('gift_created');
  if (replying) record('gift_reply_created');
  recipient = replying = false;
 });
 bind('gift_open', () => {
  recipient = true; replying = false;
  once('gift_received');
 });
 bind('gift_board', () => {
  record('gift_board');
  if (recipient) once('gift_boarded_visits');
 });
 bind('gift_share', () => record('gift_share'));
 for (const name of ['gift_link_copy','gift_share_open']) {
  bind(name, () => record(name));
 }

 function renderer() {
  const engine = document.documentElement.dataset.engine;
  if ($('quality')?.value === 'low') return 'lite';
  return engine === 'WebGPU' ? 'webgpu' : engine === 'WebGL2' ? 'webgl' : 'other';
 }
 function interactive() {
  if (seen.has('interactive')) return;
  experience = renderer();
  once('interactive');
 }
 bind('interactive', interactive);
 function ready() {
  if (document.body.dataset.ready !== 'true') return;
  experience = renderer();
  once('first_scene_visible');
  interactive();
 }
 function failed() {
  record('scene_error');
  once('scene_error_visits');
 }
 bind('scene_error', failed);
 on('error', event => {
  if (event.target === window) record('runtime_error');
  else if (event.target === $('cityApp')) { record('module_error'); failed(); }
 });
 on('unhandledrejection', () => record('promise_error'));
 on('webglcontextlost', event => { if (event.target === $('city')) record('webgl_loss'); });

 let gpuLost = false;
 function fallback() {
  const el = $('fallback'), screen = $('load');
  if (screen?.hidden) return;
  const loss = screen?.dataset.wlLost === 'gpu';
  if (loss && !gpuLost) record('webgpu_loss');
  gpuLost = loss;
  if ((!el || el.hidden) && !['slow','error'].includes(screen?.dataset.wl)) return;
  if (!seen.has('interactive')) experience = 'fallback';
  once('fallback_shown');
 }
 on('playing', event => {
  if (event.target === $('air') && !event.target.muted && event.target.volume > 0) once('sound_enabled');
  if (seen.has('fallback_shown') && (event.target === $('tramFilm') || event.target === $('fpvFilm')
      || event.target.matches?.('#wl-film video'))) {
   experience = 'fallback';
   once('fallback_started');
  }
 });
 on('click', event => {
  const b = event.target.closest?.('button');
  if (!b) return;
  if (recipient && b.matches('#kl-ticket .kt-new')) replying = true;
  if (b.id === 'cab' || b.matches('#seatGrid [data-seat]')) record('camera_change');
  if (b.matches('#albumVisit,#albumWide,#albumFly')) record('archive_to_city');
 });

 // Only fixed UI state flags are observed. No text nodes, input, event
 // payloads, resource URLs, clipboard access, exceptions or canvas pixels.
 function watch(el, attrs, fn) {
  if (!el) return;
  const observer = new MutationObserver(fn);
  observer.observe(el, {attributeFilter:attrs});
  return observer;
 }
 watch(document.body, ['data-ready'], ready);
 watch($('fallback'), ['hidden'], fallback);
 watch($('load'), ['data-wl','data-wl-lost','hidden'], fallback);
 watch($('captions'), ['aria-pressed'], () => {
  if ($('captions')?.getAttribute('aria-pressed') === 'true') once('subtitles_enabled');
 });
 watch($('music'), ['class'], () => {
  if ($('music')?.classList.contains('on')) once('sound_enabled');
 });
 watch($('album'), ['open'], () => { if ($('album')?.open) record('archive_open'); });
 let era, ticket, cityObserver, ticketObserver, composing = false;
 function panels() {
  if (era !== $('klEra')) {
   cityObserver?.disconnect();
   era = $('klEra');
   if (era) {
    record('era_start');
    const city = era.querySelector('.era-city');
    let complete = false;
    const finish = () => {
     if (!complete && city?.getAttribute('aria-pressed') === 'true') {
      complete = true; record('era_complete');
     }
    };
    cityObserver = watch(city, ['aria-pressed'], finish);
    finish();
   }
  }
  if (ticket !== $('kl-ticket')) {
   ticketObserver?.disconnect();
   ticket = $('kl-ticket'); composing = false;
   if (ticket) {
    const form = () => {
     if (!ticket.open) composing = false;
     else if (!composing && ticket.dataset.guest === 'false') {
      composing = true; record('gift_start');
     }
    };
    ticketObserver = watch(ticket, ['open','data-guest'], form);
    form();
   }
  }
 }
 new MutationObserver(panels).observe(document.body, {childList:true});
 ready(); fallback(); panels();
})();
