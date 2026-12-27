import {Group,Mesh,PlaneGeometry,MeshBasicMaterial,AdditiveBlending,DoubleSide} from 'three';
import {batch} from '../blocks.js';
import {radial} from '../winter.js';

const {PI,sin,cos,hypot}=Math;
let lightMap;
function glow(parent,x,y,z,size,color){
 lightMap??=radial([[0,1],[.14,.55],[.43,.14],[1,0]]);
 const light=new Mesh(new PlaneGeometry(),new MeshBasicMaterial({
  map:lightMap,color,transparent:true,depthWrite:false,blending:AdditiveBlending
 }));
 light.position.set(x,y,z);light.scale.set(size,size,1);parent.add(light);
 return light
}

// On the model the spokes are baked into the body. Fit two thin rotating
// faces to the visible side of the wheelsets for the axle close-up only.
export function wheelFaces(train){
 const g=batch(),wheels=new Group();
 wheels.name='Radsatz';
 const at=(a,r,z)=>[cos(a)*r,sin(a)*r,z];
 function band(a,b,r,s,z,c){
  g.face([at(a,r,z),at(a,s,z),at(b,s,z),at(b,r,z)],c)
 }
 for(let i=0;i<60;i++){
  const a=i*PI/30,b=(i+1)*PI/30;
  band(a,b,0,.284,0,0x0c1016);
  band(a,b,.256,.285,-.002,0x37373b);
  band(a,b,.111,.123,-.004,0x585350);
  if(i%6===0){
   band(a-.095,a+.095,.117,.263,-.003,0x272833);
   band(a-.095,a-.064,.117,.263,-.004,0x545057)
  }
 }
 band(.04,.11,.265,.283,-.005,0xa8906e);
 const rear=g.done(wheels,new MeshBasicMaterial({side:DoubleSide,vertexColors:true}),false);
 rear.position.set(-1.63,.334,-.675);
 const front=rear.clone();front.position.x=1.63;wheels.add(front);train.add(wheels);
 return wheels
}

// The open platform is empty on the background model. Two batches let the
// motorman turn towards the passing car, without modifying the shared GLB.
function motorman(car){
 const body=batch(),head=batch(),coat=0x203147,skin=0xc58b66,brass=0xeeae53;
 function solid(dst,x,z,color,rings){
  const point=([y,rx,rz,dx=0,dz=0],a)=>[x+dx+rx*cos(a),y,z+dz+rz*sin(a)];
  for(let i=1;i<rings.length;i++)for(let j=0;j<12;j++){
   const a=j*PI/6,b=a+PI/6,l=rings[i-1],h=rings[i];
   const f=.71+.23*cos(a-.6);
   dst.face([point(l,a),point(l,b),point(h,b),point(h,a)],color,null,[f*.8,f*.8,f,f])
  }
 }
 solid(body,3.051,0,coat,[[1.31,.16,.199],[1.84,.13,.19],[2,.13,.235],[2.06,.099,.149]]);
 for(const side of [-1,1]){
  solid(body,3.046,.102*side,0x25212b,[[.67,.074,.061],[1.31,.115,.086]]);
  solid(body,3.067,.209*side,coat,[[1.694,.064,.061,.099],[1.94,.096,.082],[2.004,.028,.03]]);
  solid(body,3.166,.209*side,coat,[[1.536,.047,.05,.255,-.041*side],[1.602,.106,.056,.166,-.02*side],
   [1.71,.11,.07,.066],[1.756,.066,.059]]);
  solid(body,3.429,.163*side,0x3c291f,[[1.48,.026,.043],[1.56,.071,.056],[1.61,.045,.051]]);
  body.box(3.43,1.471,.165*side,.109,.043,.15,brass);
  for(const y of [1.73,1.81,1.89])body.box(3.18,y,.051*side,.013,.018,.018,brass)
 }
 body.box(3.06,2.013,0,.24,.079,.261,0x853330);
 solid(head,.021,0,skin,[[-.095,.071,.061],[-.021,.11,.092],[.103,.097,.097],[.141,.053,.066]]);
 head.box(.128,-.017,0,.033,.036,.027,skin);
 head.box(.121,-.044,0,.026,.018,.086,0x492c21);
 for(const k of [-1,1])head.box(.12,.018,.043*k,.009,.012,.014,0x33231a);
 solid(head,.012,0,coat,[[.073,.117,.11],[.155,.144,.123],[.175,.113,.11],[.18,0,0]]);
 solid(head,.06,0,0x171b26,[[.066,0,0],[.069,.138,.101],[.084,.125,.095],[.086,0,0]]);
 head.box(.142,.106,0,.013,.031,.034,brass);
 const m=new MeshBasicMaterial({side:DoubleSide,vertexColors:true});
 body.done(car,m,false);
 const face=head.done(car,m,false);face.position.set(3.057,2.17,0);
 return face
}

// Both routes are single track. Use the existing transverse track 8.
// At the east junction there is a lamp post on the diamond. Give way
// 9.6 m before it. At the west junction cross 15 m ahead of our car.
export function crossing(world,bell){
 const line=world.tracks[8],donor=world.trains.find(t=>t.i===8);
 if(!donor||!line)return;
 const car=donor.object.clone();
 car.name='Kreuzung';car.visible=false;
 const head=glow(car,3.98,1.017,0,3.6,0xffad48);
 const tail=glow(car,-3.98,1.017,0,2.2,0xffad48);
 const face=motorman(car);
 const floor=glow(car,5.45,-.008,0,6.8,0xff9928);
 floor.rotation.x=-PI/2;floor.scale.y=3.58;floor.material.opacity=.26;
 donor.object.parent.add(car);
 let center,previous;
 function distance(line,gap){
  if(line)return .84*(15-gap);
  const d=Math.max(0,gap-2);
  return -9.6-.84*d*d/(d+19)
 }
 function begin(r){
  const rail=world.tracks[r.line?11:16];
  const station=junction[r.line];
  const p=rail.at(station);
  center=line.nearest(p.x,p.z);
  const q=line.at(center);
  if(hypot(q.x-p.x,q.z-p.z)>.4)return;
  // Reserve the entire 15 s shot, not just the first frame. The background
  // fleet runs at 5.25 m/s in both directions. Allow 80 m for its travel,
  // 85 m for ours and room for both bodies. The yielding car can be caught.
  const entry=center+distance(r.line,station-r.along),start=line.at(entry);
  if(world.trains.some(({object,i})=>{
   if(i!==8)return false;
   const {x,z}=object.position;
   if(hypot(x-start.x,z-start.z)>180)return false;
   const s=line.nearest(x,z),lead=s-entry;
   const opposed=cos(PI/2-object.rotation.y-line.at(s).a)<0;
   return Math.abs(lead)<36||(opposed?lead>0:!r.line&&lead<0&&lead> -80)
  }))return;
  floor.visible=world.getQuality?.()!=='low';
  previous=station-r.along;car.visible=true;return true
 }
 function update(r,state){
  if(!car.visible)return;
  // Tie the pass to the actual wheel position, even on pause or a slow frame.
  const gap=junction[r.line]-r.along,d=distance(r.line,gap),v=state.vehicle;
  const a=line.at(center+d-1.63),b=line.at(center+d+1.63);
  const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5;
  // Circumscribed radii: sqrt(4.14² + 1.28²) < 4.34 m per car.
  if(hypot(x-v.x,z-v.z)<9||d>54){car.visible=false;return}
  const heading=Math.atan2(b.x-a.x,a.z-b.z);
  car.position.set(x,.051,z);car.rotation.y=PI/2-heading;
  const eye=Math.atan2(state.x-x,state.z-z)-car.rotation.y;
  head.rotation.y=tail.rotation.y=eye;
  head.material.opacity=.45+.46*Math.exp(-((gap-11)**2)/116);
  tail.material.opacity=.5;
  const glance=(v.x-x)*cos(heading)+(v.z-z)*sin(heading);
  face.rotation.y=-.83*Math.tanh(glance/5);
  face.rotation.z=-.12*Math.exp(-((gap-2)**2)/14);
  const call=r.line?23:14;
  if(previous>call&&gap<=call)bell(false,.52);
  if(previous>call-9&&gap<=call-9)bell(false);
  previous=gap
 }
 return {begin,update,hide(){car.visible=false}}
}
export const junction=[234.32,2817.15];

// A shallow set in front of the camera, with real parallax on the push in.
// One vertex-coloured mesh, a translucent gauze layer and a candle halo.
export function apartment(scene,aspect){
 const room=new Group(),wood=batch(),lace=batch();
 room.name='Domfenster';
 const vertical=aspect<1,scale=vertical?1.32:1;
 const width=(vertical?.754:.554)*aspect;
 const sill=vertical?-.728:-.584;
 const dark=0x291716,oak=0x713b25,edge=0xc07841,gold=0xd69952;
 const box=(x,y,z,w,h,d,c)=>wood.box(x,y,z,w,h,d,c);
 // Recessed sash, golden inner bead and deep sill.
 for(const k of [-1,1]){
  const x=k*width;
  box(x,-1,-1,.232,2,.14,dark);
  box(x-k*.094,-1,-.971,.065,2,.08,oak);
  box(x-k*.121,-1,-.992,.012,2,.024,edge);
  box(x-k*.078,-1,-.923,.012,2,.014,gold)
 }
 box(0,.27*scale,-1,width*2,.24,.14,dark);
 box(0,.262*scale,-.988,width*2,.028,.08,oak);
 box(0,.259*scale,-.986,width*2,.004,.094,edge);
 box(0,sill-.28,-1,width*2,.28,.13,dark);
 box(0,sill-.058,-.876,width*2,.058,.39,oak);
 box(0,sill-.006,-.756,width*2,.006,.02,edge);
 box(0,sill-.05,-.693,width*2,.032,.024,dark);
 for(let i=0;i<5;i++)box(0,sill,-.83-i*.05,width*2,.001,.002,0x552920);
 for(const side of [-1,1]){
  // Scalloped folds; cords pull the sheer curtains towards the wall.
  const folds=vertical?8:16;
  const point=(i,j)=>{
   const u=i/folds,t=j/22,h=sill+t*(.4*scale-sill);
   const drape=(vertical?.076:.13)+width*(.022+.14*t**4+.07*(1-t)**4);
   return [side*(width-u*drape),h,-.91+.012*cos(u*PI*folds)]
  };
  for(let i=0;i<folds;i++)for(let j=0;j<22;j++){
   const band=i===folds-1||j===4;
   lace.face([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],
    band?0xe9a957:i%2?0xa35a39:0xffe6c6)
  }
 }
 // Turned brass candlestick and a porcelain cup with a loop handle.
 function lathe(x,z,profile){
  const at=(k,[h,r])=>[x+cos(k*PI/12)*r,sill+h,z+sin(k*PI/12)*r];
  for(let i=1;i<profile.length;i++)for(let k=0;k<24;k++){
   const a=profile[i-1],b=profile[i];
   wood.face([at(k,a),at(k+1,a),at(k+1,b),at(k,b)],b[2],null,[.6+.38*sin(k*.26),.64+.35*sin(k*.26),1,.97])
  }
 }
 const l=-width*.59,r=width*.51;
 lathe(l,-.873,[[0,.047],[.012,.045,gold],[.021,.014,edge],[.062,.011,oak],[.078,.033,edge],
  [.085,.034,gold],[.086,.021,oak],[.212,.019,0xf5c275],[.217,.003,0xffdfa0],
  [.228,.002,dark],[.239,.009,0xff8a30],[.267,.0003,0xfff7cc]]);
 const halo=glow(room,l,sill+.242,-.852,.36,0xff963b);
 const w=Math.min(.33,width*.68);
 for(let j=0;j<2;j++){
  const y=sill+j*.039,c=j?0x733125:0x203434;
  box(r,y,-.879,w,.038,.18,c);box(r,y+.006,-.881,w+.001,.026,.153,0xbf905c);
  for(const k of [-.42,-.33,.33,.42])box(r+w*k,y+.002,-.785,.006,.034,.01,gold)
 }
 lathe(r,-.88,[[.079,.024],[.085,.031,0x96643d],[.131,.046,0xe1b688],[.14,.047,0xffda9b],
  [.144,.047,edge],[.15,.048,0xffebc3],[.15,.043,gold],[.14,.042,0x78442c],[.14,0,0x341e18]]);
 for(let j=0;j<14;j++){
  const p=(n,rad)=>[r+.038+rad*cos(n*.25-1.8),sill+.119+rad*sin(n*.25-1.8),-.88];
  wood.face([p(j,.021),p(j,.015),p(j+1,.015),p(j+1,.021)],0xffd69a)
 }
 for(let i=0;i<37;i++){
  const x=l-.084+.007*i;
  for(const k of [-1,1]){
   const y=sill+.01+.009*sin(2.4*i);
   wood.face([[x,y,-.803],[x+.007,y,-.802],[x+.037,y+.018+.013*cos(i),-.802+k*.024]],i%3?0x2d5239:0x73905b)
  }
 }
 wood.done(room,new MeshBasicMaterial({side:DoubleSide,vertexColors:true}),false);
 const gauze=new MeshBasicMaterial({side:DoubleSide,vertexColors:true,transparent:true,opacity:.54,depthWrite:false});
 gauze.forceSinglePass=true;lace.done(room,gauze,false);
 scene.add(room);
 return {room,halo,aspect}
}
