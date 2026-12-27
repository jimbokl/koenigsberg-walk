import * as T from 'three';
import {batch,material} from './blocks.js';
const {sin,cos,hypot,PI}=Math;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const dark=0x202021,brass=0xc59145,paint=0x164844,wood=0x754528,leather=0x412921;

export function motorCar(scene){
 const car=new T.Group(),body=batch(),wheels=[];
 scene.add(car);
 const box=(...args)=>body.box(...args);
 const metal=new T.MeshStandardMaterial({color:brass,metalness:.22,roughness:.36});
 const rubber=new T.MeshStandardMaterial({color:dark,roughness:.85});
 const light=new T.MeshStandardMaterial({color:0xffe6a3,emissive:0xffc15b,emissiveIntensity:1.75});
 function mount(parent,geo,m,x,y,z){
  const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function wheel(x,z){
  const pivot=new T.Group();car.add(pivot);pivot.position.set(x,.44,z);
  const spinner=new T.Group();pivot.add(spinner);wheels.push({pivot,spinner,z});
  mount(spinner,new T.TorusGeometry(.35,.076,7,28),rubber,0,0,0).rotation.y=PI/2;
  for(let r of [.296,.317])mount(spinner,new T.TorusGeometry(r,.018,5,28),metal,0,0,0).rotation.y=PI/2;
  const spokes=batch();
  for(let n=0;n<7;n++)spokes.box(0,-.018,0,.61,.036,.034,0xa47840,n*PI/7);
  spokes.done(spinner,material(),false).rotation.z=PI/2;
  mount(spinner,new T.CylinderGeometry(.09,.09,.22,14),metal,0,0,0).rotation.z=PI/2
 }
 box(0,.38,0,1.36,.18,3.8,dark);
 box(0,.56,.52,1.39,.58,2.4,paint);
 box(0,.56,-1.23,1.04,.62,1.31,paint);
 box(0,1.18,-1.23,1.06,.029,1.34,brass);
 box(0,.57,-1.91,1.06,.64,.07,brass);
 box(0,.61,-1.96,.97,.56,.045,dark);
 for(let i=-7;i<=7;i++)box(i*.061,.62,-1.993,.014,.53,.025,0x936b34);
 box(0,.33,-2.085,1.75,.11,.08,brass);
 box(0,.33,1.91,1.75,.11,.08,brass);
 box(0,.69,1.8,1.21,.47,.29,leather);
 for(let x of [-.46,.46])box(x,.7,1.96,.047,.44,.03,brass);
 box(0,1.12,1.62,1.44,.27,.11,wood);
 box(0,1.38,1.64,1.43,.5,.065,dark);
 box(0,1.48,1.68,.78,.26,.02,brass);
 box(0,1.5,1.7,.74,.22,.02,0x304346);
 for(let z of [.26,1.32]){
  box(0,1.07,z,1.22,.27,.21,leather);
  box(0,1.3,z,1.25,.04,.22,wood)
 }
 box(0,1.87,.53,1.57,.14,2.59,dark);
 box(0,1.85,.53,1.54,.03,2.53,brass);
 const pane=new T.MeshStandardMaterial({color:0x9ac4cd,transparent:true,opacity:.35,roughness:.15,depthWrite:false,side:T.DoubleSide});
 mount(car,new T.PlaneGeometry(1.33,.68),pane,0,1.51,-.607);
 for(let k of [-1,1]){
  const x=k*.82;
  box(k*.692,1.12,.52,.057,.12,2.29,wood);
  box(k*.723,1.08,.52,.035,.04,2.34,brass);
  box(k*.715,.59,.22,.03,.48,.019,dark);
  for(let z of [-.62,.24,1.59])box(k*.683,1.15,z,.055,.74,.063,brass);
  box(x,.34,0,.35,.08,1.78,dark);
  for(let z of [-1.25,1.24]){
   wheel(x,z);
   for(let j=-4;j<=4;j++){
    const a=j*.34,b=(j+1)*.34;
    const edge=(u,n)=>[x+u,.44+.496*cos(n-.17),z+.496*sin(n-.17)];
    body.face([edge(-.165,a),edge(.165,a),edge(.165,b),edge(-.165,b)],dark)
   }
  }
  mount(car,new T.CylinderGeometry(.146,.119,.22,18),metal,k*.639,.988,-1.88).rotation.x=PI/2;
  mount(car,new T.CircleGeometry(.111,16),light,k*.639,.988,-2).rotation.y=PI;
  box(k*.674,.68,1.735,.095,.113,.07,0xd03117);
  for(let j=0;j<7;j++)box(k*.531,.75,-1.61+j*.097,.016,.32,.034,dark)
 }
 // Driver and peaked cap
 box(-.37,1.09,-.006,.39,.39,.22,0x232e31);
 mount(car,new T.SphereGeometry(.137,14,9),new T.MeshStandardMaterial({color:0xb4805e}),-.37,1.565,-.054);
 mount(car,new T.CylinderGeometry(.16,.15,.097,12),rubber,-.37,1.682,-.054);
 box(-.37,1.642,-.2,.25,.034,.15,dark);
 body.done(car,material(),false);
 const shadow=mount(car,new T.PlaneGeometry(1.89,4.2),new T.MeshBasicMaterial({transparent:true,opacity:.37,color:0x1d0f09,depthWrite:false}),0,.043,0);
 shadow.rotation.x=-PI/2;
 return (state,camera,nav)=>{
  car.visible=state.mode==='car';
  if(!car.visible)return;
  const {x,z,heading,steer,spin,yaw}=state;
  car.position.set(x,.012,z);car.rotation.y=-heading;
  for(const w of wheels){
   w.pivot.rotation.y=w.z<0?-steer*.45:0;
   w.spinner.rotation.x=-spin
  }
  if(state.carLens){
   const lens=state.carLens;
   camera.position.set(lens.x,lens.h,lens.z);
   camera.rotation.set(lens.pitch,-lens.yaw,0,'YXZ');
   return
  }
  let d=0;
  while(d<7.6&&nav.valid(x-sin(yaw)*(d+.24),z+cos(yaw)*(d+.24),'walk',.19))d+=.24;
  if(d<3.25){camera.position.set(x,2.18,z);car.visible=false}
  else camera.position.set(x-d*sin(yaw),1.85+.22*d,z+d*cos(yaw))
 }
}

export function fits(nav,x,z,a){
 // Test the corners and axle centres against the same street index as pedestrians.
 for(const along of [-1.97,-.98,0,1,1.97])for(const side of [-.965,0,.965]){
  if(!nav.valid(x+along*sin(a)+side*cos(a),z-along*cos(a)+side*sin(a),'walk',0))return false
 }
 return true
}
export function parking(nav,x,z,a){
 for(let r of [0,2,4,7,12,17,26,38,53,70])for(let i=0;i<24;i++){
  const u=x+r*cos(i*PI/12),v=z+r*sin(i*PI/12);
  if(fits(nav,u,v,a))return [u,v];
  if(!r)break
 }
}
export function drive(s,nav,pedal,wheel,brake,dt){
 const dv=dt*(brake?16:pedal*s.speed<0?9:pedal?4.7:3.3);
 s.speed+=clamp((brake?0:pedal*(pedal>0?12:-4))-s.speed,-dv,dv);
 s.steer+=clamp(wheel-s.steer,-dt*4,dt*4);
 const steer=s.steer*Math.sign(s.speed||1)*Math.min(1.1,.23+Math.abs(s.speed)*.21);
 const n=Math.max(1,Math.ceil(Math.abs(s.speed)*dt/.23));
 for(let k=0;k<n;k++){
  const a=s.heading+steer*dt/n;
  if(fits(nav,s.x,s.z,a))s.heading=a;
  let d=s.speed*dt/n,x=s.x+d*sin(s.heading),z=s.z-d*cos(s.heading);
  if(!fits(nav,x,z,s.heading)){s.speed=0;break}
  s.x=x;s.z=z;s.spin+=d/.423
 }
 if(hypot(wheel,s.speed)>.025){
  const a=s.heading-s.yaw;s.yaw+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*5.7))
 }
}
