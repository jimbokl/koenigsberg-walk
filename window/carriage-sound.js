// Two axles, 3.26 m apart in the model. Joint spacing is a sound design
// choice, independent of the historical drawing and the display refresh rate.
const spans=[10.8,11.9,10.4,11.7,10.9,12.3,10.2,12.6];
const TAU=2*Math.PI;
function wood(ctx,index){
 const sr=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(sr*.36),sr),a=b.getChannelData(0);
 let seed=6847+87*index,slow=0;
 const depth=[.95,1.04,.89,1.1][index];
 for(let i=0;i<a.length;i++){
  const t=i/sr;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;
  slow+=(noise-slow)*(1-Math.exp(-TAU*1710/sr));
  const body=.45*Math.sin(TAU*(110+depth*8)*t)*Math.exp(-t*23)
   +.35*Math.sin(TAU*depth*196*t)*Math.exp(-t*31)
   +.15*Math.sin(TAU*depth*354*t)*Math.exp(-t*27);
  const contact=(.43*slow+.04*noise)*Math.exp(-t*88);
  const u=Math.max(0,t-.021);
  const frame=(.068*Math.sin(TAU*1163*u)+.033*Math.sin(TAU*2087*u))*Math.exp(-u*38);
  a[i]=(body+contact+frame)*(1-Math.exp(-t*580))*(1-i/a.length)
 }
 return b
}
export function coach(ctx,street){
 const rail=ctx.createBiquadFilter(),room=ctx.createGain();
 rail.type='lowpass';rail.Q.value=-3;rail.frequency.value=14500;
 room.gain.value=0;room.connect(street);rail.connect(street);
 const samples=[];
 let last=null,next=0,n=0,tail=false,awake=false,inside=null;
 function knock(index,strength,pan,at){
  const voice=ctx.createBufferSource(),level=ctx.createGain(),stereo=ctx.createStereoPanner?.();
  voice.buffer=samples[index]??=wood(ctx,index);
  voice.playbackRate.value=.965+index*.024;
  level.gain.value=strength;
  voice.connect(level);
  if(stereo){stereo.pan.value=pan;level.connect(stereo);stereo.connect(room)}
  else level.connect(room);
  voice.onended=()=>{voice.disconnect();level.disconnect();stereo?.disconnect();voice.onended=null};
  voice.start(at)
 }
 function update(car,audible,now=ctx.currentTime){
  const cab=!!car?.cab;
  if(cab!==inside){
   inside=cab;
   rail.frequency.setTargetAtTime(cab?3650:14500,now,.14)
  }
  const moving=!!(cab&&audible&&!car.paused&&!car.horse&&car.speed>.08&&Number.isFinite(car.dist));
  if(moving!==awake){
   awake=moving;
   room.gain.setTargetAtTime(moving?1:0,now,moving?.09:.023)
  }
  if(!moving){last=null;return}
  const d=car.dist;
  if(last===null||d<last||d-last>2){
   n=Math.floor(d/11)%spans.length;tail=false;next=d+4.4
  }
  last=d;
  if(d<next)return;
  // Do not schedule upcoming joints in advance. A pause, camera cut or
  // station skip must never produce a backlog of knocks on resumption.
  const k=Math.min(1,car.speed/7.1);
  const strength=(tail?.083:.113)*Math.sqrt(k)*[.8,.52,.97,.65,.42,.71,.9,.51][n];
  knock((n+Number(tail))%4,strength,tail?.19:-.16,now+.004);
  next+=tail?spans[n]-3.26:3.26;
  if(tail)n=(n+1)%spans.length;
  tail=!tail;
  return true
 }
 return {rail,update}
}
