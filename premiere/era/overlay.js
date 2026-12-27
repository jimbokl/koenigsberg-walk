import {icon} from '../../icons.js';

const style=`
#klEra {
 --rim:clamp(20px,4vw,86px);
 --space:clamp(22px,5vh,68px);
 --cream:#fff8e6; --amber:#f7d49b;
 position:fixed;inset:0;z-index:20;color:var(--cream);
 background:linear-gradient(180deg,#07141ecc 0%,#09142452 14%,transparent 34%,transparent 63%,#09182557 76%,#07151ff5 100%),
 radial-gradient(ellipse at 2% 2%,#06121f8a,transparent 58%);
 touch-action:none;user-select:none;isolation:isolate;outline:none;
}
#klEra button {font:500 14px/1 Golos,Arial,sans-serif;min-height:44px;gap:8px;outline-offset:3px}
#klEra :focus-visible {outline:2px solid #fff}
#klEra .era-top,#klEra .era-deck {
 position:absolute;display:flex;align-items:flex-start;justify-content:space-between;
 left:calc(var(--rim) + env(safe-area-inset-left));right:calc(var(--rim) + env(safe-area-inset-right));
 transition:opacity .4s;
}
#klEra .era-top {top:calc(var(--space) + env(safe-area-inset-top));pointer-events:none}
#klEra .era-copy {text-shadow:0 2px 8px #08162688;position:relative}
#klEra .era-title {opacity:0;transition:opacity .32s ease;white-space:nowrap;position:absolute;left:0;top:0}
#klEra[data-town] .era-town,#klEra:not([data-town]) .era-green {opacity:1;transition-delay:.18s}
#klEra .era-caption {font:600 clamp(10px,.84vw,15px)/1.4 Golos,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--amber);display:flex;align-items:center;gap:13px}
#klEra .era-caption::before {content:"";width:30px;border-top:1px solid}
#klEra .era-name {margin:9px 0 7px;font:400 clamp(44px,5.4vw,105px)/1.12 Koenigsberg,Literata,Georgia,serif}
#klEra .era-green .era-name {font-family:Kaliningrad,Golos,Arial,sans-serif;font-size:clamp(41px,5vw,97px);letter-spacing:-.02em}
#klEra .era-sentence {font:400 clamp(15px,1.26vw,24px)/1.45 Golos,Arial,sans-serif;letter-spacing:-.02em}
#klEra .era-ring {width:48px;height:48px;border-radius:50%;border:1px solid #fff3da7d;flex-shrink:0;background:#0d20276b;pointer-events:auto}
#klEra .era-deck {bottom:calc(var(--space) + env(safe-area-inset-bottom));align-items:end;gap:24px;flex-wrap:wrap}
#klEra .era-step {display:flex;align-items:center;gap:12px;width:min(49vw,640px)}
#klEra .era-scrub {display:flex;gap:10px;align-items:center;flex:1}
#klEra .era-end {opacity:.88;min-width:44px}
#klEra .era-end[aria-pressed=true] {opacity:1;color:var(--amber)}
#klEra input {--f:100%;height:46px;cursor:ew-resize;flex:1;margin:0;padding:0;touch-action:none;appearance:none;-webkit-appearance:none;
 background:linear-gradient(to right,var(--amber) 0% var(--f),#fff6dd75 var(--f) 100%) center/100% 2px no-repeat}
#klEra input::-webkit-slider-thumb {appearance:none;-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#ffdfa8;border:3px solid #25313b;box-shadow:0 0 0 1px var(--amber),0 0 12px #fbc06863}
#klEra input::-moz-range-thumb {width:15px;height:15px;border-radius:50%;background:#ffdfa8;border:3px solid #25313b;box-shadow:0 0 0 1px var(--amber)}
#klEra .era-actions {display:flex;align-items:center;gap:10px}
#klEra .era-actions button {border-radius:26px;height:48px;padding:0 20px;font-weight:600}
#klEra .era-tram {border:1px solid #fff3da7d;background:#0d20276b}
#klEra .era-go {background:var(--amber);color:#18282c}
#klEra .era-note {font:400 12px/1.35 Golos,sans-serif;color:#f6f7f6ce;width:100%;margin-top:-14px}
#klEra[data-going] .era-deck,#klEra[data-going] .era-copy {opacity:0;pointer-events:none}
#klEra[data-going] {background:linear-gradient(#07141e4a,transparent 26%,transparent 75%,#07151f4a)}
@media(hover:hover) {
 #klEra .era-go:hover {background:#ffe5b8}
 #klEra :is(.era-ring,.era-tram):hover {background:#122628dc}
 #klEra .era-end:hover {opacity:1}
}
@media(max-width:965px) {
 #klEra {--rim:5.5vw;--space:clamp(16px,4vh,30px)}
 #klEra .era-deck {flex-flow:column;align-items:center;gap:12px}
 #klEra .era-step,#klEra .era-actions {width:min(100%,520px)}
 #klEra .era-actions button {flex:1}
 #klEra .era-note {text-align:center;margin:0}
}
@media(max-width:560px) {
 #klEra {background:linear-gradient(#081826ed,#08182661 18%,transparent 33%,transparent 55%,#071721cb 80%,#071721)}
 #klEra .era-caption {font-size:clamp(8px,2.41vw,12px);letter-spacing:.115em;gap:8px}
 #klEra .era-caption::before {width:18px}
 #klEra .era-ring {width:44px;height:44px}
 #klEra .era-name {font-size:12vw;margin:7px 0 5px}
 #klEra .era-green .era-name {font-size:10vw}
 #klEra .era-sentence {font-size:clamp(12px,3.55vw,16px)}
 #klEra .era-note {font-size:11px}
 #klEra .era-actions button {padding:0 12px;flex:auto;height:46px}
 #klEra button {font-size:13px;gap:6px}
}
@media(max-width:365px) {
 #klEra .era-actions button {padding:0 10px}
 #klEra .era-end svg {display:none}
 #klEra .era-deck {gap:7px}
}
@media(max-height:500px) and (min-width:500px) {
 #klEra {--space:12px;--rim:3vw}
 #klEra .era-name,#klEra .era-green .era-name {font-size:34px;margin:2px 0}
 #klEra .era-sentence {display:none}
 #klEra .era-caption {font-size:9px}
 #klEra .era-deck {flex-flow:row wrap;gap:6px;align-items:center}
 #klEra .era-actions {width:auto;gap:6px}
 #klEra .era-actions button {padding:0 10px;height:44px;flex:none}
 #klEra .era-step {flex:1;width:auto}
 #klEra .era-step,#klEra .era-scrub {gap:8px}
 #klEra .era-ring {height:44px;width:44px}
 #klEra button {font-size:12px}
 #klEra .era-end svg {display:none}
 #klEra .era-note {font-size:10px;text-align:left;margin:0}
}
@media(max-height:500px) and (min-width:500px) and (max-width:675px) {
 #klEra .era-tram span {display:none}
 #klEra .era-actions button {min-width:44px}
}
@media(prefers-reduced-motion:reduce) {
 #klEra *,#klEra .era-title {transition:none!important}
}
`;

// Mounted only while the island has the camera. The HUD element and its
// inline state belong to the host app. Removing the overlay unmasks it.
export function overlay({close,go,seek,play,to,hasTram}){
 const el=document.createElement('section');
 el.id='klEra';
 el.setAttribute('aria-label','Вернуть город. Две эпохи острова Канта');
 el.innerHTML=`
 <style>#hud{display:none!important}${style}</style>
 <div class="era-top">
  <div class="era-copy">
   <div class="era-title era-town">
    <div class="era-caption">Кёнигсберг · Начало XX века</div>
    <div class="era-name">Кнайпхоф</div>
    <div class="era-sentence">В каждом окне — чей-то зимний вечер.</div>
   </div>
   <div class="era-title era-green">
    <div class="era-caption">Калининград · Сегодня</div>
    <div class="era-name">Остров Канта</div>
    <div class="era-sentence">А если вернуть сюда улицы?</div>
   </div>
  </div>
  <button type="button" class="era-ring era-close" aria-label="Закрыть" title="Закрыть · Esc"></button>
 </div>
 <div class="era-deck">
  <div class="era-step">
   <button type="button" class="era-ring era-play"></button>
   <div class="era-scrub">
    <button type="button" class="era-end era-park" title="Показать парк">Парк</button>
    <input type="range" min="0" max="1000" step="1" value="1000" aria-label="От парка к исторической застройке">
    <button type="button" class="era-end era-city" title="Вернуть город">Город</button>
   </div>
  </div>
  <div class="era-actions">
   <button type="button" class="era-tram" aria-label="На трамвае"><i></i><span>На трамвае</span></button>
   <button type="button" class="era-go"><i></i>Гулять у собора</button>
  </div>
  <div class="era-note">Парк и застройка показаны условно.</div>
 </div>`;
 const find=s=>el.querySelector(s),range=find('input'),toggle=find('.era-play');
 const park=find('.era-park'),city=find('.era-city'),tram=find('.era-tram');
 const before=document.activeElement;
 icon(find('.era-close'),'x');
 icon(find('.era-go i'),'walk');
 icon(find('.era-tram i'),'tram');
 tram.hidden=!hasTram;
 find('.era-close').onclick=close;
 find('.era-go').onclick=()=>go(false);
 tram.onclick=()=>go(true);
 park.onclick=()=>to(0);city.onclick=()=>to(1);
 toggle.onclick=play;
 range.onpointerdown=()=>seek(+range.value/1000);
 range.oninput=()=>seek(+range.value/1000);
 let drag;
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button,input')||el.hasAttribute('data-going'))return;
  el.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,from:+range.value/1000}
 };
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  if(Math.abs(dx)>4||drag.moved){
   drag.moved=true;
   seek(drag.from+dx/Math.min(520,innerWidth*.61))
  }
 };
 el.onlostpointercapture=()=>drag=null;
 function key(e){
  if(e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();close()}
  else if(e.code==='Space'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)play()}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();seek(+range.value/1000+(e.key==='ArrowRight'?.025:-.025))
  }
 }
 let previous,playing,town;
 function draw(f,moving,going){
  const n=Math.round(f*1000);
  if(n!==previous){
   previous=n;range.value=n;range.style.setProperty('--f',n/10+'%');
   range.setAttribute('aria-valuetext',n===0?'Парк':n===1000?'Кнайпхоф':Math.round(n/10)+'% перехода к городу');
   park.setAttribute('aria-pressed',String(n===0));
   city.setAttribute('aria-pressed',String(n===1000))
  }
  if(town===undefined||town&&f<.45||!town&&f>.55){
   town=f>.5;el.toggleAttribute('data-town',town);
   find('.era-town').setAttribute('aria-hidden',String(!town));
   find('.era-green').setAttribute('aria-hidden',String(town))
  }
  const action=moving?'Пауза':n===1000?'Повторить показ':'Продолжить показ';
  if(action!==playing){
   playing=action;
   toggle.title=action;
   toggle.setAttribute('aria-label',action);
   icon(toggle,moving?'pause':'play')
  }
  if(el.hasAttribute('data-going')!==going){
   el.toggleAttribute('data-going',going);
   find('.era-deck').inert=going;
   if(going)find('.era-close').focus({preventScroll:true})
  }
 }
 document.body.append(el);
 window.addEventListener('keydown',key,true);
 el.tabIndex=-1;
 el.focus({preventScroll:true});
 return {draw,remove(){
  window.removeEventListener('keydown',key,true);
  el.remove();
  if(before?.isConnected)before.focus({preventScroll:true})
 }}
}
