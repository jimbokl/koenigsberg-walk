const paths={
 fir:'M12 2l-5 7h3l-5 5h4l-6 5h18l-6-5h4l-5-5h3ZM12 19v3M4 3v3M2.5 4.5h3M20 6v3m-1.5-1.5h3',
 skip:'M6 4l10 8-10 8ZM19 4v16',
 coach:'M2 14h16l1-4-3-3H2l3 7m10 0V7M3 7 5 3h8l2 4m-6 0v7m9-2 4-2v5M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m11 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 car:'M3 17v-6l3-7h12l3 7v6H3ZM3 10h18M5 18v2h2v-2m10 0v2h2v-2M6 14h2m8 0h2M4 9 2 8m18 1 2-1',
 skate:'M7 3h6v6l7 4v3H6V3ZM9 16v4m8-4v4M3 20h17l2-2M11 7h3m-3 3h4',
 play:'M6 3l14 9-14 9Z',pause:'M7 4h3v16H7zM14 4h3v16h-3z',
 castle:'M2 21V8h4v13M2 8l2-5 2 5m12 13V8h4v13M18 8l2-5 2 5M6 12h12m-9 0V7l3-6 3 6v5M1 21h22m-13 0v-4a2 2 0 0 1 4 0v4',
 cathedral:'M2 21h20M3 21V9l3-8 3 8v12m0-12 9 2 3 5v5M9 16h12M6 11v2m6 5v1m4-1v1',
 dawn:'M2 17h20M5 21h14M7 17a5 5 0 1 1 10 0M12 9V6M4 10l2 2m12 0 2-2M2 14h1m18 0h1',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 dusk:'M1 16h22M6 20h12M6 16a6 6 0 0 1 12 0M12 1v6m-3-3 3 3 3-3M4 7l2 2m12 0 2-2',
 moon:'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11z',
 cloud:'M6 19a4.5 4.5 0 0 1-.2-9A6.5 6.5 0 0 1 18.5 11 4 4 0 1 1 18 19Z',
 fog:'M2 6h12m4 0h4M5 10h14M2 14h6m4 0h10M4 18h15',
 rain:'M5 14a4 4 0 0 1 .8-8A6 6 0 0 1 17 7a3.7 3.7 0 0 1 2 7M8 14l-2 5m7-5-3 8m8-8-2 5',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4m15 6-4-2 1-4M3 13l4 2-1 4m15-6-4 2 1 4',
 mute:'M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6',
 volume:'M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.1-1 2.2m0 3v.2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M11 11h1v5m-1 0h2m-1-9v.4',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 shrink:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 arrow:'M3 12h17m-7-7 7 7-7 7',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 walk:'M16 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 13l1.5-4 5-1.5L15 12l4 1m-7-5-2 7 5 3 1 4m-6-8-2 5-4 3',
 fly:'M21 3 3 11l8 2 2 8zM11 13 21 3',
 tram:'M5 16V8q0-3 3-3h8q3 0 3 3v8q0 2-2 2H7q-2 0-2-2ZM5 12h14M12 5v7m-4 3h1m6 0h1m-8 3-3 4m11-4 3 4M9 2h6m-3 0v3M7 21h10',
 boat:'M2 19q2 3 5 0 2.5 3 5 0 2.5 3 5 0 2.5 3 5 0M5 17l-3-6 10-3 10 3-3 6M6 10V5h12v5M12 5V2m0 6v8',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17m6-14v17',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',x:'M5 5l14 14m0-14L5 19',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0m-2 5 6 6',
 center:'M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0M12 1v5m0 12v5M1 12h5m12 0h5'
};
export function icon(el,name){
 el.innerHTML='<svg fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}
for(const i of document.querySelectorAll('i[data-i]'))icon(i,i.dataset.i);
