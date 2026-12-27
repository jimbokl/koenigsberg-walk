import {createTracking,dissolve} from '../window/tracking.js?impact3';
import {ringIndex} from '../history/castle-ring.js';
import {railway} from './shots-ride.js';
import {crossing,apartment,junction,wheelFaces} from './shots-set.js';

const {sin,cos,atan2,hypot,PI}=Math;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const view={handle:1,axle:0,rise:0,meet:1,corner:1,street:0,bridge:5,cab:1,room:5,
 gate:2,lead:0,rear:4,roofs:5,aisle:2,follow:0,bank:5};

// Seconds from departure, indexed by the actual stop. Shots never own the
// timetable. A dwell, a late boarding and starting on line 1 all keep sync.
// The first outbound trip on each line has a denser edit than the TV loop.
const east=[
 [[4.5,'handle'],[11.5,'axle'],[18.5,'rise']],
 [[3.5,'meet'],[18,'street'],[32,'bridge']],
 [[11,'cab'],[34,'follow'],[41,'room']],
 [[2,'lead'],[15,'rear'],[27,'rise'],[39,'roofs']],
 [[3,'bank'],[16,'cab']]
];
const castle=[
 [[7,'gate'],[17,'lead'],[26,'roofs']],
 [[10,'follow'],[19,'cab'],[32,'street']],
 [[5,'gate'],[17,'roofs'],[26,'lead']],
 [[9,'gate'],[21,'follow'],[30,'cab'],[36,'gate']]
];
const west=[
 [[4,'rise'],[15,'meet'],[29,'follow']],
 [[4,'street'],[16,'roofs'],[29,'rear']],
 [[8,'aisle'],[17,'lead']],
 [[2,'bank'],[16,'cab']]
];
const returnEast=[null,[[6,'lead'],[19,'handle']],[[22,'aisle']],
 [[4,'rear'],[25,'roofs'],[41,'cab']],[[8,'follow'],[32,'street']],[[5,'lead']]];
const returnWest=[null,[[6,'rear'],[26,'handle']],[[5,'follow'],[26,'lead']],
 [[9,'roofs']],[[6,'street'],[16,'rise']]];
const lateEast=[[[8,'rise']],[[3.5,'meet'],[32,'bridge']],[[12,'cab'],[41,'room']],
 [[2,'follow'],[20,'rear'],[33,'roofs']],[[5,'bank'],[17,'cab']]];
const lateWest=[[[15,'meet'],[30,'follow']],[[7,'roofs'],[26,'aisle']],[[10,'lead']],[[5,'bank'],[16,'cab']]];

export function createShots(tours,state,curtain,options){
 const binding=railway(tours);
 if(!binding)return;
 const {world,bell}=binding;
 const scene=world.scene||world.trains?.[0]?.object.parent;
 if(!world.tracks||!scene)return;
 const meeting=options.get('meetingTram')!=='0',interior=options.get('shotWindow')!=='0';
 const rooms=new Map();
 let other,wheels,windowSet,shot,clock=0,cut,last,route,release,first=[true,true];
 let coach,opening;
 const width=()=>world.camera.aspect;
 function frameWindow(){
  const aspect=width(),portrait=aspect<1;
  // Fit a rotation or split-screen resize without accumulating scenery.
  if(!rooms.has(portrait))rooms.set(portrait,apartment(scene,aspect));
  if(windowSet)windowSet.room.visible=false;
  windowSet=rooms.get(portrait);
  windowSet.room.scale.x=aspect/windowSet.aspect;
  windowSet.room.visible=true
 }
 function hide(){
  if(windowSet)windowSet.room.visible=false;
  if(wheels)wheels.visible=false;
  windowSet=null;other?.hide()
 }
 function clear(){
  hide();shot=cut=last=release=coach=null;clock=0;opening=null
 }
 function start(scenic=false){
  clear();first=[true,true];route=world.nav.route;
  // Joining between cues should not mean watching the same seat for a minute.
  if(scenic&&state.mode==='tram')opening=0
 }
 function manual(){
  if(!shot||shot==='cab'||shot==='follow'){clear();return}
  // Hand the lens back under a short mask. Keep input received during the fade.
  release={time:0,turn:tours.snapshot().turn,pitch:state.pitch,tilt:0};cut=null
 }
 function mask(u){
  curtain.style.opacity=String(Math.max(+curtain.style.opacity,smooth(u)))
 }
 function take(name,r){
  hide();shot=name;clock=0;
  if(name==='meet'){
   if(meeting)other??=crossing(world,bell);
   if(!other?.begin(r))shot='corner'
  }
  tours.shot(view[shot])
 }
 function paint(r){
  const v=state.vehicle,path=world.tracks[r.line===2?ringIndex:r.line?11:16],dir=r.dir,t=clock;
  const point=d=>path.at(r.along+dir*d);
  const local=(f,side,h,yaw,pitch)=>{
   state.x=v.x+sin(v.a)*f+cos(v.a)*side;
   state.z=v.z-cos(v.a)*f+sin(v.a)*side;
   state.h=h;state.yaw=v.a+yaw;state.pitch=pitch
  };
  const aim=(x,z,h,target,y,offset=0)=>{
   state.x=x;state.z=z;state.h=h;
   state.yaw=atan2(target.x-x,z-target.z)+offset;
   state.pitch=atan2(y-h,hypot(target.x-x,target.z-z))
  };
  switch(shot){
   case 'handle':{
    const u=smooth((t-.8)/5.7);
    local(2.84,-.04,2.1,-.28+.28*u,-.57+.51*u);break
   }
   case 'axle':{
    const u=smooth(t/7);
    wheels??=wheelFaces(world.trains[0].object);wheels.visible=true;
    for(const face of wheels.children)face.rotation.z=-v.dist/.33;
    local(-2.87-.87*u,-2.16,.27+.93*u,.65-.16*u,.038+.21*u);break
   }
   case 'rise':{
    const u=smooth(t/12),p=point(-10.6);
    aim(p.x,p.z,.41+3.46*u,v,1.94);break
   }
   case 'corner': // An occupied junction. Stay in the cab and glance down the street.
   case 'meet':{
    const gap=junction[r.line]-r.along;
    const pan=.13*smooth((45-gap)/21)-.26*smooth((22-gap)/13)+.13*smooth((8-gap)/14);
    if(!r.line&&shot==='meet')local(3.1,1.30,2.08,atan2(10.8,gap-3.1),-.076);
    else local(2.79,0,2.08,pan,-.076);
    other?.update(r,state);break
   }
   case 'street':{
    const p=point(6.7),g=point(24);
    aim(p.x,p.z,(r.line?1.27:.51)+1.18*smooth(t/10),g,2.38);break
   }
   case 'bridge':{
    // Stay upstream of the bridge tower so it never hides the tram.
    const u=smooth(t/17);
    aim(-74+8*u,141+11*u,10.5+5*u,v,2.35);break
   }
   case 'room':{
    const u=smooth(t/14);
    const yaw=2.208,pitch=-.167;
    if(interior){
     frameWindow();
     const {room,halo}=windowSet;
     room.position.set(-54,8.7,322);room.rotation.y=-yaw;
     halo.material.opacity=.79+.05*sin(7*t)+.042*sin(11*t)
    }
    const f=.048*u;
    state.x=-54+f*sin(yaw);state.z=322-f*cos(yaw);
    state.h=8.7;state.yaw=yaw;state.pitch=pitch;break
   }
   case 'lead':{
    const p=point(12.6);
    aim(p.x,p.z,1.17+1.67*smooth(t/14),v,1.98);break
   }
   case 'rear':{
    local(-2.76,0,2.07,PI,-.046);break
   }
   case 'aisle':{
    const u=smooth(t/9);
    local(-1.09,.05,1.96,.29+.57*u,-.035);break
   }
   case 'roofs':{
    if(r.line===2)break;
    const p=point(-41),g=point(19);
    aim(p.x,p.z,50+9*smooth(t/17),g,4);break
   }
   case 'bank':{
    const u=smooth(t/13);
    if(r.line)aim(-379-8*u,447,9.5+2*u,v,2.46);
    else aim(154+9*u,452,6+3*u,v,2.58);
    break
   }
  }
 }
 function update(dt,r,auto,pressed){
  if(route!==world.nav.route){
   clear();route=world.nav.route
  }
  const reverse=last&&last.dir!==r.dir;
  if(reverse){
   clear();if(auto)tours.shot(0)
  }
  if(state.mode==='carriage'){
   const path=world.tracks[r.line===2?ringIndex:r.line?11:16];
   coach??=createTracking(!!reverse);
   const pose=coach(r.paused?0:dt,curtain,state.vehicle,d=>path.at(r.along+r.dir*d),tours.shot);
   if(pose){shot='coach';Object.assign(state,pose)}
   last=r;return
  }
  if(r.dir<0)first[r.line]=false;
  if(!auto&&!release){last=r;return}
  if(release){
   const f=release.time+=dt;
   mask(1.55-Math.abs(f-.23)*6.75);
   if(shot)release.tilt+=state.pitch-release.pitch;
   if(shot&&f>=.23){
    hide();shot=null;
    tours.shot(r.inside?1:0);tours.look(r.turn-release.turn);state.pitch+=release.tilt
   }
   if(f>=.46)release=null
  }else if(!r.paused&&!r.wait){
   const plan=r.line===2?castle:r.dir<0?(r.line?returnWest:returnEast):
    first[r.line]?(r.line?west:east):(r.line?lateWest:lateEast);
   // Give a nearby location-specific cue priority over the introductory cut.
   if(opening===0&&last?.stop===r.stop&&(plan[r.stop]||[]).some(([at])=>at-.47>last.elapsed&&at<r.elapsed+4))opening=null;
   // Fire only on crossing a cue, never catch up missed cuts after a jump.
   if(!cut&&!pressed&&last&&last.stop===r.stop&&last.dir===r.dir){
    for(const [at,name] of plan[r.stop]||[]){
     if(last.elapsed<at-.47&&r.elapsed>=at-.47){
      opening=null;cut={at,name};break
     }
    }
   }
   if(cut){
    const d=r.elapsed-cut.at;
    dissolve(curtain,d);
    if(d>=0&&cut.name){
     if(!pressed)take(cut.name,r);
     cut.name=null
    }
    if(d>=.47)cut=null
   }
  }
  if(opening!==null&&!r.paused){
   const before=opening;
   opening+=dt;
   dissolve(curtain,opening-.48);
   if(before<.48&&opening>=.48&&!pressed)take(r.inside?'follow':'cab',r);
   if(opening>=.96)opening=null
  }
  if(!r.paused)clock+=dt;
  if(shot)paint(r);
  if(release)release.pitch=state.pitch;
  last=r
 }
 return {start,clear,manual,update,composed:()=>!!shot}
}
