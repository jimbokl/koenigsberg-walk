import {M} from './blocks.js';
const $=id=>document.getElementById(id);
const {PI,sin,cos,hypot,atan2}=Math;
const lines=[
 {name:'Замок — Собор — Ломзе',track:16,stops:[
  ['У замка',24,0],['Альтштадт',174,7],['Кузнечный мост',362,14],
  ['Кафедральный собор',605,2],['Медовый мост',833,16],['Ломзе',944,10]
 ]},
 {name:'Замок — Кнайпхоф — Биржа',track:11,stops:[
  ['Замковая башня',2690,0],['Лавочный мост',2923,13],['Длинная улица',3127,3],
  ['Зелёный мост',3300,17],['Биржа',3404,4]
 ]}
];
let ctx;
const loops=new Map();
async function loadWheel(name){
 const response=await fetch('./media/'+name+'.mp3');
 const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
 const src=ctx.createBufferSource(),gain=ctx.createGain();
 src.loop=true;src.buffer=buffer;gain.gain.value=0;
 src.connect(gain);gain.connect(ctx.destination);src.start();
 loops.set(name,{src,gain})
}
export function mixWheels(state,active){
 for(const [name,{src,gain}] of loops){
  const horse=name==='horse',on=active&&!$('air').paused&&state.mode===(horse?'carriage':'tram');
  const speed=on?Math.min(1,state.vehicle.speed/(horse?3.5:7)):0;
  gain.gain.setTargetAtTime(speed>0?Math.sqrt(speed)*(horse?.43:.74):0,ctx.currentTime,.11);
  if(speed)src.playbackRate.setTargetAtTime(.72+.28*speed,ctx.currentTime,.15)
 }
}
export function enableBell(){
 if(!window.AudioContext)return;
 if(!ctx){
  ctx=new AudioContext();
  for(let name of ['horse','rail'])loadWheel(name).catch(e=>console.warn('Запись недоступна',e))
 }
 ctx.resume().catch(()=>{})
}
function bell(horse){
 if(!ctx||$('air').paused||ctx.state!=='running')return;
 for(let beat of [0,.28])for(let [f,g] of [[841,.062],[1670,.026],[2357,.016],[4220,.003]]){
  const t=ctx.currentTime+beat,n=ctx.createOscillator(),v=ctx.createGain();
  n.frequency.value=horse?1.32*f:f;n.connect(v);v.connect(ctx.destination);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.006);
  v.gain.exponentialRampToValueAtTime(.0001,t+(horse?.51:1.55));
  n.start(t);n.stop(t+1.6)
 }
}
export function transportTours(w,s,actions){
 let route,path,stop,next,dir,along,wait,speed,pause,inside,turn,lastTitle,mode,dist=0;
 const {nav}=w;
 function pauseRide(p){
  pause=p;$('hold').textContent=p?'Ехать':'Пауза'
 }
 function camera(c){
  inside=c;turn=c?0:mode==='tram'?.37:.69;s.pitch=c?-.12:-.224;
  $('cab').textContent=c?'Снаружи':mode==='tram'?'Из кабины':'Кучер'
 }
 function board(k,station=0,kind='tram',fromCab=false){
  mode=kind;route=lines[k];path=w.tracks[route.track];
  stop=station;dir=stop===route.stops.length-1?-1:1;
  next=stop+dir;along=route.stops[stop][1];wait=2.2;speed=0;
  actions.setMode(kind);pauseRide(false);camera(fromCab);
  $('routes').textContent=(k?'К Бирже':'К собору')+'  ▾';
  lastTitle=null;w.nav.route=path.path.filter(p=>p.t>=route.stops[0][1]&&p.t<=route.stops.at(-1)[1]).map(p=>M(p.x,p.z));
  const tag=kind==='tram'?'tram':'horse';
  actions.slug(tag+(k?'-exchange':'')+(inside?'-cab':''));
  update(0)
 }
 function arrive(){
  stop=next;along=route.stops[stop][1];
  speed=0;wait=5;if(stop===0||stop===route.stops.length-1)dir=-dir;
  next=stop+dir;bell(mode!=='tram')
 }
 function update(dt){
  const horse=mode==='carriage',target=route.stops[next][1];
  if(!pause){
   if(wait>0){
    wait=Math.max(0,wait-dt);
    if(!wait)bell(horse)
   }else{
    const brake=horse?1.1:1.6;
    speed=Math.min(horse?3.52:7.08,speed+dt*brake,Math.sqrt(Math.abs(target-along)*brake*2));
    const step=Math.min(speed*dt,Math.abs(target-along));along+=dir*step;dist+=step;
    if(Math.abs(target-along)<.016)arrive()
   }
  }
  const pos=path.at(along),a=path.at(along-dir*3.82),b=path.at(along+dir*3.82);
  const angle=atan2(b.x-a.x,a.z-b.z);
  s.vehicle={x:pos.x,z:pos.z,a:angle,dist,horse,speed:pause?0:speed,board:dir<0?2:route.track===11?1:0};
  // Keep the trailing camera clear of narrow façades and bridge rails.
  let yaw=angle+turn;
  if(!inside){
   const f=horse?8.51:11.54;
   let fraction=1;
   while(fraction>0&&!nav.valid(pos.x-f*sin(yaw),pos.z+f*cos(yaw),'walk',.45)){
    fraction=Math.max(0,fraction-.125);yaw=angle+turn*fraction
   }
  }
  if(inside){
   const f=horse?.12:2.79;
   s.x=pos.x+sin(angle)*f;s.z=pos.z-cos(angle)*f;
   s.yaw=yaw;s.h=horse?2.45+.03*sin(dist*3.9):2.048
  }else{
   let d=horse?8.51:11.54;
   let cx,cz;
   do{
    cx=pos.x-d*sin(yaw);cz=pos.z+d*cos(yaw);
    if(nav.valid(cx,cz,'walk',.29))break;
    d-=.36
   }while(d>4);
   s.x=cx;s.z=cz;s.yaw=yaw;s.h=horse?3.5:4.7
  }
  const which=wait?stop:next;
  if(which!==lastTitle){
   $('station').textContent=route.stops[which][0];actions.label(route.stops[which][2]);lastTitle=which
  }
  const text=pause?'На паузе':wait?'Остановка · '+Math.ceil(wait)+' с':'Далее · '+Math.ceil(Math.abs(along-route.stops[next][1]))+' м';
  if($('remaining').textContent!==text)$('remaining').textContent=text
 }
 function choose(){
  const list=$('lines');list.replaceChildren();
  lines.forEach(({name,stops},k)=>{
   const title=document.createElement('h3');title.textContent=name;list.append(title);
   stops.forEach(([n,d],index)=>{
    const b=document.createElement('button');b.textContent=n;
    const sub=document.createElement('span');sub.textContent=Math.round(d-stops[0][1])+' м';
    b.append(sub);
    b.onclick=()=>{$('itinerary').close();board(k,index,mode,inside)};
    list.append(b)
   })
  });
  $('itinerary').showModal()
 }
 $('routes').onclick=choose;
 $('cab').onclick=()=>{
  camera(!inside);
  actions.slug((mode==='tram'?'tram':'horse')+(route.track===11?'-exchange':'')+(inside?'-cab':''))
 };
 $('hold').onclick=()=>pauseRide(!pause);
 $('skip').onclick=()=>{arrive();pauseRide(false);update(0)};
 $('leave').onclick=()=>{
  const {x,z,a}=s.vehicle;
  if(!actions.move(x+3.1*cos(a),z+3.1*sin(a)))actions.move(x,z);s.yaw=a;actions.slug('p'+route.stops[stop][2])
 };
 return {board,update,choose,look(dx){turn+=dx;if(inside)turn=Math.max(-1.28,Math.min(1.28,turn))}}
}
