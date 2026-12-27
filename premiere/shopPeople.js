// A few independent, articulated pavement scenes. All opaque parts share
// one vertex-colour draw. No lights or shadow casters are added to the world.
import * as T from 'three';
const {sin,cos,PI,min,max,abs}=Math;
const iron=0x25212b,boot=0x311e21,wood=0x82452a,straw=0xdfa457,brass=0xe6a24d;
const paper=0xffdfad,moss=0x315747,burgundy=0x902436,cream=0xffe6c6,red=0xda3929,blue=0x273650;
const ease=n=>{n=min(1,max(0,n));return n*n*(3-2*n)};

export function pavement(scene){
 const maxVertices=28000;
 const geo=new T.BufferGeometry();
 function attribute(name){
  const a=new T.BufferAttribute(new Float32Array(maxVertices*3),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute(name,a);return a.array
 }
 const xyz=attribute('position'),rgb=attribute('color');
 // Unlit vertex colours. Supply the attribute requested by the WebGPU node path.
 const normal=new Float32Array(maxVertices*3);
 for(let i=1;i<normal.length;i+=3)normal[i]=1;
 geo.setAttribute('normal',new T.BufferAttribute(normal,3));
 const ix=new T.BufferAttribute(new Uint16Array(maxVertices*5),1).setUsage(T.DynamicDrawUsage);
 geo.setIndex(ix);
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const mesh=new T.Mesh(geo,mat);
 mesh.visible=false;mesh.frustumCulled=false;mesh.name='Auf dem Bürgersteig';scene.add(mesh);
 const tint=new T.Color();
 let s,baseX,baseZ,foot,scale,dx,dz,light,n=0,j=0;
 function at(u,d,yaw=0,k=1){
  baseX=s.x+u*s.dx-d*s.dz;baseZ=s.z+u*s.dz+d*s.dx;
  scale=k;
  dx=k*(s.dx*cos(yaw)+s.dz*sin(yaw));dz=k*(s.dz*cos(yaw)-s.dx*sin(yaw))
 }
 function point(x,y,z,f){
  const a=n++*3;
  xyz[a]=baseX+x*dx-z*dz;xyz[a+1]=foot+y*scale;xyz[a+2]=baseZ+x*dz+z*dx;
  // Warm bounce from shop glass, cool shadow on the street side.
  const k=light*f;
  rgb[a]=tint.r*k;rgb[a+1]=tint.g*(k*.88+.06);rgb[a+2]=tint.b*(k*.71+.19)
 }
 function tri(a,b,c){ix.array[j++]=a;ix.array[j++]=b;ix.array[j++]=c}
 function join(a,b,c,d){tri(a,b,c);tri(c,d,a)}
 function box(x,y,z,w,h,d,c){
  tint.setHex(c);const a=n;
  const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,u=z-d*.5,v=z+d*.5;
  point(l,b,u,.93);point(r,b,u,.72);point(r,b,v,.48);point(l,b,v,.56);
  point(l,t,u,1.3);point(r,t,u,1.2);point(r,t,v,.94);point(l,t,v,1.03);
  for(let i=0;i<4;i++){const k=(i+1)%4;join(a+i,a+k,a+4+k,a+4+i)}
  join(a+4,a+5,a+6,a+7);join(a,a+1,a+2,a+3)
 }
 // Frustum between two horizontal ellipses, upright or sloping.
 function shape(x,y,z,w,d,x1,y1,z1,w1,d1,c,m=7){
  const start=n;
  tint.setHex(c);
  for(let i=0;i<m;i++){
   const a=PI*2*i/m,b=cos(a),q=sin(a),f=.88-q*.32-b*.17;
   point(x+w*b,y,z+d*q,f*.8);point(x1+w1*b,y1,z1+d1*q,f*1.14);
   const v=start+i*2,e=start+(i+1)%m*2;
   join(v,e,e+1,v+1);
   if(i>0&&i<m-1){tri(start,v,e);tri(start+1,e+1,v+1)}
  }
 }
 function round(x,y,z,w,h,d,c,m=7){
  shape(x,y-h,z,w*.54,d*.54,x,y,z,w,d,c,m);
  shape(x,y,z,w,d,x,y+h,z,w*.52,d*.52,c,m)
 }
 // Cylindrical articulated arms, tools and reins can incline in any direction.
 function beam(x,y,z,u,v,w,r,c,e=r){
  const vx=u-x,vy=v-y,vz=w-z;
  const length=Math.hypot(vx,vy,vz)||1,l=Math.hypot(vx,vz);
  const ax=l?vz/l:1,az=l?-vx/l:0;
  const bx=az*vy/length,by=(ax*vz-az*vx)/length,bz=-ax*vy/length;
  tint.setHex(c);
  const start=n;
  for(let i=0;i<6;i++){
   const a=i*PI/3,b=cos(a),q=sin(a),xx=ax*b+bx*q,yy=by*q,zz=az*b+bz*q,f=.85+.24*yy-.27*zz-.12*xx;
   point(x+xx*r,y+yy*r,z+zz*r,f);point(u+xx*e,v+yy*e,w+zz*e,f);
   const k=start+i*2,h=start+(i+1)%6*2;join(k,k+1,h+1,h)
  }
  for(let i=2;i<10;i+=2){tri(start,start+i,start+i+2);tri(start+1,start+i+1,start+i+3)}
 }
 function boxGift(x,y,z,w,c,band=brass){
  box(x,y,z,w,w*.69,w*.8,c);
  box(x,y,z,w*.13,w*.7,w*.82,band);
  box(x,y,z,w*1.01,w*.71,w*.11,band);
  for(const k of [-1,1])beam(x,y+w*.35,z,x+k*w*.2,y+w*.42,z,.014,band,.033)
 }
 function lantern(x,y,z){
  box(x,y+.135,z,.166,.224,.165,0xffcf54);box(x,y+.138,z,.19,.143,.18,0xfffccc);
  box(x,y+.03,z,.2,.05,.2,iron);box(x,y+.253,z,.21,.03,.21,iron);
  for(const k of [-1,1])for(const l of [-1,1])box(x+k*.089,y+.14,z+l*.086,.018,.222,.018,wood);
  shape(x,y+.27,z,.142,.142,x,y+.347,z,.026,.026,iron,4)
 }
 function dog(x,y,z,look,t){
  const fur=0x975132;
  round(x,y+.32,z,.29,.145,.12,fur);
  for(const k of [-1,1])for(const l of [-1,1]){
   const u=x+k*.189;
   beam(u,y+.32,z+l*.07,u+k*.024,y+.03,z+l*.099,.057,fur,.033);
   round(u+.026,y+.03,z+l*.099,.068,.035,.041,boot)
  }
  beam(x-.22,y+.32,z,x-.394,y+.473+.04*sin(t*(4+look*6)),z+.083*sin(6*t),.04,fur,.026);
  round(x+.212,y+.416,z,.103,.155,.099,fur);
  round(x+.216,y+.472,z,.118,.043,.115,red);
  round(x+.254,y+.56,z,.128,.116,.107,0xb46835);
  const nose=x+.391-.113*look;
  round(nose,y+.54,z+look*.125,.079,.057,.068,cream);
  round(nose+.06*(1-look),y+.556,z+look*.176,.041,.034,.031,iron);
  for(let k of [-1,1]){
   round(x+.194+k*.061*look,y+.54,z+k*.085,.054,.096,.056,boot);
   round(x+.326+(k*.062-.068)*look,y+.596,z+(1-look)*k*.064+.086*look,.016,.018,.016,iron)
  }
 }

 function person(role,coat,scarf,phase,turn,move,gesture){
  const child=role==='child',woman=role==='seller'||role==='parent',baker=role==='baker',sweeper=role==='sweep';
  const skin=child?0xffbe86:0xd59968,gloves=child?red:baker?skin:boot;
  const bob=.008*sin(phase*1.71) + .02*abs(move);
  const waist=.96+bob,lean=sweeper?.13+.07*gesture:baker?.046*gesture:.018;
  for(let k of [-1,1]){
   const step=move*k;
   const lift=max(0,step)*.091;
   beam(k*.099,.85,0,k*.105,.49,.035+.13*step,.098,iron);
   beam(k*.105,.5,.035+.13*step,k*.106,.115+lift,.27*step,.089,iron,.073);
   round(k*.106,.076+lift,.27*step+.046,.084,.071,.149,boot);
   box(k*.106,.019+lift,.27*step+.036,.132,.035,.23,iron)
  }
  shape(0,woman?.219:.68,0,woman?.359:.258,woman?.296:.203,0,waist+.133,lean*.36,.191,.166,coat,10);
  shape(0,waist,lean*.22,.19,.16,0,waist+.402,lean,.252,.161,coat,10);
  round(0,waist+.383,lean,.244,.09,.154,coat);
  if(woman||child){
   const h=woman?.234:.696;
   shape(0,h,0,woman?.371:.264,woman?.31:.21,0,h+.053,0,woman?.359:.25,woman?.293:.2,scarf,10)
  }
  for(let j=0;j<4;j++){
   const h=waist-.075+j*.107;
   round(.02,h,.166+lean*(h-.78)*1.71,.016,.018,.014,brass,5)
  }
  if(baker){
   box(0,.851,.189,.39,.61,.038,cream);
   box(0,1.235,.19,.27,.25,.041,cream);
   for(const k of [-1,1])beam(k*.115,1.277,.18,k*.14,1.421,.089,.027,cream)
  }
  if(role==='letter'){
   beam(-.174,1.401,.136,.203,.899,.206,.039,wood);
   box(.2,.794,.196,.269,.282,.127,wood);box(.2,.808,.261,.031,.244,.024,brass)
  }
  round(0,waist+.464,lean,.172,.076,.157,scarf);
  beam(-.08,waist+.456,lean+.124,-.151,waist+.233,lean+.17,.063,scarf,.044);
  // Cheeks, nose, ears and hat brim turn together. Keep the point of the
  // child's cap above the scarf even when the head tilts towards the tram.
  const h=waist+.61+.012*gesture,head=child?1.17:1;
  const u=sin(turn)*head,d=cos(turn)*head;
  round(.018*u,h,lean+.018*d,.113*head,.139*head,.119*head,skin,9);
  round(.139*u,h-.016,lean+.139*d,.026,.034,.029,skin,6);
  for(const k of [-1,1]){
   round(.12*u+.047*k*d,h+.011,lean+.12*d-.047*k*u,.012,.014,.013,boot,5);
   round(.114*k*d,h-.002,lean-.114*k*u,.025,.041,.025,skin,5)
  }
  if(!woman&&!child)round(.129*u,h-.049,lean+.13*d,.05,.016,.027,wood);
  if(baker){
   round(0,h+.17,lean,.161,.112,.166,cream);
   box(0,h+.102,lean,.261,.084,.269,paper)
  }else if(child){
   round(0,h+.097,lean,.162,.109,.154,red);
   round(0,h+.079,lean,.172,.052,.161,cream);
   round(-.02,h+.224,lean,.055,.057,.058,cream)
  }else{
   const hat=woman?wood:role==='letter'?blue:iron;
   round(.027*u,h+.085,lean+.027*d,woman?.19:.163,.024,woman?.191:.163,hat,9);
   shape(0,h+.088,lean,.131,.126,0,h+.201,lean,.107,.099,hat,9);
   round(0,h+.118,lean,.14,.026,.132,scarf,9);
   if(woman)round(.123,h+.14,lean+.058,.045,.049,.051,burgundy)
  }
  function arm(k,ex,ey,ez,x,y,z){
   beam(k*.194,waist+.392,lean,ex,ey,ez,.103,coat,.083);
   round(ex,ey,ez,.084,.083,.086,coat,6);
   beam(ex,ey,ez,x,y,z,.082,coat,.062);
   round(x,y,z,.069,.081,.066,gloves)
  }
  for(const k of [-1,1]){
   if(child&&k===1){
    const a=gesture;
    arm(k,.31+a*.038,1.124+a*.199,.152,.33+.145*a*sin(phase*6.44),1.008+a*.622,.308)
   }else if(role==='letter'){
    const y=1.169+gesture*.139;
    arm(k,k*.266,1.057,.128,k*.16,y,.366);
    if(k>0){
     box(0,y+.018,.349,.294,.206,.022,paper);
     for(const i of [-1,1])beam(i*.14,y+.111,.367,0,y,.367,.005,wood);
     round(0,y,.371,.023,.023,.01,red)
    }
   }else if(baker||role==='gift'){
    const h=1.018+.046*gesture;
    arm(k,k*.291,1.115,.133,k*.255,h,.373);
    if(k>0){
     if(baker){
      shape(0,h-.161,.348,.224,.141,0,h+.019,.348,.285,.166,wood,10);
      for(let j=0;j<3;j++)round((j-1)*.142,h+.039,.362,.089,.089,.178,straw);
      round(0,h+.106,.377,.17,.082,.109,0xf7cb84);
      shape(0,h,.348,.285,.166,0,h+.031,.348,.288,.169,straw,10)
     }else boxGift(0,h,.355,.441,burgundy,paper)
    }
   }else if(sweeper){
    const high=k===1;
    arm(k,k*.26,1.16,.239,high?.099:-.095,high?1.287:1.021,.39+gesture*(high?.08:.155))
   }else if(role==='seller'&&k===-1){
    arm(k,-.289,1.202,.147,-.147,1.213+.043*gesture,.36);
    round(-.14,1.36+.043*gesture,.36,.069,.059,.063,red)
   }else if(role==='parent'&&k===-1){
    arm(k,-.241,1.11,.043,-.196,.877,.166);
    boxGift(-.15,.85,.267,.33,moss)
   }else arm(k,k*.24,1.104,-move*.131*k,k*.259,.856,.06-move*.244*k)
  }
 }
 function fir(x,z,h){
  beam(x,0,z,x,h,z,.052,wood,.025);
  for(let k=0;k<4;k++){
   const y=h*(.167+k*.183),r=(.309-k*.042)*h;
   shape(x,y,z,r,r,x,y+h*.32,z,.018,.018,k%2?0x2e523d:0x204030,7)
  }
  for(let k=0;k<6;k++){
   const a=k*2.39,y=.45+.067*k;
   round(x+cos(a)*(1-y)*h*.49,y*h,z+sin(a)*(1-y)*h*.49,.037,.039,.037,k%2?red:brass,5)
  }
 }
 function crates(){
  for(let k=0;k<2;k++){
   const x=k*.499,h=.27+k*.21;
   box(x,h*.5,0,.487,h,.394,wood);
   for(let y=.04;y<h;y+=.095)box(x,y,.204,.48,.019,.018,straw)
  }
  boxGift(0,.387,0,.33,moss);boxGift(.499,.606,.03,.365,red);
  lantern(.499,.75,.03)
 }
 function breadStand(){
  for(const x of [-.409,.409])for(const z of [-.135,.135])box(x,.318,z,.063,.636,.065,wood);
  box(0,.642,0,1.023,.089,.51,wood);box(0,.582,.242,1.016,.138,.047,burgundy);
  for(let i=0;i<11;i++)box(.088*(i-5),.544,.269,.034,.084,.012,paper);
  for(let i=0;i<4;i++){
   const x=.089*(i-3),y=.73+i*.018;
   round(x,y,.058,.116,.073,.193,straw);
   for(let z of [.026,.089,.159])beam(x-.042,y+.067,z,x+.054,y+.067,z-.024,.01,paper)
  }
  lantern(.324,.691,0)
 }
 function postBox(){
  box(0,.529,0,.09,1.055,.084,iron);
  box(0,.066,0,.243,.132,.177,iron);
  box(0,1.072,0,.389,.483,.229,blue);
  box(0,1.313,0,.448,.058,.27,brass);
  box(0,1.194,.118,.282,.043,.013,iron);box(0,1.231,.123,.305,.017,.041,brass);
  box(0,1.025,.118,.188,.107,.012,paper);
  for(let y of [1.01,1.048])box(0,y,.126,.113,.009,.009,wood)
 }
 function play(shop,time,moving,tram,night,p){
  // Budget against worst-case two-figure scenes in a crowded crossing.
  if(n>maxVertices-5100||j>ix.array.length-23800)return;
  s=shop;light=night?.96:1.18;
  const seed=s.seed,role=s.actor,t=moving?time+seed*.71:0;
  // All cast positions were checked against this pavement's top in blocks.js.
  foot=.132;
  function ground(x,z,w,d){
   p('glow',x-w*.5,.137,z-d*.5,w,0,0x170d21,.9,0,d);
   p('glow',x-w*.36,.138,z-d*.32,w*.72,0,0x170d21,.8,0,d*.64)
  }
  const u=s.width*(role==='sled'?.273:role==='child'?-.145:role==='sweep'?-.226:.157);
  const turn=tram?Math.atan2(s.tramU-u,s.tramDepth):0;
  const watch=tram?ease((15-abs(s.tramU-u))/7):0;
  const look=turn*watch+.18*sin(t*1.37),gesture=.5+.5*sin(t*1.22);
  if(role==='child'){
   at(u+.67,.538,-.34,.978);person('parent',moss,straw,t,.26+look,0,gesture);ground(u+.67,.534,1,.85);
   at(u,.714,.1,.713);person('child',burgundy,paper,t,look,0,moving?watch:.2);ground(u,.714,.68,.622);
   at(u-.751,.57,.23,.87);dog(0,0,0,watch,t);ground(u-.751,.57,.883,.563)
  }else if(role==='sweep'){
   const d=.52;
   at(u,.426,-1.34);person(role,0x4c4941,burgundy,t,look+.25,0,d+.47*sin(t*2.18));
   const phase=d+.47*sin(t*2.18);
   beam(.246,1.558,.39,-.623,.087,.48+phase*.47,.029,wood);
   beam(-.452,.319,.48+phase*.4,-.632,.065,.48+phase*.47,.048,straw,.136);
   ground(u-.29,.536,1.4,.899)
  }else if(role==='sled'){
   const f=t*.49,step=sin(f);
   const v=u+.534*step;
   at(v,.52,1.48,.78);
   person('pull',blue,red,t,look-.1,moving?.53*cos(f)*sin(t*3.44):0,gesture);
   for(const k of [-1,1]){
    box(k*.167,.067,-.958,.041,.054,.869,wood);
    beam(k*.167,.07,-.546,k*.167,.17,-.41,.03,wood);
    beam(k*.167,.17,-.41,k*.205,.824,.041,.009,straw);
    for(const z of [-1.25,-.7])box(k*.167,.154,z,.055,.177,.056,wood)
   }
   box(0,.264,-.957,.477,.057,.853,straw);boxGift(0,.444,-1.138,.37,burgundy);boxGift(.04,.416,-.75,.31,moss);
   ground(v-.49,.54,2.54,.87)
  }else if(role==='fir'){
   at(u,.53,.98);person('seller',burgundy,cream,t,look-.32,0,gesture);
   at(u+.712,.529);fir(0,0,1.58);fir(.668,.088,1.11);
   boxGift(.29,.145,.186,.388,burgundy);ground(u+.618,.556,2.5,1.04)
  }else if(role==='gifts'){
   at(u-.445,.533,.94);person('gift',blue,red,t,look*.78,0,gesture);
   at(u+.448,.52,-1.07,.945);person('seller',burgundy,cream,t+.41,look,0,gesture);
   at(u+1.15,.443);crates();ground(u+.522,.525,3.8,1.11)
  }else{
   const baker=role==='baker',reach=ease((sin(t*.72)-.22)/.73);
   at(u,.496,-.29+reach*.57+look*.33);
   person(role,baker?0xcf9154:blue,baker?burgundy:straw,t,look,0,gesture);
   at(u+1.09,.449);
   if(baker)breadStand();else postBox();
   ground(u,.54,1.43,.94);ground(u+1.09,.449,baker?1.77:.73,.86)
  }
 }
 // A recurring character on the three platforms. The red scarf, knitted
 // bonnet and paper star also occur in miniature at the toy maker's.
 const meetings=[
  [131.14,-129.57,-2.72,-2.81,0.94],
  [-30.80,343.86,-3.12,-2.84,0.75],
  [222.02,505.17,2.59,4.55,1.55]
 ].map(([x,z,a,side,along],i)=>{
  const b=sin(a),c=cos(a);
  const across=side<0?.29:-.67,back=Math.sqrt(1-across*across);
  const nx=across*c-back*b,nz=across*b+back*c;
  return {x:x+side*c+along*b,z:z+side*b-along*c,dx:nz,dz:-nx,i}
 });
 function encounter(display,camera,state,t,moving,night,low){
  const eye=camera.position,reach=low?24:33;
  if(n>maxVertices-3100||j>ix.array.length-12500)return;
  for(const anchor of meetings){
   const u=eye.x-anchor.x,v=eye.z-anchor.z;
   if(u*u+v*v+(eye.y-1)**2>reach*reach)continue;
   s=anchor;foot=.012;light=night?1.42:1.13;
   const train=state.mode==='tram'&&state.vehicle;
   const a=train?train.x-s.x:u,b=train?train.z-s.z:v;
   const approach=moving&&train?ease((18-Math.hypot(a,b))/9):0;
   const glance=.62*approach*max(-1,min(1,Math.atan2(a*s.dx+b*s.dz,b*s.dx-a*s.dz)));
   const wave=moving?approach:.86;
   const coat=0x205070,knit=0xffeed0,hair=0x623320,skin=0xffbc85,scarlet=0xff1525;
   const phase=3.67*t+1.86*anchor.i,breath=.012*sin(phase*.5);
   const shoulder=.964+breath,y=1.169+breath;
   at(0,0);
   for(const k of [-1,1]){
    const x=k*.107,z=k*.042;
    beam(x,.51,0,x,.151,z,.075,0x684338,.057);
    round(x,.114,z,.081,.11,.08,boot);
    round(x,.068,z+.05,.088,.062,.141,boot);
    box(x,.016,z+.051,.138,.022,.236,iron);
    round(x,.19,z,.078,.029,.084,knit)
   }
   shape(0,.35,0,.286,.226,0,.762,0,.177,.142,coat,12);
   shape(0,.352,0,.29,.232,0,.394,0,.279,.219,knit,12);
   shape(0,.645,0,.193,.158,0,shoulder,0,.206,.15,coat,12);
   round(0,shoulder-.027,0,.202,.078,.142,coat);
   for(let q=0;q<4;q++)round(0,.552+q*.111,.177-q*.008,.021,.022,.012,brass,5);
   // One mitten holds the star, the other answers an approaching carriage.
   const elbow=.329+.057*wave,high=.751+wave*.212;
   const palm=elbow+.061+.131*wave*sin(phase),lift=.596+wave*(.653+.043*cos(phase*2));
   beam(.155,shoulder,0,elbow,high,.069,.101,coat,.077);
   round(elbow,high,.069,.083,.086,.084,coat);
   beam(elbow,high,.069,palm,lift,.194,.079,coat,.064);
   round(palm,lift,.194,.072,.089,.073,scarlet);
   round(palm-.052,lift+.018,.228,.039,.037,.042,scarlet);
   const pole=-.368,tip=1.51+breath+.055*wave;
   beam(-.162,shoulder,0,-.303,.762,.049,.097,coat,.083);
   beam(-.303,.762,.049,pole,.861,.19,.084,coat,.064);
   beam(pole,.492,.19,pole,tip,.19,.017,brass);
   round(pole,.87,.19,.065,.076,.064,scarlet);
   // A folded paper star. Its ridges catch light on alternating facets.
   for(let k=0;k<10;k++){
    const idx=n,angle=PI*.5+k*PI/5;
    tint.setHex(k%2?0xffbe38:0xfff29e);
    point(pole,tip,.27,2);
    for(let i=0;i<2;i++){
     const r=(k+i)%2?.096:.221,f=angle+i*PI/5;
     point(pole+cos(f)*r,tip+sin(f)*r,.19,1.3)
    }
    point(pole,tip,.11,.83);
    tri(idx,idx+1,idx+2);tri(idx+3,idx+2,idx+1)
   }
   at(0,0,glance);
   round(0,y,-.022,.162,.169,.145,hair,10);
   round(0,y,.033,.146,.151,.149,skin,11);
   round(.001,y-.011,.182,.023,.023,.022,0xf5a064,6);
   for(const k of [-1,1]){
    round(k*.055,y+.011,.172,.013,.019,.012,iron);
    round(k*.092,y-.031,.151,.026,.018,.012,0xf17054);
    for(let q=0;q<4;q++)round(k*(.135+.018*sin(q)),y-.045-q*.044,.045+q*.018,.045,.045,.047,hair);
    round(k*.137,y-.169,.106,.049,.023,.045,scarlet);
    beam(0,y-.059,.17,k*.03,y-.053,.165,.006,0x933731)
   }
   round(0,y+.105,-.006,.188,.139,.174,knit,12);
   round(0,y+.075,0,.191,.043,.188,0xfffcf4,12);
   round(-.041,y+.249,-.037,.069,.068,.07,knit);
   at(0,0);
   round(0,shoulder+.069,.024,.193,.067,.175,scarlet,11);
   beam(-.09,shoulder+.074,.163,-.143,.79,.194,.061,scarlet,.05);
   // A strip follows a travelling wave and stays anchored at the collar.
   const root=n;
   for(let q=0;q<=10;q++){
    const f=q*.1,x=.098+f*.711,alt=shoulder+.07+f*(-.097+.092*sin(phase*.63-f*5));
    const dep=-.093-.151*f+.061*sin(phase*.54-f*4)*f;
    tint.setHex(q===9?knit:scarlet);
    point(x,alt-.079,dep+.018,.96);point(x,alt+.073,dep,1.41);
    if(q){const a=root+2*q;join(a-2,a-1,a+1,a)}
   }
   // Nothing at the fair. One parcel by the cathedral, two at the river.
   if(s.i>0){
    at(-.61,-.165);boxGift(0,.143,0,.406,burgundy,knit);
    if(s.i===2)boxGift(.04,.376,0,.266,moss)
   }
   display.begin(s,1,1);
   const p=display.panel;
   p('glow',-.74,foot+.003,-.51,1.48,0,0x221526,.91,0,1.04);
   p('glow',-.42,foot+.006,-.272,.84,0,0x230f18,.91,0,.6);
   p('trail',-2.95,foot+.004,-.574,2.85,0,0xffffff,.84,0,.75);
   if(night){
    p('glow',pole-.72,tip-.72,.295,1.44,1.44,0xffb52b,.52+.075*sin(t*2.7));
    p('glow',-1.42,foot+.002,-.82,2.28,0,0xffbc51,.37,0,2.39)
   }
  }
 }
 function end(){
  mesh.visible=j>0;
  geo.setDrawRange(0,j);
  if(j)for(const a of [geo.attributes.position,geo.attributes.color,ix]){
   a.clearUpdateRanges();a.addUpdateRange(0,a===ix?j:3*n);a.needsUpdate=true
  }
  n=j=0
 }
 function dispose(){mesh.removeFromParent();geo.dispose();mat.dispose()}
 return {play,encounter,end,dispose}
}
