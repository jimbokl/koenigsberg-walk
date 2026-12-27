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
  g.fillStyle='#1b1220';
  g.beginPath();g.ellipse(32,22,14,18,0,0,PI*2);g.fill();
  g.beginPath();g.moveTo(6,128);g.quadraticCurveTo(3,35,22,39);g.lineTo(42,39);
  g.quadraticCurveTo(61,35,58,128);g.fill()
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
 const figures=batch(scene,silhouette(),0xffffff,.82,16);
 const unlit=batch(scene,null,0x293340,.91,16);
 const layers=[pools,smoke,figures,unlit],o=new T.Object3D();
 function place(layer,x,y,z,w,h){
  o.position.set(x,y,z);o.scale.set(w,h,1);o.updateMatrix();layer.setMatrixAt(layer.count++,o.matrix)
 }
 let cx=Infinity,cz=Infinity,prev,chimneys,shops,rooms;
 return (camera,state,t,weather,hour,profile)=>{
  const winter=weather===3,evening=hour>=2,tram=state.mode==='tram';
  ice.visible=winter&&tram&&state.vehicle.cab;
  const {x,z}=camera.position;
  if(prev!==profile||(cx-x)**2+(cz-z)**2>36){
   cx=x;cz=z;prev=profile;
   chimneys=nearest(data.smoke,x,z,174,profile.smoke);
   shops=nearest(data.shops,x,z,92,profile.shops);
   rooms=nearest(data.rooms,x,z,70,profile.rooms)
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
  if(evening)for(const a of rooms){
   o.rotation.set(0,-a.theta,0);
   const cycle=67+a.seed%113,phase=(t+a.seed*13)%cycle;
   if(phase<cycle*.23){
    // A blind drawn from the top, then lifted slowly later in the circuit.
    const h=a.height*Math.min(1,phase*.63,(cycle*.23-phase)*.55);
    place(unlit,a.x,a.y+(a.height-h)*.5,a.z,a.width,h)
   }else{
    const walk=(t+a.seed*3)%(13+a.seed%32);
    if(walk>6)continue;
    const u=walk/6,offset=(u-.5)*a.width;
    const w=a.width*Math.min(.34,u*2,(1-u)*2);
    place(figures,a.x+offset*cos(a.theta),a.y-a.height*.135,a.z+offset*sin(a.theta),w,a.height*.73)
   }
  }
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
