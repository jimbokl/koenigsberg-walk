import * as T from 'three';
import {frozenRiver} from './snowIce.js';
const {abs,hypot}=Math;
const close=(a,b)=>abs(a-b)<.0001;

// terrain() batches the steel, the four edges of the ruts, and the boxes of
// the bridges separately. Identify only those batches, never by scene index.
// Unknown layouts simply keep their original material.
function section(o){
 const m=o.material,g=o.geometry;
 if(!o.isMesh||o.isInstancedMesh||!m?.isMeshLambertMaterial||!m.vertexColors||m.map||!g.index)return;
 const {position:p,uv}=g.attributes;
 if(!uv||!p||g.index.count!==p.count*1.5)return;
 if(o.castShadow)return p.count%20===0&&(o.userData.bridgeLights||close(p.getY(0),-.33))?'detail':null;
 if(p.count%16||p.count<16)return;
 const rut=m.transparent&&close(m.opacity,.46);
 for(const start of [0,p.count-16])for(let i=0;i<16;i++){
  const j=start+i;
  if(!close(p.getY(j),rut?.009:i%8<4?.014:.029)||uv.getX(j)||uv.getY(j))return
 }
 return rut?'rut':'rail'
}
function fittings(g,lamps,bridges){
 const p=g.attributes.position;
 for(let i=0;i<p.count;i+=20){
  const y=p.getY(i),h=p.getY(i+1)-y; // Top of the side, regardless of which face caps the box.
  const bridge=close(y,-.51)&&close(h,.509),bulb=close(y,3.8)&&close(h,.76);
  if(!bridge&&!bulb&&!(close(y,4.22)&&close(h,.52)))continue;
  const x=(p.getX(i)+p.getX(i+9))*.5,z=(p.getZ(i)+p.getZ(i+9))*.5;
  if(bridge){
   const radius=12+hypot(p.getX(i)-x,p.getZ(i)-z);
   const dx=p.getX(i+2)-p.getX(i),dz=p.getZ(i+2)-p.getZ(i);
   const len=hypot(dx,dz),width=hypot(p.getX(i+12)-p.getX(i),p.getZ(i+12)-p.getZ(i));
   if(len)bridges.push({x,z,radius,fade:1/(radius*18),length:len*.5,width:width*.5,dx:dx/len,dz:dz/len})
  }else lamps.push({x,z,y:y+h*.5,bridge:bulb})
 }
}
// Only the upward caps of the existing quay, railings and posts. In batch.box
// the upper side vertex has the exact unshaded colour of the lid.
function snowCaps(g,frozen){
 const {position:p,normal:n,color:c}=g.attributes;
 for(let i=0;i<p.count;i+=20){
  if(p.getY(i+16)<.15||n.getY(i+16)<.96)continue;
  for(let k=i+16;k<i+20;k++){
   if(frozen)c.setXYZ(k,.76,.83,.94);
   else c.copyAt(k,c,i+1)
  }
 }
 c.needsUpdate=true
}
function railMap(canvasMap,emission){
 return canvasMap(128,512,g=>{
  const gradient=g.createLinearGradient(0,0,128,0);
  for(const [x,c] of [[0,'#262731'],[13,'#523d36'],[25,'#281f24'],[44,'#191a23'],[58,'#655147'],
   [64,'#243043'],[71,'#65768c'],[76,'#ffffff'],[82,'#a8b7c8'],[92,'#798391'],[101,'#b5c3d5'],
   [113,'#edf4ff'],[118,'#8797ad'],[124,'#38425a'],[128,'#232631']])gradient.addColorStop(x/128,c);
  g.fillStyle=emission?'#000':gradient;g.fillRect(0,0,128,512);
  for(let i=0;i<5;i++){
   const y=[65,80,252,385,407][i],w=[21,4,43,12,8][i];
   const band=g.createLinearGradient(0,y-w,0,y+w);
   band.addColorStop(0,'#ffb86900');band.addColorStop(.5,i===2?'#abcaff65':'#ffdba0c9');band.addColorStop(1,'#ffb86900');
   g.fillStyle=band;g.fillRect(71,y-w,48,2*w)
  }
  if(emission)return;
  for(let i=0;i<1440;i++){
   g.fillStyle=i%2?'#fff5db35':'#090c1e39';
   g.fillRect((i*177.63)%128,(i*39.37)%512,.48,i%14+1)
  }
  g.fillStyle='#192733';g.fillRect(0,160,128,1.9);
  g.fillStyle='#e3e7edb5';g.fillRect(69,162,52,.8)
 },true)
}
function rutMap(canvasMap){
 return canvasMap(64,256,g=>{
  for(let j=0;j<256;j++){
   const w=43+6*Math.sin(j*.27)+4*Math.cos(j*.41)+7*Math.sin(j*1.73);
   const p=g.createLinearGradient(0,0,w,0);
   p.addColorStop(0,'#46424ef9');p.addColorStop(.18,'#7e7c89ed');p.addColorStop(.36,'#9b95a1ba');
   p.addColorStop(.63,'#e1e9f4b7');p.addColorStop(.76,'#ffffff84');p.addColorStop(1,'#ffffff00');
   g.fillStyle=p;g.fillRect(0,j,w,1)
  }
  for(let i=0;i<1250;i++){
   g.fillStyle=i%3?'#fbfdff75':'#2426364a';
   g.fillRect((i*16.87)%49,(i*49.91)%256,i%4+.43,i%3+1)
  }
 },true)
}
function alongRails(g,rut){
 // The original strips have zero UVs and no map. Only fill the unused UVs.
 // Measure along the curve, so a tight bend does not stretch a rail joint.
 const {position:p,uv}=g.attributes;
 let d=0;
 for(let i=0;i<p.count;i+=16){
  const a=d;
  d+=hypot(p.getX(i+3)-p.getX(i),p.getZ(i+3)-p.getZ(i))/(rut?3.7:13);
  for(let j=0;j<16;j+=4){
   const u=rut?.022:j%8?.525:.024,v=rut?.975:u+.45,offset=j>=8?.076:0;
   uv.setXY(i+j,u,a+offset);uv.setXY(i+j+1,v,a+offset);
   uv.setXY(i+j+2,v,d+offset);uv.setXY(i+j+3,u,d+offset)
  }
 }
 uv.needsUpdate=true
}
function rails(objects,canvasMap){
 if(!objects.length)return ()=>{};
 const steel=new T.MeshPhongMaterial({side:T.DoubleSide,map:railMap(canvasMap,false),specular:0x9ba9bd,
  shininess:34,emissive:0xffe5ca,emissiveMap:railMap(canvasMap,true)});
 const slush=new T.MeshLambertMaterial({side:T.DoubleSide,map:rutMap(canvasMap),opacity:.83,transparent:true,depthWrite:false});
 for(const row of objects)alongRails(row.o.geometry,row.rut);
 return (frozen,hour)=>{
  steel.emissiveIntensity=hour>=2?.46:.08;
  for(const {o,original,rut} of objects)o.material=frozen?(rut?slush:steel):original
 }
}
export function surfaceEffects(scene,water,paving,island,canvasMap,on){
 const lamps=[],bridges=[],objects=[],caps=[];
 const quay=scene.children.find(o=>o.isMesh&&o.material.map===paving&&
  close(o.geometry.attributes.position.getY(0),-4));
 for(const o of scene.children){
  const id=section(o);
  if(id==='detail'){
   fittings(o.geometry,lamps,bridges);
   if(o.userData.bridgeLights)lamps.push(...o.userData.bridgeLights);
   if(on('Caps')&&o.geometry.attributes.normal&&o.geometry.attributes.color)caps.push(o.geometry)
  }
  if((id==='rail'||id==='rut')&&on('Rails'))objects.push({o,original:o.material,rut:id==='rut'})
 }
 let changeRails,river,white=false;
 const local={lamps,bridges,set(frozen){
  if(white!==frozen){
   white=frozen;
   for(const g of caps)snowCaps(g,frozen)
  }
  if(frozen){
   changeRails??=rails(objects,canvasMap);
   // terrain.cull compares the ice material by identity. Retain the same
   // instance and the lake's original transform in every weather mode.
   if(!river&&on('Ice')&&water?.material?.isMeshStandardMaterial){
    river=frozenRiver(water,quay,island,scene,lamps,bridges,canvasMap);
    local.reflect=river.reflect
   }
  }
  changeRails?.(frozen,local.hour)
 }};
 return local
}
