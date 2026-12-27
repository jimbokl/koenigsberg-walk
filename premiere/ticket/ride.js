import {timetable} from '../../rails.js';

// The two chainage lists and five-second dwell match rides.js. The travel
// durations, curves, braking and reverse direction all come from rails.js.
const routes=[
 [16,[24,174,362,605,833,944]],
 [11,[2690,2923,3127,3300,3404]]
];
const dwell=5;
function schedule(world,line){
 const [track,positions]=routes[line],path=world.tracks[track];
 const {run}=timetable(path,positions.map(d=>[null,path.station(d)]),false);
 const legs=[];let cycle=0;
 for(const dir of [1,-1]){
  for(let i=0;i<run.length;i++){
   const stop=dir===1?i:run.length-i,duration=run[Math.min(stop,stop+dir)].duration;
   legs.push({stop,dir,start:cycle,duration,arrival:cycle+duration});
   cycle+=duration+dwell
  }
 }
 return {
  cycle,
  target(start){return Math.max(0,Date.now()/1000-start)%cycle},
  legAt(t){return legs.find(leg=>t<leg.arrival+dwell)},
  // On a terminal the vehicle reverses halfway through its dwell.
  phase(s){
   if(s.wait>0){
    const from=legs.find(l=>l.stop+l.dir===s.stop&&
     (s.stop===0||s.stop===run.length||l.dir===s.dir));
    return from.arrival+dwell-s.wait
   }
   return legs.find(l=>l.stop===s.stop&&l.dir===s.dir).start+s.elapsed
  }
 }
}

export function createRide({world,tours,state,enter,stopGuide,director,music,setSky,msg}){
 let sync=null;
 const schedules=[];
 function join(t,view,turn){
  const {plan,line}=sync,leg=plan.legAt(t);
  const waiting=t>=leg.arrival;
  // restore() accepts elapsed travel time, not a remaining dwell. For a late
  // arrival at a station, enter the last 10 ms and let the normal stop run.
  const elapsed=waiting?leg.duration-.01:t-leg.start;
  const ok=tours.restore({line,mode:'tram',inside:view>=1&&view<=4,view,turn,
   stop:leg.stop,dir:leg.dir,elapsed,wait:0});
  if(ok===false)throw Error('Ride unavailable');
  if(waiting){tours.update(.011);tours.update(t-leg.arrival)}
  sync.phase=t
 }
 function board(ticket,guest){
  const {line,start}=ticket;
  sync=null;enter();director?.end();stopGuide?.();music?.open?.(false);
  setSky({time:2,weather:3,festive:true});
  if(start){
   try{
    const plan=schedules[line]??=schedule(world,line);
    sync={plan,line,start};
    join(plan.target(start),guest?2:3,0);
    msg('Общее время · '+(guest?'Правое':'Левое')+' окно');
    return
   }catch{
    sync=null;msg('Общее время недоступно. Едем от замка.')
   }
  }
  tours.board(line,0,'tram',true);
  tours.shot?.(2)
 }
 function update(dt){
  if(!sync)return;
  // Integrate after normal motion. Never pull someone back after a manual
  // pause, route change, skipped stop or departure from the tram.
  if(state.mode!=='tram'||director?.active?.()){sync=null;return}
  const s=tours.snapshot();
  if(s.line!==sync.line||s.paused||s.mode!=='tram'){sync=null;return}
  const {plan,start}=sync,{cycle}=plan;
  const actual=plan.phase(s);
  const moved=(actual-sync.phase+cycle*1.5)%cycle-cycle*.5;
  if(moved<-.03||moved>Math.max(.16,dt+.03)){sync=null;return}
  sync.phase=actual;
  const target=plan.target(start),lag=(target-actual+cycle*1.5)%cycle-cycle*.5;
  if(lag>1||lag<-.25){
   const pitch=state.pitch;
   try{join(target,s.view,s.turn);state.pitch=pitch}
   catch{sync=null;msg('Едем дальше без синхронизации')}
  }else if(lag>.065){
   // Correct clamped frames and the fractional frame lost at each stop.
   tours.update(lag);sync.phase=plan.phase(tours.snapshot())
  }
 }
 return {board,update}
}
