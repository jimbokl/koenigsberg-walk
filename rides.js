import {delta,timetable} from './rails.js';
import {ringIndex} from './history/castle-ring.js';
import {M,X,Z} from './blocks.js';
import {routeMap} from './premiere/route-map.js';
import {citySound} from './citysound.js';
import {coach} from './window/carriage-sound.js?impact1';
import {bindShots} from './premiere/shots-ride.js';
const ambience=citySound();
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
 ]},
 {name:'Вокруг замка',track:ringIndex,loop:true,stops:[
  ['Ворота Альбрехта',0,0],['Замковая площадь',.248,0],['Замковая кирха',.496,1],
  ['Северное крыло',.729,1],['Ворота Альбрехта',1,0]
 ]}
];
const suffix=k=>['','-exchange','-ring'][k];
let ctx,street,cabin,cityGain=.53;
export function cityVolume(value){
 cityGain=value;
 if(street)street.gain.setTargetAtTime(cityGain,ctx.currentTime,.12)
}
const loops=new Map(),retryAt=new Map();
async function loadWheel(name,retry){
 const response=await (window.klFetch??fetch)('./media/'+name+'.mp3',{
  cache:retry?'reload':'default',signal:AbortSignal.timeout?.(15000)
 });
 if(!response.ok)throw Error(response.status);
 const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
 // The full rail and horse loops are 18.6 and 12.3 seconds respectively.
 if(!(buffer.duration>=(name==='rail'?18:12)))throw Error('Incomplete loop');
 const src=ctx.createBufferSource(),gain=ctx.createGain();
 src.loop=true;src.buffer=buffer;gain.gain.value=0;
 if(name==='rail'&&new URLSearchParams(location.search).get('cabinSound')!=='0'){
  try{cabin=coach(ctx,street)}catch{/* The unfiltered loop is still usable. */}
 }
 src.connect(gain);gain.connect(name==='rail'&&cabin?cabin.rail:street);src.start();
 loops.set(name,{src,gain})
}
function streetEnabled(){
 // A missing ambient recording should not silence the independent Web Audio sources.
 const air=$('air');
 return cityGain>0&&(!air.paused||!!air.error)
}
export function mixWheels(state,active,dt=0){
 const audible=active&&ctx&&streetEnabled();
 const wanted=state.mode==='tram'?'rail':state.mode==='carriage'?'horse':null;
 if(audible&&wanted&&performance.now()>=(retryAt.get(wanted)??0)){
  const retry=retryAt.has(wanted);
  retryAt.set(wanted,Infinity); // In flight or already loaded.
  loadWheel(wanted,retry).catch(e=>{
   retryAt.set(wanted,performance.now()+(retry?60000:5000));
   console.warn('Запись недоступна',e)
  })
 }
 const car=wanted==='rail'?state.vehicle:null;
 cabin?.update(car,!!audible&&ctx.state==='running');
 ambience.update(state,dt,ctx,street,!!audible);
 for(const [name,{src,gain}] of loops){
  const horse=name==='horse',on=audible&&state.mode===(horse?'carriage':'tram');
  const speed=on?Math.min(1,state.vehicle.speed/(horse?3.5:7)):0;
  gain.gain.setTargetAtTime(speed>0?Math.sqrt(speed)*(horse?.43:.74):0,ctx.currentTime,.11);
  if(speed)src.playbackRate.setTargetAtTime(.72+.28*speed,ctx.currentTime,.15)
 }
}
export function enableBell(){
 if(!window.AudioContext)return;
 if(!ctx){
  ctx=window.klDeparture?.take('music')??new AudioContext();
  street=ctx.createGain();street.gain.value=cityGain;street.connect(ctx.destination);

 }
 ctx.resume().catch(()=>{});return ctx
}
function bell(horse,pan){
 if(!ctx||!streetEnabled()||ctx.state!=='running')return;
 const passing=pan!==undefined;
 const stereo=passing&&ctx.createStereoPanner?.();
 if(stereo){
  stereo.pan.setValueAtTime(pan,ctx.currentTime);
  stereo.pan.linearRampToValueAtTime(-pan*.5,ctx.currentTime+1.35);
  stereo.connect(street)
 }
 for(let beat of [0,.28])for(let [f,g] of [[841,.062],[1670,.026],[2357,.016],[4220,.003]]){
  const t=ctx.currentTime+beat,n=ctx.createOscillator(),v=ctx.createGain();
  n.frequency.value=horse?1.32*f:passing?.86*f:f;n.connect(v);v.connect(stereo||street);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(passing?.67*g:g,t+.006);
  v.gain.exponentialRampToValueAtTime(.0001,t+(horse?.51:1.55));
  n.start(t);n.stop(t+1.6)
 }
}
export function transportTours(w,s,actions){
 let route,path,stop,next,dir,along,wait,speed,pause,inside,turn,lastTitle,mode,dist=0;
 let rail,elapsed,filteredTurn,seatPitch,snap,terminal,returning,wrapped,left,rightSide,view=0,line=0;
 const {nav}=w;
 const progress=$('rideProgress');
 const showMap=routeMap(w,lines);
 // Timetables and sight lines only depend on the fixed track geometry.
 // Reuse them at the loop boundary, when a missed frame is most visible.
 const schedules=new Map(),lanes=new Map();
 function schedule(k,horse=false){
  const key=k+(horse?lines.length:0);
  if(!schedules.has(key)){
   const r=lines[k],track=w.tracks[r.track];
   const stops=r.stops.map(([n,d,i])=>[n,track.station(d),i]);
   const timings=timetable(track,stops,horse);
   const seconds=timings.run.reduce((s,leg)=>s+leg.duration,2.2+5*(stops.length-2));
   schedules.set(key,{route:{...r,stops},rail:timings,seconds})
  }
  return schedules.get(key)
 }
 let marker=-1,previousDirection=0;
 function routeStrip(){
  progress.replaceChildren();marker=-1;previousDirection=0;
  const start=route.stops[0][1],length=route.stops.at(-1)[1]-start;
  for(const [name,d] of route.stops){
   const dot=document.createElement('i');
   dot.setAttribute('aria-hidden','true');
   dot.style.left=((d-start)/length*100)+'%';dot.title=name;
   progress.append(dot)
  }
 }
 function advanceStrip(which){
  const first=route.stops[0][1],last=route.stops.at(-1)[1];
  const pct=Math.max(0,Math.min(1000,Math.round((along-first)*1000/(last-first))));
  if(marker!==pct){progress.style.setProperty('--along',pct/10+'%');marker=pct}
  if(which===lastTitle&&previousDirection===dir)return;
  previousDirection=dir;
  progress.classList.toggle('back',dir<0);
  $('routes').textContent=(route.loop?'Вокруг замка':dir<0?'К замку':line?'К Бирже':'К собору')+'  ▾';
  const position=route.loop?(which%4+1)+' из 4':(dir>0?which+1:route.stops.length-which)+' из '+route.stops.length;
  progress.title=route.stops[which][0]+' · '+position+' · Показать маршрут';
  progress.setAttribute('aria-label',progress.title)
 }
 // A paused postcard can show a tracking shot between regular seats.
 // Retain that framing until the passenger moves or changes cameras.
 let still=null;
 function pauseRide(p){
  if(!p)still=null;
  pause=p;$('hold').textContent=p?'Ехать':'Пауза';
  $('presentDay').hidden=!p||mode!=='tram'
 }
 function camera(c){
  still=null;
  view=c?1:0;
  snap=true;inside=c;turn=c?0:mode==='tram'?.37:.69;s.pitch=c?(mode==='tram'?-.075:-.10):-.224;
  if(route.loop&&mode==='tram'&&!inside)s.pitch=innerWidth<innerHeight?-.345:-.065;
  $('cab').textContent=c?'Снаружи':mode==='tram'?'Из кабины':'Кучер'
 }
 function board(k,station=0,kind='tram',fromCab=false){
  line=k;mode=kind;
  ({route,rail}=schedule(k,mode==='carriage'));path=w.tracks[route.track];
  if(!lanes.has(k))lanes.set(k,[clearance(-1),clearance(1)]);
  [left,rightSide]=lanes.get(k);
  terminal=returning=wrapped=false;elapsed=dist=0;
  $('ride').classList.toggle('ringTrip',!!route.loop&&mode==='tram');
  stop=route.loop&&station===route.stops.length-1?0:station;
  dir=stop===route.stops.length-1?-1:1;
  next=stop+dir;along=route.stops[stop][1];wait=2.2;speed=0;
  actions.setMode(kind);pauseRide(false);camera(fromCab);
  routeStrip();
  lastTitle=null;w.nav.route=path.path.filter(p=>p.t>=route.stops[0][1]&&p.t<=route.stops.at(-1)[1]).map(p=>M(p.x,p.z));
  const tag=kind==='tram'?'tram':'horse';
  actions.slug(tag+suffix(k)+(inside?'-cab':''));
  update(0)
 }
 function course(dt){
  // A map jump assigns the pedestrian pose before it saves the ride.
  seatPitch=s.pitch;
  const steady=document.documentElement.dataset.motion==='calm';
  const horse=mode==='carriage',dirAngle=dir<0?PI:0;
  const pos=path.at(along),a=path.at(along-dir*1.63),b=path.at(along+dir*1.63);
  const ax=atan2(b.x-a.x,a.z-b.z);
  // A rigid wheelbase follows the chord between the front and rear axles.
  const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5;
  const angle=s.vehicle&&!snap?s.vehicle.a+delta(ax,s.vehicle.a):ax;
  s.vehicle={x,z,a:angle,dist,horse,speed:pause?0:speed,controller:speed/7.1,board:route.loop||dir<0?2:route.track===11?1:0,cab:inside,paused:pause};
  const old=filteredTurn;
  filteredTurn=snap?turn:old+(turn-old)*(1-Math.exp(-dt*(steady?7:12)));
  if(inside){
   const f=horse?.12:view===4?-2.76:view>=2?-.118:2.79;
   const side=view===2?.742:view===3?-.742:0;
   s.x=x+sin(angle)*f+cos(angle)*side;s.z=z-cos(angle)*f+sin(angle)*side;
   const lead=delta(path.at(along+dir*5.7).a+dirAngle,angle)*(steady?.10:.18);
   const target=angle+filteredTurn+lead+(view===4?PI:side*(route.loop?1.99:1.76));
   s.yaw=snap?target:s.yaw+delta(target,s.yaw)*(1-Math.exp(-dt*12));
   s.h=horse?2.45+(steady?0:.017*sin(dist*3.9)):2.071;
  }else if(view===5){
   if(route.loop){
    // A broad orbit, keeping the castle and the moving car in one frame.
    const cx=X(924),cz=Z(695),dx=x-cx,dz=z-cz,angle=Math.atan2(dx,-dz)+filteredTurn-.37;
    const radius=164+Math.hypot(dx,dz)*.55;
    s.x=cx+radius*sin(angle);s.z=cz-radius*cos(angle);s.h=105;
    s.yaw=angle+PI;
    snap=false;return
   }
   // Average the heading over a whole block. A bogie's yaw can change
   // too rapidly on the tight approaches to the bridges.
   const f=path.at(along-dir*36),g=path.at(along+dir*11);
   const v=atan2(g.x-f.x,f.z-g.z)+filteredTurn-.77;
   s.x=f.x-19*cos(v);s.z=f.z-19*sin(v);s.h=47;
   const target=atan2(g.x-s.x,s.z-g.z);
   s.yaw=snap?target:s.yaw+delta(target,s.yaw)*(1-Math.exp(-dt*3.4))
  }else{
   // Follow the track behind the vehicle instead of swinging a rigid boom
   // through buildings. Shoulder clearance is smoothed in distance, not time.
   const d=horse?8.51:11.54;
   const back=along-dir*d*cos(filteredTurn),p=path.at(back);
   const from=path.at(back-dir*5),to=path.at(back+dir*5);
   const right=atan2(to.x-from.x,from.z-to.z);
   const offset=-dir*d*sin(filteredTurn);
   const q=back-rail.start+15,k=Math.floor(q),u=q-k;
   const lane=offset<0?left:rightSide;
   const limit=lane[k]+u*.5*(lane[k+1]-lane[k-1]+u*(2*lane[k-1]-5*lane[k]+4*lane[k+1]-lane[k+2]+u*(3*(lane[k]-lane[k+1])+lane[k+2]-lane[k-1])));
   const reach=Math.abs(offset),ease=Math.max(0,.96-Math.abs(reach-limit));
   const shift=Math.sign(offset)*Math.max(0,Math.min(reach,limit)-ease*ease/3.84);
   s.x=p.x+dir*cos(right)*shift;
   s.z=p.z+dir*sin(right)*shift;
   // Compose the castle on the right, with the tram on the left third.
   const framing=route.loop&&!horse?Math.min(.32,.204*(w.camera?.aspect||1)):0;
   const target=atan2(x-s.x,s.z-z)+framing;
   s.yaw=snap?target:s.yaw+delta(target,s.yaw)*(1-Math.exp(-dt*(steady?4.6:6.4)));
   s.h=horse?3.65:route.loop?5.35:4.52
  }
  snap=false
 }
 function clearance(side){
  const n=Math.ceil(rail.end-rail.start)+32;
  const raw=new Float32Array(n),buff=new Float32Array(n);
  const obstacles=w.sight||[];
  for(let i=0;i<n;i++){
   const t=rail.start+i-15,p=path.at(t);
   // Match the ten metre chord used by the follow camera on bends.
   const a=path.at(t-5),b=path.at(t+5),heading=atan2(b.x-a.x,a.z-b.z);
   const cx=cos(heading)*side,cz=sin(heading)*side;
   let w=0;
   for(let j=.24;j<12;j+=.24){
    const c=nav.cell(p.x+cx*j,p.z+cz*j);
    if(c>=3)break;
    w=j
   }
   // The map stops at the wall. Awnings and enamel signs project
   // over the pavement. Lamps and tree crowns are separate objects.
   w-=2.22;
   for(const o of obstacles){
    const dx=o.x-p.x,dz=o.z-p.z;
    if(Math.abs(dx)>17||Math.abs(dz)>17)continue;
    const lateral=dx*cx+dz*cz;
    if(lateral<=0||lateral-o.r>=w)continue;
    const along=Math.abs(dz*cx-dx*cz);
    // Hold a steady line for an entire row of masts instead of
    // ducking in and out at every post. Taper across curved sections.
    if(along<=o.r+1)w=lateral-o.r;
    else if(o.mast&&along<13.5)w=Math.min(w,Math.max(1.73,lateral-o.r))
   }
   raw[i]=Math.max(0,w)
  }
  // Start tucking the camera in several metres before a façade.
  for(let i=1;i<n;i++)raw[i]=Math.min(raw[i],raw[i-1]+.114);
  for(let i=n-2;i>=0;i--)raw[i]=Math.min(raw[i],raw[i+1]+.114);
  for(let pass=0;pass<3;pass++){
   for(let i=0;i<n;i++){
    let sum=0;
    for(let k=-4;k<=4;k++)sum+=raw[Math.max(0,Math.min(n-1,i+k))];
    buff[i]=Math.max(0,sum/9-.092)
   }
   raw.set(buff)
  }
  return buff
 }
 function arrive(){
  // Gate 0 is both the start and the end of the ring. Several skips
  // can land between two frames, so observers cannot infer a full lap.
  wrapped=!!route.loop&&next===route.stops.length-1;
  stop=wrapped?0:next;
  along=route.stops[stop][1];elapsed=0;
  speed=0;wait=5;terminal=!route.loop&&(stop===0||stop===route.stops.length-1);
  next=stop+(terminal?-dir:dir);bell(mode!=='tram')
 }
 function reverse(){
  terminal=false;
  if(stop===0&&actions.circuit?.()){
   const remaining=wait,fixedView=actions.fixedView?.()?view:null;
   board(1-line,0,mode,inside);
   if(fixedView!=null)selectView(fixedView);
   wait=remaining;returning=true;return
  }
  dir*=-1;snap=true;turn=inside?0:mode==='tram'?.37:.69
 }
 function update(dt){
  if(!pause){
   if(wait>0){
    wait=Math.max(0,wait-dt);
    if(terminal&&wait<=2.5)reverse();
    if(!wait)bell(mode!=='tram')
   }else{
    const leg=rail.run[Math.min(stop,next)];
    elapsed=Math.min(elapsed+dt,leg.duration);
    const v=leg.at(elapsed,dir);
    dist+=Math.abs(v.s-along);along=v.s;speed=v.speed;
    if(elapsed>=leg.duration)arrive()
   }
  }
  const fade=!route.loop&&!pause&&wait>0&&(stop===0||stop===route.stops.length-1)&&returning;
  $('curtain').style.opacity=fade?String(Math.min(1,Math.max(0,1.08-Math.abs(wait-2.5)*2.65))):'0';
  if(!wait)returning=true;
  course(dt);
  if(still)Object.assign(s,still);
  const which=wait?stop:next;
  advanceStrip(which);
  if(which!==lastTitle){
   $('station').textContent=route.stops[which][0];actions.label(route.stops[which][2]);lastTitle=which
  }
  const compact=route.loop&&innerWidth<460;
  const text=pause?(compact?'Пауза':'На паузе'):wait?(compact?'':'Остановка · ')+Math.ceil(wait)+' с':
   (compact?'':'Далее · ')+Math.ceil(Math.abs(along-route.stops[next][1]))+' м';
  if($('remaining').textContent!==text)$('remaining').textContent=text
 }
 function choose(){
  const list=$('lines');list.replaceChildren();
  lines.forEach(({name,stops,track},k)=>{
   const geometry=w.tracks[track],start=geometry.station(stops[0][1]);
   const title=document.createElement('h3');title.textContent=name;list.append(title);
   const tour=document.createElement('button');tour.type='button';tour.dataset.journey=k;
   tour.textContent='С экскурсией';tour.title=k===2?'Вокруг замка с экскурсоводами':'От замка до '+(k?'Биржи':'Ломзе');
   tour.setAttribute('aria-label',k===2?'С экскурсией вокруг замка':'С экскурсией от замка до '+(k?'Биржи':'Ломзе'));
   title.append(tour);
   tour.onclick=()=>{$('itinerary').close();actions.excursion(k)};
   stops.forEach(([n,d],index)=>{
    const b=document.createElement('button');b.textContent=n;
    const sub=document.createElement('span');sub.textContent=Math.round(geometry.station(d)-start)+' м';
    b.append(sub);
    if($('welcome').hidden&&line===k&&index===(wait?stop:next)){
     b.setAttribute('aria-current','step');sub.textContent=wait?'Здесь':'Далее'
    }
    b.onclick=()=>{
     $('itinerary').close();
     const seat=view;
     board(k,index,mode,inside);
     if(mode==='tram'&&seat>1)selectView(seat)
    };
    list.append(b)
   })
  });
  $('itinerary').showModal();
  showMap($('welcome').hidden?{line,along,stop,next,dir,wait,mode}:null,lines.map((_,k)=>schedule(k).seconds))
 }
 progress.onclick=$('routes').onclick=choose;
 $('cab').onclick=()=>{
  actions.manual?.();camera(!inside);
  actions.slug((mode==='tram'?'tram':'horse')+suffix(line)+(inside?'-cab':''))
 };
 $('hold').onclick=()=>pauseRide(!pause);
 $('skip').onclick=()=>{
  if(actions.transferring?.()){pauseRide(false);return}
  if(terminal)reverse();
  arrive();snap=true;returning=true;pauseRide(false);update(0)
 };
 $('leave').onclick=()=>{
  const {x,z,a}=s.vehicle;
  if(!actions.move(x+3.1*cos(a),z+3.1*sin(a))&&!actions.move(x,z))return;
  s.yaw=a;
  if((route.loop||!wait)&&actions.positionLink)actions.positionLink();
  else actions.slug('p'+route.stops[stop][2])
 };
 function shot(n){
  camera(n>=1&&n<=4);view=n;
  if(n===2||n===3)s.pitch=n===2&&route.loop?.25:-.045;
  if(n===5)s.pitch=route.loop?-.466:-.69;
  course(0)
 }
 function selectView(n){
  if(mode!=='tram'||!Number.isInteger(n)||n<0||n>5)return;
  actions.manual?.();shot(n);
  actions.slug('tram'+suffix(line)+['','-cab','-right','-left','-rear','-sky'][n])
 }
 function snapshot(){
  return {line,stop,dir,along,wait,elapsed,mode,inside,view,turn:filteredTurn,pitch:seatPitch,paused:pause,speed,next,wrapped:wrapped&&wait>0}
 }
 function restore(v,{precise=false,still:framing=null}={}){
  if(!v||!Number.isInteger(v.line)||!lines[v.line]||(lines[v.line].loop&&v.dir!==1)||!Number.isInteger(v.stop)||!lines[v.line].stops[v.stop]||
     !['tram','carriage'].includes(v.mode)||![1,-1].includes(v.dir))return false;
  board(v.line,v.stop,v.mode,!!v.inside);
  if(route.stops[v.stop+v.dir]){
   dir=v.dir;next=stop+dir;
   if(Number.isFinite(v.elapsed)&&!v.wait){
    const leg=rail.run[Math.min(stop,next)];
    elapsed=Math.max(0,Math.min(leg.duration,v.elapsed));wait=0;returning=true
   }
  }
  if(precise&&v.wait>0&&Number.isFinite(v.wait)){
   wait=Math.min(5,v.wait);dir=v.dir;
   wrapped=!!route.loop&&stop===0&&v.wrapped===true;
   terminal=!route.loop&&!route.stops[stop+dir];
   next=stop+(terminal?-dir:dir);
   returning=terminal||stop!==0||dir===-1;
   elapsed=speed=0
  }
  snap=true;update(0);
  if(v.mode==='tram'&&Number.isInteger(v.view)&&v.view>=0&&v.view<=5)shot(v.view);
  if(precise&&!v.scenic&&Number.isFinite(v.pitch))s.pitch=Math.max(-1.51,Math.min(1.48,v.pitch));
  if(Number.isFinite(v.turn)){
   turn=precise?delta(v.turn,0):Math.max(-PI,Math.min(PI,v.turn));
   snap=true;update(0)
  }
  if(precise){
   if(v.paused){
    pauseRide(true);
    if(framing){still=framing;Object.assign(s,still)}
   }
   const name=mode==='tram'?'tram':'horse';
   actions.slug(name+suffix(line)+(['','-cab','-right','-left','-rear','-sky'][view]||''))
  }
  return true
 }
 return bindShots({board,update,choose,snapshot,restore,shot,selectView,look(dx){still=null;actions.manual?.();turn+=dx;if(inside)turn=Math.max(-1.28,Math.min(1.28,turn))}},w,bell)
}
