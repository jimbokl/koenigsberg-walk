const $=id=>document.getElementById(id);
export function createDirector({tours,state,music,nightSky,stopGuide,msg}){
 let active=false,auto=true,timer,lock,requesting=false,elapsed=0,shot=0,transition=0,switched=false,full=false;
 const shots=[0,1,0,5,0,1,4,0,1,5,0],beats=[38,54,49,32,63,42,30,53,56,36,47];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hud=$('hud'),curtain=$('curtain');
 async function awake(){
  if(!active||document.hidden||lock||requesting||!navigator.wakeLock)return;
  requesting=true;
  try{
   const lease=await navigator.wakeLock.request('screen');
   if(!active){await lease.release();return}
   lock=lease;lease.addEventListener('release',()=>{if(lock===lease)lock=null})
  }catch{}finally{requesting=false}
 }
 function reveal(){
  if(!active)return;
  hud.classList.remove('sleep');document.body.classList.remove('sleeping');
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(!active||document.querySelector('dialog[open]')||!$('concert').hidden||tours.snapshot().paused)return;
   hud.classList.add('sleep');document.body.classList.add('sleeping')
  },4400)
 }
 function changeAuto(value){
  auto=value;
  $('autoViews').setAttribute('aria-pressed',String(value));
  $('autoViews').title=value?'Оставить текущую камеру':'Чередовать камеры';
  $('autoViews').lastChild.textContent=value?'Авто':'Вручную';
  elapsed=0;transition=0;reveal()
 }
 function end(exitFull=true){
  if(!active)return;
  active=false;clearTimeout(timer);transition=0;
  hud.classList.remove('sleep','clean');document.body.classList.remove('sleeping','cinema');
  curtain.style.opacity=0;
  if(lock){lock.release().catch(()=>{});lock=null}
  $('night').setAttribute('aria-pressed','false');
  $('night').lastChild.textContent='Ночной рейс';
  if(exitFull&&full&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  if(state.mode==='tram'&&tours.snapshot().view>1)tours.shot(0);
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
  awake();
  if(document.fullscreenEnabled&&!document.fullscreenElement){
   full=true;document.documentElement.requestFullscreen().catch(()=>{full=false})
  }
  msg('Ночной рейс · Коснитесь экрана, чтобы вернуть управление')
 }
 function update(dt){
  if(!active)return;
  const r=tours.snapshot();
  if(state.mode!=='tram'){end();return}
  if(!auto||r.paused)return;
  if(r.wait>0){transition=0;return}
  elapsed+=dt;
  if(elapsed<beats[shot]&&!transition)return;
  if(!transition){transition=.001;switched=false}
  transition+=dt;
  if(!switched&&transition>=.58){
   shot=(shot+1)%shots.length;tours.shot(shots[shot]);
   switched=true;elapsed=0
  }
  const fade=Math.min(1,Math.max(0,1.15-Math.abs(transition-.58)*1.96));
  curtain.style.opacity=String(fade*fade*(3-2*fade));
  if(transition>=1.18)transition=0
 }
 function circuit(){
  if(!active)return false;
  const current=tours.snapshot();
  if(auto)nightSky(current.line===0?3:2);
  return true
 }
 for(const evt of ['pointermove','pointerdown','keydown','focusin','click'])addEventListener(evt,reveal,{capture:true,passive:true});
 for(const id of ['cab','routes'])$(id).addEventListener('click',()=>{if(active)changeAuto(false)});
 document.addEventListener('fullscreenchange',()=>{if(active&&full&&!document.fullscreenElement)end(false)});
 document.addEventListener('visibilitychange',awake);
 $('autoViews').onclick=()=>changeAuto(!auto);
 $('night').onclick=start;
 return {start,end,update,circuit,reveal,active:()=>active,manual:()=>active&&changeAuto(false)}
}
