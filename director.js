const $=id=>document.getElementById(id);
// Prepare alongside the city. Offline or disabled, the original director
// still runs; loading the film is not a prerequisite for boarding or guiding.
const options=new URLSearchParams(location.search);
const program=options.get('extras')==='0'||options.get('cinematicDirector')==='0'
 ?null:import('./premiere/shots.js').catch(()=>null);
export function createDirector({tours,state,music,nightSky,stopGuide,msg}){
 let skyPaused=null,active=false,auto=true,timer,lock,requesting=false,elapsed=0,shot=0,transition=0,switched=false,full=false;
 const shots=[0,1,0,5,0,1,4,0,1,5,0],beats=[38,54,49,32,63,42,30,53,56,36,47];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hud=$('hud'),curtain=$('curtain');
 let film,pressed=false,cameraX,cameraZ,lastMask='0';
 program?.then(module=>{
  if(!module)return;
  film=module.createShots(tours,state,curtain,options);
  if(active&&auto)film?.start()
 });
 async function awake(){
  if((!active&&!skyPaused)||document.hidden||lock||requesting||!navigator.wakeLock)return;
  requesting=true;
  try{
   const lease=await navigator.wakeLock.request('screen');
   if(!active&&!skyPaused){await lease.release();return}
   lock=lease;lease.addEventListener('release',()=>{if(lock===lease)lock=null})
  }catch{}finally{requesting=false}
 }
 function reveal(){
  if(!active&&!skyPaused)return;
  hud.classList.remove('sleep');document.body.classList.remove('sleeping');
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if((!active&&!skyPaused)||document.querySelector('dialog[open]')||!$('concert').hidden||(skyPaused?skyPaused():tours.snapshot().paused))return;
   hud.classList.add('sleep');document.body.classList.add('sleeping')
  },4400)
 }
 function changeAuto(value){
  if(active&&film){
   if(value)film.start();
   else if(auto)film.manual()
  }
  auto=value;
  $('autoViews').setAttribute('aria-pressed',String(value));
  $('autoViews').title=value?'Оставить текущую камеру':'Чередовать камеры';
  $('autoViews').lastChild.textContent=value?'Автосмена':'Вручную';
  lastMask='0';elapsed=0;transition=0;reveal()
 }
 function end(exitFull=true){
  if(!active&&!skyPaused)return;
  // move() may already have positioned the next walk or aerial view.
  const reset=active&&state.x===cameraX&&state.z===cameraZ&&(film?.composed()||tours.snapshot().view>1&&auto);
  if(active)film?.clear();
  active=false;skyPaused=null;clearTimeout(timer);transition=0;pressed=false;
  hud.classList.remove('sleep','clean');document.body.classList.remove('sleeping','cinema');
  curtain.style.opacity=0;
  if(lock){lock.release().catch(()=>{});lock=null}
  $('night').setAttribute('aria-pressed','false');
  $('night').lastChild.textContent='Ночной рейс';
  if(exitFull&&full&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  if(state.mode==='tram'&&reset)tours.shot(tours.snapshot().view===1?1:0);
  full=false
 }
 function start(){
  if(active){end();return}
  stopGuide();music.open(false);music.start();
  if(state.mode!=='tram')tours.board(0);
  if(tours.snapshot().paused)$('hold').click();
  active=true;elapsed=shot=transition=0;changeAuto(!reduced.matches);
  nightSky(2);hud.classList.remove('clean');document.body.classList.add('cinema');
  $('night').setAttribute('aria-pressed','true');$('night').lastChild.textContent='Завершить рейс';
  screen();
  msg('Ночной рейс · Коснитесь экрана, чтобы вернуть управление')
 }
 function screen(){
  awake();
  if(document.fullscreenEnabled&&!document.fullscreenElement){
   full=true;document.documentElement.requestFullscreen().catch(()=>{full=false})
  }
 }
 // The flight has its own camera. Only the screen, playlist and HUD are shared.
 function startSky(isPaused,gesture){
  skyPaused=isPaused;
  hud.classList.remove('clean');document.body.classList.add('cinema');
  music.open(false);reveal();awake();
  if(gesture)skySound()
 }
 function skySound(){
  if(!skyPaused)return;
  music.start();screen();reveal()
 }
 function update(dt){
  if(!active)return;
  const r=tours.snapshot();
  if(state.mode!=='tram'){end();return}
  // The trip resets the curtain on pause. Keep the actual film frame,
  // including a partial dissolve or the masked instant of a turnaround.
  if(auto&&r.paused)curtain.style.opacity=lastMask;
  // The maximum application step is 80 ms. Cover the whole flip frame
  // even when a slow device steps past the exact midpoint of a dwell.
  if(r.wait>0&&Math.abs(r.wait-2.5)<.09&&+curtain.style.opacity>0)curtain.style.opacity='1';
  if(film){
   film.update(dt,r,auto,pressed);lastMask=curtain.style.opacity;
   cameraX=state.x;cameraZ=state.z;return
  }
  lastMask=curtain.style.opacity;
  cameraX=state.x;cameraZ=state.z;
  if(!auto||r.paused)return;
  if(r.wait>0){transition=0;return}
  elapsed+=dt;
  if(elapsed<beats[shot]&&!transition)return;
  if(!transition){transition=.001;switched=false}
  transition+=dt;
  if(!switched&&transition>=.58){
   if(pressed){transition=elapsed=0;return}
   shot=(shot+1)%shots.length;tours.shot(shots[shot]);
   switched=true;elapsed=0
  }
  const fade=Math.min(1,Math.max(0,1.17-Math.abs(transition-.58)*1.96));
  lastMask=curtain.style.opacity=String(fade*fade*(3-2*fade));
  if(transition>=1.18)transition=0
 }
 function circuit(){
  if(!active)return false;
  const current=tours.snapshot();
  if(auto)nightSky(current.line===0?3:2);
  return true
 }
 for(const evt of ['pointermove','pointerdown','keydown','focusin','click'])addEventListener(evt,reveal,{capture:true,passive:true});
 addEventListener('pointerdown',e=>{if(active&&e.isPrimary&&e.target.id==='city')pressed=true},true);
 for(const evt of ['pointerup','pointercancel'])addEventListener(evt,e=>{if(e.isPrimary)pressed=false},true);
 // Clicking the canvas blurs the focused HUD button after pointerdown.
 addEventListener('blur',()=>{pressed=false});
 // Inspecting the stops is a pause, not a request for manual framing.
 function select(){
  if(!active)return;
  film?.clear();
  changeAuto(false);
  curtain.style.opacity='0'
 }
 $('cab').addEventListener('click',select);
 $('skip').addEventListener('click',()=>{if(active)film?.clear()});
 // A followed link owns its camera. Internal route slugs use replaceState.
 addEventListener('hashchange',()=>{if(active)end()});
 reduced.addEventListener('change',()=>{if(active&&reduced.matches)changeAuto(false)});
 document.addEventListener('fullscreenchange',()=>{if(active&&full&&!document.fullscreenElement)end(false)});
 document.addEventListener('visibilitychange',awake);
 $('autoViews').onclick=()=>changeAuto(!auto);
 $('night').onclick=start;
 return {start,startSky,skySound,end,update,circuit,reveal,select,fixedView:()=>active&&!auto,automatic:()=>active&&auto,active:()=>active||!!skyPaused,manual:()=>active&&auto&&changeAuto(false)}
}
