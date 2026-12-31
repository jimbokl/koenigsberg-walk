// The ticket counter runs without Three. A reservation lasts for this load only.
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const params=new URLSearchParams(location.search);
 const screen=$('load'),actions=$('wl-actions'),air=$('air');
 const landing=()=>[ '', '#story' ].includes(location.hash)&&!params.has('card')&&params.get('season')!=='classic';
 const dawn=Date.now()>=Date.parse('2026-12-31T22:00:00Z')&&Date.now()<Date.parse('2027-01-01T22:00:00Z');
 if(!screen||!actions||!air||!landing()||dawn||params.get('counter')==='0')return;
 const desk=document.createElement('section');
 desk.id='wl-desk';
 desk.innerHTML=`
 <button id="earlyRide" type="button" aria-describedby="wl-terms">
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 5 8 2l4-1 4 1-4 3M5 8Q5 5 12 5T19 8v9q0 2-7 2t-7-2ZM5 13h14M5 8h14M12 8v5M9 19l-4 4m10-4 4 4M7 21h10"/><circle cx="12" cy="16" r="1"/></svg>
 Сесть в трамвай № 27 <span aria-hidden="true">→</span></button>
 <small id="wl-terms">3 мин 25 с · Со звуком и субтитрами</small>
 <div id="wl-stub" hidden>
  <div role="status"><small>Билет № 27 · Место у окна</small>
   <strong>Замок <span>→</span> Ломзе</strong>
   <span>Поездка начнётся после загрузки</span>
  </div>
  <div><button type="button" id="earlySound" aria-pressed="true">Со звуком</button>
  <button type="button" id="earlyCancel">Отменить</button></div>
 </div>`;
 let first=!location.hash;
 for(const store of ['localStorage','sessionStorage']){
  try{if(window[store].getItem('kl.firstTram.v1')==='1')first=false}catch{}
 }
 if(first){
  desk.querySelector('#wl-terms').textContent='3 экскурсии подряд · 9 минут · Со звуком';
  desk.querySelector('#wl-stub strong').textContent='Собор → Биржа → Замок'
 }
 const flight=$('coverFlight').cloneNode(true);
 flight.id='earlyFlight';
 desk.querySelector('#wl-terms').after(flight);
 actions.before(desk);screen.dataset.counter='open';
 const line=document.createElement('div');
 line.id='wl-route';line.setAttribute('aria-label','От замка через Кафедральный собор до Ломзе, шесть остановок');
 line.innerHTML=`
 <svg viewBox="0 0 310 55" stroke="currentColor" fill="none" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M22 49H288" opacity=".56"/>
  <g stroke-width="1.5" fill="#102628"><circle cx="24" cy="49" r="3.5"/><circle cx="155" cy="49" r="3.5"/><circle cx="286" cy="49" r="3.5"/></g>
  <g fill="currentColor"><circle cx="68" cy="49" r="1.5"/><circle cx="111" cy="49" r="1.5"/><circle cx="221" cy="49" r="1.5"/></g>
  <path d="M4 39H45M7 39V28L11 23H25V39M7 28H25M11 33V35M16 33V35M21 33V35M25 39V20L23 18H36L34 20V39M26 18V13L29.5 2L33 13V18M26 14H33M34 28L38 23L42 28V39M38 31V34"/><circle cx="29.5" cy="24" r="2"/>
  <path d="M129 39H181M132 39V26L136 7L140 26V39M132 26H140M136 30V34M140 26L147 17H170L178 26H140M178 26V39M160 17L162 10L164 17M145 36V32L147 29L149 32V36M153 36V32L155 29L157 32V36M161 36V32L163 29L165 32V36M169 36V32L171 29L173 32V36"/>
  <path d="M263 38Q268 40 272 38T281 38T290 38T299 38T308 38M265 33H307M267 33V24L273 16L279 24V33M279 27L285 19L291 27V33M291 33V22L298 12L305 22V33M273 25V27M285 28V30M296 23V26M300 23V26M298 12V6H304L301 8L304 10H298"/>
 </svg>
 <div><span>Замок</span><span>Собор</span><span>Ломзе</span></div>`;
 ($('wl-paper')||actions).after(line);
 const ride=$('earlyRide'),stub=$('wl-stub'),terms=$('wl-terms'),sound=$('earlySound');
 const stubLabels=[stub.querySelector('small'),stub.querySelector('strong'),stub.querySelector('strong + span')];
 const tramLabels=stubLabels.map(el=>el.textContent);
 const flightLabels=['Ночной полёт · 4:12 по кругу','Над Кёнигсбергом','Полёт начнётся после загрузки'];
 let queued=false,flying=false,quiet=false,complete=false,owned=false;
 const contexts={};
 function prime(){
  // User activation on the actual tap. Music and narration have independent
  // pause controls. Keep the two contexts instead of creating duplicates later.
  for(const name of flying?['music']:['music','speech']){
   try{
    const c=contexts[name]??=new AudioContext();
    c.resume().catch(()=>{});
   }catch{}
  }
  if(!document.hidden){air.volume=.12;owned=true;air.play().catch(()=>{})}
 }
 function release(){
  if(owned)air.pause();
  owned=false;
  for(const name of Object.keys(contexts)){
   contexts[name].close().catch(()=>{});delete contexts[name]
  }
 }
 function paint(){
  ride.hidden=flight.hidden=terms.hidden=queued;stub.hidden=!queued;
  line.hidden=queued&&flying;
  screen.toggleAttribute('data-flight',queued&&flying);
  window.klLoading?.render?.();
  if(queued)stubLabels.forEach((el,i)=>el.textContent=(flying?flightLabels:tramLabels)[i]);
  screen.dataset.counter=queued?'ticket':'open';
  sound.textContent=quiet?'Без звука':'Со звуком';
  sound.setAttribute('aria-pressed',String(!quiet));
  sound.setAttribute('aria-label',quiet?'Включить звук':'Выключить звук')
 }
 function cancel(){
  if(!queued||complete)return;
  queued=false;quiet=false;release();paint()
 }
 function dismiss(){
  cancel();
  complete=true;desk.remove();line.remove();observe.disconnect();
  delete screen.dataset.counter;delete screen.dataset.flight;delete window.klDeparture
 }
 function change(){
  if(screen.hidden||!landing()||screen.dataset.wl==='error')dismiss()
 }
 const observe=new MutationObserver(change);
 observe.observe(screen,{attributes:true,attributeFilter:['data-wl','hidden']});
 ride.onclick=flight.onclick=event=>{
  if(event.currentTarget===flight&&(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey))return;
  event.preventDefault();
  if(queued||complete||screen.dataset.wl==='error'||!landing())return;
  flying=event.currentTarget===flight;queued=true;paint();prime();sound.focus({preventScroll:true});
  if(!flying)dispatchEvent(new Event('kl:seat_reserved'))
 };
 sound.onclick=()=>{
  quiet=!quiet;
  if(quiet)release();else prime();
  paint()
 };
 $('earlyCancel').onclick=()=>{cancel();(flying?flight:ride).focus({preventScroll:true})};
 // Opting for a recording cancels the 3D reservation, even if the click
 // arrives on the same frame the city becomes interactive.
 actions.addEventListener('click',cancel,true);
 addEventListener('hashchange',()=>{if(!complete)change()});
 addEventListener('pagehide',()=>{if(!complete)cancel()});
 document.addEventListener('visibilitychange',()=>{
  if(complete||!queued||!owned)return;
  if(document.hidden)air.pause();else air.play().catch(()=>{})
 });
 const api={
  take(name){const c=contexts[name];delete contexts[name];return c},
  commit(board){
   if(complete)return;
   if(!queued){
    // Leave the ticket counter in place while the whole screen fades out.
    // Removing it here makes the title and progress bar jump on the last frame.
    complete=true;desk.inert=true;delete window.klDeparture;return
   }
   if(!landing()||document.hidden||document.querySelector('dialog[open]')){dismiss();return}
   complete=true;owned=false;desk.inert=true;
   try{board(quiet,flying)}finally{release();delete window.klDeparture}
  }
 };
 window.klDeparture=api;
 change()
})();
