import {X,Z} from '../blocks.js';
import {prepareIsland} from './era/island.js';
import {overlay} from './era/overlay.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
const sweep=t=>mix(t,ease(t),.46);
const bezier=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;

// Keep the cathedral fixed throughout the comparison. The only camera move
// is an explicit departure for the square, over the roofs and down to jump(2).
function overlook(state,aspect){
 const narrow=clamp((1.36-aspect)/.84);
 const x=X(mix(846,848,narrow)),z=Z(mix(957,956,narrow)),h=mix(92,82,narrow);
 const dx=X(mix(906,927,narrow))-x,dz=Z(mix(897,906,narrow))-z;
 Object.assign(state,{x,z,h,roll:0,yaw:Math.atan2(dx,-dz),pitch:Math.atan2(mix(10,0,narrow)-h,Math.hypot(dx,dz))})
}
function approach(state,nav,t){
 const [,,a,b,u,v]=nav.entries[2];
 const [x,z]=nav.nearest(X(a),Z(b),'walk',95)??[X(a),Z(b)];
 const k=ease(t);
 state.x=bezier(state.x,X(873),X(901),x,k);
 state.z=bezier(state.z,Z(939),Z(899),z,k);
 state.h=bezier(state.h,84,38,1.82,k);
 const dx=X(u)-state.x,dz=Z(v)-state.z,r=Math.hypot(dx,dz);
 const aim=ease(clamp(k*2));
 state.yaw=mix(state.yaw,Math.atan2(dx,-dz),aim);
 state.pitch=mix(state.pitch,Math.atan2(1.82+Math.tan(.46)*Math.hypot(X(u)-x,Z(v)-z)-state.h,r),aim)
}

export function createEra({world,state,msg,jump,enter,setMode,getSky,setSky,slug,scene=world.scene,island=world.island,camera=world.camera}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tram=()=>document.querySelector('#modes [data-mode="tram"]');
 let live=null;
 function stop(){release(true)}
 function release(back){
  if(!live)return;
  const {layer,ui,view,sky,route,previous}=live;
  live=null;
  window.removeEventListener('hashchange',stop,true);
  layer.dispose();
  if(sky){
   const current=getSky();
   if(current.time===2&&current.weather===3)setSky({time:sky.time,weather:sky.weather})
  }
  if(back&&state.mode==='fly'){
   if(view.mode!=='fly')setMode(view.mode);
   Object.assign(state,view);
   world.nav.route=route;
   for(const [el,hidden] of previous)el.hidden=hidden
  }
  ui?.remove()
 }
 function seek(f){
  if(!live||live.exit)return;
  live.paused=true;live.motion=null;live.f=clamp(f);
  paint()
 }
 function to(f){
  if(!live||live.exit)return;
  if(reduced.matches||f===live.f){seek(f);return}
  live.paused=false;
  live.motion={to:f,from:live.f,t:0,span:Math.max(.35,Math.abs(live.f-f)*4.9)}
 }
 function play(){
  if(!live||live.exit)return;
  if(live.motion)live.paused=!live.paused;
  else if(live.f===1){live.motion={demo:true,t:0};live.paused=false}
  else {live.motion={to:1,from:live.f,t:0,span:Math.max(.35,(1-live.f)*5.5)};live.paused=false}
 }
 function finish(){
  const ride=live.exit.ride;
  release(false);
  jump(2);
  if(ride)tram()?.click()
 }
 function go(ride){
  if(!live||live.exit)return;
  live.exit={ride,t:0,from:live.f};
  if(reduced.matches)finish();
  else paint()
 }
 function paint(){
  const {layer,ui,f,exit,motion,paused}=live;
  layer.show(f);
  ui.draw(f,!!motion&&!paused,!!exit)
 }
 function update(dt){
  if(!live)return false;
  if(state.mode!=='fly'){stop();return false}
  const s=live,m=s.motion;
  overlook(state,camera.aspect);
  if(s.exit){
   const e=s.exit,duration=(1-e.from)*2.1;
   e.t+=dt;
   if(e.t<duration)s.f=mix(e.from,1,sweep(e.t/duration));
   else{
    s.f=1;
    const t=(e.t-duration)/3.85;
    if(t>=1){finish();return true}
    approach(state,world.nav,t)
   }
  }else if(m&&!s.paused){
   m.t+=dt;
   if(m.demo){
    const t=m.t;
    s.f=1-sweep(clamp((t-1.05)/3.2))+sweep(clamp((t-6.35)/5.5));
    if(t>=11.85)s.motion=null
   }else{
    s.f=mix(m.from,m.to,sweep(clamp(m.t/m.span)));
    if(m.t>=m.span){s.motion=null;s.f=m.to}
   }
  }
  paint();
  return true
 }
 function start(){
  if(live)return true;
  try{
   const layer=prepareIsland(island,scene,world.getQuality?.()==='low');
   const {x,z,h,yaw,pitch,roll,mode}=state;
   const view={x,z,h,yaw,pitch,roll,mode},route=world.nav.route;
   const sky=getSky?.(),change=sky&&(sky.time!==2||sky.weather!==3)&&setSky;
   // Cancel returns to the launcher. Choosing a walk or tram leaves the
   // welcome screen dismissed. Never restore the initial loading state.
   const previous=document.body.dataset.ready==='true'
    ?Array.from(document.querySelectorAll('#welcome,#hud'),el=>[el,el.hidden]):[];
   enter();
   setMode('fly');
   live={layer,view,route,previous,sky:change?sky:null,f:reduced.matches?0:1,motion:reduced.matches?null:{demo:true,t:0}};
   if(change)setSky({time:2,weather:3});
   live.ui=overlay({close(){
    stop();
    if(location.hash==='#era')slug?.('island')
   },go,seek,play,to,hasTram:!!tram()});
   window.addEventListener('hashchange',stop,true);
   update(0);
   return true
  }catch(err){
   console.warn('Вернуть город',err);
   stop();msg?.('Сравнение эпох недоступно');
   return false
  }
 }
 return {start,update,stop,active:()=>!!live}
}

// A small two-part intertitle, driven by the same leg clock as the houses.
// No timers, input capture, speech, focus changes or global stylesheet.
function turnTitle(){
 const title=document.createElement('div');
 title.id='klEraTurn';
 title.setAttribute('role','status');
 title.setAttribute('aria-atomic','true');
 title.innerHTML=`<style>
 #klEraTurn{
  position:fixed;left:var(--pad,28px);top:calc(94px + env(safe-area-inset-top));
  width:max-content;max-width:95vw;pointer-events:none;user-select:none;
  text-shadow:0 1px 5px #071521,0 1px 16px #081529;color:#fffbef;
  text-align:center;isolation:isolate;padding:7px 12px;
 }
 #klEraTurn::before{
  content:"";position:absolute;inset:-28% -20%;z-index:-1;
  background:radial-gradient(ellipse,#0b1922ee 8%,#0b1922a8 42%,transparent 73%)
 }
 #klEraTurn b{
  display:flex;align-items:center;gap:12px;white-space:nowrap;
  font:400 clamp(26px,2.4vw,48px)/1.2 Koenigsberg,Georgia,serif
 }
 #klEraTurn b::before,#klEraTurn b::after{
  content:"";height:1px;flex:1;min-width:20px;
  background:linear-gradient(90deg,transparent,#f3d09a)
 }
 #klEraTurn b::after{transform:rotate(180deg)}
 #klEraTurn span{color:#ffe0a6;font:550 clamp(13px,1vw,21px)/1.6 Golos,sans-serif}
 body:has(dialog[open],#concert:not([hidden]),#hud.clean,#hud.sleep,#message.show) #klEraTurn{visibility:hidden}
 @media(max-width:1090px){#klEraTurn{top:calc(145px + env(safe-area-inset-top))}}
 @media(max-width:650px){#klEraTurn{top:calc(164px + env(safe-area-inset-top));left:50%;transform:translateX(-50%)}}
 @media(max-height:600px){
  #klEraTurn{top:calc(68px + env(safe-area-inset-top));left:10px;transform:none;padding:2px 6px}
  #klEraTurn b{font-size:23px}
  #klEraTurn span{font-size:12px}
 }
 @media(max-height:600px) and (max-width:469px){
  #klEraTurn{top:calc(156px + env(safe-area-inset-top));left:50%;transform:translateX(-50%)}
 }
 @media(max-height:385px) and (min-width:470px) and (max-width:720px){
  #klEraTurn{top:calc(54px + env(safe-area-inset-top));display:flex;align-items:center;gap:8px}
  #klEraTurn b{font-size:18px}
  #klEraTurn b::before,#klEraTurn b::after{display:none}
  #klEraTurn span{font-size:11px}
 }
 @media(max-height:350px) and (max-width:720px),(max-height:490px) and (max-width:469px){
  body:has(#tramCaptions:not([hidden])) #klEraTurn{visibility:hidden}
 }
 </style><b></b><span></span>`;
 const place=title.querySelector('b'),date=title.querySelector('span');
 let current;
 document.body.append(title);
 return {remove:()=>title.remove(),show(t){
  const park=t<5.2;
  if(current!==park){
   current=park;
   place.textContent=park?'Остров Канта':'Кнайпхоф';
   date.textContent=park?'Сегодня · условный вид парка':'Начало XX века · реконструкция'
  }
  const value=park?Math.min((t-.35)/.8,(5.2-t)/.55):Math.min((t-5.2)/.55,(8-t)/.58);
  title.style.opacity=ease(clamp(value)).toFixed(3)
 }}
}

// The guide's 'park' cue begins at the cathedral. Its second line carries
// over the departure bell, before 'close' at 632 m. Only use the existing
// outbound leg's elapsed time. The driver owns motion, view and all stops.
export function createEraTurn({world,state}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const album=document.getElementById('album');
 let layer=null,title=null,observer=null,failed=false,warmed=false;
 function stop(){
  observer?.disconnect();observer=null;
  title?.remove();title=null;
  const old=layer;layer=null;warmed=false;
  old?.dispose()
 }
 function update(ride,storyActive,resume=false){
  if(failed)return;
  if(!storyActive||state.mode!=='tram'||ride?.mode!=='tram'||ride.line!==0||
   ride.dir!==1||ride.stop!==3||ride.next!==4||reduced.matches||(title&&ride.wait)||
   !Number.isFinite(ride.elapsed)||ride.elapsed>=8){
   if(layer)stop();
   return
  }
  const t=ride.elapsed;
  try{
   if(!layer){
    // Prepare once during the normal stop, off screen. Do not cut into
    // the middle of the scene if the optional import arrived too late.
    // The host can explicitly restore a saved story, even on pause.
    if((!resume&&(t>.35||ride.paused))||ride.wait>4.7)return;
    const rail=world.tracks[16].path.filter(p=>p.t>=485&&p.t<=828);
    if(!rail.length)throw Error('Нет пути у собора');
    const lite=world.getQuality?.()==='low'||navigator.deviceMemory<=4;
    layer=prepareIsland(world.island,world.scene,lite,rail)
   }
   if(!warmed&&ride.wait>1&&ride.wait<4.5){
    warmed=true;
    layer.warm(world.gl,world.camera)
   }
   if(ride.wait||t<=0||album?.open)return;
   if(!title){
    title=turnTitle();
    dispatchEvent(new Event('kl:story_moment'));
    // The album can photograph the same 3D world from a different angle
    // while motion() is suspended. Unstage the park before its next RAF.
    if(album){
     observer=new MutationObserver(()=>{if(album.open)layer?.show(1)});
     observer.observe(album,{attributes:true,attributeFilter:['open']})
    }
   }
   if(t<7.8)layer.show(1-sweep(clamp(t/2.5))+sweep(clamp((t-4.9)/2.9)));
   else layer.show(1);
   title.show(t)
  }catch(error){
   failed=true;stop();
   console.warn('Остров из окна трамвая',error)
  }
 }
 return {update,stop,active:()=>!!title}
}
