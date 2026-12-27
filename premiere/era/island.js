import * as T from 'three';
import {parcels} from './parcels.js';
import {housePlans} from '../../island/model.js';
import {winterPark} from './park.js';

const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>n*n*(3-2*n);

// Every material batch has the same house order, but a different vertex
// count per house. Refuse an unfamiliar model before touching the scene.
function readIsland(island){
 const lots=[],batches=[];
 let coast;
 for(const [name,runs] of Object.entries(parcels)){
  const group=island.children.filter(o=>o.isMesh&&o.name.startsWith(name+'@')&&o.name!==name+'@paving');
  const batch=m=>group.find(o=>o.name===name+'@'+m);
  if(group.length!==Object.keys(runs).length)throw Error('Неизвестная версия модели острова');
  for(const [m,counts] of Object.entries(runs)){
   const a=batch(m)?.geometry.attributes.position;
   if(a?.count!==counts.reduce((sum,n)=>sum+n,0))throw Error('Изменилась геометрия '+name+'@'+m)
  }
  // Only the shore is regular. Plinths can contain cut corners, steps or recessed doors.
  const base=batch('quay').geometry.attributes.position;
  const point=i=>new T.Vector2(base.getX(i*4),base.getZ(i*4));
  const shore=runs.quay[0]/4,local=[];
  if(shore)coast=Array.from({length:shore},(_,i)=>point(i));
  for(let i=1;i<runs.quay.length;i++){
   const corners=housePlans[lots.length].map(p=>new T.Vector2(...p));
   const center=new T.Vector2();
   for(const p of corners)center.add(p);
   center.multiplyScalar(.25);
   const id=lots.length;
   local[i]={center,corners,id,top:0,parts:[],level:1};
   lots.push(local[i])
  }
  for(const [m,counts] of Object.entries(runs)){
   const source=batch(m),xyz=source.geometry.attributes.position.array;
   const b={source,xyz,base:counts[0],lo:Infinity,hi:0};
   batches.push(b);
   let v=b.base*3;
   for(let i=1;i<counts.length;i++){
    if(!counts[i])continue;
    const end=v+3*counts[i],lot=local[i];
    for(let k=v+1;k<end;k+=3)lot.top=Math.max(lot.top,xyz[k]);
    lot.parts.push({b,v,end});
    v=end
   }
  }
 }
 return {coast,lots,batches}
}

export function prepareIsland(island,scene,lite,rail=null){
 const {coast,lots,batches}=readIsland(island);
 const root=new T.Group();
 root.name=rail?'Кнайпхоф · из трамвая':'Вернуть город';
 // The wave follows actual parcels from the cathedral out to the quay.
 const tower=island.getObjectByName('Собор@clock');
 if(!tower)throw Error('Нет ориентира собора');
 const clock=tower.geometry.attributes.position;
 const p=new T.Vector2(clock.getX(0),clock.getZ(0));
 for(const lot of lots){
  if(rail){
   // From the carriage the façades are close. Let each roof travel for
   // about a second, sweeping across the street instead of into the lens.
   const across=(lot.center.x+42)*.006+(lot.center.y-395)*.002;
   lot.span=.55+.05*Math.cos(lot.id*4.29);
   lot.at=(1-lot.span)*clamp(.53+across+.08*Math.sin(lot.id*3.71));
   continue
  }
  // Compress the far west bank, outside the camera, into the final beat.
  const dx=lot.center.x-p.x,dz=lot.center.y-p.y;
  const d=.32*Math.hypot(dx,dz)-.46*dx+.39*dz;
  const offset=12*Math.sin(lot.id*3.71)+9*Math.sin(lot.center.y*.067);
  lot.span=.21+.034*Math.cos(lot.id*4.29);
  lot.at=(1-lot.span)*clamp((Math.min(177,d)+offset+37)/234)
 }
 // Separate copies for the duration of a performance. Never write into a
 // source buffer or material. This works identically on WebGPU and WebGL.
 for(const b of batches){
  const o=b.source,geo=o.geometry.clone();
  // WebGPU ties render objects to material disposal. Reusing the live
  // material here would retain each performance's meshes via listeners.
  b.copy=new T.Mesh(geo,new o.material.constructor());
  b.copy.receiveShadow=o.receiveShadow;
  b.position=geo.attributes.position;
  // WebGPU re-uploads DynamicDrawUsage even on a paused frame.
  b.position.setUsage(T.StreamDrawUsage);
  b.fixed=o.geometry.index.array.findIndex(v=>v>=b.base);
  root.add(b.copy)
 }
 const grove=rail?new T.Group():root;
 if(rail)root.add(grove);
 const park=winterPark(grove,coast,lots,lite,rail);
 // These are the only shaders new to the ride. Let the browser compile
 // them during the regular stop without drawing any additional frames.
 let compiling=null;
 function warm(gl,camera){
  if(!rail||!gl?.compileAsync)return;
  // WebGPU uses the first scene for fog and the third for lighting.
  const stage=new T.Scene();
  stage.fog=scene.fog;
  stage.add(grove);
  try{
   compiling=gl.compileAsync(stage,camera,scene).catch(()=>{}).then(()=>{compiling=null})
  }finally{root.add(grove)}
 }
 const shadow=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)?.shadow;
 let last=1;
 function show(f){
  if(last===f)return;
  if(last===1||f===1){
   if(f!==1)island.add(root);
   else root.removeFromParent();
   for(const b of batches){
    if(f!==1){
     b.visible=b.source.visible;
     b.source.visible=false;
     // Read after the host has set dusk. Material.copy shares its maps,
     // and omitting userData avoids serializing the window-light canvas.
     const style=Object.create(b.source.material);
     style.userData={};
     b.copy.material.copy(style);
     b.copy.material.needsUpdate=true
    }else b.source.visible=b.visible
   }
   // The engine caches its shadow map. Refresh only at the two swaps.
   if(shadow)shadow.needsUpdate=true
  }
  last=f;
  if(f===1)return;
  for(const lot of lots){
   const t=(f-lot.at)/lot.span;
   const level=ease(clamp((t-.18)/.82));
   if(level!==lot.level){
    lot.level=level;
    // Translate the whole house, so roofs keep their pitch at every height.
    const lift=(level-1)*(lot.top+.6);
    for(const {b,v,end} of lot.parts){
     const out=b.position.array;
     for(let k=v+1;k<end;k+=3)out[k]=b.xyz[k]+lift;
     b.lo=Math.min(v,b.lo);b.hi=Math.max(end,b.hi)
    }
   }
   park.transform(lot,ease(clamp(1-t/.68)),clamp(1-Math.abs(t-.22)*2.65))
  }
  for(const b of batches){
   if(b.copy.material.emissiveMap){
    b.copy.material.emissiveIntensity=b.source.material.emissiveIntensity*(.42+.58*ease(f))
   }
   b.copy.visible=b.visible&&(f>0||b.fixed>0);
   b.copy.geometry.setDrawRange(0,f>0?Infinity:b.fixed);
   if(!b.hi)continue;
   // A previous range might still be waiting for its first visible frame.
   if(b.position.updateRanges.length){
    const old=b.position.updateRanges[0];
    b.lo=Math.min(old.start,b.lo);b.hi=Math.max(old.start+old.count,b.hi);
    b.position.clearUpdateRanges()
   }
   b.position.addUpdateRange(b.lo,b.hi-b.lo);
   b.position.needsUpdate=true;
   b.lo=Infinity;b.hi=0
  }
  park.update(f)
 }
 function dispose(){
  show(1);
  // The driver can skip the stop before the GPU has linked its programs.
  // Restore immediately, leaving only the park's disposable resources
  // alive until the renderer has finished polling those materials.
  if(compiling)compiling.then(park.dispose);
  else park.dispose();
  for(const b of batches){
   b.copy.geometry.dispose();
   b.copy.material.dispose()
  }
 }
 return {show,dispose,warm}
}
