import * as T from 'three';
import {X,Z,batch,material} from './blocks.js';
import {noise as rand,radial} from './winter.js';
import {midnight} from './memories/clock.js';
const {sin,cos,PI}=Math,tau=PI*2;
const gold=0xffce65,butter=0xfff0b4,ember=0xff8c32,ruby=0xe52228,pine=0x164334;
const shine=radial([[0,1],[.044,1],[.085,.76],[.128,.48],[.2,.25],[.38,.098],[.72,.023],[1,0]]);
const wash=radial([[0,.74],[.45,.38],[.81,.06],[1,0]]);
const contact=radial([[0,1],[.45,.95],[.75,.45],[1,0]]);
const direct=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const green=material(),iron=0x293533;
const sphere=new T.IcosahedronGeometry(1,1);
const glitter=new T.MeshStandardMaterial({roughness:.36,metalness:.09,emissive:0x47180c,emissiveIntensity:.24});
const warm=new T.MeshBasicMaterial({transparent:true,map:shine,blending:T.AdditiveBlending,depthWrite:false});
const lights=new T.MeshBasicMaterial({map:wash,transparent:true,opacity:.63,depthWrite:false,blending:T.AdditiveBlending});
const shadow=new T.MeshBasicMaterial({map:contact,transparent:true,opacity:.67,color:0x090d1d,depthWrite:false});
const disk=new T.PlaneGeometry(1,1).rotateX(-PI*.5);

function instances(g,parent,mat,items){
 if(!items.length)return;
 const obj=new T.InstancedMesh(g,mat,items.length),m=new T.Matrix4(),col=new T.Color();
 items.forEach(([[x,y,z],r,c,w=r],i)=>{
  m.makeScale(r,r,w);m.setPosition(x,y,z);obj.setMatrixAt(i,m);
  if(c!==undefined)obj.setColorAt(i,col.set(c))
 });
 obj.computeBoundingSphere();parent.add(obj);return obj
}
function facing(){
 const geo=new T.PlaneGeometry(),a=geo.attributes.position;
 const p=new T.Vector3(),def=a.clone();
 return {geo,align(q){
  for(let i=0;i<4;i++){p.fromBufferAttribute(def,i).applyQuaternion(q);a.setXYZ(i,p.x,p.y,p.z)}
  a.needsUpdate=true
 }}
}
function circle(dst,[x,y,z],r,c,n=8){
 const p=i=>[x+cos(tau*i/n)*r,y,z+sin(tau*i/n)*r];
 for(let i=0;i<n;i++)dst.face([[x,y+r,z],p(i),[x,y-r,z],p(i+1)],c)
}
function star(dst,[x,y,z],r,a=0){
 const point=(i,d=(i%2?.454:1)*r)=>[x+cos(a)*d*sin(i*PI/5),y+cos(i*PI/5)*d,z+sin(a)*d*sin(i*PI/5)];
 for(let k of [-1,1])for(let i=0;i<10;i++){
  const t=k*.19*r;
  dst.face([[x-sin(a)*t,y,z+cos(a)*t],point(i),point(i+1)],i%2?0xffbe38:0xfff0ac)
 }
}
function kit(parent,facing){
 const b=batch(),lit=batch(),dots=[],balls=[],floor=[],dark=[];
 function glow(p,r,c=butter){dots.push([p,r,c])}
 function lamp(p,r,c=butter){
  glow(p,r*10,c);circle(lit,p,r,c,4)
 }
 function finish(){
  b.done(parent,green,false);lit.done(parent,direct,false);
  instances(sphere,parent,glitter,balls);
  instances(disk,parent,shadow,dark);
  instances(disk,parent,lights,floor);
  const points=instances(facing.geo,parent,warm,dots);
  if(points)points.renderOrder=3
 }
 return {b,lit,glow,lamp,balls,floor,dark,finish}
}
function fir(screen){
 const group=new T.Group(),{b,lit,lamp,glow,balls,floor,dark,finish}=kit(group,screen);
 b.box(0,0,0,.47,8,.47,0x523321);
 // Each spray has a ridge, individually drooping tips and a dusting on its top.
 for(let i=0;i<20;i++){
  const u=i/20,y=1.02+u*8.46,r=(1-u)*2.59+.14,n=Math.round(9+(1-u)*16);
  for(let j=0;j<n;j++){
   const a=tau*(j+rand()*.28)/n+i*.87,w=r*(.85+.22*rand());
   const v=(t,s,h)=>[cos(a)*w*t-sin(a)*s,y+h,sin(a)*w*t+cos(a)*s];
   const color=[0x083b30,0x16563b,0x196346,0x204e38,0x084433][Math.floor(rand()*5)];
   const root=v(.04,0,1.12-.43*u),ridge=v(.63,0,.46),tip=v(1,0,.12-rand()*.19);
   for(let k of [-1,1]){
    const f=k*3.86*w/n,wing=v(.76,f,.1),spike=v(.97,.54*f,-rand()*.18);
    b.face([root,ridge,wing],color,null,[.36,1,.95]);
    b.face([ridge,tip,spike,wing],color,null,[.64,1,.48,.7]);
    b.face([root,wing,v(.64,.93*f,-.34)],0x123827);
    if(rand()<.38)b.face([v(.48,.25*f,.605),v(.68,.4*f,.427),v(.86,.06*f,.277)],0xbdcfdd)
   }
  }
 }
 for(let i=0;i<8;i++){
  const u=i/8,n=Math.round(14+(1-u)*39),start=i*3.45;
  for(let j=0;j<n;j++){
   const a=start+tau*j/n,h=1.29+u*8.37+.20*cos(5*a),r=(9.73-h)*.311+.12;
   const at=(d,h)=>[d*cos(a),h,d*sin(a)];
   lamp(at(r,h),.052+rand()*.026,[gold,butter,ember,butter][j%4]);
   if(j%3===0){
    const c=j%5===0?0xffbf32:0xe5242d;
    balls.push([at(r-.055,h+.32),.077+rand()*.066,c])
   }
  }
 }
 for(let a of [0,PI/2])star(lit,[0,9.78,0],.73,a);
 glow([0,9.78,0],4.7,gold);
 dark.push([[0,.038,0],6.9]);floor.push([[0,.045,0],12,0xff9238]);
 for(let j=0;j<15;j++){
  const a=j*2.39,r=1.16+rand()*1.08,x=r*cos(a),z=r*sin(a),h=.23+rand()*.48,w=.37+.41*rand();
  const c=[0xbd1b1e,0x8e2128,0x25445d,0xc18932][j%4],ribbon=j%4===3?0xaf112b:0xf5c96d;
  b.box(x,0,z,w,h,w*.85,c,a);b.box(x,h,z,w+.036,.1,w*.85+.035,c,a);
  b.box(x,0,z,.091,h+.109,w*.85+.05,ribbon,a);b.box(x,0,z,w+.051,h+.114,.091,ribbon,a)
 }
 finish();return group
}

function carriage(train){
 const f=facing(),g=new T.Group(),s=new T.Group();
 train.add(g,s);
 const {b,balls,glow,lamp,finish}=kit(g,f);
 for(const side of [-1,1]){
  const x=3.724*side;
  for(let i=0;i<54;i++){
   const a=tau*i/54,y=1.02+sin(a)*.321,z=cos(a)*.317;
   b.box(x,y-.04,z,.134,.081+rand()*.078,.14,i%3?pine:0x267052,a);
   if(i%3===0)balls.push([[side*3.81,y,z],.05,i%2?0xd91419:0xffbe34]);
   if(i%6===1)lamp([side*3.827,y,z],.018)
  }
  for(const k of [-1,1]){
   const u=side*3.865;
   b.face([[u,1.377,0],[u,1.445,k*.18],[u,1.319,k*.17]],ruby);
   b.face([[u,1.386,0],[u,1.249,k*.119],[u,1.222,k*.207],[u,1.38,k*.05]],0xbe121d)
  }
  balls.push([[side*3.88,1.37,0],.056,gold]);
  for(let i=0;i<=105;i++){
   const t=i/105,u=t*7.55-3.775,y=2.691-.136*Math.abs(sin(t*PI*5)),z=side*1.155;
   b.box(u,y-.037,z,.114,.066+.042*rand(),.101,i%3?pine:0x27664c,rand()*.4);
   if(i%3===0)lamp([u,y-.047,z*1.064],.026,i%2?butter:gold);
   if(i%7===0)balls.push([[u,y-.104,z*1.014],.048,i%2?0xc61425:0xe1921f])
  }
 }
 finish();
 const bulbs=kit(s,f);
 bulbs.dark.push([[0,-.013,0],11,undefined,3.98]);
 bulbs.dark.push([[0,-.015,0],9.2,undefined,2.9]);
 for(const k of [-1,1]){
  bulbs.glow([k*3.92,1.017,0],2.65,0xffb957);
  bulbs.floor.push([[5.36*k,-.007,0],5.96,0xffaf55,3.86]);
  for(let side of [-1,1])bulbs.glow([k*3.78,1.26,.794*side],.68,0xff2e18)
 }
 bulbs.finish();
 // A second string of star lanterns along the roof, lit five minutes before midnight.
 const roof=new T.Group(),extra=kit(roof,f);
 for(const side of [-1,1]){
  for(let i=0;i<41;i++){
   const x=(i-20)*.177,y=2.868-.048*cos(i*PI/5);
   extra.lamp([x,y,side*1.14],.032,i%3?butter:ember);
   if(i%10===5)star(extra.lit,[x,y+.135,side*1.14],.104)
  }
  for(let i=-5;i<=5;i++)extra.lamp([side*3.746,2.77,i*.196],.042,i%2?gold:butter)
 }
 extra.finish();g.add(roof);
 const rot=new T.Quaternion();
 return {set(on){g.visible=on},update(camera){
  roof.visible=midnight.lights;
  f.align(rot.copy(train.quaternion).invert().multiply(camera.quaternion))
 }}
}

function market(k,p,angle,paint){
 const {b,lit,lamp,glow,dark,floor}=k;
 const at=(u,y,v)=>[p.x+cos(angle)*u-sin(angle)*v,y,p.z+sin(angle)*u+cos(angle)*v];
 const box=(x,y,z,w,h,d,c)=>b.box(...at(x,y,z),w,h,d,c,angle);
 const wood=0x66371d;
 box(0,0,0,4,.98,2.4,wood);
 box(0,.92,0,4.2,.11,2.69,0xb5814a);
 for(const u of [-1.89,1.89])for(const v of [-1.1,1.1])box(u,.97,v,.116,1.67,.116,wood);
 for(let i=0;i<17;i++)box((i-8)*.229,.1,1.211,.205,.74,.05,paint);
 box(0,.76,1.235,3.98,.046,.054,0xf5c267);
 for(let s of [-1,1]){
  const face=(w,y,v)=>[at(-w,y,v),at(w,y,v)];
  b.face([...face(2.27,3.37,0),...face(2.27,2.43,s*1.6).reverse()],0xf9fcff);
  box(0,2.31,s*1.52,4.56,.144,.186,paint);
  b.face([at(s*1.96,2.38,-1.56),at(s*1.96,3.37,0),at(s*1.96,2.38,1.56)],wood);
  for(let i=-9;i<=9;i++){
   const h=2.28-.23*Math.abs(cos(i*PI/6));
   box(i*.241,h,s*1.52,.251,2.4-h,.101,i%2?paint:0xffe6bd);
   lamp(at(i*.241,h,s*1.588),.042,i%2?gold:butter)
  }
  for(let j=0;j<12;j++){
   let x=(j-5.5)*.303;
   box(x,1.036,s*.92,.251,.14+rand()*.28,.267,[0xc88442,paint,0xbc3826][j%3]);
   box(x,1.036,s*.92,.042,.38,.284,0xffdb82)
  }
  glow(at(0,1.61,s*1.28),3.7,gold)
 }
 lit.box(0,1,0,3.74,1.46,.11,0xf6a849);
 for(let i=-3;i<=3;i++)box(i*.47,1,0,.048,1.4,.15,wood);
 box(0,1.98,0,3.9,.05,.19,wood);
 dark.push([at(0,.044,0),6.4]);floor.push([at(0,.05,1.91),6.4,0xff9435])
}
function arch(kit,p,r){
 const {x,z,a}=p,{b,lit,lamp,glow,floor}=kit,dx=cos(a),dz=sin(a);
 const v=(u,y)=>[x+dx*u,y,z+dz*u];
 for(let s of [-1,1]){
  const at=(h,w,d,c)=>b.box(...v(r*s,h),w,d,w,c,a);
  at(0,.113,8.52,iron);at(0,.273,.78,iron);at(.76,.284,.071,0xf4cb72);
  at(8.43,.197,.16,0xac8245);lamp(v(r*s,8.77),.194);
  at(4.06,.53,.127,iron);at(4.88,.64,.14,iron);
  lit.box(...v(r*s,4.18),.416,.70,.416,0xffdc92,a);
  glow(v(r*s,4.56),4.8,0xffad43);
  floor.push([v(r*s,.046),9.2,0xffae5c])
 }
 const n=Math.ceil(r*3.1)*2;
 for(let j=0;j<=n;j++){
  const t=2*j/n-1,u=t*r,h=7.32+t*t*1.155;
  const prev=h-(4*t/n-4/n**2)*1.155;
  if(j)b.face([v(u,h+.026),v(u,h-.026),v(u-2*r/n,prev-.026),v(u-2*r/n,prev+.026)],iron);
  const drop=Math.abs(cos(t*PI*3))*.264+.062;
  b.box(...v(u,h-drop),.024,drop,.024,iron);
  lamp(v(u,h-drop),j%2?.066:.091,[gold,butter,ember,butter][j%4])
 }
 for(let s of [-.64,0,.64]){
  const u=s*r,h=6.565+1.12*s*s;
  b.box(...v(u,h),.025,.77,.025,iron);
  star(lit,v(u,h),s?.286:.52,a);
  glow(v(u,h),s?2.54:4.25,gold)
 }
}
export function festival(scene,tracks,nav,train,ironwork,spans){
 const g=new T.Group(),screen=facing(),car=carriage(train);
 scene.add(g);
 const world=kit(g,screen),trees=[],pattern=fir(screen);
 const shells=fireworks(g,screen);
 const obstacles=[],poles=[];
 const parts=['Gusseisen','Messing','Opal','Schnee'].map(id=>{
  const part=ironwork[id],mesh=new T.InstancedMesh(part.geometry,part.material,40);
  mesh.frustumCulled=false;mesh.count=0;mesh.receiveShadow=id!=='Opal';
  if(id==='Opal')mesh.material.emissiveIntensity=1.36;
  g.add(mesh);return mesh
 });
 let lampX=Infinity,lampZ=Infinity;
 function lamps(x,z){
  if((x-lampX)**2+(z-lampZ)**2<1)return;
  lampX=x;lampZ=z;
  const near=[];
  for(const p of poles){
   const d=(p.x-x)**2+(p.z-z)**2;
   if(d<93**2)near.push({p,d})
  }
  near.sort((a,b)=>a.d-b.d);
  for(const mesh of parts){
   mesh.count=Math.min(40,near.length);
   for(let j=0;j<mesh.count;j++)mesh.setMatrixAt(j,near[j].p.m);
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 function stall(p,a,c){
  if(!clear(p.x,p.z,2.31))return;
  market(world,p,a,c);
  for(let d of [-1.12,0,1.12])obstacles.push([p.x+d*cos(a),p.z+d*sin(a),1.25])
 }
 let evening;
 function clear(x,z,r){
  if(!nav.valid(x,z,'walk',r))return false;
  return tracks.every(t=>{
   const n=t.at(t.nearest(x,z));return Math.hypot(n.x-x,n.z-z)>r+2.6
  })
 }
 function tree(x,z,h){
  let r=h*.24;
  if(!clear(x,z,r)){
   let point;
   for(let d=2;!point&&d<13;d+=2)for(let a=0;a<tau;a+=.53){
    const u=x+d*cos(a),v=z+d*sin(a);
    if(clear(u,v,r)){point=[u,v];break}
   }
   if(!point)return;
   [x,z]=point
  }
  obstacles.push([x,z,r]);
  const fir=pattern.clone();fir.position.set(x,0,z);
  // Only spin the solid decorations. Halo quads stay parallel to the camera.
  const a=rand()*tau;
  for(let child of fir.children)if(child.material!==warm)child.rotation.y=a;
  // Rotate light centres too, without rotating their local billboard axes.
  const spin=new T.Matrix4().makeRotationY(a),pt=new T.Vector3(),m=new T.Matrix4();
  for(const light of fir.children)if(light.material===warm){
   for(let i=0;i<light.count;i++){
    light.getMatrixAt(i,m);pt.setFromMatrixPosition(m).applyMatrix4(spin);
    light.setMatrixAt(i,m.setPosition(pt))
   }
  }
  fir.scale.setScalar(h/10);g.add(fir);trees.push(fir)
 }
 const start=tracks[16].at(tracks[16].station(24));
 function offset(side,d){
  const {x,z,a}=start;
  return {x:x+cos(a)*side+sin(a)*d,z:z+sin(a)*side-cos(a)*d}
 }
 const first=offset(14.5,8.5);
 tree(first.x,first.z,8.97);
 for(let [x,z,h] of [[923,692,15.8],[972,707,12],[871,704,16],[920,897,9],[891,679,10],[961,846,8],[772,942,11],[963,766,9],[990,950,8],[921,917,7.5]])tree(X(x),Z(z),h);
 for(let [side,d,a,col] of [[-8,11,-.82,ruby],[-12.56,14,-.82,pine],[17,16,.47,pine],[21.5,13.7,.47,ruby]]){
  const p=offset(side,d);stall(p,start.a+a,col)
 }
 for(let [x,z,a,c] of [[921,684,-.32,ruby],[923.4,684,-.32,pine],[967,709,-1.6,ruby],[966,711,-1.6,pine],[874,707,-1.12,ruby],[876,708,-1.12,pine]]){
  const p={x:X(x),z:Z(z)};stall(p,a,c)
 }
 for(let [i,start,end] of [[16,40,943],[11,2699,3402]]){
  let t=tracks[i];
  for(let s=start;s<end;s+=35){
   const p=t.at(t.station(s));
   if(nav.cell(p.x,p.z)===2)continue;
   for(let r of [7.6,6,4.79,3.79]){
    if(![-1,1].every(k=>nav.valid(p.x+k*r*cos(p.a),p.z+k*r*sin(p.a))))continue;
    if(![-1,1].every(k=>spans.clearance(p.x+k*r*cos(p.a),p.z+k*r*sin(p.a))>2.06))continue;
    for(const k of [-1,1])spans.sight.push({x:p.x+k*r*cos(p.a),z:p.z+k*r*sin(p.a),r:1.5});
    arch(world,p,r);break
   }
  }
 }
 // Lanterns on the existing overhead line poles.
 for(const [x,z,r] of obstacles)spans.sight.push({x,z,r:r+.65});
 for(const {x,z} of spans.poles){
  if(Math.hypot(x,z)>640)continue;
  poles.push({x,z,m:new T.Matrix4().makeTranslation(x,0,z)});
  world.lit.box(x,4.213,z,.307,.534,.307,0xffdf98);
  world.glow([x,4.46,z],3.72,0xffb44a);
  world.floor.push([[x,.038,z],8.75,0xff9852])
 }
 for(const [pt,size] of spans?.lights||[]){
  world.glow(pt,size*3,0xffc175);
  if(size>=1)world.floor.push([[pt[0],.17,pt[2]],6.5,0xffb35a])
 }
 world.finish();
 return {set(on,hour){
  g.visible=on;car.set(on);evening=hour>=2;
  nav.decorations(on?obstacles:[])
 },frame(camera,t){
  car.update(camera);
  if(!g.visible)return;
  lamps(camera.position.x,camera.position.z);
  screen.align(camera.quaternion);shells(camera,t,evening);
  for(let o of trees)o.visible=o.position.distanceToSquared(camera.position)<530**2
 }}
}

// Separate particle shells in world space, with drag, a fading trail and gravity.
function fireworks(group,screen){
 let seed=20270101;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const shells=[[957,597,121,1.1,0xffc153],[1054,707,142,.48,0xff8653],[935,593,103,-2.74,0xff983c],[1004,677,125,-5.24,0xffdc77],[970,656,134,-7.36,0xf36043],[922,1013,119,-1.2,0xffb042],[723,741,123,-4.42,0xffdc79]];
 const sparks=Array.from({length:78},(_,i)=>{
  const a=i*2.39996,u=i/39-1,w=Math.sqrt(1-u*u),v=42+rand()*22;
  return [v*w*cos(a),v*u,v*w*sin(a),2.02+rand()*1.23]
 });
 const mat=warm.clone();mat.fog=false;
 const tails=new T.InstancedMesh(screen.geo,mat,shells.length*(sparks.length*7+1));
 tails.frustumCulled=false;tails.renderOrder=2;
 tails.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(tails);
 const m=new T.Matrix4(),col=new T.Color(),origin=new T.Vector3(),low=matchMedia('(prefers-reduced-motion: reduce)');
 const show=(i,x,y,z,r,c,v)=>{
  m.makeScale(r,r,r);m.setPosition(x,y,z);
  tails.setMatrixAt(i,m);tails.setColorAt(i,col.setHex(c).multiplyScalar(v))
 };
 return function burst(camera,t,active){
  const special=midnight.burst!==null;
  tails.visible=active&&!low.matches&&midnight.allowFireworks;
  if(!tails.visible)return;
  let n=0,index=0;
  for(let [x,z,h,offset,c] of shells){
   const delay=(index++%4)*.68;
   const age=special?(midnight.burst-delay)%6.4:(t+offset+11)%11;
   if(age<0)continue;
   if(special){
    if(index===1){x=929;z=680;h=104}
    if(index===2){x=965;z=696;h=88}
    c=[0xffdc77,0xff8844,0xffd26b,0xffbba2][(index+Math.floor(midnight.burst/6.4))%4]
   }
   if(age>3.32)continue;
   const o=origin.set(X(x),h,Z(z)),l=o.distanceTo(camera.position);
   if(l>917||l<60)continue;
   const bright=Math.min(1,(917-l)/370,(l-60)/110);
   if(age<.51)show(n++,o.x,h,o.z,52,c,bright*(1-age/.51)**3);
   for(const [vx,vy,vz,life] of sparks){
    const b=Math.max(0,1-age/life);if(b<.06)continue;
    for(let i=0;i<7;i++){
     let u=age-i*.04;
     if(u<0)break;
     const len=(1-Math.exp(-.98*u))*(special?1.26:1)/.98;
     show(n++,o.x+vx*len,h+vy*len-5*u*u,o.z+vz*len,(i?3.4:6.4)*(b+.26),i?c:0xffe6a3,bright*b*(i?1.12-i*.151:1.72)*Math.min(1,age*3.1))
    }
   }
  }
  tails.count=n;tails.instanceMatrix.needsUpdate=true;
  if(n)tails.instanceColor.needsUpdate=true
 }
}
