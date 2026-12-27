import * as T from 'three';
import {canvasMap} from '../../winter.js';

const {PI,sin,cos}=Math;
const azimuth=-2.64;
const range=(start,end)=>{
 const a=new T.Color(start),b=new T.Color(end);
 return (target,t)=>target.lerpColors(a,b,t)
};

// The solar disc sits inside the sky sphere, behind the actual roof line.
// A wide, low-contrast penumbra survives both MSAA and small phone screens.
function sunlight(){
 return canvasMap(512,512,g=>{
  const c=g.createRadialGradient(256,256,0,256,256,256);
  for(const [u,color] of [[0,'#fffff6'],[.076,'#ffffeb'],[.086,'#fffed8'],
   [.095,'#fffae5ac'],[.14,'#fff9ce6b'],[.27,'#fff4bf3a'],[.65,'#ffedad0e'],[1,'#ffdc8d00']])c.addColorStop(u,color);
  g.fillStyle=c;g.fillRect(0,0,512,512)
 })
}
function gradient(){
 return canvasMap(4,128,g=>{
  const c=g.createLinearGradient(0,0,0,128);
  for(const [u,color] of [[0,'#4871a8'],[.49,'#7f9ec4'],[.68,'#b0b0ce'],[.76,'#e5b6c8'],[.82,'#ffc6b0'],[1,'#ffc5a6']])c.addColorStop(u,color);
  g.fillStyle=c;g.fillRect(0,0,4,128)
 })
}
function sky(scene,lite){
 const base=gradient(),sun=sunlight();
 const dome=new T.Mesh(new T.SphereGeometry(1830,64,28,0,PI*2,0,PI*.56),
  new T.MeshBasicMaterial({map:base,side:T.BackSide,depthWrite:false,fog:false}));
 dome.rotation.y=PI/2-azimuth;dome.renderOrder=999;
 const disc=new T.Sprite(new T.SpriteMaterial({map:sun,depthWrite:false,fog:false}));
 disc.renderOrder=-5;disc.scale.setScalar(785);
 const layer=new T.Group();
 layer.name='Dawn sky';layer.add(dome,disc);scene.add(layer);
 // A network failure leaves a complete procedural sunrise. No loading gate.
 const url=new URL(lite?'./pearl-lite.webp':'./pearl.webp',import.meta.url);
 const clouds=new T.TextureLoader().load(url.href,t=>{
  if(!layer.parent)return;
  t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;
  t.generateMipmaps=false;t.minFilter=T.LinearFilter;
  dome.material.map=t
 },undefined,()=>{});
 return {
  update({x,h,z},phase){
   layer.position.set(x,h,z);
   const elevation=.184+.085*phase,r=1580*cos(elevation);
   disc.position.set(r*sin(azimuth),1580*sin(elevation),-r*cos(azimuth));
   dome.material.color.setRGB(1,.878+phase*.122,.947+phase*.053)
  },
  dispose(){
   layer.removeFromParent();base.dispose();clouds.dispose();sun.dispose();
   dome.material.dispose();disc.material.dispose();dome.geometry.dispose()
  }
 }
}

// Keep the engine's wind and chimney positions. Feather the steam into small
// irregular curls instead of increasing the plume/particle count.
function steam(){
 return canvasMap(128,128,g=>{
  for(let i=0;i<14;i++){
   const x=64+sin(7.7*i)*18,y=64+cos(i*3.1)*12,r=25+19*(.5+.5*cos(i*2.7));
   const c=g.createRadialGradient(x,y,0,x,y,r);
   c.addColorStop(0,i%3?'#ece7ff53':'#fff7e84a');c.addColorStop(1,'#ffffff00');
   g.fillStyle=c;g.fillRect(0,0,128,128)
  }
 })
}

// Three otherwise cold flues above the opening square, surveyed from the
// chimney caps in blocks.js. Their silhouettes stay visible on Lite where
// street.js draws only the nearest five plumes. One transparent batch.
function square(scene,map,lite){
 const sources=[[100.36,28.96,-22.06],[18.41,25.01,-23.4],[31.29,20.78,20.26]];
 const n=lite?10:15;
 const plume=new T.InstancedMesh(new T.PlaneGeometry(),
  new T.MeshBasicMaterial({map,transparent:true,opacity:lite?.25:.19,depthWrite:false}),n*sources.length);
 plume.name='Morning flues';plume.frustumCulled=false;
 plume.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const p=new T.Object3D(),cold=new T.Color(0x7b7895),warm=new T.Color(0xffe6d3),color=new T.Color();
 scene.add(plume);
 return {
  update(state,t){
   plume.count=0;
   for(const [x,y,z] of sources){
    if((x-state.x)**2+(z-state.z)**2>230**2)continue;
    for(let i=0;i<n;i++){
     const u=(i/n+t*.078+y)%1,a=y-u*5+t*.56;
     const r=(1.61+u*7)*Math.min(1,(1-u)*3.2,u*36);
     p.position.set(x+u*u*10+u*sin(a)*1.8,y+u*14,z+.85*u*cos(a));
     p.rotation.set(state.pitch,-state.yaw,a,'YXZ');
     p.scale.set(r,r*1.21,1);p.updateMatrix();
     plume.setMatrixAt(plume.count,p.matrix);
     plume.setColorAt(plume.count++,color.lerpColors(cold,warm,u*u))
    }
   }
   plume.visible=plume.count>0;
   if(plume.visible){plume.instanceMatrix.needsUpdate=true;plume.instanceColor.needsUpdate=true}
  },
  dispose(){
   plume.removeFromParent();plume.dispose();plume.geometry.dispose();plume.material.dispose();map.dispose()
  }
 }
}

export function morningLight(scene,lite){
 const skyLayer=sky(scene,lite),{fog,background}=scene;
 const curl=steam(),flues=square(scene,curl,lite);
 const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
 const hemisphere=scene.children.find(o=>o.isHemisphereLight);
 const haze=range(0xedbfbf,0xf6d8cb),direct=range(0xffba70,0xffd49a);
 const upper=range(0xa6c5ff,0xc0daff),lower=range(0x958ebc,0xb7acc2);
 const mats=new Set(),windows=[],trim=[],undo=[];
 let glazing;
 // Shared snow maps and emissive window masks are already installed by
 // setSky. Only touch the preview's own materials, once per trip.
 scene.traverse(o=>{
  const m=o.material;
  if(!o.isMesh||!m||mats.has(m))return;
  mats.add(m);
  if(o.isInstancedMesh&&o.parent===scene&&m.transparent&&m.map){
   if(o.renderOrder===5&&o.instanceMatrix.count===4380){
    const opacity=m.opacity;
    m.opacity=.22;undo.push(()=>m.opacity=opacity)
   }
   if(o.instanceMatrix.count===225&&m.isMeshBasicMaterial){
    const {opacity,map}=m;
    m.opacity=.33;m.map=curl;
    undo.push(()=>{m.opacity=opacity;m.map=map})
   }
  }
  if(m.emissiveMap&&(o.name.includes('@fac')||o.name.endsWith('@goth')||
    (o.parent===scene&&m.emissiveMap.image?.width===2048)))windows.push(m);
  if(m.name==='Glazing')glazing=m;
  if(['Bordeaux','Ivory','Trim','Garnet','Brass','Oak'].includes(m.name))trim.push(m);
  if(m.map&&o.parent===scene&&m.color?.getHex()===0xf5f9ff){
   const snow=m.color.clone();
   m.color.setHex(0xe4f3ff);
   undo.push(()=>{if(m.color.getHex()===0xe4f3ff)m.color.copy(snow)})
  }
  if(m.map&&m.color&&m.emissive&&(o.name.endsWith('@roof')||['roof','slate','Roof'].includes(m.name)||
     (o.parent===scene&&m.color.getHex()===0xd3dfed))){
   const color=m.color.clone(),emission=m.emissive.clone();
   m.color.setHex(0xffe6c6);
   m.emissive.setHex(0xffb358).multiplyScalar(m.name==='Roof'?.036:.138);
   // winterSurfaces replaces these colours on thaw. Leave its new values alone.
   undo.push(()=>{m.emissive.copy(emission);if(m.color.getHex()===0xffe6c6)m.color.copy(color)})
  }
 });
 return {
  update(state,t){
   const f=Math.min(1,t/152),phase=f*f*(3-2*f);
   skyLayer.update(state,phase);
   flues.update(state,t);
   haze(fog.color,phase);fog.density=.0043-.00152*phase;
   if(background?.isColor)background.copy(fog.color);
   if(sun){
    direct(sun.color,phase);
    sun.intensity=1.48+phase*.55
   }
   if(hemisphere){
    upper(hemisphere.color,phase);lower(hemisphere.groundColor,phase);
    hemisphere.intensity=1.46+phase*.18
   }
   for(const m of windows)m.emissiveIntensity=.38-.26*phase;
   for(const m of trim)m.emissiveIntensity=.23-.12*phase;
   if(glazing)glazing.emissiveIntensity=.63-.43*phase
  },
  dispose(){skyLayer.dispose();for(const restore of undo)restore();flues.dispose()}
 }
}
