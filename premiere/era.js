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
