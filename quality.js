// One set of budgets for both renderers. Snow reserves another 20% for midnight.
const profiles={
 low:   {pixels:650000, dpr:1.15,shadow:512, flakes:600, far:710, details:280, tram:130, smoke:5, shops:16,rooms:3},
 medium:{pixels:1260000,dpr:1.55,shadow:1536,flakes:1800,far:895, details:395, tram:210, smoke:12,shops:40,rooms:8},
 high:  {pixels:2350000,dpr:1.92,shadow:3072,flakes:3650,far:1150,details:545, tram:290, smoke:25,shops:70,rooms:16}
};
const levels=Object.keys(profiles),preference='kenigsberg.quality',learned=preference+'.learned';
function read(key,fallback){
 try{const item=localStorage.getItem(key);if(levels.includes(item))return item}catch{}
 return fallback
}
function remember(key,value){try{localStorage.setItem(key,value)}catch{}}
export function limitedDevice(){
 return typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches&&(
  navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4)
}
export function quality(gl,onChange){
 const backend=document.documentElement.dataset.engine;
 const override=new URLSearchParams(location.search).get('quality');
 let mode=levels.includes(override)||override==='auto'?override:read(preference,'auto');
 let saved=read(learned,limitedDevice()?'low':'medium'),active=mode==='auto'?saved:mode;
 const debug=new URLSearchParams(location.search).get('perf')==='1';
 let panel;
 if(debug){
  panel=document.createElement('pre');panel.id='perf';
  panel.style.cssText='position:fixed;top:clamp(82px,13vh,122px);left:8px;z-index:500;pointer-events:none;color:#fff4d0;background:#101721d9;border-radius:8px;padding:8px 11px;font:12px/1.5 monospace;white-space:pre';
  panel.textContent=backend+' · '+active+' · …';document.body.append(panel)
 }
 let last=0,start=0,slow=0,fast=0,hold=0,first=0,worst=0;
 const samples=[];
 let stats={};
 function change(next){
  slow=fast=last=0;samples.length=0;
  if(active===next)return;
  active=next;hold=performance.now()+12000;onChange(profiles[active])
 }
 function setQuality(next){
  if(next!=='auto'&&!levels.includes(next))return;
  remember(preference,mode=next);
  if(override){
   const url=new URL(location.href);
   url.searchParams.delete('quality');
   if(url.href!==location.href)history.replaceState(null,'',url)
  }
  change(mode==='auto'?saved:mode)
 }
 // Ignore background pauses, modal dialogs and startup. Keep 30 fps TV playback stable.
 document.addEventListener('visibilitychange',()=>{last=0;slow=fast=0});
 function frame(){
  const now=performance.now(),delta=now-last;
  if(!first){first=Math.round(now);hold=now+4000}
  if(!last||delta>1200){last=start=now;samples.length=0;slow=fast=0;return}
  last=now;samples.push(delta);worst=Math.max(worst,delta);
  const elapsed=now-start;
  if(elapsed<1200)return;
  const fps=samples.length*1000/elapsed;
  samples.sort((a,b)=>a-b);
  const p95=samples[Math.ceil(samples.length*.95)-1];
  samples.length=0;start=now;
  const r=gl.info.render,mem=gl.info.memory,heap=performance.memory?.usedJSHeapSize;
  const size=gl.domElement.width+'×'+gl.domElement.height;
  stats={backend,mode,active,size,fps:+fps.toFixed(1),p95:+p95.toFixed(1),worst:Math.round(worst),
   first,calls:r.drawCalls??r.calls,triangles:r.triangles,textures:mem.textures,heap:heap?Math.round(heap/1048576):null};
  if(panel)panel.textContent=[
   backend+' · '+active+(mode==='auto'?' (auto)':''),size+' · '+stats.fps+' FPS',
   'p95 '+stats.p95+' ms · max '+stats.worst+' ms',
   stats.calls+' calls · '+stats.triangles+' △',
   stats.textures+' tex · JS '+(heap?stats.heap+' MiB':'—'),
   'Первый кадр '+first+' ms'
  ].join('\n');
  if(mode!=='auto'||now<hold)return;
  slow=fps<25||p95>55?slow+elapsed:0;
  fast=fps>54&&p95<23?fast+elapsed:0;
  const i=levels.indexOf(active);
  if(slow>=4600&&i>0)change(levels[i-1]);
  else if(fast>=20500&&i<levels.length-1)change(levels[i+1]);
  else if(!slow&&now>hold+12000&&saved!==active)remember(learned,saved=active)
 }
 return {get current(){return profiles[active]},frame,setQuality,getQuality:()=>active,getQualityMode:()=>mode,getStats:()=>({...stats})}
}
