import {calm} from '../window/comfort.js?impact1';
import {scenes} from './scenes.js?impact2';

// Signed half-arcs in degrees. The second value is the time to cross
// the central part of the arc, including short silences between sentences.
// Narrow alleys, gates and the choir have very little lateral clearance.
const arcs={
 tower:[10,16],towns:[-7,8],island:[7,7],bridge:[-3,7],riddle:[7,8],
 park:[-7,9],close:[3,8],organ:[-2,10],honey:[5,7],home:[-7,6],
 boarding:[-6,7],mittens:[7,7],shops:[-4,5],long:[1.6,8],gloves:[-5,6],
 green:[5,6],lions:[-5,6],hall:[6,11],
 'ring-01':[7,6],'ring-02':[-.65,7],'ring-04':[-7,7],'ring-05':[7,6],
 'ring-07':[-4,5],'ring-09':[.85,5],'ring-10':[-4,6],
 'ring-11':[3.5,6],'ring-12':[-5,5]
};
function orbit(plan,elapsed){
 const [a,b,c]=plan.eye,[u,v,w]=plan.target;
 // At the portico, glide over the centre gate, between the two piers.
 if(plan.inner){
  const q=elapsed/9.9,t=Math.min(1,q),s=t*t*(3-2*t);
  const [i,j,k]=plan.inner;
  const x=i+(a-i)*(1-s)**5+.06*Math.sin(Math.PI*s);
  const z=c+(k-c)*s,h=b+(j-b)*s;
  const radius=Math.hypot(u-x,z-w),narrow=innerWidth<innerHeight;
  const bias=narrow?.11:.055;
  let pitch=Math.atan2(v-h+1.48*(1-s)-.18*s,radius)-bias*s;
  if(narrow){
   // In portrait the plaque rises into the controls or the top caption
   // as we enter the gate. Its top is about .27 rad above the final eye.
   // Ease towards a clear row in the 74° view without following text changes.
   const upper=innerHeight>=670&&!document.documentElement.classList.contains('largeUI');
   const row=upper?310:145;
   const aim=.27+Math.atan((2*row/innerHeight-1)*Math.tan(37*Math.PI/180));
   const end=Math.atan2(v-j-.18,Math.hypot(u-i,k-w))-bias;
   // On short screens the caption is below the plaque instead. Wait
   // until the last part of the approach to clear the toolbar above.
   pitch+=s**(upper?4:16)*Math.max(0,aim-end)
  }
  return {x,z,h,roll:0,guideNear:.17,yaw:Math.atan2(u-x,z-w),pitch}
 }
 const depth=Math.hypot(a-u,c-w),[angle,span]=arcs[plan.key];
 // Monotone, bounded even if audio takes longer to play. There is no
 // turn-around or clamp to a stationary pose at the end of a sentence.
 const t=(elapsed/span-.49)*2.3,p=t/Math.hypot(1,t);
 const theta=Math.atan2(a-u,c-w)+p*angle*Math.PI/180;
 const radius=depth-p*Math.min(plan.travel??2.3,depth*.045);
 const x=u+Math.sin(theta)*radius,z=w+Math.cos(theta)*radius;
 const h=b-p*Math.min(2.4,depth*.017,b*.052);
 const bias=plan.lift?.[innerWidth<innerHeight?1:0]??0;
 // Improve depth precision on the fine bridge ironwork and distant rails.
 const guideNear=Math.max(.17,Math.min(3.2,depth*.018));
 return {x,z,h,roll:0,guideNear,yaw:Math.atan2(u-x,z-w),
  pitch:Math.atan2(v-h,radius)-bias}
}

// The camera visits a landmark. The motion model, sound, mini-map, ticket,
// collection of bridges and exact return point all stay with the passenger.
export function createFocus(){
 const button=document.getElementById('followStory');
 let enabled=false,chosen=false,current=null,next=null,elapsed=0,gap=0;
 let layer,fade=0,lastFade=-1;
 const automatic=()=>enabled&&chosen&&!calm();
 function refresh(){
  button.hidden=!enabled||calm();
  button.setAttribute('aria-pressed',String(automatic()));
  button.querySelector('span').textContent=automatic()?'Включено':'Выключено'
 }
 function reset(){
  next=current=null;gap=elapsed=fade=0;lastFade=-1;
  if(layer){
   layer.remove();layer=null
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
  const ride=live.vehicle,step=Math.min(.08,dt);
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
  // Swap the view only when the city is completely dark. Keep controls
  // and captions above the veil, even while the vehicle is on hold.
  if(next!==current){
   fade=Math.min(1,fade+step/.32);
   if(fade===1){current=next;elapsed=0}
  }else fade=Math.max(0,fade-step/.46);
  if(!current)return live;
  elapsed+=dt;
  return {...live,...orbit(current,elapsed),vehicle:{...ride,cab:false}}
 }
 function finish(canvas){
  if(!layer){
   if(!fade)return;
   layer=document.createElement('div');
   layer.id='storyCut';layer.setAttribute('aria-hidden','true');
   layer.style.cssText='position:fixed;inset:0;pointer-events:none;background:#070c11';
   canvas.after(layer)
  }
  if(lastFade!==fade){
   layer.style.opacity=String(fade*fade*(3-2*fade));lastFade=fade
  }
 }
 return {start,stop,manual,frame,finish,automatic,landmark:()=>current?.key,chosen:()=>chosen}
}
