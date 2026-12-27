import * as T from 'three';
import {X,Z,K,material,batch,rand,floor,mesh} from './blocks.js';
const {sin,cos,PI}=Math;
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
 for(let ring of d.land)floor(ground,ring,-.032,0xf5ebd7,3.8);
 for(let ring of d.parks)floor(grass,ring,-.011,0x829953,9);
 for(let p of d.water)for(let ring of p){
  for(let i=0;i<ring.length;i+=2){
   let j=(i+2)%ring.length,x=X(ring[i]),z=Z(ring[i+1]),a=X(ring[j]),b=Z(ring[j+1]);
   let r=Math.hypot(a-x,b-z),angle=Math.atan2(b-z,a-x);
   quay.face([[x,-4,z],[x,0,z],[a,0,b],[a,-4,b]],0x907c66,[[0,0],[0,1],[r/3,1],[r/3,0]],[.44,1,1,.44]);
   if(r<.4)continue;detail.box((a+x)/2,-.33,(z+b)/2,r+.2,.51,.73,0x998771,angle);
   for(let j=0;j<r;j+=14)detail.box(x+j*cos(angle),-.02,z+j*sin(angle),.32,.82,.32,iron,angle)
  }
 }
 for(let [x,z,u,v,W] of d.bridges){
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
 for(let p of tracks){
  // Continuous shared rail edges, including around the tightest corners.
  let previous;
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
   if((p===tracks[16]||p===tracks[11])&&Math.abs(x)<1000&&Math.abs(z)<1000){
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
    from=to
   }
   let r=3.15;
   if(!plan.valid(x+r*cos(a),z+r*sin(a)))continue;
   let A=x+r*cos(a),B=z+r*sin(a);
   detail.box(A,0,B,.11,5.8,.11,iron);
   detail.box(A,0,B,.26,.7,.26,iron);
   detail.box((x+A)*.5,5.59,(z+B)*.5,r+.29,.072,.076,iron,a);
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
 detail.done(scene,material());
 const water=gpu?waterTSL(gpu):new T.ShaderMaterial({
  uniforms:{t:{value:0},tint:{value:new T.Color('#478a93')},sky:{value:new T.Color('#e3d3b3')},sun:{value:new T.Vector3()}},
  vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 tint,sky,sun;uniform float t;
   void main(){
    vec2 p=v.xz;vec3 eye=normalize(cameraPosition-v);float f=pow(1.-eye.y,3.);
    float a=sin(p.x*3.+t*1.1+sin(p.y*4.-t)*.56)+sin(p.y*7.+t*.73+p.x*4.);
    float b=sin(p.y*3.+p.x*.73-t*1.3+sin(p.x*4.))+cos(p.x*5.-t*1.65+p.y);
    vec3 n=normalize(vec3(a*.06,1.,b*.11));
    float spec=pow(max(0.,dot(reflect(-eye,n),sun)),95.);
    vec3 col=mix(tint,sky,clamp(f*.58+.08*(a+b)+.08,0.,1.))+spec*sky*1.6;
    gl_FragColor=vec4(mix(col,sky,smoothstep(150.,1350.,length(v-cameraPosition))*.92),1.);
    #include <colorspace_fragment>
   }`
 });
 let lake=mesh(scene,new T.PlaneGeometry(6600,5800).rotateX(-PI*.5),water,false);lake.position.y=-3.37;
 const trees=d.trees.filter(([x,y])=>plan.valid(X(x),Z(y)));
 const groves=new Map();
 for(const [x,z] of trees){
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
 return {water,tracks,mat,lawn,freeze,cull}
}
function waterTSL(gpu){
 const {uniform,vec3,positionWorld,cameraPosition,normalize,sin,cos,mix,reflect,dot,pow,max,clamp,smoothstep,length}=gpu.TSL;
 const water=new gpu.MeshBasicNodeMaterial({fog:false});
 const t=uniform(0),sun=uniform(new T.Vector3()),tint=uniform(new T.Color('#478a93')),sky=uniform(new T.Color('#e3d3b3'));
 water.uniforms={t,sun,tint,sky};
 const p=positionWorld.xz,view=cameraPosition.sub(positionWorld),eye=normalize(view);
 const a=sin(p.x.mul(3).add(t.mul(1.1)).add(sin(p.y.mul(4).sub(t)).mul(.56))).add(sin(p.y.mul(7).add(t.mul(.73)).add(p.x.mul(4))));
 const b=sin(p.y.mul(3).add(p.x.mul(.73)).sub(t.mul(1.3)).add(sin(p.x.mul(4)))).add(cos(p.x.mul(5).sub(t.mul(1.65)).add(p.y)));
 const n=normalize(vec3(a.mul(.06),1,b.mul(.11)));
 const glint=pow(max(0,dot(reflect(eye.negate(),n),sun)),95);
 const f=clamp(pow(max(0,eye.y.oneMinus()),3).mul(.58).add(a.add(b).mul(.08)).add(.08),0,1);
 water.colorNode=mix(mix(tint,sky,f).add(sky.mul(glint).mul(1.6)),sky,smoothstep(150,1350,length(view)).mul(.92));
 return water
}
