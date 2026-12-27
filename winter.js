import * as T from 'three';
import {midnight} from './memories/clock.js';
const {sin,cos,PI}=Math;
// Load alongside the original assets. A missing optional module must not
// hold up the first frame or disable the original precipitation.
const winterFallback=err=>console.warn('Базовый снег',err);
const extra=typeof document==='undefined'||new URLSearchParams(location.search).get('snow')==='0'?null:
 import('./premiere/snow.js').catch(winterFallback);
let seed=101;
export const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function canvasMap(w,h,paint,repeat=false){
 const image=document.createElement('canvas');image.width=w;image.height=h;
 paint(image.getContext('2d'));
 const t=new T.CanvasTexture(image);
 if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
 t.colorSpace=T.SRGBColorSpace;return t
}
export function radial(values){
 return canvasMap(128,128,g=>{
  const r=g.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of values)r.addColorStop(t,'rgba(255,255,255,'+a+')');
  g.fillStyle=r;g.fillRect(0,0,128,128)
 })
}
function snowMap(pave){
 return canvasMap(512,512,g=>{
  g.fillStyle='#e7eef9';g.fillRect(0,0,512,512);
  for(let i=0;i<680;i++){
   const x=noise()*512,y=noise()*512,r=1+noise()**2*65;
   for(let u of [x,x+512,x-512])for(let v of [y,y+512,y-512]){
    if(u+r<0||u-r>512||v+r<0||v-r>512)continue;
    const c=g.createRadialGradient(u,v,0,u,v,r);
    c.addColorStop(0,i%2?'#ffffff4b':'#6a789426');c.addColorStop(1,'#ffffff00');
    g.fillStyle=c;g.fillRect(u-r,v-r,r*2,r*2)
   }
  }
  g.globalAlpha=.16;g.drawImage(pave.image,0,0,512,512);g.globalAlpha=1;
  const pixels=g.getImageData(0,0,512,512),d=pixels.data;
  for(let k=0;k<d.length;k+=4){
   const f=(noise()+noise()-1)*18;d[k]+=f;d[k+1]+=f;d[k+2]+=f
  }
  g.putImageData(pixels,0,0)
 },true)
}
function winterSky(){
 const sky=canvasMap(2048,1024,g=>{
  const c=g.createLinearGradient(0,0,0,530);
  for(const [i,t] of [[0,'#0c1936'],[.47,'#162f58'],[.78,'#324977'],[.91,'#5e688e'],[.972,'#f9b196'],[1,'#ffce99']])c.addColorStop(i,t);
  g.fillStyle=c;g.fillRect(0,0,2048,1024);
  for(let i=0;i<1600;i++){
   let x=noise()*2048,y=noise()*449;
   g.fillStyle='rgba(255,243,210,'+(.35+noise()*.65)+')';g.fillRect(x,y,1.3,1.3)
  }
  for(let i=0;i<120;i++){
   let x=noise()*2048,y=322+noise()*154;
   const radius=12+noise()*36;
   // Wrap cloud edges across the sky sphere's meridian. Keep the RNG sequence
   // identical so the locations of lights in the rest of the city stay put.
   function cloud(cx){
    g.save();g.translate(cx,y);g.scale(6,.5);
    const p=g.createRadialGradient(0,0,0,0,0,radius);
    p.addColorStop(0,i%3?'#29396430':'#fcb1a034');p.addColorStop(1,'#ffffff00');
    g.fillStyle=p;g.fillRect(-52,-52,104,104);g.restore()
   }
   cloud(x);
   if(x<6*radius)cloud(x+2048);
   if(x>2048-6*radius)cloud(x-2048)
  }
 });
 sky.wrapS=T.RepeatWrapping;return sky
}
// Match the island's sash geometry, keeping unlit houses between lit ones.
function windows(n){
 const shop=n>=5,w=shop?149:[86,92,98,78,88][n],h=shop?162:148;
 return canvasMap(768,256,g=>{
  g.fillStyle='#000';g.fillRect(0,0,768,256);
  for(let j=0;j<4;j++){
   if(!shop&&(j+n)%2)continue;
   g.fillStyle=['#ffd884','#cc8049','#faab52','#945121'][(n+j*3)%4];
   for(let k=0;k<2;k++)for(let r=0;r<3;r++)g.fillRect(j*192+102-w/2+k*w/2,(shop?73:53)+h*r/3,w/2-9,h/3-7)
  }
 },true)
}
export function winterSurfaces(land,roof,tex,island,processed,dome,tram){
 const snow=snowMap(tex.paving),dusk=winterSky(),maps=[],lit=[],lights=new Map(),foliage=[],branches=[];
 function cover(m,tint=0xf5f9ff){
  maps.push({m,tint,map:m.map,original:m.color.clone(),vc:m.vertexColors})
 }
 cover(land.mat);cover(land.lawn);cover(roof,0xd3dfed);
 for(let m of processed){
  if(['roof','slate'].includes(m.name))cover(m,0xc3cfde)
 }
 island.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,id=o.name.split('@')[1];
  if(id==='roof'||id==='paving')cover(m,id==='roof'?0xcbd8e8:0xf8faff);
  if(o.name.startsWith('Листва@'))foliage.push(o);
  if(o.name.startsWith('Иней@'))branches.push(o);
  if(id==='goth'){
   m.emissiveMap=canvasMap(256,512,g=>{
    g.fillStyle='#000';g.fillRect(0,0,256,512);
    for(let x of [68,128,188]){
     for(let i=0;i<14;i++)for(let k of [-22,3]){
      g.fillStyle=['#a45424','#d69243','#91502b','#ebbd61'][(i+x/4+k+24)%4];
      g.fillRect(x+k,199+i*19,19,15)
     }
    }
    for(let [x,y,r] of [[128,107,26],[90,127,13],[166,127,13]]){
     g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle='#ec9846';g.fill()
    }
   },true);
   m.emissive.setHex(0xffe6be);lit.push(m)
  }
  if(id.startsWith('fac')){
   if(!lights.has(id))lights.set(id,m.userData.windowLight||windows(Number(id.slice(3))));
   m.emissiveMap=lights.get(id);m.emissive.setHex(0xffedc9);lit.push(m)
  }
 });
 const carriage=new Map();
 tram.traverse(o=>{if(o.isMesh)carriage.set(o.material.name,o.material)});
 const scene=dome.parent,lake=scene?.children.find(o=>o.material===land.water);
 let white,details,lastHour;
 extra?.then(mod=>{
  details=mod?.winterDetails(scene,lake,tex.paving,island,carriage.get('Roof'),canvasMap);
  if(white!==undefined)details?.(lastHour,white)
 }).catch(winterFallback);
 return (hour,air)=>{
  const frozen=air===3,blue=frozen&&hour===2;
  lastHour=hour;details?.(hour,frozen);
  if(frozen!==white){
   white=frozen;
   for(const {m,tint,map,original,vc} of maps){
    m.vertexColors=frozen?false:vc;
    m.map=frozen?snow:map;m.color.copy(original);
    if(frozen)m.color.setHex(tint);
    m.needsUpdate=true
   }
   for(const crown of foliage)crown.visible=!frozen;
   for(const twigs of branches)twigs.visible=frozen;
   const top=carriage.get('Roof');
   if(top)top.color.setHex(frozen?0xcad3e5:0x40464b)
  }
  for(const m of lit)m.emissiveIntensity=[.018,.006,.73,1.06][hour];
  if(!frozen){
   land.mat.color.setScalar(air===2?.63:1);
   roof.color.setRGB(1.9,1.8,1.86)
  }
  const b=hour>=2?.29:.04;
  for(const id of ['Bordeaux','Ivory','Trim','Brass','Oak','Garnet']){
   const m=carriage.get(id);
   if(m){m.emissive.copy(m.color);m.emissiveIntensity=b}
  }
  const glass=carriage.get('Glazing');
  if(glass){glass.emissive.setHex(0xffb258);glass.emissiveIntensity=hour>=2?1.12:0}
  dome.material.map=blue?dusk:tex.sky;
  if(blue){dome.visible=true;dome.material.color.setHex(0xffffff)}
 }
}

// World-anchored precipitation in a wrapping volume. Only recycle distant flakes.
// Instanced camera-facing quads keep physical sizes consistent across both APIs.
export function flurries(scene,small){
 const count=4380,w=small?36:48,h=32;
 const flakes=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,opacity:.76,map:radial([[0,1],[.28,.96],[.58,.48],[1,0]])
 }),count);
 flakes.frustumCulled=false;flakes.instanceMatrix.setUsage(T.DynamicDrawUsage);flakes.renderOrder=5;scene.add(flakes);
 const drops=Array.from({length:count},()=>[noise()*w,noise()*h,noise()*w,.024+noise()**2*.087,noise()*6]);
 const wrap=(v,l)=>v-l*Math.floor(v/l+.5),m=new T.Matrix4(),v=new T.Vector3(),s=new T.Vector3();
 let falling;
 extra?.then(mod=>{falling=mod?.fallingSnow(scene,small,drops,canvasMap)}).catch(winterFallback);
 return (camera,t,air,amount,state)=>{
  const snow=air===3,p=camera.position,boost=snow&&midnight.snow?1.2:1;
  const custom=falling?.(camera,t,snow?amount:0,boost,state);
  flakes.visible=air>=2&&!custom;if(!flakes.visible)return;
  flakes.count=Math.min(count,Math.round(amount*boost));
  for(let i=0;i<flakes.count;i++){
   let [x,y,z,r,f]=drops[i];
   const dx=wrap(x-p.x+t*.47+sin(t*.72+f)*.66,w),dz=wrap(z-p.z+cos(t*.81+f)*.57,w);
   const dy=wrap(y-p.y-t*(snow?1.1+f*.135:18),h);
   v.set(p.x+dx,p.y+dy,p.z+dz);
   r*=boost*Math.min(1,Math.max(0,(dx*dx+dy*dy+dz*dz-.5)*.49));
   s.set(snow?r:.014,snow?r:.32,1);m.compose(v,camera.quaternion,s);flakes.setMatrixAt(i,m)
  }
  flakes.instanceMatrix.clearUpdateRanges();flakes.instanceMatrix.addUpdateRange(0,flakes.count*16);flakes.instanceMatrix.needsUpdate=true
 }
}
