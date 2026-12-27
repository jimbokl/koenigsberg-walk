import * as T from 'three';
import {batch, material, K, X, Z} from './blocks.js';
import {completeOldTown} from './history/market.js';

const {cos,sin,PI}=Math;

// The first city.glb used the last window's x instead of the site's x.
// Check the model and collision data independently so mixed cache
// versions and future re-exports work without applying the offset twice.
function alignLandmarks(scene,d){
 const bounds=new T.Box3();
 for(const [name,oldX,x,z] of [['Synagoge',14,1048,955],['Altstadt',8,883.5,585.7],['Steindamm',6,856.7,531.6]]){
  const node=scene.getObjectByName(name);
  if(!node)continue;
  const offset=x-oldX;
  if(bounds.setFromObject(node).max.x < -2000){
   node.position.x+=offset*K;
   node.updateMatrixWorld(true)
  }
  for(const rings of d?.walls??[]){
   const [u,v]=rings[0];
   if(Math.abs(u-oldX)>12||Math.abs(v-z)>11)continue;
   for(const ring of rings)for(let k=0;k<ring.length;k+=2)ring[k]+=offset
  }
 }
 if(!d||!scene.getObjectByName('Synagoge'))return;
 // Keep the new door reveals out of the walking line.
 const portal=[];
 for(const [u,v] of [[-10,-18],[-10,-19.58],[10,-19.58],[10,-18]]){
  portal.push(1048+(v*cos(-.13)-u*sin(-.13))/K,955+(v*sin(-.13)+u*cos(-.13))/K)
 }
 d.walls.push([portal]);
 // Align shared plot corners with the synagogue's walls. Keep all plots,
 // their order and the seeded colours of the rest of the city intact.
 const a=-.13,c=cos(a),s=sin(a);
 for(const p of d.lots){
  if(Math.abs(p[1]-1048)>18||Math.abs(p[2]-955)>18)continue;
  for(let j=1;j<p.length;j+=2){
   const dx=(p[j]-1048)*K,dz=(p[j+1]-955)*K;
   let u=c*dx+s*dz, v=-s*dx+c*dz;
   // The map trace also has a 30 cm wide spur across Lindenmarkt.
   if(u>-26&&u<-25&&v>-6&&v<-5)v=-17.8;
   else if(u>-26&&u<-25&&v>-17&&v<-16)v=-18.24;
   else if(u>18&&u<19&&v>-19&&v<-18.5){u=20.6;v=-20.2}
   else if(Math.abs(u)>19.3||Math.abs(v)>18.2)continue;
   else if(v<-15){v=-18.24;if(u>11)u=19.32}
   else if(v>12){v=18.24;if(u>16)u=19.32}
   else if(u>17)u=19.45;
   else continue;
   p[j]=1048+(u*c-v*s)/K;p[j+1]=955+(u*s+v*c)/K
  }
 }
}

// The original generator put cone-topped turrets over all four corners.
// Both western turrets belong beside the rose. Discard only those old
// cones and shafts, in either quantised or uncompressed geometry.
function clearWestTurrets(node){
 if(!node)return;
 node.updateWorldMatrix(true,true);
 const p=new T.Vector3(),a=-.13;
 node.traverse(o=>{
  if(!o.isMesh||!['brick2','patina'].includes(o.material.name))return;
  const g=o.geometry,idx=g.index?.array;
  if(!idx)return;
  const pos=g.attributes.position,inside=[];
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
   const dx=p.x-X(1048),dz=p.z-Z(955);
   const x=cos(a)*dx+sin(a)*dz,z=-sin(a)*dx+cos(a)*dz;
   inside.push(Math.hypot(x+16,Math.abs(z)-15)<3.15&&[0,27,32].some(y=>Math.abs(p.y-y)<.065))
  }
  const keep=[];
  for(let i=0;i<idx.length;i+=3){
   if(!inside[idx[i]]||!inside[idx[i+1]]||!inside[idx[i+2]])keep.push(idx[i],idx[i+1],idx[i+2])
  }
  if(keep.length!==idx.length)g.setIndex(keep)
 })
}

export function createLandmarkDetails(scene,d){
 const existing=scene.getObjectByName('Landmark details');
 if(existing)return existing;
 alignLandmarks(scene,d);
 clearWestTurrets(scene.getObjectByName('Synagoge'));
 clearExchangeGables(scene.getObjectByName('Boerse'));
 const group=new T.Group();
 group.name='Landmark details';scene.add(group);
 for(const [name,x,z,angle,depth,draw] of [
  ['Boerse',788,959.3,.32,38.1,exchange],
  ['Synagoge',1048,955,-.13,18.5,synagogue]
 ]){
  const facade=new T.Group(),b=batch(),masonry=batch(),windows=batch();
  group.add(facade);facade.name=name+' · facade';
  facade.position.set(X(x)-depth*cos(angle),0,Z(z)-depth*sin(angle));
  facade.rotation.y=-PI/2-angle;
  // Share the building's existing masonry maps. Most metalwork and glass
  // stay in a second, untextured batch. No per-frame work or texture loads.
  const isBrick=name==='Synagoge';
  let surface,shade;
  scene.getObjectByName(name)?.traverse(o=>{
   if(o.material?.name==='shade')shade=o.material;
   if(o.material?.name===(isBrick?'brick':'stone'))surface=o.material
  });
  const tones=isBrick?new Map([[brick,0xffffff],[rust,0xcac0b9]]):new Map([[cream,0xfff6e8],[buff,0xb7a998],[warm,0xe3c7b1]]);
  function emit(type,args,index){
   if(shade&&[glass,0x405e6a,0x5c6974].includes(args[index])){
    args[index]=isBrick?0xc1cfdf:0xffffff;
    windows[type](...args);return
   }
   const tone=surface&&tones.get(args[index]);
   if(tone){args[index]=tone;masonry[type](...args)}
   else b[type](...args)
  }
  draw({box:(...a)=>emit('box',a,6),face:(...a)=>emit('face',a,1)});
  b.done(facade,material());
  if(shade)windows.done(facade,shade,false);
  if(!surface)continue;
  const obj=masonry.done(facade,surface);
  const {uv,position:p,normal:n}=obj.geometry.attributes,s=isBrick?2.9:3.65;
  for(let i=0;i<p.count;i++){
   const h=Math.abs(n.getY(i))>.77;
   uv.setXY(i,(Math.abs(n.getX(i))>.71?p.getZ(i):p.getX(i))/s,(h?p.getZ(i):-p.getY(i))/s)
  }
 }
 completeOldTown(scene,group,{arc,bar,lathe,ball},d);
 return group
}

const cream=0xc9ae87, warm=0xaf916a, buff=0x897157, stone=0x736657, dark=0x392c25, oak=0x583322, bronze=0x554331, brass=0xb99453, glass=0x37434a;
const brick=0x974f38, rust=0x753827, ochre=0xb56d45, tile=0x4d635e, patina=0x6a8076, slate=0x354c4b;
function plaque(b,x,z,c){
 b.box(x,.13,z-.31,2.77,2.73,.59,c);
 b.box(x,.12,z-.28,2.97,.23,.68,stone);
 b.box(x,2.83,z-.28,3,.18,.7,c)
}

// Profiles shared by both buildings. Emit quads straight into the batch,
// including the recessed returns that become visible at street level.
function arc(b,x,y,z,r,w,c,full=false,n=16,depth=.1){
 const p=(j,R,d=0)=>[x+R*cos(j*PI*(full?2:1)/n),y+R*sin(j*PI*(full?2:1)/n),z-d];
 for(let j=0;j<n;j++){
  const a=p(j,r),u=p(j+1,r);
  if(w>=r)b.face([[x,y,z],a,u],c);
  else b.face([a,u,p(j+1,r-w),p(j,r-w)],c);
  if(depth>0){
   b.face([p(j,r,depth),p(j+1,r,depth),u,a],c);
   if(w<r)b.face([p(j,r-w),p(j+1,r-w),p(j+1,r-w,depth),p(j,r-w,depth)],c)
  }
 }
}
function bar(b,x1,y1,x2,y2,z,w,c){
 const l=Math.hypot(x1-x2,y1-y2),u=(y2-y1)*w/(2*l),v=(x1-x2)*w/(2*l);
 b.face([[x1+u,y1+v,z],[x2+u,y2+v,z],[x2-u,y2-v,z],[x1-u,y1-v,z]],c)
}
function lathe(b,x,y,z,r,h,R,c,n=10){
 const p=(j,r0,h0)=>[x+cos((j+.5)*PI*2/n)*r0,y+h0,z+sin((j+.5)*PI*2/n)*r0];
 for(let j=0;j<n;j++){
  const points=[p(j,r,0),p(j,R,h),p(j+1,R,h),p(j+1,r,0)];
  b.face(points,c)
 }
}
function ball(b,x,y,z,w,h,d,c,n=8){
 const p=(i,t)=>[x+w*cos(t)*cos(i*PI*2/n),y+h*sin(t),z+d*cos(t)*sin(i*PI*2/n)];
 for(let k=0;k<4;k++){
  const t=(k-2)*PI/4;
  for(let i=0;i<n;i++)b.face([p(i,t),p(i,t+PI/4),p(i+1,t+PI/4),p(i+1,t)],c)
 }
}
function door(b,x,y,z,w,h){
 const r=w/2,H=h-r;
 b.box(x,y,z,w,H,.16,dark);
 arc(b,x,y+H,z+.08,r,r,glass,false,16,0);
 arc(b,x,y+H,z+.19,r+.14,.22,bronze);
 for(const side of [-1,1]){
  b.box(x+side*(r+.04),y,z+.13,.2,H,.15,bronze);
  const a=x+side*w*.24;
  b.box(a,y+.08,z+.091,w*.45,H-.18,.05,oak);
  for(const t of [.2,.66]){
   b.box(a,y+H*t-H*.153,z+.124,w*.36,H*.306,.06,dark);
   b.box(a,y+H*t-H*.134,z+.161,w*.32,H*.268,.04,t<.5?oak:glass)
  }
  b.box(x+side*.12,y+1,z+.2,.06,.36,.1,brass)
 }
 for(let i=1;i<6;i++)bar(b,x,y+H,x+r*cos(i*PI/6),y+H+r*sin(i*PI/6),z+.14,.068,bronze);
 b.box(x,y+H-.08,z+.14,w,.13,.11,bronze)
}

// The portal views show a level parapet. The former triangular tympana
// are separate stone faces, with two matching mouldings at each end.
function clearExchangeGables(node){
 if(!node)return;
 node.updateWorldMatrix(true,true);
 const p=new T.Vector3(),c=cos(.32),s=sin(.32);
 node.traverse(o=>{
  if(!o.isMesh||!['stone','mould'].includes(o.material.name))return;
  const g=o.geometry,idx=g.index?.array;if(!idx)return;
  const attr=g.attributes.position,old=[],keep=[];
  for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
   const dx=p.x-X(788),dz=p.z-Z(959.3);
   old.push(p.y>18.51&&Math.abs(Math.abs(c*dx+s*dz)-38.68)<.55&&Math.abs(c*dz-s*dx)<12.52)
  }
  for(let j=0;j<idx.length;j+=3)if(!old[idx[j]]||!old[idx[j+1]]||!old[idx[j+2]])keep.push(idx[j],idx[j+1],idx[j+2]);
  if(keep.length!==idx.length)g.setIndex(keep)
 })
}

// Portal and corner bays, after the c. 1908 O. Ziegler and 1911
// Kruse postcards. The original stair and masonry remain underneath.
function exchange(b){
 const {box}=b;
 plaque(b,-10.65,.72,buff);
 // Recessed clerestory over the trading hall, visible from the river.
 box(0,20.72,-38.1,17.1,5.55,49.5,warm);
 box(0,26.24,-38.1,17.63,.37,50.13,cream);
 box(0,26.58,-38.1,17.13,.14,49.64,slate);
 for(const side of [-1,1]){
  for(let i=-8;i<=8;i++){
   const z=-38.1+2.86*i;
   box(8.585*side,22.64,z,.12,2.94,1.52,glass);
   box(8.67*side,22.66,z,.087,2.94,.09,bronze);
   box(8.69*side,24.52,z,.103,.08,1.63,bronze);
   box(8.62*side,22.21,z+1.22,.31,3.83,.24,cream);
   box(8.53*side,26.69,z,.26,.945,.34,cream)
  }
  box(8.53*side,27.56,-38.1,.37,.135,49.6,cream);
  box(8.54*side,22.32,-38.1,.39,.22,49.77,cream);
  for(let j=-2;j<=2;j++){
   box(j*3.13,22.61,-38.1+24.815*side,1.83,2.96,.14,glass);
   box(j*3.13,22.61,-38.1+24.94*side,.091,2.96,.094,bronze);
   box(j*3.13,26.71,-38.1+24.65*side,.34,.91,.26,cream)
  }
  box(0,27.54,-38.1+24.65*side,17.39,.175,.42,cream)
 }
 for(const [y,h,d,c] of [[4.29,.21,1.08,buff],[4.47,.16,1.26,cream],[10.27,.28,1.05,warm],[10.55,.65,.82,buff],[11.19,.25,1.19,cream],[11.44,.14,1.26,warm],[17.31,.24,.93,warm],[17.56,.67,.87,buff],[18.2,.3,1.15,cream],[18.48,.15,1.35,warm],[20.26,.24,1.22,cream]]){
  box(0,y,d/2,27.7,h,d,c)
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*5.4;
  for(const [y,h] of [[4.59,5.69],[11.58,5.73]]){
   box(x,y,.76,1.04,.89,.92,warm);
   box(x,y+.84,.76,1.18,.16,1,cream);
   lathe(b,x,y+1,.83,.4,h-1.6,.32,cream,12);
   lathe(b,x,y+h-.64,.83,.33,.41,.53,warm,12);
   box(x,y+h-.26,.78,1.09,.26,1.07,cream);
  }
  box(x,18.58,.7,1.09,1.68,.78,warm);
  box(x,20.49,.72,1.18,.16,.99,warm);
  if(i===5)continue;
  const u=x+2.7;
  box(u,8.35,.372,4.36,8.97,.264,warm);
  for(const [y,H] of [[8.34,4.63],[15.36,11.58]]){
   // Semicircular fanlight and a raised ashlar keystone.
   arc(b,u,y,.61,1.91,1.91,glass,false,12,0);
   arc(b,u,y,.83,2.1,.24,cream,false,14,.22);
   for(const k of [-1,1])box(u+1.97*k,H,.67,.22,y-H,.26,warm);
   box(u,y+1.72,.83,.39,.39,.27,cream);
   for(let j=1;j<6;j++)bar(b,u,y,u+1.9*cos(j*PI/6),y+1.9*sin(j*PI/6),.68,.069,dark)
  }
  box(u,12.6,.525,3.8,2.77,.16,glass);
  for(const k of [-1,0,1])box(u+k*.93,12.58,.63,.079,2.8,.081,dark);
  for(const h of [13.71,15.31])box(u,h,.64,3.78,.084,.085,dark);
  if(i>0&&i<4)door(b,u,4.58,.56,3.54,5.57);
  else box(u,4.59,.41,3.68,1.31,.55,buff);
  box(u,11.58,.41,3.72,1.08,.56,buff);
  for(const y of [12.49,20.05])box(u-0.01,y,.8,4.41,.2,.39,cream);
  for(let k=0;k<8;k++){
   const v=u+(k-3.5)*.54;
   lathe(b,v,18.61,.64,.172,.51,.092,cream,6);
   lathe(b,v,19.12,.64,.092,.89,.158,cream,6);
   box(v,11.58,.83,.14,.98,.15,cream)
  }
 }
 for(let i=-22;i<=22;i++)box(i*.6,10.96,.89,.24,.24,.26,cream);
 for(const side of [-1,1]){
  const x=side*6.37;
  box(x,.02,3.8,1.4,4.57,6.98,buff);
  box(x,.09,3.8,1.5,.36,7.12,stone);
  for(let j=1;j<=7;j++)box(x,j*.56,3.8,1.43,.501,7.03,warm);
  box(x,4.42,3.8,1.68,.24,7.35,cream);
  box(x,4.65,5.63,1.47,.19,2.81,stone);
  // Seated lions looking outward over the two cheeks of the stairs.
  const fur=0x9b8c76, mane=0x73604b;
  ball(b,x,5.32,5.16,.52,.56,.67,fur);
  ball(b,x,5.76,5.84,.49,.95,.62,fur);
  for(const k of [-1,1]){
   ball(b,x+k*.36,5.22,5.22,.31,.43,.55,fur);
   lathe(b,x+k*.301,4.85,6.28,.116,1.14,.176,fur,7);
   ball(b,x+k*.301,4.91,6.42,.172,.126,.31,fur);
   ball(b,x+k*.33,6.96,6.21,.154,.174,.14,mane)
  }
  ball(b,x,6.49,6.05,.598,.724,.568,mane,10);
  for(let j=0;j<9;j++){
   const a=j*PI*2/9;
   ball(b,x+.468*cos(a),6.49+.5*sin(a),6.22,.177,.288,.15,j%2?0x81705c:mane,6)
  }
  ball(b,x,6.58,6.39,.437,.46,.39,fur,10);
  ball(b,x,6.44,6.75,.287,.219,.164,fur);
  ball(b,x,6.57,6.87,.122,.079,.053,dark,6);
  for(const k of [-1,1])ball(b,x+k*.175,6.696,6.76,.051,.056,.031,dark,6);
  // River and street galleries, each with a recessed central section.
  for(const [z,W,D,n] of [[-7.1,14,13.5,3],[-38.1,48,12.5,9],[-69.1,14,13.5,3]]){
   for(const [y,h,w,c] of [[4.53,.22,1,warm],[10.23,.25,1,cream],[10.48,.8,.69,warm],[11.28,.28,1.12,cream],[17.5,.28,.98,cream],[18.42,.26,1.16,warm]]){
    box(side*(D+w/2),y,z,w,h,W,c)
   }
   for(let j=0;j<n;j++){
    const u=z+W*((j+.5)/n-.5),r=1.81;
    const p=(a,R)=>[side*(D+.48),8.43+R*sin(a),u+R*cos(a)];
    box(side*(D+.316),8.43,u,.23,1.88,3.54,warm);
    for(let k=0;k<10;k++){
     const a=k*PI/10,A=a+PI/10;
     b.face([p(a,r),p(A,r),p(A,r+.28),p(a,r+.28)],cream);
     b.face([p(0,0),p(a,r),p(A,r)],glass)
    }
    for(const k of [-1,1])box(side*(D+.35),4.61,u+k*(r+.14),.3,3.83,.26,cream)
   }
  }
 }
}

// The glass rose, seven blind arches beneath it, stair turrets and
// copper ribs follow the Lindenmarkt views of 1905–1910 and 1917.
function synagogue(b){
 const {box,face}=b;
 const line=(x,y,u,v,z,w,c)=>bar(b,x,y,u,v,z,w,c);
 const roof=(x,y,r,h,z)=>{
  face([[x-r,y,z],[x+r,y,z],[x,y+h,z]],brick);
  for(const a of [-1,1]){
   face([[x+a*r,y,z],[x,y+h,z],[x,y+h,-3],[x+a*r,y,-3]],tile);
   line(x+a*r,y,x,y+h,z+.035,.38,rust);
   line(x+a*(r-.37),y,x,y+h-.52,z+.05,.14,ochre)
  }
 };
 function spire(x,y,z,r,h){
  lathe(b,x,y,z,r,h,.073,tile,8);
  for(let i=0;i<8;i++){
   const a=(i+.5)*PI/4,px=x+cos(a)*(r+.03),pz=z+sin(a)*(r+.03);
   face([[px-.059,y,pz],[px+.059,y,pz],[x+.055,y+h,z],[x-.055,y+h,z]],patina)
  }
  lathe(b,x,y+h-.07,z,.054,.78,.038,bronze,6);
  ball(b,x,y+h+.18,z,.14,.15,.14,brass,6)
 }
 function lancet(x,y,h,r,z){
  box(x,y,z,2*r,h,.064,glass);
  arc(b,x,y+h,z+.032,r,r,glass,false,8,0);
  arc(b,x,y+h,z+.115,r+.14,.14,ochre,false,8,.12);
  for(const a of [-1,1])box(x+a*(r+.07),y,z+.036,.14,h,.15,ochre);
  if(r>.38)box(x,y,z+.077,.069,h+r-.05,.08,bronze)
 }
 plaque(b,-11.65,.61,brick);
 for(const a of [-1,1]){
  const x=a*7.75;
  lathe(b,x,0,-1.69,2.59,22.72,2.56,brick,8);
  for(const y of [.39,4.7,15.86,16.14,21.98,22.58])lathe(b,x,y,-1.69,2.74,.22,2.72,y<1?stone:ochre,8);
  spire(x,22.74,-1.69,2.78,10.48);
  for(const k of [-1,1]){
   lancet(x+k*.417,17.41,2.54,.255,.726);
   lancet(x+k*.415,6.53,6.43,.235,.722)
  }
  arc(b,x,19.92,.927,.94,.124,rust,false,10);
  arc(b,x,13.07,.929,.96,.134,rust,false,10);
  box(x,.2,.708,1.98,3.25,.2,rust);
  door(b,x,.21,.9,1.41,2.88);
  // Side gables over the paired lancets of the old model.
  roof(a*13.85,19.62,3.61,4.64,.356);
  box(a*13.85,19.36,.27,7.23,.33,.32,rust);
  for(const y of [5.73,6.09,15.91])box(a*13.78,y,.246,7.27,.17,.3,ochre);
  for(const k of [-1,1])box(a*13.78+k*3.47,0,.226,.42,19.6,.48,rust);
  for(const k of [12,16]){
   box(a*k,3.11,.178,2.53,2.45,.16,rust);
   for(const v of [-1,1])lancet(a*k+v*.49,3.3,1.48,.36,.33)
  }
 }
 box(0,.01,.101,11.63,19.72,.59,brick);
 roof(0,19.7,5.82,6.79,.424);
 for(const y of [4.39,4.68,6.02,8.52,8.74])box(0,y,.442,11.72,.15,.225,y===4.39?rust:ochre);
 for(let i=-1;i<=1;i++){
  const x=i*3.34;
  door(b,x,.18,.51,2.54,3.96);
  arc(b,x,2.89,.831,1.65,.18,ochre,false,12,.2);
  for(let k=0;k<3;k++)box(x,.043+k*.06,.84-k*.142,3.34,.067,.71,k===0?stone:buff)
 }
 for(let i=-1.5;i<2;i++){
  const x=i*3.34;
  lathe(b,x,.179,.69,.204,2.66,.196,cream,8);
  box(x,2.7,.679,.56,.24,.51,warm)
 }
 for(let j=-3;j<=3;j++)lancet(j*1.194,6.31,1.483,.447,.487);
 for(const a of [-1,1]){
  box(a*5.16,4.8,.575,.53,8.85,.33,rust);
  box(a*4.86,4.8,.581,.13,8.86,.27,ochre)
 }
 const cy=13.68;
 for(const [r,w,z,c] of [[5.47,.344,.73,rust],[5.16,.13,.8,ochre],[4.92,.113,.699,rust]])arc(b,0,cy,z,r,w,c,false,24,.24);
 arc(b,0,cy,.461,4.64,4.64,dark,true,36,0);
 arc(b,0,cy,.485,4.35,4.35,glass,true,36,0);
 arc(b,0,cy,.646,4.437,.211,cream,true,36,.17);
 for(let k=0;k<8;k++){
  const a=k*PI/4, x=2.953*cos(a), y=cy+2.953*sin(a);
  arc(b,x,y,.533,1.145,1.145,k%2?0x405e6a:0x5c6974,true,16,0);
  arc(b,x,y,.631,1.235,.169,warm,true,16,.077);
  line(x-.88,y,x+.88,y,.57,.057,bronze);
  line(x,y-.88,x,y+.88,.57,.057,bronze)
 }
 arc(b,0,cy,.72,1.77,.19,cream,true,20,.14);
 for(let i=0;i<6;i++){
  const a=i*PI/3+PI/2;
  line(1.54*cos(a),cy+1.54*sin(a),1.54*cos(a+2*PI/3),cy+1.54*sin(a+2*PI/3),.69,.102,warm)
 }
 arc(b,0,21.23,.505,.705,.705,glass,true,12,0);
 arc(b,0,21.23,.605,.765,.166,ochre,true,12,.12);
 // The roof drum and its metal dividers wrap the baked hemispherical dome.
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  const point=(t,off)=>[14.12*cos(t)*cos(a)-sin(a)*off,29+14.12*sin(t),-18.5+14.12*cos(t)*sin(a)+cos(a)*off];
  for(let j=0;j<9;j++){
   const t=j*PI/18,u=t+PI/18;
   face([point(t,-.074),point(t,.074),point(u,.074),point(u,-.074)],patina)
  }
 }
 lathe(b,0,23.21,-18.5,14.18,5.86,14.18,rust,16);
 for(let i=0;i<16;i++){
  const a=i*PI/8,c=cos(a),s=sin(a);
  const drum={face:(pts,tone)=>face(pts.map(([u,y,d])=>[c*d-s*u,y,s*d+c*u-18.5]),tone)};
  const w=2.76;
  drum.face([[-w,29,13.94],[w,29,13.94],[w,32,13.94],[0,35,13.94],[-w,32,13.94]],brick);
  for(const k of [-1,1]){
   bar(drum,k*w,32,0,35,14.1,.19,ochre);
   bar(drum,k*w*.94,29,k*w*.94,32,14.06,.17,rust)
  }
  arc(drum,0,31.33,14,1.66,1.66,glass,true,12,0);
  arc(drum,0,31.33,14.1,1.79,.16,warm,true,12,0);
  for(let j=0;j<4;j++)arc(drum,.925*cos(j*PI/2),31.33+.925*sin(j*PI/2),14.12,.644,.124,buff,true,8,0)
 }
 for(const y of [25.61,28.77,29.03])lathe(b,0,y,-18.5,14.34,.18,14.34,ochre,16);
 lathe(b,0,42.82,-18.5,1.87,.76,.62,slate,12);
 lathe(b,0,43.58,-18.5,.57,1.78,.097,bronze,10);
 ball(b,0,45.55,-18.5,.368,.395,.368,brass);
 lathe(b,0,45.8,-18.5,.056,1.64,.045,brass,6)
}
