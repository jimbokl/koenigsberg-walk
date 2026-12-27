import * as T from 'three';
import {X,Z,K,M,material,batch,rand,floor,mesh} from './blocks.js';
const {sin,cos,PI}=Math;
import {langgasse} from './history/langgasse.js';
import {crossings} from './history/crossings.js';
import {castleRing,ringIndex} from './history/castle-ring.js';
import {streetGrid} from './history/streets.js';
import {track} from './rails.js';
// One bare winter crown shared between all instanced street trees.
function frost(){
 const buf=batch();
 const shoot=(a,b,r,c,thin=.46)=>{
  const v=(p,k,t)=>[p[0]+r*cos(t)*k,p[1],p[2]+r*sin(t)*k];
  for(let i=0;i<3;i++){
   const u=PI*i*2/3,w=u+PI*2/3;
   buf.face([v(a,1,u),v(a,1,w),v(b,thin,w),v(b,thin,u)],i===0?0xc1cfdd:c)
  }
 };
 for(let i=0;i<11;i++){
  const a=i*2.39,y=.27+i*.027,d=.29-i*.012;
  const tip=(r,k,h)=>[d*r*cos(a+k),h,d*r*sin(a+k)];
  const v=tip(.68,0,y+.142),e=tip(.94,.16,y+.328);
  shoot([0,y,0],v,.015,0x483e40);
  shoot(v,e,.008,0x574947);
  for(let s of [-1,1]){
   shoot(e,tip(1.21,.17*s,y+.45),.0042,0xa29892,.1);
   shoot(v,tip(1.03,.44*s,y+.24),.006,0x726362,.15)
  }
 }
 const group=new T.Group();
 return buf.done(group,material()).geometry
}
export function terrain(scene,d,tex,plan,gpu){
 const ground=batch(),grass=batch(),quay=batch(),grid=new Map(),detail=batch(),iron=0x303b39;
 const spans=crossings(scene,d.bridges,detail,ground);
 plan.setCrossings(spans.blocked);
 for(let ring of d.land)floor(ground,ring,-.032,0xf5ebd7,2.52);
 for(let ring of d.parks)floor(grass,ring,-.011,0x829953,9);
 for(let p of d.water)for(let ring of p){
  for(let i=0;i<ring.length;i+=2){
   let j=(i+2)%ring.length,x=X(ring[i]),z=Z(ring[i+1]),a=X(ring[j]),b=Z(ring[j+1]);
   let r=Math.hypot(a-x,b-z),angle=Math.atan2(b-z,a-x);
   quay.face([[x,-4,z],[x,0,z],[a,0,b],[a,-4,b]],0x907c66,[[0,0],[0,1],[r/3,1],[r/3,0]],[.44,1,1,.44]);
   if(r<.4)continue;
   // Leave the road open at a landing, including skew abutments.
   const count=Math.ceil(r/1.1);let start=0;
   for(let q=0;q<=count;q++){
    const t=(q+.5)/count;
    if(q<count&&!spans.at(x+t*(a-x),z+t*(b-z),1.85))continue;
    if(q>start){
     const u=(q+start)/count*.5;
     detail.box(x+u*(a-x),-.33,z+u*(b-z),r*(q-start)/count+.15,.51,.73,0x998771,angle)
    }
    start=q+1
   }
   for(let j=0;j<r;j+=14)if(!spans.at(x+j*cos(angle),z+j*sin(angle),2))detail.box(x+j*cos(angle),-.02,z+j*sin(angle),.32,.82,.32,iron,angle)
  }
 }
 for(let [id,[x,z,u,v,W]] of d.bridges.entries()){
  if(spans.spans[id].style)continue;
  let a=X(x),b=Z(z),dx=X(u)-a,dz=Z(v)-b,n=Math.hypot(dx,dz),th=Math.atan2(dz,dx),w=K*W;
  let box=(s,h,o,l,y,r,c)=>detail.box(a+s*cos(th)-o*sin(th),h,b+s*sin(th)+o*cos(th),l,y,r,c,th);
  box(n/2,-.51,0,n+2,.509,w,0x837467);
  for(let k of [-1,1]){
   let o=k*(w*.5-.25);
   box(n/2,-.76,o,n,.94,.46,iron);
   for(let h of [.26,.68,1.19])box(n/2,h,o,n,.088,.104,iron);
   for(let j=0;j<n;j+=1.38)box(j,.1,o,.084,1.14,.097,iron);
   for(let s of [1,n-1]){
    box(s,0,o,.94,1.54,.94,0x7d6954);
    box(s,1.54,o,.19,2.4,.19,iron);box(s,3.8,o,.53,.76,.53,0xffd498);box(s,4.56,o,.74,.15,.74,iron)
   }
  }
 }
 const tracks=d.tram.map(l=>track(l,X,Z));
 const branch=langgasse(tracks[11],[X(d.bridges[4][0]),Z(d.bridges[4][1])]);
 const ring=castleRing(tracks[11],tracks[15]);
 const roads=[...tracks,branch.rails,ring.extension],clearance=streetGrid(roads);
 tracks[ringIndex]=ring;
 spans.clearance=clearance;
 const poles=spans.poles=[],sight=spans.sight=[];
 for(const [x,,z] of spans.obstacles)sight.push({x,z,r:1.55});
 for(const [[x,y,z]] of spans.lights)if(y<5.4)sight.push({x,z,r:1.47});
 // Hangers meet the actual polyline, even where the tracks cross a
 // skew bridge at an angle to the span.
 function hanger(x,z,h){
  detail.box(x,5.48,z,.044,h-5.48,.044,iron);
  detail.box(x,h-.087,z,.092,.07,.092,0x715741)
 }
 for(let p of roads){
  // Continuous shared rail edges, including around the tightest corners.
  let previous,paving;
  for(let i=0;i<=p.path.length;i++){
   const t=i===p.path.length?p.total:p.path[i].t;
   const {x,z,a}=p.at(t);
   const ix=Math.floor(x/290),iz=Math.floor(z/290),key=ix+':'+iz;
   if(!grid.has(key))grid.set(key,{x:(ix+.5)*290,z:(iz+.5)*290,rails:batch(),ruts:batch()});
   const {rails,ruts}=grid.get(key);
   const edge=(side,r,h)=>[x+cos(a)*(side+r),h,z+sin(a)*(side+r)];
   const ends=[];
   for(let k of [-.54,.54]){
    for(let [w,y,c] of [[.092,.014,0x423e38],[.038,.029,0x999994]]){
     const u=edge(k,-w,y),v=edge(k,w,y),j=ends.length;
     if(previous)rails.face([previous[j],previous[j+1],v,u],c);
     ends.push(u,v)
    }
   }
   const guide=p===tracks[16]||p===tracks[11]||p===ring.extension;
   if(guide&&Math.abs(x)<460&&Math.abs(z)<660&&!spans.at(x,z,1.4)){
    // Dress the strip between and alongside the rails with transverse
    // courses. UV distance follows the curve, so rows never snap at turns.
    const width=p===ring.extension?2.9:1.12;
    const left=(p===tracks[11]?branch.offset(t):0)-width;
    const h=p===tracks[11]?.004:p===ring.extension?.005:.003;
    const side=(o)=>[edge(o,0,h),[o/2.63,t/2.4]];
    const row=[side(left),side(width)];
    if(paving){
     const pts=[paving[0],row[0],row[1],paving[1]];
     ground.face(pts.map(q=>q[0]),0xd9d3c7,pts.map(q=>q[1]),[.81,.81,1,1])
    }
    paving=row
   }else paving=null;
   if((guide||p===branch.rails)&&Math.abs(x)<1000&&Math.abs(z)<1000){
    for(let side of [-.54,.54]){
     for(let k of [-1,1]){
      const u=edge(side,k*.078,.009),v=edge(side,k*.33,.009),j=ends.length;
      if(previous?.[j])ruts.face([previous[j],previous[j+1],v,u],0x8192a8,undefined,[.68,1.52,1.52,.68]);
      ends.push(u,v)
     }
    }
   }
   previous=ends
  }
  for(let j=0;j<p.total-1;j+=26){
   let {x,z,a}=p.at(j),t=p.at(Math.min(p.total,j+26)),L=Math.hypot(x-t.x,z-t.z);
   if(Math.hypot(x,z)>950)continue;
   // Extra guide wires over a curve keep the contact bow below the line.
   const count=Math.ceil(Math.max(.001,L)/6.7);
   let from={x,z};
   for(let f=1;f<=count;f++){
    const to=p.at(Math.min(p.total,j+26*f/count));
    const dx=to.x-from.x,dz=to.z-from.z;
    detail.box((from.x+to.x)/2,5.46,(from.z+to.z)/2,Math.hypot(dx,dz),.027,.027,iron,Math.atan2(dz,dx));
    for(const b of spans.supports){
     const u=from.x-b.x,v=from.z-b.z;
     if(Math.abs(u)>b.road+8||Math.abs(v)>b.road+8)continue;
     const t=-(u*b.c+v*b.d)/(dx*b.c+dz*b.d);
     if(t>=0&&t<1&&Math.abs((v+t*dz)*b.c-(u+t*dx)*b.d)<b.road-.4)
      hanger(from.x+t*dx,from.z+t*dz,b.H)
    }
    from=to
   }
   if(p===branch.rails||spans.at(x,z,3.8))continue;
   // Shift a mast outwards at junctions. Never put the foot of one
   // route's mast in another car's loading gauge.
   let r,A,B;
   for(const width of [3.15,3.8,4.55,5.3]){
    A=x+width*cos(a);B=z+width*sin(a);
    if(!plan.valid(A,B)||clearance(A,B)<2.06||spans.at(A,B,.48))continue;
    if(poles.some(q=>(q.x-A)**2+(q.z-B)**2<1.6**2))continue;
    r=width;break
   }
   if(!r)continue;
   poles.push({x:A,z:B});
   sight.push({x:A,z:B,r:1.42,mast:true});
   detail.box(A,0,B,.11,5.8,.11,iron);
   detail.box(A,0,B,.26,.7,.26,iron);
   const extension=p===tracks[11]?branch.offset(j):0;
   detail.box((x+A+extension*cos(a))*.5,5.59,(z+B+extension*sin(a))*.5,r+.29-extension,.072,.076,iron,a);
   hanger(x,z,5.59);
   if(extension<-.32)hanger(x+extension*cos(a),z+extension*sin(a),5.59);
   detail.box(A,4.22,B,.235,.52,.235,0xfed69e);detail.box(A,4.74,B,.35,.08,.35,iron)
  }
 }
 let mat=material({map:tex.paving}),lawn=material({map:tex.tile});
 ground.done(scene,mat,false);grass.done(scene,lawn,false);quay.done(scene,mat.clone(),false);
 const steel=material(),worn=material({transparent:true,opacity:.46,depthWrite:false});
 for(const cell of grid.values()){
  cell.mesh=cell.rails.done(scene,steel,false);cell.snow=cell.ruts.done(scene,worn,false);
  delete cell.rails;delete cell.ruts
 }
 const fittings=detail.done(scene,material());
 fittings.userData.bridgeLights=spans.lights.map(([[x,y,z]])=>({x,y,z,bridge:true}));
 const shade=riverShade(d,spans.spans);
 const water=gpu?waterTSL(gpu,shade):new T.ShaderMaterial({
  uniforms:{shade:{value:shade},t:{value:0},tint:{value:new T.Color('#478a93')},sky:{value:new T.Color('#e3d3b3')},sun:{value:new T.Vector3()}},
  vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 tint,sky,sun;uniform float t;uniform sampler2D shade;
   void main(){
    vec2 p=v.xz;vec3 eye=normalize(cameraPosition-v);float f=pow(1.-eye.y,3.);
    vec2 ripple=texture2D(shade,fract(p/vec2(460.,310.)+t*vec2(.00067,-.0004))).gb-.5;
    float bend=2.6*ripple.x+sin(p.x*.31+p.y*.23+t*.49)*1.8+cos(p.y*.54-t*.29);
    float a=sin(p.x*.91+t*1.17+bend)+sin(p.y*9.1+t*.73+p.x*1.3+bend);
    float b=1.6*ripple.y+sin(p.y*4.2+p.x*.72-t*1.32+bend)+cos(p.x*1.84-t*1.67+p.y*11.7-bend);
    vec3 n=normalize(vec3(a*.036,1.,b*.065));
    vec2 uv=p/2560.+vec2(.5,.375);
    float occlusion=texture2D(shade,uv).r;
    float bank=texture2D(shade,uv+(vec2(a,b)*2.5-eye.xz*4.5/max(.105,eye.y))/2560.).r;
    float spec=pow(max(0.,dot(reflect(-eye,n),sun)),95.);
    vec3 col=(mix(tint,sky,clamp(f*.47+.034*(a+b)+.092,0.,1.))+spec*sky*1.37)
              *(1.-.77*occlusion)*(1.-.49*bank);
    gl_FragColor=vec4(mix(col,sky,smoothstep(150.,1350.,length(v-cameraPosition))*.92),1.);
    #include <colorspace_fragment>
   }`
 });
 let lake=mesh(scene,new T.PlaneGeometry(6600,5800).rotateX(-PI*.5),water,false);lake.position.y=-3.37;
 // Keep the avenue lining the square. Move only those trunks whose
 // crowns or roots overlap the new track. Retain the tree count and seed.
 const trees=d.trees.filter(([x,y])=>plan.valid(X(x),Z(y))).map(([u,v])=>{
  if(u>870&&u<970&&v>700&&v<742){
   const x=X(u),z=Z(v),p=ring.at(ring.nearest(x,z));
   if(Math.hypot(x-p.x,z-p.z)<5.4){
    for(const k of [6.45,5.51,-5.7]){
     const a=p.x+k*cos(p.a),b=p.z+k*sin(p.a);
     if(plan.valid(a,b,'walk',1.45)&&clearance(a,b)>5.2)return M(a,b)
    }
   }
  }
  return [u,v]
 });
 const groves=new Map();
 for(const [x,z] of trees){
  if(Math.abs(X(x))<540&&Math.abs(Z(z))<620)sight.push({x:X(x),z:Z(z),r:2.55,trunk:true});
  const u=Math.floor(X(x)/310),v=Math.floor(Z(z)/310),key=u+':'+v;
  if(!groves.has(key))groves.set(key,{x:(u+.5)*310,z:(v+.5)*310,trees:[]});
  groves.get(key).trees.push([x,z])
 }
 const stem=new T.CylinderGeometry(.13,.25,1,6),wood=new T.MeshLambertMaterial({color:0x5b4835});
 const foliage=new T.IcosahedronGeometry(1,1),verts=foliage.attributes.position;
 for(let k=0;k<verts.count;k++){
  const x=verts.getX(k),y=verts.getY(k),z=verts.getZ(k),f=1+.2*sin(x*22+z*7+y*13)+.074*cos(z*12+x*9);
  verts.setXYZ(k,x*f,y*f,z*f)
 }
 const m=new T.MeshLambertMaterial({color:new T.Color(.78,.74,.54)}),frosted=frost(),branches=material();
 for(const grove of groves.values()){
 const trees=grove.trees,bark=grove.bark=new T.InstancedMesh(stem,wood,trees.length);
 const leaf=grove.leaf=new T.InstancedMesh(foliage,m,trees.length*3);
 const bare=grove.bare=new T.InstancedMesh(frosted,branches,trees.length);
 const ob=new T.Object3D();let j=0;
 for(let [u,v] of trees){
  let x=X(u),z=Z(v),h=5+rand()*9;
  ob.position.set(x,h*.28,z);ob.scale.set(1,h*.61,1);ob.rotation.set(0,0,0);ob.updateMatrix();bark.setMatrixAt(j,ob.matrix);
  ob.position.set(x,0,z);ob.scale.setScalar(h);ob.rotation.y=h*2;ob.updateMatrix();bare.setMatrixAt(j,ob.matrix);
  for(let n=0;n<3;n++){
   let c=h*(.193+rand()*.10);ob.position.set(x+h*(n-1)*.172,h*(n===1?.71:.55),z+(rand()-.5)*c);
   ob.scale.set(c,c*1.28,c);ob.rotation.set(rand(),rand(),rand());ob.updateMatrix();
   leaf.setMatrixAt(3*j+n,ob.matrix);leaf.setColorAt(3*j+n,new T.Color().setHSL(.16+rand()*.09,.27+rand()*.24,.215+rand()*.18))
  }j++
 }
 scene.add(leaf,bark,bare);bare.receiveShadow=bare.castShadow=true;leaf.castShadow=leaf.receiveShadow=bark.castShadow=true;
 }
 function cull(x,z,far){
  for(const cell of grid.values()){
   const show=(x-cell.x)**2+(z-cell.z)**2<(far+210)**2;
   if(cell.mesh)cell.mesh.visible=show;
   if(cell.snow)cell.snow.visible=show&&lake.material===ice
  }
  for(const g of groves.values()){
   const show=(x-g.x)**2+(z-g.z)**2<(far+218)**2;
   g.bark.visible=show;g.leaf.visible=show&&lake.material!==ice;g.bare.visible=show&&lake.material===ice
  }
 }
 const ice=new T.MeshStandardMaterial({color:0xb8d8e6,roughness:.27,metalness:.08,bumpMap:tex.tile,bumpScale:.035});
 function freeze(v){lake.material=v?ice:water}
 return {water,tracks,mat,lawn,freeze,cull,spans,branch}
}
// Soft contact at the quay walls and under the decks, shared between both
// backends. A single 2.5 m/texel mask, no second pass through the city.
function riverShade(d,spans){
 const image=document.createElement('canvas');image.width=image.height=1024;
 const g=image.getContext('2d');g.fillStyle='black';g.fillRect(0,0,1024,1024);
 g.translate(512,384);g.scale(.4,.4);g.lineJoin='round';
 const banks=new Path2D();
 for(const polygon of d.water)for(const ring of polygon){
  for(let i=0;i<ring.length;i+=2){
   const x=X(ring[i]),z=Z(ring[i+1]);
   if(i)banks.lineTo(x,z);else banks.moveTo(x,z)
  }
  banks.closePath()
 }
 for(const [w,c] of [[32,'#202020'],[19,'#404040'],[9,'#757575'],[4,'#aaa']]){
  g.strokeStyle=c;g.lineWidth=w;g.stroke(banks)
 }
 for(const {n,th,w,x,z} of spans){
  g.save();g.translate(x,z);g.rotate(th);
  for(const [r,c] of [[4,'#333'],[1,'#888'],[-2,'#ddd']]){
   g.fillStyle=c;g.fillRect(-2,-w*.5-r,n+4,w+2*r)
  }
  g.restore()
 }
 g.resetTransform();g.fillStyle='black';
 for(const [x,y,w,h] of [[0,0,1024,2],[0,1022,1024,2],[0,0,2,1024],[1022,0,2,1024]])g.fillRect(x,y,w,h);
 // The extra channels provide independent local perturbations. Avoid
 // phase-locked stripes on oblique views down the river.
 const pixels=g.getImageData(0,0,1024,1024),dye=pixels.data;
 let seed=5629;
 for(let j=0;j<dye.length;j+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  dye[j+1]=seed>>>24;dye[j+2]=(seed>>>16)&255
 }
 g.putImageData(pixels,0,0);
 const texture=new T.CanvasTexture(image);texture.flipY=false;return texture
}
function waterTSL(gpu,shade){
 const {uniform,texture,fract,vec2,vec3,positionWorld,cameraPosition,normalize,sin,cos,mix,reflect,dot,pow,max,clamp,smoothstep,length}=gpu.TSL;
 const water=new gpu.MeshBasicNodeMaterial({fog:false});
 const t=uniform(0),sun=uniform(new T.Vector3()),tint=uniform(new T.Color('#478a93')),sky=uniform(new T.Color('#e3d3b3'));
 water.uniforms={t,sun,tint,sky};
 const p=positionWorld.xz,view=cameraPosition.sub(positionWorld),eye=normalize(view);
 const ripple=texture(shade,fract(p.div(vec2(460,310)).add(vec2(.00067,-.0004).mul(t)))).gb.sub(.5);
 const bend=ripple.x.mul(2.6).add(sin(p.x.mul(.31).add(p.y.mul(.23)).add(t.mul(.49))).mul(1.8)).add(cos(p.y.mul(.54).sub(t.mul(.29))));
 const a=sin(p.x.mul(.91).add(t.mul(1.17)).add(bend)).add(sin(p.y.mul(9.1).add(t.mul(.73)).add(p.x.mul(1.3)).add(bend)));
 const b=ripple.y.mul(1.6).add(sin(p.y.mul(4.2).add(p.x.mul(.72)).sub(t.mul(1.32)).add(bend))).add(cos(p.x.mul(1.84).sub(t.mul(1.67)).add(p.y.mul(11.7)).sub(bend)));
 const n=normalize(vec3(a.mul(.036),1,b.mul(.065)));
 const uv=p.div(2560).add(vec2(.5,.375)),occlusion=texture(shade,uv).r;
 const bank=texture(shade,uv.add(vec2(a,b).mul(2.5).sub(eye.xz.mul(4.5).div(max(.105,eye.y))).div(2560))).r;
 const glint=pow(max(0,dot(reflect(eye.negate(),n),sun)),95);
 const f=clamp(pow(max(0,eye.y.oneMinus()),3).mul(.47).add(a.add(b).mul(.034)).add(.092),0,1);
 const reflected=mix(tint,sky,f).add(sky.mul(glint).mul(1.37)).mul(occlusion.mul(.77).oneMinus()).mul(bank.mul(.49).oneMinus());
 water.colorNode=mix(reflected,sky,smoothstep(150,1350,length(view)).mul(.92));
 return water
}
