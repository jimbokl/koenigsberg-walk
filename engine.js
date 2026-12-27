import * as T from 'three';
import {MeshoptDecoder} from './lib/meshopt_decoder.mjs';
import {GLTFLoader} from './lib/GLTFLoader.js';
import {X,Z,buildBlocks,rand,mesh,material,batch} from './blocks.js';
import {build as buildIsland,footprints,vessels} from './island/model.js';
import {plan} from './plan.js';
import {terrain} from './terrain.js';
import {cab} from './cab.js';
import {motorCar} from './motor.js';
import {citizens,coach} from './life.js';

const {PI,sin,cos}=Math;
const opt=new URLSearchParams(location.search);
export const small=matchMedia('(max-width:760px), (pointer:coarse)').matches;
async function renderer(canvas){
 let gpu=null,gl;
 const options={antialias:true,alpha:false,powerPreference:'high-performance'};
 if(opt.get('engine')!=='webgl'&&navigator.gpu){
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
 const [render,d,city,tram]=await Promise.all([renderer(canvas0),fetch('media/map.json').then(r=>r.json()),model.loadAsync('media/city.glb'),model.loadAsync('media/tram.glb'),
 ...['sky','paving','tile'].map(async n=>{
   let t=tex[n]=await loader.loadAsync('media/'+n+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;
   if(n==='tile')t.colorSpace=T.NoColorSpace
 })]);
 progress(29);const {gl,canvas,gpu}=render;
 const island=buildIsland();
 scene.add(island);
 d.walls.push(...footprints,...vessels);
 d.blocks.push(...footprints.slice(1));d.sites.push(footprints[0]);
 const nav=await plan(d);
 const light=new T.HemisphereLight(0xfff8ee,0xcac1b2,1.8),sun=new T.DirectionalLight();
 scene.add(sun,light,sun.target);sun.castShadow=true;
 const radius=small?185:224;
 Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:1170});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(small?1536:3072);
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
 });scene.add(city.scene);
 const land=terrain(scene,d,tex,nav,gpu);
 progress(48);
 const {walls,roof,blocks}=await buildBlocks(scene,d,tex,t=>progress(Math.round(48+30*t)));
 const {water,tracks}=land;
 const trains=[];
 for(let [i,x,y] of [[16,994,710],[16,918,883],[11,816,838],[8,885,747],[26,1016,897],[11,909,661],[8,1211,795],[1,701,494],[14,1105,547],[4,1330,152]]){
  const p=tracks[i];let tramcar=tram.scene.clone();tramcar.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
  scene.add(tramcar);trains.push({i,object:tramcar,s:p.nearest(X(x),Z(y)),path:p})
 }
 const cabView=cab(trains[0].object);
 const crowd=citizens(scene,tracks,nav),horse=coach(scene),auto=motorCar(scene);
 const skyDir=new T.Vector3(),shadowPoint=new T.Vector3(1e5,1e5,1e5);
 let weather=0,time=0;
 const drops=new T.BufferGeometry(),pts=new Float32Array(4000*3);
 for(let i=0;i<pts.length;i++)pts[i]=rand()*54-27;
 drops.setAttribute('position',new T.BufferAttribute(pts,3));
 const precipitation=new T.Points(drops,new T.PointsMaterial({color:0xe9f3ff,size:.068,transparent:true,opacity:.76,depthWrite:false}));scene.add(precipitation);precipitation.frustumCulled=false;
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
 function environment(hour=0,air=0){
  weather=air;time=hour;land.freeze(air===3);
  const [fog,sky,ground,amb,dir,brightness,col,sphere,riv]=[
   [0xc5c5c1,0xe2edff,0xd3c1b0,1.53,[-.48,.57,.97],3.08,0xffedcf,0xfff8ef,0x2d6872],
   [0xd1e0e6,0xe5f2ff,0xdac6a7,1.97,[.45,1.18,.54],2.36,0xfff4e3,0xffffff,0x3c849e],
   [0xeeac87,0xffcfb3,0xd69f99,1.42,[.88,.34,.68],3.08,0xffb373,0xfd9e7b,0x565971],
   [0x273953,0x8eabdf,0x817688, .77,[-.6,.81,.39],.73,0x89ade9,0x374662,0x15233e]
  ][hour];
  let over=air>0,night=hour===3;
  const haze=new T.Color(fog);
  if(over)haze.lerp(new T.Color(night?0x27344c:air===3?0xe2e4e6:0xb8c3cc),.8);
  scene.fog=new T.FogExp2(haze, [ .00112,.0052,.00275,.00375][air]);
  scene.background=haze;dome.visible=air===0;dome.material.color.setHex(sphere);
  skyDir.set(...dir).normalize();sun.color.setHex(col);sun.intensity=over?brightness*.24:brightness;
  sun.shadow.needsUpdate=true;shadowPoint.x=9e5;
  light.color.setHex(sky);light.groundColor.setHex(ground);light.intensity=amb*(over?1.27:1);
  water.uniforms.tint.value.setHex(riv);water.uniforms.sky.value.copy(haze);water.uniforms.sun.value.copy(skyDir);
  roof.color.setRGB(...(air===3?[2.9,3.6,4.2]:[1.9,1.8,1.86]));
  land.mat.color.setScalar(air===3?2.36:air===2?.63:1);
  land.leaves.color.setRGB(...(air===3?[1.57,1.61,1.89]:[.78,.74,.54]));
  walls.emissiveIntensity=[.033,.015,.35,1.15][hour];
  windowMat.forEach(m=>{m.emissive.setHex(0xffb15e);m.emissiveIntensity=m.name==='lamp'?1:night?.48:hour===2?.14:.01});
  precipitation.visible=air>=2;precipitation.material.size=air===3?.094:.046
 }
 environment();
 function resize(){
  let w=innerWidth,h=innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio,small?1.52:1.55,Math.sqrt(2350000/(w*h))));
  gl.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?74:58;camera.updateProjectionMatrix()
 }
 resize();addEventListener('resize',resize);
 let lastCull=-1e3;
 function renderFrame(state,t,dt){
  let {x,z,h,yaw,pitch,mode}=state;
  camera.position.set(x,h,z);camera.rotation.set(pitch,-yaw,state.roll||0,'YXZ');
  cabView(state);auto(state,camera,nav);horse(state,camera);
  dome.position.copy(camera.position);dome.position.y-=46;dome.rotation.y=-1.24;
  if(shadowPoint.distanceToSquared(camera.position)>90*90){
   shadowPoint.copy(camera.position);sun.target.position.set(x,0,z);sun.position.copy(sun.target.position).addScaledVector(skyDir,535);sun.shadow.needsUpdate=true;
  }
  if(t-lastCull>.25||sun.shadow.needsUpdate){
   const far=weather===1?555:small?825:1110;
   for(let [a,b,w,r,e] of blocks){
    let dist=(a-x)**2+(b-z)**2;
    if(w)w.visible=dist<far*far;if(r)r.visible=dist<far*far;if(e)e.visible=dist<(small?330:510)**2
   }
   for(let o of main){
    const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
    o.visible=(c.x-x)**2+(c.z-z)**2<(far+120)**2
   }
   lastCull=t
  }
  const riding=mode==='tram'||mode==='carriage';
  for(let train of trains){
   let a=train.path.at(train.s+5.25*t);
   const own=mode==='tram'&&train===trains[0];
   if(own)a=state.vehicle;
   train.object.visible=own||Math.hypot(x-a.x,z-a.z)<430&&(!riding||Math.hypot(state.vehicle.x-a.x,state.vehicle.z-a.z)>26);
   train.object.position.set(a.x,.051,a.z);train.object.rotation.y=PI/2-a.a
  }
  crowd(t,camera);skiff.visible=mode==='boat'&&weather!==3;
  if(skiff.visible){skiff.position.set(x,-3.43+sin(t*1.7)*.044,z);skiff.rotation.y=-yaw;skiff.rotation.z=.022*sin(t*1.21)}
  water.uniforms.t.value=t;
  if(precipitation.visible){
   precipitation.position.copy(camera.position);
   for(let i=0;i<pts.length;i+=3){pts[i+1]-=(weather===3?1.9:19)*dt;if(pts[i+1]<-27)pts[i+1]+=54;pts[i]+=sin(i+t)*dt*.48}
   drops.attributes.position.needsUpdate=true
  }
  gl.render(scene,camera)
 }
 progress(86);scene.updateMatrixWorld(true);
 return {nav,camera,canvas,gl,tracks,trains,environment,renderFrame,gpu:!!gpu}
}
