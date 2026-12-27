import * as T from 'three';
import {midnight} from './memories/clock.js';
const {PI:pi,sin,cos}=Math, tau=2*pi;
const v=(...a)=>new T.Vector3(...a),z=v(0,0,1);
let seed=16501;function u(a=0,b=1){seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const choose=a=>a[Math.floor(u(0,a.length))];
function group(g,x=0,y=0,h=0,ang=0){let s=new T.Group();s.position.set(x,y,h);s.rotation.z=ang;g.add(s);return s}
let sphere=new T.SphereGeometry(1,7,5),cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,10).rotateX(pi/2);
let cone=new T.CylinderGeometry(.42,1,1,10).rotateX(pi/2);
let point=new T.ConeGeometry(1,1,9).rotateX(pi/2),ring=new T.TorusGeometry(1,.052,5,20);
let mats=new Map();
function make(g,geo,c,x,y,h,sx,sy,sz){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.71}));
 let m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,h);m.scale.set(sx,sy,sz);return m
}
const box=(g,c,...p)=>make(g,cube,c,...p),ell=(g,c,...p)=>make(g,sphere,c,...p);
function rod(g,c,a,b,r=.04,geo=cylinder){
 const s=v(...a),e=v(...b),dir=e.clone().sub(s),p=s.lerp(e,.5);
 let m=make(g,geo,c,p.x,p.y,p.z,r,r,dir.length());m.quaternion.setFromUnitVectors(z,dir.normalize());return m
}
const iron=0x262625,oak=0x553623,hide=0x39211a,cream=0xe6d6b7,gold=0xd09c4d,steel=0x747775;
function person(parent,x,y,h,angle,anim,kind='man',speed=0,coat=null,scale=1){
 const knight=kind==='knight'||kind==='rider',sit=kind==='driver'||kind==='rider',woman=kind==='woman';
 const g=group(parent,x,y,h,angle);g.scale.setScalar(scale*u(.938,1.04));
 const skin=choose([0xd7a584,0xc1896c,0xe4b18e,0xc78766]);
 let suit=knight?0xbfb39d:coat||choose(woman?[0xa5a29a,0x732f34,0xd7ceb1,0x516158,0x354158,0x553a34,0x684d61]:[0x483e34,0x383845,0x363434,0x242122,0x52533e,0x735d4d]);
 const boots=0x231914,legs=knight?steel:choose([0x443f3a,0x302a2b,0x24222a]);
 const upper=group(g,0,0,.92),head=group(upper,.015,0,.579);
 ell(upper,suit,0,0,.319,.136,.225,.261);ell(upper,suit,0,0,.145,.116,.166,.208);
 ell(upper,suit,-.014,0,.435,.115,.228,.094);
 rod(upper,skin,[0,0,.441],[.013,0,.601],.067);
 ell(head,skin,.034,0,.088,.094,.084,.122);ell(head,skin,.064,0,.042,.071,.071,.076);
 ell(head,skin,.129,0,.067,.022,.021,.027);
 ell(head,0x39281d,.002,0,.117,.111,.094,.118);
 for(let k of [-1,1])ell(head,skin,.006,.078*k,.079,.023,.016,.031);
 if(!knight){
  let hat=woman?choose([cream,0x504539,0x6a462f]):choose([iron,0x35312b,0x705238]);
  ell(head,hat,.03,0,.181,woman?.219:.159,woman?.214:.148,.017);
  rod(head,hat,[.018,0,.172],[.018,0,u(.246,.309)],.107);rod(head,woman?suit:hide,[.018,0,.187],[.018,0,.205],.112);
  if(woman){
   ell(head,0x463222,-.086,0,.056,.075,.078,.073);
   ell(head,0x9f4f42,-.01,-.105,.223,.052,.044,.042)
  }
  for(let k of [-1,1])rod(upper,cream,[.095,.072*k,.48],[.139,0,.337],.021,cone);
  box(upper,hide,.135,0,.348,.015,.037,.14);
  if(!woman)for(let j=0;j<4;j++)ell(upper,0xb09261,.117+.017*Math.sin(j),-.014,.086+j*.068,.012,.012,.012);
 }else{
  // Closed great helm, eye slit, brass reinforcing band, mantle and cross.
  rod(head,steel,[-.008,0,-.045],[.01,0,.236],.133);
  ell(head,0x6b6660,.011,0,.224,.132,.132,.051);
  rod(head,iron,[.01,0,.111],[.01,0,.139],.136);
  box(head,gold,.143,0,.096,.018,.023,.261);
  rod(head,0x756653,[0,0,.206],[0,0,.218],.135);
  box(upper,iron,.146,0,.298,.012,.039,.313);
  box(upper,iron,.15,0,.35,.013,.224,.04);
  for(let j=0;j<8;j++){
   const a=j*.785;
   ell(head,gold,.136*cos(a),.136*sin(a),.188,.008,.008,.008);
   ell(head,iron,.135*cos(a),.135*sin(a),.044,.009,.009,.009)
  }
  for(let j=0;j<6;j++){
   let f=j/5-.5;
   rod(upper,0xbcafa0,[-.14,f*.32,.49],[-.29,f*.58,-.361],.026)
  }
  const cape=make(upper,cone,suit,-.159,0,.034,.128,.344,.873);cape.rotation.y=.225;
  box(upper,iron,-.29,0,.08,.025,.065,.492).rotation.y=.225;
  box(upper,iron,-.263,0,.212,.031,.358,.057);
  rod(upper,hide,[0,0,.08],[0,0,.156],.163);box(upper,gold,.158,0,.118,.023,.08,.064);
 }
 const limbs=[];
 for(let k of [-1,1]){
  const thigh=group(g,.003,k*.099,.916),shin=group(thigh,0,0,-.433);
  const arm=group(upper,0,k*.207,.439),fore=group(arm,0,0,-.292);
  rod(thigh,legs,[0,0,0],[0,0,-.449],.095,cone);ell(thigh,legs,0,0,-.218,.09,.081,.235);
  rod(shin,legs,[0,0,.066],[0,0,-.439],.073,cone);ell(shin,legs,-.013,0,-.14,.073,.064,.175);
  ell(shin,boots,.046,0,-.418,.139,.058,.054);
  const sleeve=knight?0x4e5053:suit;
  ell(arm,sleeve,0,0,-.109,.079,.076,.212);
  rod(fore,sleeve,[0,0,.042],[0,0,-.257],.073,cone);fore.rotation.y=-.24;
  ell(fore,knight?hide:skin,0,0,-.277,.044,.04,.074);
  limbs.push({k,thigh,shin,arm,fore});
  if(sit){thigh.rotation.y=kind==='driver'?-1.42:-.62;thigh.rotation.x=kind==='driver'?0:k*.58;shin.rotation.y=kind==='driver'?1.09:.95;arm.rotation.y=-.53;fore.rotation.y=-1.24}
 }
 if(!sit){
  if(woman){make(upper,cone,suit,-.02,0,-.305,.327,.352,.952);ell(upper,suit,-.035,0,-.744,.326,.355,.052)}
  else make(upper,cone,suit,0,0,-.005,knight?.264:.195,knight?.28:.257,knight?.56:.416)
 }
 if(knight){
  let shield=group(upper,.064,.318,.04,pi/2);
  ell(shield,hide,0,0,0,.061,.291,.394);ell(shield,cream,.014,0,0,.061,.275,.379);
  box(shield,iron,.078,0,.0,.013,.062,.676);box(shield,iron,.079,0,.085,.014,.477,.069);
  rod(upper,oak,[.157,-.281,-.68],[.253,-.281,1.89],.023);
  rod(upper,steel,[.253,-.281,1.89],[.268,-.281,2.18],.069,point);
 }
 if(!sit)g.userData.footprint=[.49,.38];
 const p=u(0,tau),sz=g.scale.x;
 anim.push(t=>{
  const ph=p+t*speed*4.63/sz;
  g.position.x=x+speed*t*cos(angle);g.position.y=y+speed*t*sin(angle);
  head.rotation.z=sin(.94*t+p)*.193;
  upper.rotation.z=sin(ph)*.075;upper.position.z=.916+(speed?.018*cos(2*ph):.002*sin(2*t+p));
  if(!sit)for(const {k,thigh,shin,arm,fore} of limbs){
   let a=k*sin(ph),swing=k*cos(ph);
   thigh.rotation.y=speed?-.11-.36*a:.044*k;
   shin.rotation.y=speed?.13+.61*Math.max(0,swing):.018;
   arm.rotation.y=knight?(k>0?-.29:-.33):speed?.34*a:.06+.042*sin(1.43*t+p);
   if(knight)fore.rotation.y=-.71;
  }
 });
 return g;
}
function horse(g,c,anim,speed,seed){
 const b=group(g);g.userData.footprint=[1.43,.636];
 const dark=0x281e19,hoof=0x262321;
 ell(b,c,0,0,1.244,.889,.343,.383);
 ell(b,c,.517,0,1.314,.362,.322,.401);
 ell(b,c,-.572,0,1.281,.403,.368,.423);
 ell(b,c,-.137,0,1.415,.698,.29,.198);
 const neck=group(b,.57,0,1.461);
 ell(neck,c,.21,0,.217,.254,.215,.52).rotation.y=.585;
 ell(neck,dark,.084,0,.343,.141,.129,.451).rotation.y=.623;
 const head=group(neck,.435,0,.54);
 ell(head,c,.1,0,-.09,.187,.142,.248).rotation.y=-.52;
 ell(head,c,.202,0,-.235,.123,.123,.242).rotation.y=-.52;
 ell(head,dark,.319,0,-.403,.132,.118,.115);
 for(let s of [-1,1]){
  rod(head,c,[.04,s*.06,.036],[.083,s*.113,.242],.052,point);
  ell(head,0x191319,.162,s*.128,-.094,.04,.019,.032);
  ell(head,iron,.397,s*.078,-.386,.05,.024,.016);
  rod(head,hide,[-.026,s*.106,.095],[.263,s*.134,-.386],.018);
  rod(head,hide,[.054,s*.109,-.247],[.276,s*.115,-.04],.02);
  ell(head,gold,.163,s*.149,-.121,.018,.013,.018)
 }
 for(let a of [[.28,-.34,.12],[.19,-.235,.139]])ell(head,hide,a[0],0,a[1],a[2]*1.12,a[2],.023).rotation.y=-.563;
 const tail=group(b,-.919,0,1.498);
 ell(tail,dark,-.167,0,-.39,.103,.114,.489).rotation.y=.26;
 rod(tail,dark,[-.19,0,-.35],[-.322,0,-.988],.102,cone);
 for(let k of [-1,1])for(let s of [-1,1]){
  const front=s>0,upper=group(b,s*.581,k*.196,1.27),leg=group(upper,front?.027:-.136,0,-.639);
  ell(upper,c,0,0,-.179,front?.153:.223,.145,.363);
  rod(upper,c,[0,0,-.162],[front?.027:-.136,0,-.66],front?.117:.177,cone);
  ell(leg,c,0,0,-.02,.087,.075,.109);
  rod(leg,c,[0,0,.053],[.035,0,-.433],.071,cone);
  rod(leg,dark,[.035,0,-.39],[.104,0,-.531],.061);
  ell(leg,hoof,.114,0,-.559,.112,.075,.078);
  anim.push(t=>{
   const a=t*3.79*speed+seed+(k<0?pi:0)+(front?0:pi*.54);
   const v=speed?sin(a):0,h=speed?Math.max(0,cos(a)):0;
   upper.rotation.y=-v*.273-.149*h;
   leg.rotation.y=(front?.62:-.53)*h+.033;
   leg.position.z=-.64-.04*v*v+.024*h;
  })
 }
 anim.push(t=>{let a=t*3.79*speed+seed;b.position.z=speed?.013*sin(2*a):0;neck.rotation.y=.067*sin(a)+.082*sin(1.22*t+seed);tail.rotation.x=.175*sin(t*2.39+seed)})
 return b;
}
function carriage(root,x,y,theta,anim,speed,paint,animal){
 const g=group(root,x,y,.012,theta),wheels=[];
 g.userData.footprint=[1.94,1.08];horse(group(g,2.36),animal,anim,speed,u(0,tau));
 box(g,oak,-.19,0,.68,2.78,1.29,.17);
 box(g,paint,-.49,0,1.097,1.87,1.233,.798);
 box(g,hide,-.56,0,1.531,1.69,1.136,.16);
 box(g,paint,-1.28,0,1.818,.193,1.24,.836);
 box(g,iron,-.635,0,2.25,1.887,1.44,.113);
 ell(g,iron,-.65,0,2.29,.946,.713,.129);
 box(g,paint,.572,0,1.27,.64,1.051,.246);
 box(g,oak,1.056,0,.861,.538,1.018,.066);
 for(let k of [-1,1]){
  box(g,gold,-.51,k*.622,1.409,1.891,.028,.034);
  for(let j=0;j<3;j++)box(g,paint,-1.36+j*.813,k*.581,1.826,.066,.082,.86);
  box(g,0x445054,-.946,k*.588,1.818,.675,.02,.668);
  box(g,0x35464b,-.127,k*.588,1.818,.69,.02,.668);
  box(g,hide,-.463,k*.811,.57,.721,.302,.058);
  rod(g,oak,[.53,k*.491,.94],[2.962,k*.418,1.154],.041);
  rod(g,hide,[1.22,k*.173,1.766],[3.58,k*.147,1.67],.012);
  rod(g,hide,[2.17,k*.367,1.06],[2.36,k*.309,1.6],.042);
  rod(g,hide,[2.982,k*.335,1.127],[2.9,k*.267,1.646],.059);
  for(let j of [-1,1]){
   let r=j===1?.438:.615,hub=group(g,-.199+j*.967,k*.786,r);
   wheels.push([hub,r]);make(hub,ring,iron,0,0,0,r,r,r).rotation.x=pi/2;
   rod(hub,gold,[0,-.096,0],[0,.096,0],.082);
   for(let n=0;n<12;n++)rod(hub,oak,[0,0,0],[cos(n*pi/6)*r,0,sin(n*pi/6)*r],.019)
  }
 }
 person(g,.602,0,.486,0,anim,'driver',0,iron);
 anim.push(t=>{g.position.set(x+speed*t*cos(theta),y+speed*t*sin(theta),.012);for(let [hub,r] of wheels)hub.rotation.y=t*speed/r})
}
// Consolidate moving articulated parts to a single draw per geometry. Local Z is vertical.
function grounding(source,root){
 let marks=[];source.traverse(m=>{if(m.userData.footprint)marks.push(m)});
 if(!marks.length)return ()=>{};
 const geo=new T.PlaneGeometry(2,2);
 const shadow=document.createElement('canvas');shadow.width=shadow.height=64;
 const ctx=shadow.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'#1f170fc2');g.addColorStop(1,'#1f170f00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const m=new T.InstancedMesh(geo,mat,marks.length*2);m.frustumCulled=false;root.add(m);
 let holder=new T.Object3D();
 return ()=>{
  for(let i=0;i<marks.length;i++){
   let mark=marks[i];let [a,b]=mark.userData.footprint;
   const point=new T.Vector3().setFromMatrixPosition(mark.matrixWorld);
   holder.position.copy(point);holder.position.z=root.name==='fort'?-.037:.026;
   holder.rotation.setFromRotationMatrix(mark.matrixWorld);holder.scale.set(a,b,1);holder.updateMatrix();m.setMatrixAt(2*i,holder.matrix);
   holder.position.x-=.702;holder.position.y+=1.235;holder.rotation.z=2.09;
   holder.scale.set(1.862,b*.769,1);holder.updateMatrix();m.setMatrixAt(2*i+1,holder.matrix)
  }
  m.instanceMatrix.needsUpdate=true
 };
}
function batch(source,root){
 const shade=grounding(source,root);
 let units=new Map();
 source.traverse(m=>{if(m.isMesh){let arr=units.get(m.geometry)||[];arr.push(m);units.set(m.geometry,arr)}});
 let draws=[];
 for(let [geo,models] of units){
  let m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.68,side:T.DoubleSide}),models.length);
  m.castShadow=true;m.receiveShadow=true;
  m.frustumCulled=false;
  models.forEach((v,i)=>m.setColorAt(i,v.material.color));root.add(m);draws.push([m,models])
 }
 return camera=>{
   source.updateMatrixWorld(true);shade();
   let {x,z}=camera.position;
   for(let [m,models] of draws){
    let n=0;
    for(let o of models){
     const a=o.matrixWorld.elements;
     if((a[12]-x)**2+(a[13]+z)**2>175**2)continue;
     m.setMatrixAt(n,o.matrixWorld);m.setColorAt(n++,o.material.color)
    }
    m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
   }
  }
}
import {X,Z} from './blocks.js';
import {localTraffic} from './history/streets.js';
export function citizens(scene,tracks,plan,spans){
 const traffic=localTraffic(plan,spans);
 const root=new T.Group(),source=new T.Group(),action=[];root.rotation.x=-pi/2;scene.add(root);
 function add(path,start,side,cart=false,rest=false,models=source,animations=action){
  const route=traffic.lane(path,start,side,cart,rest);
  const pace=rest?0:(cart?u(1.7,2.7):u(.87,1.3)),speed=route?.period?pace:0;
  const rig=group(models),anim=[];
  if(cart)carriage(rig,0,0,0,anim,speed,0x293f3c,choose([0x6e3d25,0xad9678,0x4c372d]));
  else person(rig,0,0,.03,0,anim,u()<.46?'man':'woman',speed);
  if(!route){models.remove(rig);return}
  animations.push(t=>{
   const n=route.at(start+speed*t);
   rig.position.set(n.x,-n.z,0);rig.rotation.z=pi/2-n.a+(rest?side:0);
   for(let fn of anim)fn(t);rig.children[0].position.x=0
  })
 }
 for(let [i,x,y] of [[16,992,712],[16,922,907],[11,806,862],[8,934,775],[11,779,918],[16,945,810],[11,884,694],[8,1070,810]]){
  let track=tracks[i],s=track.nearest(X(x),Z(y));
  for(let k=0;k<8;k++)add(track,s+u(-45,46),choose([-1,1])*u(3,5.4),false,k===5);
  add(track,s+u(-19,13),-2.67,true)
 }
 for(let [x,z] of [[946,699],[940,695],[930,690],[915,689],[966,699],[974,698],[982,702],[983,707],[923,914],[920,909],[808,867],[907,846]]){
  for(let j=0;j<3;j++){
   let point=plan.nearest(X(x)+u(-4,4),Z(z)+u(-3,3));if(!point)continue;
   const a=u(0,tau),g=person(source,point[0],-point[1],0,a,[],j?'woman':'man');
   if(!traffic.safe(...point,.38))source.remove(g);
  }
 }
 const update=batch(source,root);
 // Build the extra groups on the first festive evening only. Outside the event
 // there are no extra matrix uploads, rig updates or draw calls.
 const party=new T.Group(),guests=[];
 let gather;
 function extra(){
  const models=new T.Group(),save=seed;
  seed=20270101;
  for(const [i,x,y] of [[16,992,712],[16,922,907],[11,806,862],[8,934,775],[11,779,918],[16,945,810],[11,884,694],[8,1070,810]]){
   const track=tracks[i],s=track.nearest(X(x),Z(y));
   for(let j=0;j<4;j++)add(track,s+u(-26,26),choose([-1,1])*u(3.2,5.1),false,false,models,guests)
  }
  seed=save;root.add(party);gather=batch(models,party)
 }
 const full=[];root.children.forEach(o=>{if(o.isInstancedMesh)full.push(o)});
 let prev=-1;
 return (t,camera)=>{
  if(t-prev<.051)return;prev=t;
  for(let fn of action)fn(t,camera.position.x,camera.position.z);
  update(camera);
  party.visible=midnight.company;
  if(party.visible){
   if(!gather)extra();
   for(const fn of guests)fn(t);
   gather(camera)
  }
 }
}

export function coach(scene){
 const src=new T.Group(),root=new T.Group(),anim=[];
 root.rotation.x=-pi/2;scene.add(root);
 carriage(src,0,0,0,anim,1,0x193e39,0x673923);
 const update=batch(src,root);
 return (s,camera)=>{
  root.visible=s.mode==='carriage';
  if(!root.visible)return;
  const {x,z,a,dist}=s.vehicle;
  for(let f of anim)f(dist);
  const coach=src.children[0];
  coach.position.set(x-1.07*Math.sin(a),-z-1.07*Math.cos(a),.02);
  coach.rotation.z=pi/2-a;
  update(camera)
 }
}
