(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const fmt = new Intl.NumberFormat('ru-RU');
 const seconds = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
 function refresh() {
  const data = window.klStats?.();
  const unavailable = !data || data.storage !== 'local';
  const empty = !data?.events.landing_view;
  $('pages').hidden = $('save').hidden = unavailable || empty;
  $('notice').hidden = !unavailable && !empty;
  if (unavailable || empty) {
   $('notice').textContent = unavailable
    ? 'Сохранённая статистика недоступна. Город работает и без доступа к хранилищу.'
    : 'В этом браузере пока нет сохранённых прогулок. Откройте город и выберите маршрут.';
   return;
  }
  for (const el of document.querySelectorAll('[data-count]')) {
   el.textContent = fmt.format(data.events[el.dataset.count]);
  }
  const {meanInteractiveMs,completion} = data.funnel;
  $('ready').textContent = meanInteractiveMs == null ? '—' : seconds.format(meanInteractiveMs / 1000) + ' с';
  $('finish').textContent = completion == null ? 'Попробуйте первый маршрут от Королевского замка.'
   : 'Завершено ' + fmt.format(Math.round(completion * 100)) + '% начатых поездок.';
 }
 $('save').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([window.klStats.export()],{type:'application/json'}));
  link.download = 'window27-stats.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
 };
 addEventListener('storage', e => {
  if (e.key === null || e.key === 'kenigsberg.window27.measure.v1') refresh();
 });
 addEventListener('pageshow',refresh);
 refresh();
})();
