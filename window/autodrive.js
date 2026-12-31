import {createTracking} from './tracking.js?impact3';
import {calm} from './comfort.js?impact1';
import {drive,fits} from '../motor.js';
import {X,Z} from '../blocks.js';
const {cos,sin,atan2,hypot,min,max,abs,exp}=Math;
const clamp=(v,l,h)=>max(l,min(h,v));
const delta=a=>atan2(sin(a),cos(a));
// The two banks, bridge piers and moored vessels are in the same 1905 grid.
// Green, Köttel, Honey, Smith and Krämer bridges, in that order.
const water=[
 [854,789],[844.6,786.2],[834,780],[825,778],[817,780],[808,785],[797,796],
 [785,811],[774,831],[764,852],[753,875],[743,895],[742,904],[747,914],
 [757,921],[773.3,929.9],[790,940],[810,946],[826,949.1],[846,957],
 [885,971],[925,983],[948,995],[964,997],[985,994],[997,987],[1003,977],
 [1004.7,958],[1006.1,944],[1008.1,932],[1009.8,914],[1010.1,904],
 [1009.4,899],[1007.3,894],[1001,889],[990,882],[968,869],[944,852],
 [931,844],[919.6,835.7],[910,825],[894,811],[886,805.1],[876,799.6],[865,794.5]
];
function circuit(anchors,sigma){
 // Resample in metres before rounding the joins. A cyclic kernel also rounds
 // the seam, so completing a lap never snaps the heading or resets speed.
 const raw=[];
 for(let i=0;i<anchors.length;i++){
  const [x,z]=anchors[i],[a,b]=anchors[(i+1)%anchors.length];
  const n=Math.ceil(hypot(a-x,b-z)/.45);
  for(let j=0;j<n;j++)raw.push([x+(a-x)*j/n,z+(b-z)*j/n])
 }
 const n=raw.length,N=Math.ceil(sigma*3/.45),weights=[];
 for(let j=-N;j<=N;j++)weights.push(exp(-.5*(j*.45/sigma)**2));
 const sum=weights.reduce((a,b)=>a+b),line=[];
 for(let i=0;i<n;i++){
  let x=0,z=0;
  for(let j=-N;j<=N;j++){
   const p=raw[(i+n+j)%n],k=weights[j+N];x+=p[0]*k;z+=p[1]*k
  }
  line.push({x:x/sum,z:z/sum})
 }
 let length=0;
 for(let i=0;i<n;i++){
  const p=line[i],q=line[(i+1)%n];
  p.s=length;p.d=hypot(q.x-p.x,q.z-p.z);length+=p.d;
  p.a=atan2(q.x-p.x,p.z-q.z)
 }
 function at(t){
  const s=(t%length+length)%length;
  let i=0,b=n;
  while(i+1<b){
   const j=(i+b)>>1;
   if(line[j].s>s)b=j;else i=j
  }
  const p=line[i],q=line[(i+1)%n],f=(s-p.s)/p.d;
  return {x:p.x+(q.x-p.x)*f,z:p.z+(q.z-p.z)*f,a:p.a+delta(q.a-p.a)*f}
 }
 return {length,at}
}
function road(world){
 const ring=world.tracks[35],anchors=[];
 for(let i=0;i<Math.round(ring.total);i++){
  const s=ring.total-i,p=ring.at(s);
  // Running opposite the sightseeing tram puts the car on the right.
  // On the north side, pass outside the line of overhead wire poles.
  const blend=clamp(min(s-282,690-s)/34,0,1);
  const d=2.93+2.17*blend*blend*(3-2*blend);
  anchors.push([p.x-d*cos(p.a),p.z-d*sin(p.a)])
 }
 return circuit(anchors,2.1)
}
function river(){return circuit(water.map(([u,v])=>[X(u),Z(v)]),4.6)}
function wet(nav,x,z,a){
 for(const t of [0,2.42,-1.45]){
  if(!nav.valid(x+t*sin(a),z-t*cos(a),'boat',1.14))return false
 }
 return true
}
function bend(path,s){
 const {at}=path;
 let k=0;
 for(const d of [0,4,8,12])k=max(k,abs(delta(at(s+d+2).a-at(s+d-2).a))/4);
 return k
}
// Crossings surveyed on the car lane, in metres from the east gate.
// The red cars travel at 5.25 m/s. Leave enough time to clear the
// junction from rest, including the reversing tram at its northern end.
const crossings=[[94,11,16],[327,1,11],[429,11,14]];
function yieldSpeed(world,path,s){
 for(const [centre,id,space] of crossings){
  const left=centre-space-s;
  if(left<-.05||left>22)continue;
  const point=path.at(centre);
  for(const tram of world.trains||[]){
   const o=tram.object;
   if(tram.i!==id||!o.visible)continue;
   const x=point.x-o.position.x,z=point.z-o.position.z;
   const approaching=x*cos(o.rotation.y)-z*sin(o.rotation.y)>0;
   if(hypot(x,z)<(approaching?54:19))
    return Math.sqrt(max(0,6*(left-.36)))
  }
 }
 return Infinity
}
export function createAutoDrive({world,nav,state,msg,getWeather}){
 const s=state;
 let mode,path,position=0,velocity=0,city,port,track;
 const curtain=document.getElementById('curtain');
 const ice=()=>getWeather?.()===3;
 function stop(){
  if(mode==='car'&&s.mode===mode){s.steer=0;s.speed=0}
  if(track){delete s.carLens;track=null}
  mode=null;velocity=0
 }
 function start(){
  stop();
  if(s.mode!=='car'&&s.mode!=='boat')return false;
  const auto=s.mode==='car';
  path=auto?(city??=road(world)):(port??=river());
  // Start on open water with a view of the exchange and Green Bridge.
  position=auto?0:484;
  const p=path.at(position);
  if(auto?!fits(nav,p.x,p.z,p.a):!wet(nav,p.x,p.z,p.a))return false;
  mode=s.mode;velocity=0;
  if(auto&&!calm())track=createTracking(true);
  Object.assign(s,{x:p.x,z:p.z,yaw:p.a,roll:0,pitch:auto?-.21:ice()?-.038:-.095,h:auto?3.47:ice()?-1.73:-2.17});
  if(auto)Object.assign(s,{heading:p.a,steer:0,speed:0,spin:0});
  return true
 }
 function step(dt){
  const auto=mode==='car',skate=!auto&&ice(),p=path.at(position),turn=bend(path,position);
  const target=min(auto?8.3:skate?6.55:5.25,Math.sqrt((auto?2.45:skate?2.15:1.55)/max(.001,turn)));
  if(auto){
   const look=3.35+s.speed*.21,point=path.at(position+look);
   const angle=delta(atan2(point.x-s.x,s.z-point.z)-s.heading);
   const wheel=clamp(2*sin(angle)*max(.8,s.speed)/(look*min(1.1,.23+.21*max(.8,s.speed))),-1,1);
   const limit=yieldSpeed(world,path,position);
   // Manual steering can pivot in place. Hold the pose while yielding.
   if(limit===0&&s.speed===0)return true;
   const pedal=min(target,limit,s.speed+dt*2.15)/12;
   drive(s,nav,pedal,wheel,false,dt);
   if(s.speed<=0)return limit===0;
   position+=(s.x-p.x)*sin(p.a)-(s.z-p.z)*cos(p.a);
   if(hypot(p.x-s.x,p.z-s.z)>2.8)return false
  }else{
   velocity+=clamp(target-velocity,-1.4*dt,(skate?2.3:1.12)*dt);
   position+=velocity*dt;
   const q=path.at(position);
   if(!wet(nav,q.x,q.z,q.a))return false;
   s.x=q.x;s.z=q.z;s.yaw+=delta(q.a-s.yaw)*(1-exp(-dt*(skate?5:3.6)));
   // Changing weather swaps the boat and skates on the same course.
   // Move between their eye levels at most one metre per second.
   s.h+=clamp((skate?-1.73:-2.17)-s.h,-dt,dt);
   s.pitch+=((skate?-.038:-.095)-s.pitch)*(1-exp(-dt*3))
  }
  position%=path.length;return true
 }
 function update(dt){
  if(!mode||s.mode!==mode){stop();return false}
  let left=dt;
  while(left>1e-8){
   const h=min(left,1/30);
   if(!step(h)){stop();msg('Путь занят · Ручное управление');return false}
   left-=h
  }
  // The lens is separate from the car's pose, steering and collision checks.
  if(track)s.carLens=track(dt,curtain,{x:s.x,z:s.z,a:s.heading},d=>path.at(position+d));
  return true
 }
 return {start,stop,update}
}
