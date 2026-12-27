import {calm} from '../window/comfort.js?impact1';
import {scenes} from './scenes.js?impact1';

// The camera visits a landmark. The motion model, sound, mini-map, ticket,
// collection of bridges and exact return point all stay with the passenger.
export function createFocus(){
 const button=document.getElementById('followStory');
 let enabled=false,chosen=false,current=null,next=null,elapsed=0,gap=0;
 let layer,fade;
 const automatic=()=>enabled&&chosen&&!calm();
 function refresh(){
  button.hidden=!enabled||calm();
  button.setAttribute('aria-pressed',String(automatic()));
  button.querySelector('span').textContent=automatic()?'Включено':'Выключено'
 }
 function reset(){
  next=current=null;gap=elapsed=0;
  if(layer){
   fade?.cancel();layer.remove();layer=fade=null
  }
 }
 function manual(){
  if(!enabled||!chosen)return;
  chosen=false;reset();refresh()
 }
 function start(on=true){
  enabled=true;chosen=on;reset();refresh()
 }
 function stop(){
  enabled=false;reset();refresh()
 }
 button.onclick=()=>{
  if(chosen)manual();else start();
  document.getElementById('seats').close()
 };
 addEventListener('kl:comfort',()=>{if(calm())reset();refresh()});
 function frame(live,item,upcoming,dt,nearby){
  if(!automatic()||live.mode!=='tram')return live;
  const ride=live.vehicle;
  if(ride.paused)dt=0;
  const entry=item||upcoming;
  if(entry){
   const plan=scenes[entry.id];
   next=plan?.eye?plan:null;gap=0
  }else if((gap+=dt)>1.65&&!nearby){
   // Avoid a flash of tram between two consecutive views of a landmark.
   next=null
  }
  if(next&&current&&next.key===current.key)next=current;
  if(!current)return live;
  elapsed+=dt;
  const [a,b,c]=current.eye,[u,v,w]=current.target;
  const dx=u-a,dz=w-c,depth=Math.hypot(dx,dz)||1;
  // A slow dolly of at most 2.5 m. No interpolation through buildings.
  const ease=1-Math.exp(-elapsed*.09);
  const d=ease*Math.min(current.travel??1.7,depth*.04);
  const x=a+dx*d/depth,z=c+dz*d/depth;
  // Compose above the caption band. Tall spires need their sky margin.
  const bias=current.lift?.[innerWidth<innerHeight?1:0]??0;
  return {...live,x,z,h:b,roll:0,yaw:Math.atan2(u-x,z-w),
   pitch:Math.atan2(v-b,depth-d)-bias,vehicle:{...ride,cab:false}}
 }
 // Capture the last live frame before the browser discards its buffer. This
 // costs one copy at a cut and never requires a second WebGL/WebGPU render.
 function finish(canvas){
  if(next===current)return;
  current=next;elapsed=0;
  try{
   if(!layer){
    layer=document.createElement('canvas');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0';
    canvas.after(layer)
   }
   const scale=Math.min(1,1280/Math.max(canvas.width,canvas.height));
   layer.width=Math.round(canvas.width*scale);layer.height=Math.round(canvas.height*scale);
   layer.getContext('2d').drawImage(canvas,0,0,layer.width,layer.height);
   fade?.cancel();
   fade=layer.animate([{opacity:1},{opacity:0}],{duration:570,easing:'ease-in-out'})
  }catch{layer?.remove();layer=null}
 }
 return {start,stop,manual,frame,finish,automatic,chosen:()=>chosen}
}
