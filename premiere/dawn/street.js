import * as T from 'three';
import {radial,canvasMap} from '../../winter.js';

const {sin,cos,PI}=Math;

// Chainage on the existing Dom line, offset from the rail, walking radius.
// Keep the two markets, both bridges and the inside of the bends clear.
const stops=[
 [26,-3.36,0,0x3e555d,0xc13423],
 [59,5.35,14,0x664451,0xf2bc69],
 [177,4.9,0,0x544235,0x6985a2],
 [268,5.2,19,0x384239,0xffcb97],
 [447,-5.15,12,0x523c37,0x417588],
 [608,5.45,0,0x283941,0xae603c],
 [696,-5.06,22,0x654342,0x648d86],
 [932,5.7,6,0x394252,0xd08b41]
];

// A broken fan of broom marks, boot heels and the remains of paper garlands.
// The brush travels over the arc at the top of the decal.
function swept(size){
 return canvasMap(size,size,g=>{
  let seed=737;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.scale(size/512,size/512);g.translate(256,256);g.rotate(PI);
  for(let i=0;i<94;i++){
   g.lineWidth=.6+rand()*2;g.strokeStyle=i%3?'#29376619':'#dbf2ff57';
   g.beginPath();g.arc(0,0,75+rand()*71,-2.16-rand()*.19,-1.15+rand()*.36);g.stroke()
  }
  for(let j=0;j<7;j++){
   g.save();g.translate((j%2?14:-14)+j*13,j*40);g.rotate(-.29+(j%2?.13:-.13));
   for(const [dy,col] of [[2,'#fcffff90'],[0,'#2d325851']]){
    g.fillStyle=col;
    g.beginPath();g.ellipse(0,dy-8,6,11,0,0,PI*2);g.fill();g.fillRect(-5,dy+5,10,8)
   }
   g.restore()
  }
  for(let j=0;j<52;j++){
   const k=rand(),x=-98+rand()*208,y=-142+rand()*38+Math.abs(x)*.5;
   g.save();g.translate(x*(.62+k),y*(.95+k*.27));g.rotate(rand()*PI);
   g.fillStyle=['#a2231d','#edac48','#15554e','#c38238'][j%4];
   g.fillRect(-2,-3,3+rand()*6,5+rand()*7);g.restore()
  }
  for(const [x,y,a] of [[-115,-69,-.74],[87,-107,.95],[150,98,1.24]]){
   g.save();g.translate(x,y);g.rotate(a);
   g.beginPath();g.moveTo(-44,2);g.bezierCurveTo(37,-34,-23,27,-10,0);g.quadraticCurveTo(-3,-11,53,4);
   g.strokeStyle='#452c4a60';g.lineWidth=7;g.stroke();g.translate(0,-2);
   g.strokeStyle='#c83027';g.lineWidth=5;g.stroke();
   g.restore()
  }
 })
}
function figures(group,lite){
 function pool(geo,mat,n){
  const mesh=new T.InstancedMesh(geo,mat,n);
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(mesh);return mesh
 }
 const wool=new T.MeshLambertMaterial(),budget=lite?2:3;
 const round=pool(new T.SphereGeometry(1,lite?7:10,lite?5:7),wool,36*budget);
 const taper=pool(new T.CylinderGeometry(.79,1,1,lite?7:10),wool,40*budget);
 const flat=(map,n)=>pool(new T.PlaneGeometry().rotateX(-PI/2),
  new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),n);
 const sweptSnow=flat(swept(lite?256:512),budget);
 const shade=flat(radial([[0,.67],[.29,.43],[.75,.11],[1,0]]),budget*3);
 shade.material.color.setHex(0x282245);
 const matrix=new T.Matrix4(),local=new T.Matrix4(),color=new T.Color(),up=new T.Vector3(0,1,0);
 const point=new T.Vector3(),vec=new T.Vector3(),scale=new T.Vector3(),rot=new T.Quaternion();
 function stamp(pool,c){
  const idx=pool.count++;
  pool.setMatrixAt(idx,matrix.multiplyMatrices(local,matrix));
  if(c!==undefined)pool.setColorAt(idx,color.setHex(c))
 }
 function ell(x,y,z,w,h,d,c){
  matrix.makeScale(w,h,d).setPosition(x,y,z);stamp(round,c)
 }
 function rod(a,b,r,c,depth=r){
  point.set(...a);vec.set(...b).sub(point);
  scale.set(r,vec.length(),depth);point.addScaledVector(vec,.5);
  rot.setFromUnitVectors(up,vec.normalize());matrix.compose(point,rot,scale);stamp(taper,c)
 }
 function mark(layer,w,h,x=0,z=0,y=.007){
  matrix.makeScale(w,1,h).setPosition(x,y,z);stamp(layer)
 }
 function person({x,z,angle,coat,scarf,work,step,time}){
  const reach=work?sin(time*2.9):0,lean=work?.15+.041*cos(time*2.9):.02;
  const bob=work?.012*reach:.018*cos(step*2);
  const shoe=0x251d21,mitt=0x392c28,skin=0xd59672,cap=0x352e30;
  local.makeRotationY(-.46).setPosition(x,0,z);
  mark(shade,.74,3.8,0,-1.15);mark(shade,1.1,.85);
  local.makeRotationY(angle).setPosition(x,0,z);
  const neck=1.44+bob,cx=reach*.046;
  // Wool coat flaring at the hem, a scarf and a short peaked cap.
  rod([0,.53,0],[0,1.12,lean*.44],.262,coat,.193);
  rod([0,.95,lean*.26],[cx,neck-.08,lean],.247,coat,.171);
  ell(cx,neck-.12,lean,.252,.14,.154,coat);
  rod([0,.966,lean*.29],[0,1.03,lean*.33],.242,mitt,.175);
  ell(0,1,lean*.32+.166,.045,.026,.014,0xcaa964);
  ell(cx,neck,lean,.159,.079,.151,scarf);
  rod([cx-.105,neck-.22,lean+.129],[cx-.041,neck,lean+.136],.05,scarf,.021);
  ell(cx,neck+.127,lean+.024,.106,.145,.108,skin);
  ell(cx,neck+.151,lean-.016,.111,.135,.107,cap);
  ell(cx,neck+.116,lean+.129,.021,.025,.023,skin);
  ell(cx,neck+.196,lean+.061,.137,.018,.149,cap);
  ell(cx,neck+.252,lean+.027,.143,.071,.133,work?coat:cap);
  if(work){
   ell(cx,neck+.21,lean+.15,.019,.018,.015,0xe0b669);
   ell(cx,neck+.088,lean+.125,.061,.017,.023,0x49322a);
   for(let j=0;j<3;j++)ell(cx*.5+.058,1.08+j*.094,lean*.62+.148+j*.015,.014,.013,.013,0xc6a058)
  }

  const brush=[.64*reach,.019+.048*Math.max(0,cos(time*2.9)),.98-.19*reach**2];
  const grip=[-.22-.093*reach,1.51+bob,lean+.21];
  const handle=f=>grip.map((v,i)=>v+(brush[i]-v)*f);
  for(let k of [-1,1]){
   ell(cx+.049*k,neck+.155,lean+.121,.012,.009,.009,0x412d26);
   const swing=work?k*.165:k*.31*sin(step),raise=work?0:.104*Math.max(0,k*cos(step));
   const knee=[k*.118,.492,.034+swing*.44+.73*raise],ankle=[k*.134,.08+raise,swing];
   rod([k*.103,.87,0],knee,.099,0x35313a);
   rod(knee,ankle,.084,shoe);ell(k*.134,.068+raise,swing+.064,.082,.08,.157,shoe);
   const elbow=[cx+k*.267,neck-.332,lean+(work?.04:-swing*.52)];
   const hand=work?handle(k===-1?.16:.412):[k*.246,.824,.064-swing*.91];
   rod([cx+k*.183,neck-.067,lean],elbow,.103,coat);
   ell(...elbow,.079,.085,.081,coat);rod(elbow,hand,.079,coat);
   ell(...hand,.06,.076,.064,mitt)
  }
  if(!work)return;
  mark(sweptSnow,4.3,4.3,0,0,.003);
  rod(grip,handle(.91),.023,0xb67a46);
  const tie=handle(.79);
  rod(brush,tie,.097,0x88603e,.061);
  for(let j=-5;j<=5;j++){
   rod([brush[0]+j*.039,brush[1],brush[2]+.057*sin(j*4)],tie,.025,j%2?0xa16e3d:0x65402d)
  }
  rod(handle(.837),handle(.798),.072,0xe19b43);
  mark(shade,.67,.29,brush[0],brush[2]);
  for(let j=0;j<7;j++){
   const u=(j-3)*.199;
   ell(u,-.038,1.31-u*u*.41,.243,.094+.032*cos(17*j),.174,0xf5f8ff)
  }
 }
 return {
  paint(actors){
   for(const mesh of group.children)mesh.count=0;
   for(const a of actors)person(a);
   for(const mesh of group.children){
    mesh.visible=mesh.count>0;
    if(!mesh.visible)continue;
    for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
     if(!attr)continue;
     attr.clearUpdateRanges();attr.addUpdateRange(0,mesh.count*attr.itemSize);attr.needsUpdate=true
    }
   }
  },
  dispose(){
   for(const mesh of group.children){
    mesh.dispose();mesh.geometry.dispose();mesh.material.map?.dispose();
    if(mesh.material!==wool)mesh.material.dispose()
   }
   wool.dispose()
  }
 }
}

export function earlyShift(scene,world,lite){
 const path=world.tracks[16],group=new T.Group();
 group.name='Dawn street';
 const cast=figures(group,lite);
 const actors=stops.map(([station,side,radius,coat,scarf])=>({station,side,radius,coat,scarf,work:!radius}));
 // life.js batches the residents together with their ground shadows. Do not
 // touch the separate coach, the player's cab, or engine-owned culling flags.
 const crowd=scene.children.find(o=>o.isGroup&&Math.abs(o.rotation.x+PI/2)<.01&&
  o.children.some(c=>c.isInstancedMesh&&c.geometry.type==='SphereGeometry'&&c.instanceMatrix.count>1000));
 const hidden=[];
 function hide(o){if(o?.visible){o.visible=false;hidden.push(o)}}
 hide(crowd);
 for(const train of world.trains.slice(1))hide(train.object.children[0]);
 scene.add(group);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let previous=-Infinity;
 return {
  update(state,t){
   if(t-previous<(lite?.056:.033))return;
   previous=t;
   const near=[];
   for(const a of actors){
    const {station,side,radius,work}=a;
    const time=reduced?0:t,cycle=time/Math.max(radius,1)+station*.34;
    const walk=radius*sin(cycle),p=path.at(path.station(station+walk));
    a.x=p.x+cos(p.a)*side;a.z=p.z+sin(p.a)*side;
    a.dist=(a.x-state.x)**2+(a.z-state.z)**2;
    if(a.dist>(lite?72:105)**2)continue;
    a.angle=work?-p.a-Math.sign(side)*1.01:PI*.5*(1+Math.tanh(9*cos(cycle)))-p.a;
    a.step=walk*4.85;a.time=time+station;
    near.push(a)
   }
   near.sort((a,b)=>a.dist-b.dist);
   cast.paint(near.slice(0,lite?2:3))
  },
  dispose(){
   group.removeFromParent();cast.dispose();
   for(const o of hidden)o.visible=true
  }
 }
}
