import {createRoyalDetails} from './royal-details.js';
import {createLandmarkDetails} from './landmark-details.js';
import * as T from 'three';
import {MeshoptDecoder} from './lib/meshopt_decoder.mjs';
import {GLTFLoader} from './lib/GLTFLoader.js';
import {X,Z,buildBlocks,rand,mesh,material,batch} from './blocks.js';
import {build as buildIsland,footprints,vessels,frontages} from './island/model.js';
import {plan} from './plan.js';
import {expandPlan} from './window/plan.js?impact1';
import {terrain} from './terrain.js';
import {winterSurfaces,flurries} from './winter.js';
import {quality,limitedDevice} from './quality.js';
import {streetLife} from './street.js';
import {residentialDetails} from './relief.js';
import {festival} from './festival.js';
import {cab} from './cab.js';
import {motorCar} from './motor.js';
import {citizens,coach} from './life.js';

const {PI,sin,cos}=Math;
const opt=new URLSearchParams(location.search);
export const small=matchMedia('(max-width:760px), (pointer:coarse)').matches;
async function renderer(canvas){
 let gpu=null,gl;
 const options={antialias:true,alpha:false,powerPreference:'high-performance'};
 const requested=opt.get('engine');
 const limited=limitedDevice();
 // The small-device preset benefits from lower shader construction overhead.
 // Explicit renderer links always win. A phone without WebGL2 can still try
 // WebGPU, on a fresh canvas if the first renderer partially initialised.
 if(limited&&!requested&&navigator.gpu){
  try{gl=new T.WebGLRenderer({...options,canvas})}
  catch{
   const other=canvas.cloneNode();canvas.replaceWith(other);canvas=other
  }
 }
 if(!gl&&requested!=='webgl'&&navigator.gpu){
  try{
   const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
   if(!adapter)throw Error('Нет адаптера');
   gpu=await import('./lib/three.webgpu.min.js');
   gl=new gpu.WebGPURenderer({...options,canvas,colorBufferType:T.UnsignedByteType});
   await gl.init();
   if(!gl.backend.isWebGPUBackend)throw Error('Нет WebGPU');
  }catch(err){
   console.warn('Переход на WebGL2',err);
   const other=canvas.cloneNode();canvas.replaceWith(other);canvas=other;gpu=null;gl=null
  }
 }
 if(!gl)gl=new T.WebGLRenderer({...options,canvas});
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
 document.documentElement.dataset.engine=gpu?'WebGPU':'WebGL2';
 return {gpu,gl,canvas}
}
export async function makeWorld(canvas0,progress){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.17,2410);
 camera.rotation.order='YXZ';
 const tex={},loader=new T.TextureLoader(),model=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 progress(6);
 const cityFace=Promise.race([document.fonts.load('400 64px Koenigsberg','BÖRSE 27').catch(()=>{}),new Promise(resolve=>setTimeout(resolve,2200))]);
 // Keep independent files in the browser cache. Retry just the failed
 // transfer on a transient connection error. Never retry a malformed asset.
 const assetError=(file,cause)=>{
  const error=new Error('Не удалось открыть '+file,{cause});
  error.asset=file;
  throw error
 };
 const files=window.klFiles??{plan:'map.json',city:'city.glb',sky:'sky.jpg'};
 const load=async file=>{
  const get=async retry=>{
   const r=await (window.klFetch??fetch)('media/'+file,retry?{cache:'reload'}:undefined);
   if(!r.ok){
    const err=new Error('Не удалось загрузить '+file+' ('+r.status+')');
    err.busy=r.status===429||r.status>=500;
    err.retryable=[408,502,503,504].includes(r.status);
    if(r.headers.has('Retry-After'))err.retryable=false;
    throw err
   }
   return r.arrayBuffer()
  };
  let data;
  try{data=await get(false)}
  catch(e){
   if(!(e instanceof TypeError)&&!e.retryable)throw e;
   await new Promise(resolve=>setTimeout(resolve,650+Math.random()*700));
   data=await get(true)
  }
  try{
   if(file==='plan-27.bin')return await expandPlan(data);
   return file.endsWith('.json')?JSON.parse(new TextDecoder().decode(data)):await model.parseAsync(data,'media/')
  }catch(cause){
   // A bad compressed stream can throw TypeError, just like fetch. Distinguish
   // decoding from transport so a broken file still gets its older equivalent.
   throw new Error('Не удалось прочитать '+file,{cause})
  }
 };
 const asset=(file,alt)=>load(file).catch(cause=>{
  // The legacy files can rescue a stale CDN entry or unsupported decoder.
  // Never start the larger transfer on a server outage or a broken connection.
  if(alt&&file!==alt&&!(cause instanceof TypeError)&&!cause?.retryable&&!cause?.busy)return load(alt).catch(e=>assetError(alt,e));
  return assetError(file,cause)
 });
 const [render,d,city,tram,foundry,island]=await Promise.all([renderer(canvas0),asset(files.plan,'map.json'),asset(files.city,'city.glb'),asset('tram.glb?winter'),asset('foundry.glb'),
 cityFace.then(async()=>{
  // The worker had the entire download of the module tree. Never wait for
  // its network timeout if the worker URL is missing or still queued.
  const stop=window.klPavingStop;
  const timer=stop&&setTimeout(stop,180);
  const maps=await window.klPaving;
  clearTimeout(timer);
  delete window.klPaving;
  return buildIsland(maps)
 }),
 ...['sky','paving','tile'].map(async n=>{
   const file=n==='sky'?files.sky:n+'.jpg';
   const texture=loader.loadAsync('media/'+file).catch(cause=>{
    if(file==='winter-sky.webp')return loader.loadAsync('media/sky.jpg');
    throw cause
   });
   let t=tex[n]=await texture.catch(cause=>assetError(file,cause));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;
   if(n==='tile')t.colorSpace=T.NoColorSpace
 })]);
 progress(29);const {gl,canvas,gpu}=render;
 scene.add(island,city.scene);
 // A four-vertex sliver left between the bent map line and the straight
 // Holzbrücke trace was exported as a second, freestanding quay. Remove
 // its matching contours from both render and navigation before indexing.
 const sliver=p=>p.length===8&&p.some((x,i)=>i%2===0&&x===1013.03&&p[i+1]===876.77);
 d.land=d.land.filter(([outer])=>!sliver(outer));
 d.water=d.water.map(([outer,...holes])=>[outer,...holes.filter(p=>!sliver(p))]);
 const landmarks=createLandmarkDetails(scene,d);
 createRoyalDetails(scene);
 d.walls.push(...footprints,...vessels);
 d.blocks.push(...footprints.slice(1));d.sites.push(footprints[0]);
 const nav=await plan(d);
 const light=new T.HemisphereLight(0xfff8ee,0xcac1b2,1.8),sun=new T.DirectionalLight();
 scene.add(sun,light,sun.target);sun.castShadow=true;
 const radius=small?185:224;
 Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:1170});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.082;sun.shadow.bias=-.000124;sun.shadow.autoUpdate=false;
 const dome=mesh(scene,new T.SphereGeometry(1950,48,32),new T.MeshBasicMaterial({map:tex.sky,side:T.BackSide,fog:false,depthWrite:false}),false);
 const skyPos=dome.geometry.attributes.position,fogBlend=[];
 for(let i=0;i<skyPos.count;i++){
  const u=T.MathUtils.smoothstep(skyPos.getY(i)/1950,.002,.215);
  fogBlend.push(1,1,1,u)
 }
 dome.geometry.setAttribute('color',new T.Float32BufferAttribute(fogBlend,4));dome.material.vertexColors=true;dome.material.transparent=true;
 dome.receiveShadow=false;dome.scale.x=-1;dome.renderOrder=-5;
 const main=[],windowMat=new Set(),processed=new Set();
 city.scene.traverse(o=>{
  if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;
  const m=o.material;
  if(m.map)m.map.anisotropy=4;
  if(['glass','shade','reflection','lamp'].includes(m.name))windowMat.add(m);
  if(!processed.has(m)){processed.add(m);
  if(m.normalMap)m.normalScale.multiplyScalar(.5);
  if(["plaster","mould","stone","blush","sienna","ochre","chalk","sage"].includes(m.name))m.color.multiplyScalar(m.name==='mould'?1.56:1.26);
  }
  o.geometry.computeBoundingSphere();main.push(o)
 });
 const land=terrain(scene,d,tex,nav,gpu);
 progress(48);
 const {walls,roof,blocks,details,cullHouses,merchantGlass}=await buildBlocks(scene,d,tex,t=>progress(Math.round(48+30*t)),nav,land.tracks);
 windowMat.add(merchantGlass);
 const {water,tracks}=land;
 const trains=[];
 for(let [i,x,y] of [[16,994,710],[16,918,883],[11,816,838],[8,885,747],[26,1016,897],[11,909,661],[8,1211,795],[1,701,494],[14,1105,547],[4,1330,152]]){
  const p=tracks[i];let tramcar=tram.scene.clone();tramcar.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
  scene.add(tramcar);trains.push({i,object:tramcar,s:p.nearest(X(x),Z(y)),path:p})
 }
 // Keep the authored scale and offsets of the Unreal Geometry Script parts.
 const ironwork={};foundry.scene.updateMatrixWorld(true);
 foundry.scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld);
  const piece=new T.Mesh(g,o.material);
  ironwork[o.material.name]=piece
 });
 const cabView=cab(trains[0].object,ironwork.Klingel);
 // The luminous exterior glazing is shared by every car. A passenger
 // looking out should see a weak reflection, not the lit exterior.
 const panes=[];
 trains[0].object.traverse(o=>{if(o.isMesh&&o.material.name==='Glazing')panes.push(o)});
 const outside=panes[0]?.material,inside=outside?.clone();
 if(inside){
  inside.depthWrite=false;inside.opacity=.075;
  inside.emissive.setHex(0xfbb86e);inside.emissiveIntensity=.12
 }
 const horse=coach(scene),auto=motorCar(scene);
 const skyDir=new T.Vector3(),shadowPoint=new T.Vector3(1e5,1e5,1e5);
 let weather=0,time=0;
 const festiveCity=festival(scene,tracks,nav,trains[0].object,ironwork,land.spans);
 const crowd=citizens(scene,tracks,nav,land.spans);
 const winter=winterSurfaces(land,roof,tex,island,processed,dome,tram.scene);
 const detailsAt=residentialDetails(scene,nav,details.fronts,island,frontages,land.spans.clearance);
 const snowfall=flurries(scene,small),street=streetLife(scene,trains[0].object,details);
 const skiff=new T.Group(),boat=batch();
 boat.box(0,0,0,1.54,.21,3.54,0x714928);
 for(let k of [-1,1]){
  boat.box(k*.75,.1,0,.1,.38,3.68,0x553826);boat.box(k*.75,.47,0,.129,.054,3.68,0xc28b51);
  boat.box(0,.35,k*1.04,1.49,.067,.41,0xa36b3b);
  boat.face([[k*.8,.5,-1.84],[k*.8,0,-1.84],[0,.1,-3.04],[0,.62,-3.04]],0x77482a)
 }
 boat.face([[-.8,.525,-1.84],[0,.65,-3.04],[.8,.525,-1.84]],0x915c35);
 for(let k of [-1,1])boat.face([[k*.8,.54,-1.84],[k*.69,.54,-1.84],[0,.656,-2.91],[0,.656,-3.04]],0xd29b5f);
 boat.box(0,.09,1.79,1.54,.38,.1,0x674228);boat.done(skiff,material(),false);scene.add(skiff);
 function environment(hour=0,air=0,festive=false,cycle=false){
  weather=air;time=hour;land.freeze(air===3);landmarks.userData.setFrozen?.(air===3);
  const [fog,sky,ground,amb,dir,brightness,col,sphere,riv]=[
   [0xc5c5c1,0xe2edff,0xd3c1b0,1.53,[-.48,.57,.97],3.08,0xffedcf,0xfff8ef,0x2d6872],
   [0xd1e0e6,0xe5f2ff,0xdac6a7,1.97,[.45,1.18,.54],2.36,0xfff4e3,0xffffff,0x3c849e],
   [0xeeac87,0xffcfb3,0xd69f99,1.42,[.88,.34,.68],3.08,0xffb373,0xfd9e7b,0x565971],
   [0x273953,0x8eabdf,0x817688, .77,[-.6,.81,.39],.73,0x89ade9,0x374662,0x15233e]
  ][hour];
  let over=air>0,night=hour===3;
  const haze=new T.Color(fog);
  if(over)haze.lerp(new T.Color(night?0x27344c:air===3?0xe2e4e6:0xb8c3cc),.8);
  const blue=air===3&&hour===2;
  if(blue)haze.setHex(0x8c8fac);
  // The WebGPU node graph tracks fog by identity. Reuse it across night
  // circuits. Other weather changes still detach a running dawn scene.
  const density=[.00112,.0052,.00275,.00232][air];
  if(cycle&&scene.fog?.isFogExp2){
   scene.fog.color.copy(haze);scene.fog.density=density
  }else scene.fog=new T.FogExp2(haze,density);
  scene.background=haze;dome.visible=air===0;dome.material.color.setHex(sphere);
  skyDir.set(...dir).normalize();sun.color.setHex(col);sun.intensity=over?brightness*.24:brightness;
  sun.shadow.needsUpdate=true;shadowPoint.x=9e5;
  light.color.setHex(sky);light.groundColor.setHex(ground);light.intensity=amb*(over?1.27:1);
  if(blue){
   light.color.setHex(0xabc6ff);light.groundColor.setHex(0x949fc9);light.intensity=1.39;
   sun.intensity=1.19;sun.color.setHex(0xffcfb2)
  }
  water.uniforms.tint.value.setHex(riv);water.uniforms.sky.value.copy(haze);water.uniforms.sun.value.copy(skyDir);
  walls.emissiveIntensity=[.033,.015,blue?.86:.35,1.15][hour];
  windowMat.forEach(m=>{m.emissive.setHex(0xffb15e);m.emissiveIntensity=m.name==='lamp'?1:night?.48:blue?.51:hour===2?.14:.01});
  winter(hour,air);festiveCity.set(festive,hour)
 }

 function resize(){
  const {dpr,pixels}=budget.current,w=innerWidth,h=innerHeight;
  gl.setPixelRatio(Math.min(devicePixelRatio,dpr,Math.sqrt(pixels/(w*h))));
  gl.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?74:58;camera.updateProjectionMatrix()
 }
 let lastCull=-1e3;
 const budget=quality(gl,applyBudget);
 function applyBudget({shadow}){
  // Three WebGPU caches the shadow bind group. Resizing an allocated map leaves
  // a destroyed texture bound. Use the saved profile on boot, vary coverage live.
  if(!sun.shadow.map)sun.shadow.mapSize.setScalar(shadow);
  const reach=radius*(shadow===512?.57:shadow===1536?.84:1);
  Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.needsUpdate=true;lastCull=-1e3;resize()
 }
 applyBudget(budget.current);addEventListener('resize',resize);
 function renderFrame(state,t,dt,force=false){
  let {x,z,h,yaw,pitch,mode}=state;
  const profile=budget.current;
  const near=state.guideNear??.17;
  if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
  camera.position.set(x,h,z);camera.rotation.set(pitch,-yaw,state.roll||0,'YXZ');
  cabView(state);auto(state,camera,nav);horse(state,camera);
  const glazing=mode==='tram'&&state.vehicle.cab?inside:outside;
  if(panes.length&&panes[0].material!==glazing)for(const panel of panes)panel.material=glazing;
  dome.position.copy(camera.position);dome.position.y-=46;dome.rotation.y=-1.24;
  if(shadowPoint.distanceToSquared(camera.position)>90*90){
   shadowPoint.copy(camera.position);sun.target.position.set(x,0,z);sun.position.copy(sun.target.position).addScaledVector(skyDir,535);sun.shadow.needsUpdate=true;
  }
  if(force||t-lastCull>.25||sun.shadow.needsUpdate){
   const far=weather===1?555:profile.far;
   cullHouses(x,z,profile.details);
   land.cull(x,z,Math.min(far,weather===3?580:870));
   for(let [a,b,w,r,e] of blocks){
    let dist=(a-x)**2+(b-z)**2;
    if(w)w.visible=dist<far*far;if(r)r.visible=dist<far*far;if(e)e.visible=dist<profile.details**2
   }
   for(let {o,c,radius} of cityBounds){
    o.visible=(c.x-x)**2+(c.z-z)**2<(far+radius)**2
   }
   lastCull=t
  }
  const riding=mode==='tram'||mode==='carriage';
  for(let train of trains){
   const distance=train.s+5.25*t;
   let a=train.i===11?land.branch.traffic(distance):train.path.at(distance);
   const own=mode==='tram'&&train===trains[0];
   if(own)a=state.vehicle;
   train.object.visible=own||Math.hypot(x-a.x,z-a.z)<profile.tram&&(!riding||Math.hypot(state.vehicle.x-a.x,state.vehicle.z-a.z)>26);
   train.object.position.set(a.x,.051,a.z);train.object.rotation.y=PI/2-a.a
  }
  crowd(t,camera);skiff.visible=mode==='boat'&&weather!==3;
  if(skiff.visible){skiff.position.set(x,-3.43+sin(t*1.7)*.044,z);skiff.rotation.y=-yaw;skiff.rotation.z=.022*sin(t*1.21)}
  water.uniforms.t.value=t;
  street(camera,state,t,weather,time,profile,detailsAt(camera,profile,weather===3));
  snowfall(camera,t,weather,profile.flakes,state);festiveCity.frame(camera,t)
  gl.render(scene,camera);budget.frame()
 }
 // One synchronous still taken while the native dialog pauses the clock.
 // Preserve the on-screen camera, visible chunks and passenger viewpoint.
 function photograph(view,live,t,target){
  const {aspect,fov}=camera;
  try{
   camera.aspect=target.width/target.height;
   camera.fov=Math.max(58,Math.atan(.62/camera.aspect)*360/PI);
   camera.updateProjectionMatrix();
   renderFrame({...live,...view,mode:'fly',roll:0},t,0,true);
   target.getContext('2d').drawImage(canvas,0,0,target.width,target.height)
  }finally{
   camera.aspect=aspect;camera.fov=fov;camera.updateProjectionMatrix();
   renderFrame(live,t,0,true)
  }
 }
 progress(86);scene.updateMatrixWorld(true);
 const cityBounds=main.map(o=>{
  const sphere=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
  return {o,c:sphere.center,radius:sphere.radius}
 });
 const {setQuality,getQuality,getQualityMode,getStats}=budget;
 return {sight:land.spans.sight,nav,scene,island,camera,canvas,gl,tracks,trains,environment,renderFrame,photograph,gpu:!!gpu,setQuality,getQuality,getQualityMode,getStats}
}
