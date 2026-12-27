// Fixed world positions in metres. The river follows the seven bridge midpoints
// on the 1905 plan, the small bell hangs by the stalls near tram stop 24.
const bridges=[[-233,66],[-50,185],[173,305],[158,481],[-407,415],[-280,462],[345,1366]];
const sources=[
 {type:'tower',points:[[-15,359]],h:38,radius:245,level:.16,delay:1.75,wait:83},
 {type:'market',points:[[109,-122],[-159,-129]],h:3,radius:94,level:.084,delay:1.1,wait:33},
 {type:'river',points:bridges,h:-3,radius:113,level:.18,delay:0,wait:6.7}
];

// Finite, gently tapered mono recordings. Three small buffers are reused without
// a looping noise source, a second AudioContext or any network requests.
function synth(ctx,type){
 const rate=22050,river=type==='river',tower=type==='tower';
 const length=river?6.6:tower?6:1.65;
 const buffer=ctx.createBuffer(1,Math.floor(rate*length),rate),data=buffer.getChannelData(0);
 let low=0,high=0;
 const partials=tower?
  [[147,.17,1.8],[293.6,.33,1.12],[295,.08,1.05],[351,.12,.87],[438,.08,.82],[590,.13,.61],[796,.05,.43]]:
  [[1151,.34,.31],[1162,.12,.28],[2137,.14,.16],[2814,.08,.11]];
 for(let i=0;i<data.length;i++){
  const t=i/rate;
  if(river){
   const white=2*Math.random()-1;
   high+=.17*(white-high);low+=.041*(white-low);
   data[i]=(high-low)*(.36+.09*Math.sin(t*3.2)+.06*Math.sin(t*5.7))*Math.sin(Math.PI*t/length)**2
  }else{
   let sample=0;
   for(const [hz,amp,decay] of partials)sample+=amp*Math.sin(2*Math.PI*hz*t)*Math.exp(-t/decay);
   data[i]=sample*(1-Math.exp(-t*(tower?36:116)))*Math.min(1,(length-t)*4)
  }
 }
 return buffer
}
function locate(site,state){
 let dx=0,dz=0,d2=Infinity;
 for(const [x,z] of site.points){
  const u=x-state.x,v=z-state.z,d=u*u+v*v;
  if(d<d2){dx=u;dz=v;d2=d}
 }
 const distance=Math.sqrt(d2+((state.h??2)-site.h)**2);
 const attenuation=Math.max(0,1-(distance/site.radius)**2)**2;
 // Forward is (sin yaw, -cos yaw). Soften the crossing directly over a source.
 const pan=.78*(dx*Math.cos(state.yaw)+dz*Math.sin(state.yaw))/Math.max(14,distance);
 return {pan,volume:site.level*attenuation}
}
export function citySound(){
 const sites=sources.map(s=>({...s,entry:null,next:0}));
 let last=-Infinity,context,bus;
 function quiet(site,t){
  const voice=site.voice;
  if(!voice)return;
  voice.volume.gain.setTargetAtTime(0,t,.045);
  voice.source.stop(t+.32);site.voice=null
 }
 function play(site,now,volume,pan){
  const source=context.createBufferSource(),gain=context.createGain();
  const stereo=context.createStereoPanner?.();
  source.buffer=site.buffer??=synth(context,site.type);
  if(site.type==='river')source.playbackRate.value=.93+Math.random()*.14;
  source.connect(gain);gain.gain.value=volume;
  if(stereo){
   stereo.pan.value=pan;gain.connect(stereo);stereo.connect(bus)
  }else gain.connect(bus);
  site.voice={source,volume:gain,stereo};
  source.onended=()=>{
   source.disconnect();gain.disconnect();stereo?.disconnect();source.onended=null;
   if(site.voice?.source===source)site.voice=null
  };
  source.start(now+.018);
  site.next=now+site.wait*(1+Math.random()*(site.type==='river'?.12:.65))
 }
 function update(state,dt,ctx,output,active){
  const enabled=active&&ctx&&output&&ctx.state==='running';
  if(!enabled&&!bus)return;
  if(!enabled||ctx!==context||output!==bus){
   for(const site of sites){
    if(bus)quiet(site,context.currentTime);
    site.entry=null;
    if(ctx&&ctx!==context)site.next=0
   }
   if(ctx)context=ctx;
   bus=enabled?output:null;last=-Infinity;
   if(!enabled)return
  }
  const now=ctx.currentTime;
  if(now-last<.065)return;
  last=now;
  for(const site of sites){
   const {volume,pan}=locate(site,state);
   if(volume<.001){
    quiet(site,now);site.entry=null;continue
   }
   site.entry??=now;
   if(site.voice){
    site.voice.volume.gain.setTargetAtTime(volume,now,.095);
    site.voice.stereo?.pan.setTargetAtTime(pan,now,.085)
   }else if(now>=site.next&&now>=site.entry+site.delay)play(site,now,volume,pan)
  }
 }
 return {update}
}
