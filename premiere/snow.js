import * as T from 'three';
import {surfaceEffects} from './snowSurface.js';
import {drift,tracks} from './snowAir.js';

// The winter module runs before the first environment change, while the river
// still has land.water. Keep this information local to each world.
const worlds=new WeakMap();
const query=new URLSearchParams(location.search);
const on=id=>query.get('snow')!=='0'&&query.get('snow'+id)!=='0';
export function winterDetails(scene,lake,paving,island,top,canvasMap){
 if(!scene||query.get('snow')==='0')return;
 const cars=top?scene.children.filter(o=>o.isGroup&&o.getObjectByProperty('material',top)):[];
 const local=surfaceEffects(scene,lake,paving,island,canvasMap,on);
 local.cars=cars;worlds.set(scene,local);
 return (hour,frozen)=>{
  local.hour=hour;
  local.set(frozen)
 }
}

// One atlas and one draw for all the transparent details. The gutters also
// prevent the mips of the soft circles picking up the colour of the imprints.
function atlas(canvasMap){
 return canvasMap(512,256,g=>{
  let seed=814;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function cell(i){
   g.setTransform(1,0,0,1,128*(i%4)+64,128*(i>>2)+64)
  }
  for(const [i,alpha] of [[0,[1,.99,.67,.23,0]],[1,[.88,.8,.55,.18,0]],[2,[1,.68,.26,.08,0]],[7,[.99,.91,.7,.4,0]]]){
   cell(i);
   const p=g.createRadialGradient(0,0,0,0,0,59);
   alpha.forEach((a,j)=>p.addColorStop(j*.25,'rgba(255,255,255,'+a+')'));
   g.fillStyle=p;g.fillRect(-60,-60,120,120)
  }
  // Diffusion in rough ice breaks the reflected columns into short streaks.
  cell(3);
  for(let j=-54;j<=54;j++){
   const k=1-Math.abs(j)/55,w=9+rand()*42;
   const p=g.createLinearGradient(-w,0,w,0);
   p.addColorStop(0,'#ffffff00');p.addColorStop(.5,'#fff');p.addColorStop(1,'#ffffff00');
   g.globalAlpha=k*(.28+rand()*.72);g.fillStyle=p;g.fillRect(-w,j,w*2,1.3)
  }
  g.globalAlpha=1;
  cell(4);
  const boot=new Path2D('M-29 8 Q-44 -9 -38 -37 C-31 -60 24 -61 36 -39 Q46 -18 29 8Z M-28 15 L28 15 L27 42 C25 57 -25 57 -27 42Z');
  g.save();g.translate(0,4);g.fillStyle='#ffffffad';g.fill(boot);g.restore();
  g.save();g.fillStyle='#394265';g.fill(boot);g.clip(boot);
  g.fillStyle='#c7d7ee70';
  for(let i=0;i<80;i++)g.fillRect(rand()*76-38,rand()*106-53,1+rand()*4,rand()*5);
  g.restore();
  cell(5);
  for(const [x,w,c] of [[-5,16,'#63779895'],[4,6,'#efffff']]){
   g.fillStyle=c;g.fillRect(x,-60,w,120)
  }
  cell(6);
  for(let j=-60;j<60;j++){
   g.fillStyle='#414868a0';g.fillRect(-21+rand()*7,j,31+rand()*8,1);
   g.fillStyle='#e7f2ff99';g.fillRect(12+rand()*9,j,8+rand()*24,1)
  }
 })
}
function sprites(scene,canvasMap){
 const capacity=4380+640,stride=9;
 const data=new T.InterleavedBuffer(new Float32Array(capacity*4*stride),stride).setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry(),indices=new Uint16Array(capacity*6);
 // WebGPU expects the normal attribute even for an unlit basic material.
 const normals=new Float32Array(capacity*12);
 for(let i=2;i<normals.length;i+=3)normals[i]=1;
 g.setAttribute('normal',new T.BufferAttribute(normals,3));
 for(let i=0;i<capacity;i++){
  const n=4*i,j=6*i;
  indices[j]=indices[j+3]=n;indices[j+1]=n+1;indices[j+2]=indices[j+4]=n+2;indices[j+5]=n+3
 }
 g.setIndex(new T.BufferAttribute(indices,1));
 for(const [name,size,offset] of [['position',3,0],['uv',2,3],['color',4,5]])g.setAttribute(name,new T.InterleavedBufferAttribute(data,size,offset));
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map:atlas(canvasMap),vertexColors:true,transparent:true,depthWrite:false}));
 mesh.name='Winter · snow';mesh.renderOrder=5;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 const a=data.array;
 let n=0;
 function quad(tile,x,y,z,rx,ry,rz,ux,uy,uz,r,g,b,alpha){
  if(n>=capacity||alpha<.003)return;
  const u=(tile%4)*.25,v=tile<4?.5:0;
  let j=n++*4*stride;
  for(let k=0;k<4;k++){
   const h=k===1||k===2?1:-1,w=k<2?-1:1;
   a[j++]=x+h*rx+w*ux;a[j++]=y+h*ry+w*uy;a[j++]=z+h*rz+w*uz;
   a[j++]=u+(h>0?.25:0);a[j++]=v+(w>0?.5:0);
   a[j++]=r;a[j++]=g;a[j++]=b;a[j++]=alpha
  }
 }
 function flat(tile,x,y,z,dx,dz,width,length,r,g,b,alpha){
  quad(tile,x,y,z,-dz*width,0,dx*width,dx*length,0,dz*length,r,g,b,alpha)
 }
 return {quad,flat,hide(){mesh.visible=false},finish(){
  mesh.visible=n>0;
  g.setDrawRange(0,n*6);
  if(n){data.clearUpdateRanges();data.addUpdateRange(0,n*4*stride);data.needsUpdate=true}
  n=0
 }}
}

export function fallingSnow(scene,small,drops,canvasMap){
 if(query.get('snow')==='0')return;
 const world=worlds.get(scene)??{hour:2,lamps:[],bridges:[],cars:[]};
 const air=on('Air'),marks=on('Tracks')?tracks():null;
 const flakes=air?drift(small,drops,world):null;
 let batch;
 const walking={};
 return (camera,t,amount,boost,state)=>{
  if(!amount){batch?.hide();marks?.reset();return false}
  batch??=sprites(scene,canvasMap);
  const lite=amount<=600;
  if(!lite)world.reflect?.(camera,world.hour,batch.flat);
  if(marks){
   // The unextended engine exposes walking and skating through the HUD.
   // Follow only first-person cameras without explicit vehicle data.
   if(!state){
    walking.mode=document.body.dataset.mode;
    walking.x=camera.position.x;walking.z=camera.position.z;
    state=walking
   }
   if(!lite)marks.draw(state,t,batch.flat);
   else marks.reset()
  }
  flakes?.(camera,t,amount,boost,state,batch.quad);
  batch.finish();
  return air
 }
}
