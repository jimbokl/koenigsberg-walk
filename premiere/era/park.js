import * as T from 'three';
import {X,Z} from '../../blocks.js';

const {sin,cos,PI}=Math;
// These are paths for the stage set, not a survey of today's park.
// Same local drawing plane as island/model.js, without changing navigation.
const project=(x,z)=>new T.Vector2(X(.46446*x-.08971*z+750.875),Z(.06444*x+.46243*z+745.713));
const avenues=[
 [9,[[125,360],[152,261],[195,147],[214,72]]],
 [8,[[409,169],[372,194],[386,231],[425,262],[440,310],[503,346],[594,368]]],
 [7,[[111,186],[167,208],[246,218],[327,248],[386,277],[447,286]]],
 [5,[[79,331],[147,304],[238,293],[304,304],[371,291],[423,271]]],
 [5,[[245,382],[258,314],[249,233],[272,149],[302,103]]],
 [5,[[333,390],[347,335],[325,256],[324,186],[353,129]]],
 [5,[[448,406],[427,364],[399,322],[425,287]]],
 [5,[[547,420],[553,368],[575,303],[563,237]]],
 [5,[[88,328],[117,196],[153,110],[193,85],[320,120],[402,180],[478,222],[550,239],[580,261],[584,348],[575,405],[398,387],[243,366],[113,345],[88,328]]]
];
function randomSeed(){
 let seed=3814;
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// A handful of shared silhouettes. Triangular limbs catch snow on top.
function tree(pine,lite,rand){
 const xyz=[],rgb=[],idx=[];
 const color=new T.Color();
 function ring(p,r,shade,n,angle,jag){
  const first=xyz.length/3;
  for(let i=0;i<n;i++){
   const a=angle+i*PI*2/n,d=r*(1+jag*(rand()-.5));
   xyz.push(p[0]+d*cos(a),p[1]+r*jag*(rand()-.5)*.51,p[2]+d*sin(a));
   color.set(shade).multiplyScalar(.82+.24*rand()).toArray(rgb,rgb.length)
  }
  return first
 }
 function taper(u,v,r,R,bark,tip=bark,n=3,jag=0){
  const angle=rand()*6.28,a=ring(u,r,bark,n,angle,jag),b=xyz.length/3;
  if(R>.04)ring(v,R,tip,n,angle,jag);
  else{xyz.push(...v);color.set(tip).toArray(rgb,rgb.length)}
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   if(R>.04)idx.push(a+i,b+i,b+j,a+i,b+j,a+j);
   else idx.push(a+i,b,a+j)
  }
 }
 taper([0,0,0],[.15,10,.35],.45,.13,0x423742,0x71656a,5);
 if(pine){
  const n=lite?5:7;
  for(let i=0;i<n;i++){
   const k=i/(n-1),y=1.6+10.7*k,w=4.3-3.1*k;
   const tips=lite?10:16,angle=rand()*PI;
   // Stagger the boughs and their snowy upper surfaces together.
   const base=xyz.length/3;
   for(let j=0;j<tips;j++){
    const a=angle+j*PI*2/tips,d=w*(j%2?.54:.89+rand()*.32);
    const h=y+rand()*.7+(j%2?.59:0);
    xyz.push(d*cos(a),h,d*sin(a),d*.9*cos(a),h+.36,d*.9*sin(a));
    rgb.push(.014,.049,.043);
    color.set(j%2?0x637778:0xd9e4f2).toArray(rgb,rgb.length)
   }
   const tip=xyz.length/3;
   xyz.push(.12,y+3.27+w*.37,.12,.12,y+3.65+w*.37,.12);
   rgb.push(.05,.098,.101,.83,.88,1);
   for(let j=0;j<tips;j++){
    const a=base+j*2,b=base+((j+1)%tips)*2;
    idx.push(a,tip,b,a+1,tip+1,b+1)
   }
  }
 }else{
  const n=lite?8:11;
  for(let i=0;i<n;i++){
   const a=i*2.399,w=3.8+rand()*1.7,y=3.3+i*.46;
   const at=(d,b,h)=>[w*d*cos(a+b),h,w*d*sin(a+b)];
   const mid=at(.62,0,y+2.63),end=at(1,.17,y+5.9);
   taper([.1,y,.05],mid,.24,.14,0x473c43,0x8c8385);
   taper(mid,end,.18,.036,0x60575e,0xc0bdc0);
   for(const s of [-1,1]){
    const tip=at(.97+rand()*.28,s*.36,y+4.4+rand()*2);
    taper(mid,tip,.128,.03,0x888284,0xf2f5ff);
    if(!lite)taper(end,at(1.13,s*.23,y+7.13),.082,.015,0x94939c,0xfaffff)
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 return geo
}

function plan(lots,root){
 const pos=[],rgb=[],tris=[];
 for(const lot of lots){
  const base=pos.length/3;
  for(const p of lot.corners){
   const q=p.clone().lerp(lot.center,.07);
   for(const v of [p,q]){
    pos.push(v.x,.39,v.y);
    rgb.push(1,.56,.165,0)
   }
  }
  for(let i=0;i<4;i++){
   const a=base+i*2,b=base+((i+1)%4)*2;
   tris.push(a,b,a+1,b,b+1,a+1)
  }
 }
 const geo=new T.BufferGeometry(),color=new T.Float32BufferAttribute(rgb,4);
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',color.setUsage(T.StreamDrawUsage));
 geo.setIndex(tris);geo.computeVertexNormals();
 const ink=new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,blending:T.AdditiveBlending});
 const drawing=new T.Mesh(geo,ink);
 drawing.renderOrder=2;
 root.add(drawing);
 return drawing
}

// Viewed from a single direction. Use vertex alpha for the glass halos.
function lanterns(count){
 const geo=new T.BufferGeometry(),pos=[],rgba=[],index=[];
 function vertex(x,y,color,alpha=1){
  rgba.push(...color,alpha);
  pos.push(x*.707,y,x*.707);
  return pos.length/3-1
 }
 const iron=[.04,.046,.071],honey=[1,.51,.12],hot=[1,.96,.78];
 let last;
 for(const [w,y,col] of [[.28,0,iron],[.16,1,iron],[.10,4.7,iron],[.47,4.8,iron],[.56,5.86,hot],[.73,5.88,iron],[.01,6.52,iron]]){
  const a=vertex(-w,y,col),b=vertex(w,y,col);
  if(last)index.push(last[0],last[1],b,last[0],b,a);
  last=[a,b]
 }
 for(const [r,alpha,col] of [[3.8,.26,honey],[1.61,.64,honey],[.81,1,hot]]){
  const c=vertex(0,5.35,col,alpha);
  for(let j=0;j<=9;j++){
   const a=j*PI*2/9,v=vertex(r*cos(a),5.35+r*1.12*sin(a),honey,0);
   if(j)index.push(c,v-1,v)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
 geo.setIndex(index);geo.computeVertexNormals();
 const mat=new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 const mesh=new T.InstancedMesh(geo,mat,count);
 mesh.renderOrder=2;
 mesh.frustumCulled=false;
 return mesh
}

// Paint snow, alleys and pools of lamplight once. One texture, no new lights.
function snow(coast,paths,trees,lights,lite,rail){
 const bounds=new T.Box2().setFromPoints(coast),{min,max}=bounds;
 const dims=bounds.getSize(new T.Vector2());
 const geo=new T.BufferGeometry(),xyz=[],uv=[];
 for(const p of coast){
  xyz.push(p.x,.27,p.y);
  uv.push((p.x-min.x)/dims.x,(max.y-p.y)/dims.y)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(T.ShapeUtils.triangulateShape(coast,[]).flat());geo.computeVertexNormals();
 const cv=document.createElement('canvas'),s=lite?1:1.75;
 cv.width=Math.ceil(dims.x*s);cv.height=Math.ceil(dims.y*s);
 const ctx=cv.getContext('2d');
 ctx.scale(cv.width/dims.x,cv.height/dims.y);ctx.translate(-min.x,-min.y);
 ctx.fillStyle='#b1bfdc';ctx.fillRect(min.x,min.y,dims.x,dims.y);
 function pool(p,r,a,b){
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  g.addColorStop(0,a);g.addColorStop(1,b);
  ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r)
 }
 for(const {p,height} of trees){
  pool(p,height*.9,'#354064b9','#465b8600');
  pool(p,height*.4,'#1c2746bb','#27385800')
 }
 ctx.lineJoin=ctx.lineCap='round';
 for(const [w,path] of paths){
  ctx.beginPath();
  for(const p of path)ctx.lineTo(p.x,p.y);
  for(const [extra,tint] of [[2,'#ecf5ff80'],[0,'#878ca8'],[-1,'#a4a6b8']]){
   ctx.strokeStyle=tint;ctx.lineWidth=w+extra;ctx.stroke()
  }
 }
 for(const p of lights){
  pool(p,10,'#ffc980cc','#ffb76400');
  pool(p,5,'#fff6cff0','#ffb86300')
 }
 // Keep the original bed and both rails under the wheels. Fade the bank
 // into the existing snow instead of letting the car float over the park.
 if(rail){
  ctx.globalCompositeOperation='destination-out';
  ctx.strokeStyle='#000';ctx.beginPath();
  for(const p of rail)ctx.lineTo(p.x,p.z);
  for(const [w,a] of [[13,.25],[10,.45],[8,.66],[6,1]]){
   ctx.lineWidth=w;ctx.globalAlpha=a;ctx.stroke()
  }
 }
 const map=new T.CanvasTexture(cv);
 map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 return new T.Mesh(geo,mat)
}

export function winterPark(root,coast,lots,lite,rail=null){
 const rand=randomSeed();
 const onTrack=p=>rail&&rail.some(q=>(q.x-p.x)**2+(q.z-p.y)**2<25);
 const paths=avenues.map(([w,points])=>[w,new T.SplineCurve(points.map(([x,z])=>project(x,z))).getPoints(60)]);
 const lights=[];
 for(const [i,[w,pts]] of paths.entries()){
  let dist=0;
  for(let j=1;j<pts.length;j++){
   const p=pts[j],dir=p.clone().sub(pts[j-1]);
   dist+=dir.length();
   if(dist>23&&i!==1){
    const l=new T.Vector2(dir.y,-dir.x).setLength(.5*w+.6).add(p);
    if(!onTrack(l)&&!lights.some(v=>v.distanceToSquared(l)<144))lights.push(l);
    dist=0
   }
  }
 }
 const lightsMesh=lanterns(lights.length);
 root.add(lightsMesh);
 for(const [id,p] of lights.entries()){
  let near,dist=Infinity;
  for(const lot of lots){
   const d=lot.center.distanceToSquared(p);
   if(d<dist){near=lot;dist=d}
  }
  (near.lamps??=[]).push({p,id})
 }
 const trees=[],counts=[0,0];
 for(const lot of lots){
  lot.trees=[];
  const [a,b,,d]=lot.corners,u=b.clone().sub(a),v=d.clone().sub(a);
  const target=1+Math.floor(Math.abs(u.cross(v))/(lite?390:205));
  for(let j=0;j<target*5&&lot.trees.length<target;j++){
   const p=a.clone().addScaledVector(u,.1+.8*rand()).addScaledVector(v,.1+.8*rand());
   if(onTrack(p))continue;
   if(paths.some(([w,pts])=>pts.some(q=>p.distanceToSquared(q)<(.5*w+1.9)**2)))continue;
   if(trees.some(t=>t.p.distanceToSquared(p)<(lite?9:7.8)**2))continue;
   const type=rand()<.37?1:0;
   const item={p,type,last:lot.at+lot.span*.68,height:10+rand()*11,angle:rand()*PI*2,width:.73+rand()*.56};
   lot.trees.push(item);trees.push(item)
  }
 }
 // Prefixes of each instance buffer describe the remaining trees. Do not
 // rasterize the entire park when the wave has already passed it.
 trees.sort((a,b)=>b.last-a.last);
 for(const item of trees)item.id=counts[item.type]++;
 const floor=snow(coast,paths,trees,lights,lite,rail);
 floor.renderOrder=1;root.add(floor);
 const ink=plan(lots,root),colors=ink.geometry.attributes.color;
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
 const groves=counts.map((n,i)=>{
  const o=new T.InstancedMesh(tree(i===1,lite,rand),mat,n);
  o.instanceMatrix.setUsage(T.StreamDrawUsage);
  o.frustumCulled=false;root.add(o);
  return o
 });
 const matrix=new T.Matrix4(),scale=new T.Vector3();
 function transform(lot,k,line){
  if(k!==lot.size){
   lot.size=k;
   if(lot.lamps)for(const {p,id} of lot.lamps){
    matrix.makeScale(k,k,k);
    matrix.setPosition(p.x,.29,p.y);
    lightsMesh.setMatrixAt(id,matrix)
   }
   for(const t of lot.trees){
    const h=t.height/15*k;
    matrix.makeRotationY(t.angle);
    matrix.scale(scale.set(h*t.width,h,h*t.width));
    matrix.setPosition(t.p.x,.2,t.p.y);
    groves[t.type].setMatrixAt(t.id,matrix)
   }
  }
  if(line!==lot.ink){
   lot.ink=line;
   for(let j=lot.id*8;j<lot.id*8+8;j++)colors.setW(j,line)
  }
 }
 function update(f){
  for(const o of groves){o.count=0;o.instanceMatrix.needsUpdate=true}
  for(const t of trees){
   if(t.last<=f)break;
   groves[t.type].count++
  }
  if(rail)for(const o of groves)o.visible=o.count>0;
  lightsMesh.instanceMatrix.needsUpdate=true;
  floor.material.opacity=1-Math.max(0,(f-.46)/.54);
  colors.needsUpdate=true;
  ink.visible=f>0
 }
 function dispose(){
  for(const o of [...groves,lightsMesh]){o.dispose();o.geometry.dispose()}
  lightsMesh.material.dispose();
  mat.dispose();
  floor.material.map.dispose();
  for(const o of [floor,ink]){o.geometry.dispose();o.material.dispose()}
 }
 return {transform,update,dispose}
}
