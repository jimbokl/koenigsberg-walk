import * as T from 'three';
import {canvasMap,radial} from './winter.js';
const {sin,cos,PI}=Math;

// These grow from the actual window seals, never across the centre of the view.
function frost(){
 let n=345;
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 return canvasMap(768,640,g=>{
  g.lineCap='round';g.strokeStyle='#e2f6ff';
  function twig(x,y,a,l,depth){
   g.lineWidth=depth*.62+.4;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+l*cos(a),y+l*sin(a));g.stroke();
   if(!depth)return;
   for(let j=1;j<6;j++){
    const u=j/6;
    for(const k of [-1,1])twig(x+l*u*cos(a),y+l*u*sin(a),a+k*(.67+rnd()*.2),l*(1-u)*(.32+rnd()*.25),depth-1)
   }
  }
  for(const [x,y,a,l] of [[0,0,0,768],[768,0,PI/2,640],[768,640,PI,768],[0,640,-PI/2,640]]){
   g.save();g.translate(x,y);g.rotate(a);
   const fade=g.createLinearGradient(0,0,0,36);
   fade.addColorStop(0,'#def5ff97');fade.addColorStop(.3,'#c7e9f435');fade.addColorStop(1,'#c7e9f400');
   g.fillStyle=fade;g.fillRect(0,0,l,36);
   for(let i=0;i<180;i++){
    const u=rnd(),h=(.12+Math.abs(2*u-1)**3)*(.34+rnd()**2)*98;
    g.globalAlpha=.12+.47*rnd();twig(u*l,0,.68+rnd()*1.8,h,h>25?2:1)
   }
   g.restore()
  }
 })
}
function silhouette(){
 return canvasMap(64,128,g=>{
  g.filter='blur(1.7px)';g.fillStyle='#241921';
  g.beginPath();g.ellipse(33,22,13,16,-.21,0,PI*2);g.fill();
  g.beginPath();g.moveTo(44,17);g.lineTo(49,26);g.lineTo(44,27);
  g.lineTo(42,33);g.lineTo(36,34);g.lineTo(37,39);
  g.quadraticCurveTo(55,43,56,62);g.lineTo(61,128);g.lineTo(4,128);
  g.lineTo(9,65);g.quadraticCurveTo(11,43,25,40);g.lineTo(27,30);g.fill()
 })
}
// Clip UVs at each jamb so the passing figure keeps a constant shoulder width.
// One dynamic mesh for the whole street, with no shader patches on either GPU.
function residents(scene){
 const geometry=new T.BufferGeometry(),indices=[];
 for(let n=0;n<40*4;n+=4)indices.push(n,n+1,n+2,n,n+2,n+3);
 const points=new T.Float32BufferAttribute(new Float32Array(40*12),3);
 const tex=new T.Float32BufferAttribute(new Float32Array(40*8),2);
 geometry.setAttribute('position',points);geometry.setAttribute('uv',tex);
 geometry.setIndex(indices);
 const mat=new T.MeshBasicMaterial({map:silhouette(),transparent:true,opacity:.65,
  depthWrite:false,side:T.DoubleSide});
 mat.forceSinglePass=true;
 const obj=new T.Mesh(geometry,mat);
 obj.frustumCulled=false;obj.name='Окна · жильцы';scene.add(obj);
 let count=0;
 function add(a,u,side,phase){
  const w=Math.min(a.width*.45,a.height*.345);
  const x=side*(a.width+w)*(u-.5+.043*sin(2*PI*u));
  const bottom=a.y-a.height*.5,h=a.height*(.84+.011*sin(phase*6));
  const l=Math.max(-a.width*.5,x-w/2),r=Math.min(a.width*.5,x+w/2);
  if(l>=r)return;
  for(let i=0;i<4;i++){
   const off=i===0||i===3?l:r;
   points.setXYZ(4*count+i,a.x+off*cos(a.theta),bottom+(i>1?h:0),a.z+off*sin(a.theta));
   tex.setXY(4*count+i,.5+side*(off-x)/w,i>1?1:0)
  }
  count++
 }
 function finish(){
  geometry.setDrawRange(0,6*count);
  obj.visible=count>0;
  if(count)for(const attr of [points,tex]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,count*4*attr.itemSize);attr.needsUpdate=true
  }
  count=0
 }
 return {add,finish}
}
function lace(){
 return canvasMap(72,144,g=>{
  // A scalloped cloth edge. The outer selvage stays attached to the frame.
  for(let i=0;i<5;i++){
   const x=i*12;
   const grad=g.createLinearGradient(x,0,x+14,0);
   grad.addColorStop(0,'#805d4166');grad.addColorStop(.52,'#fff5d5da');grad.addColorStop(1,'#e4c49b74');
   g.fillStyle=grad;g.beginPath();g.moveTo(x,0);g.lineTo(x+13,0);
   g.quadraticCurveTo(x+18-2*i,80,x+15,138);
   g.quadraticCurveTo(x+5,145,x,138);
   g.quadraticCurveTo(x+5-2*i,80,x,0);g.fill()
  }
  g.fillStyle='#ffeaca8a';g.fillRect(0,125,62,3)
 })
}
function batch(scene,map,color,opacity,count,add=false){
 const mat=new T.MeshBasicMaterial({map,color,transparent:true,opacity,depthWrite:false,
  blending:add?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide});
 mat.forceSinglePass=true;
 const obj=new T.InstancedMesh(new T.PlaneGeometry(),mat,count);
 obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.count=0;
 scene.add(obj);return obj
}
function nearest(rows,x,z,radius,max){
 const result=[];
 for(const a of rows){
  const d=(a.x-x)**2+(a.z-z)**2;
  if(d<radius*radius){a.d=d;result.push(a)}
 }
 result.sort((a,b)=>a.d-b.d);result.length=Math.min(result.length,max);return result
}
export function streetLife(scene,train,data){
 // Optional close-ups. The city (including the original windows) can finish
 // its first frame without waiting on the atlas, on either rendering backend.
 const opts=new URLSearchParams(location.search);
 let enabled=opts.get('extras')!=='0'&&opts.get('shops')!=='0',started=false,windows;
 function fallback(err){
  enabled=false;windows?.dispose();windows=null;
  console.warn('Витрины в базовом режиме',err)
 }
 const ice=new T.Mesh(new T.PlaneGeometry(1.19,.97),new T.MeshBasicMaterial({map:frost(),transparent:true,depthWrite:false,opacity:.81}));
 ice.position.set(3.592,2.025,0);ice.rotation.y=-PI/2;ice.renderOrder=10;train.add(ice);
 const halo=radial([[0,1],[.5,.4],[.82,.07],[1,0]]);
 const pools=batch(scene,halo,0xffa957,.24,72,true);
 const smoke=batch(scene,radial([[0,.95],[.34,.69],[.64,.26],[1,0]]),0xc7d2dc,.18,25*9);
 const figures=residents(scene);
 const unlit=batch(scene,null,0x452821,.58,40);
 const curtains=batch(scene,lace(),0xfff4dd,.63,40);
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const moving=opts.get('rooms')!=='0';
 unlit.name='Окна · шторы';curtains.name='Окна · тюль';
 const layers=[pools,smoke,unlit,curtains],o=new T.Object3D();
 function place(layer,x,y,z,w,h){
  o.position.set(x,y,z);o.scale.set(w,h,1);o.updateMatrix();layer.setMatrixAt(layer.count++,o.matrix)
 }
 let cx=Infinity,cz=Infinity,prev,chimneys,shops;
 return (camera,state,t,weather,hour,profile,rooms)=>{
  const winter=weather===3,evening=hour>=2,tram=state.mode==='tram';
  ice.visible=winter&&tram&&state.vehicle.cab;
  const {x,z}=camera.position;
  if(prev!==profile||(cx-x)**2+(cz-z)**2>36){
   cx=x;cz=z;prev=profile;
   chimneys=nearest(data.smoke,x,z,174,profile.smoke);
   shops=nearest(data.shops,x,z,92,profile.shops);
  }
  if(enabled){
   if(!started&&shops.length&&camera.position.y<40){
    started=true;
    import('./premiere/shopWindows.js')
     .then(m=>m.makeWindows(scene,opts.get('residents')!=='0',train))
     .then(update=>{windows=update}).catch(fallback)
   }
   if(windows)try{windows(camera,state,t,weather,hour,profile,shops)}catch(err){fallback(err)}
  }
  for(const layer of layers)layer.count=0;
  if(winter){
   smoke.material.color.setHex(hour===3?0x8c97b9:hour===2?0xc1bad0:0xa7a6a6);
   // Each plume advects with the same crosswind, retaining its own phase as it is culled.
   for(const a of chimneys)for(let j=0;j<9;j++){
    const u=(j/9+t*.108+a.seed*.211)%1,k=t*.66+a.seed-u*4;
    const r=(.97+u*5.2)*Math.min(1,(1-u)*5,u*32);
    o.quaternion.copy(camera.quaternion);o.rotateZ(a.seed+u*2);
    place(smoke,a.x+u*u*5.7+u*sin(k),a.y+u*8.6,a.z+u*cos(k),r,r*1.12)
   }
   if(evening){
    for(const a of shops){
     o.rotation.set(-PI/2,-a.theta,0,'YXZ');
     place(pools,a.x,.143,a.z,a.width*1.16,5.1+.23*sin(a.seed+t*.27))
    }
    if(tram)for(const side of [-1,1]){
     const a=state.vehicle;
     o.rotation.set(-PI/2,PI/2-a.a,0,'YXZ');
     place(pools,a.x+side*1.57*cos(a.a),.019,a.z+side*1.57*sin(a.a),7.8,3.8)
    }
   }
  }
  if(moving&&!still.matches){
   const count=Math.min(rooms.length,profile.rooms*2+5);
   for(let j=0;j<count;j++){
    const a=rooms[j],key=a.seed;
    const cycle=45+key%42,phase=(t+key*.731)%cycle;
    o.rotation.set(0,-a.theta,0);
    if(evening&&phase<8){
     // The person pauses briefly at the light, then disappears behind the jamb.
     figures.add(a,phase/8,key%2?1:-1,phase)
    }else if(key%5===1&&phase>16&&phase<30){
     const u=Math.min(1,(phase-16)/3,(30-phase)/3);
     const h=a.height*.9*u*u*(3-2*u);
     place(unlit,a.x,a.y+(a.height-h)*.5,a.z,a.width,h)
    }
    if(key%3!==1){
     const puff=Math.pow(.5+.5*sin(.41*t+key),3);
     const w=a.width*(.21+.123*puff+.018*sin(.87*t+key));
     const offset=(key%2?1:-1)*(a.width-w)*.5;
     place(curtains,a.x+offset*cos(a.theta),a.y,a.z+offset*sin(a.theta),w,a.height)
    }
   }
  }
  figures.finish();
  for(const layer of layers){
   layer.visible=layer.count>0;
   if(layer.visible){
    layer.instanceMatrix.clearUpdateRanges();
    layer.instanceMatrix.addUpdateRange(0,layer.count*16);
    layer.instanceMatrix.needsUpdate=true
   }
  }
 }
}
