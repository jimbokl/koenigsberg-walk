import * as T from 'three';
import {X,Z,K,batch,material} from '../blocks.js';

// Longitudinal coordinate s follows the centreline on the map. All offsets
// and heights are in metres. Only the seven crossings with catalogued views
// replace the old fittings. The leaves are in the closed, traffic position.
const styles=[
 {key:'kraemer',edge:.57,rail:0,ink:0x344442,lamps:5},
 {key:'schmiede',edge:.64,rail:1,ink:0x343936,lamps:1},
 {key:'holz',edge:.65,rail:1,ink:0x30413f,lamps:5},
 {key:'honig',edge:.69,rail:2,ink:0x455052,lamps:0},
 {key:'gruen',edge:.57,rail:3,ink:0x29443d,lamps:3},
 {key:'koettel',edge:.59,rail:2,ink:0x384043,lamps:1},
 {key:'hohe',edge:.56,rail:2,ink:0x393e3d,lamps:0}
];
const {cos,sin,PI}=Math;

// The small castings repeat many hundreds of times. Use a single cut-out
// atlas for filigree between solid stanchions and for the two-sided crest.
function fretwork(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d');
 const stroke=(path,w=4,c='#273633')=>{
  g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(path))
 };
 const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()};
 const curl=(x,y,k,r)=>{
  g.beginPath();
  for(let i=0;i<42;i++){
   const a=i/4.6-.42,v=r*(1-i/48);
   g.lineTo(x+k*v*cos(a),y+v*sin(a))
  }
  g.lineWidth=3.6;g.strokeStyle='#303d39';g.stroke()
 };
 for(let i=0;i<4;i++){
  g.save();g.translate(0,i*140+6);
  for(let j=0;j<4;j++){
   g.save();g.translate(128+256*j,0);
   stroke('M-128 8H128 M-128 119H128 M0 6V121 M-127 8V119',5);
   for(const k of [-1,1]){
    g.save();g.scale(k,1);
    if(i===2){
     stroke('M32 9V119 M64 9V119 M96 9V119 M0 34H128',4)
    }else if(i===3){
     stroke('M0 113C39 112 56 41 128 41 M0 39H128 M32 9V38 M96 9V38 M79 60V117',4);
     curl(42,72,-1,22);curl(102,95,1,21);
     dot(3,24,7,'#967854')
    }else{
     stroke(i?'M0 111Q26 23 119 11 M8 10Q38 44 123 104 M65 9V116':'M0 8Q18 115 68 112Q123 110 127 8 M0 47Q60 -31 127 47 M64 9V115',4);
     curl(37,76,1,26);curl(94,76,-1,26);
     dot(65,49,6,'#a78d65');
     if(i===0)stroke('M26 9L63 47L99 9 M1 24Q7 74 42 110')
    }
    g.restore()
   }
   g.restore()
  }
  g.restore()
 }
 // Grüne Brücke, card gruen. The ship, rays, paired scrolls and year
 // follow the silhouette. No reconstructed text on the little sail.
 g.translate(512,988);
 const dark='#253934',gold='#e3d3ab';
 for(const k of [-1,1]){
  g.save();g.scale(k,1);
  stroke('M0 0H494 M0 -2Q35 -150 123 -146C274 -145 269 8 423 -42 M51 -4L267 -79 M43 -8L205 -113 M32 -21L131 -139 M0 -27L56 -165',8);
  stroke('M10 -110Q122 -239 276 -59',46,dark);
  stroke('M8 -136Q122 -266 297 -75 M17 -89Q124 -211 257 -47',4,gold);
  curl(322,-38,1,30);curl(371,-66,-1,23);curl(146,-55,1,38);
  for(let j=0;j<6;j++)stroke('M'+(60+j*35)+' '+(-158+j*9)+'l'+(5+j*7)+' -47',4);
  g.restore()
 }
 for(const [x,s,angle] of [[-126,'GRÜNE',-.22],[127,'BRÜCKE',.22],[0,'1907',0]]){
  g.save();g.translate(x,x?-141:-43);g.rotate(angle);g.font='bold 34px Georgia';g.textAlign='center';
  stroke('M-78 0H78',43,dark);g.fillStyle=gold;g.fillText(s,0,11);g.restore()
 }
 const ship=new Path2D('M-98 -228Q-46 -192 100 -229L62 -174H-52Z M-42 -345Q-27 -271 -62 -239L44 -254Q15 -293 38 -343Z M-6 -380L54 -363L-6 -354Z');
 g.fillStyle=dark;g.fill(ship);stroke('M-5 -378V-198 M-84 -253L-3 -191L99 -265',7);
 stroke('M-57 -217Q6 -199 66 -215',5,gold);
 dot(0,-379,9,gold);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}

export function crossings(scene,bridges,detail,ground){
 const metal=batch(),lace=batch(),obstacles=[],inRiver=[],lights=[],supports=[];
 const spans=bridges.map(([u,v,f,g,W],i)=>{
  const x=X(u),z=Z(v),dx=X(f)-x,dz=Z(g)-z,n=Math.hypot(dx,dz),th=Math.atan2(dz,dx),w=K*W,c=dx/n,d=dz/n;
  const local=(s,y,o)=>[x+s*c-o*d,y,z+s*d+o*c];
  return {x,z,n,th,w,c,d,local,style:styles[i]}
 });
 for(const {n,th,w,local,style} of spans){
  if(!style)continue;
  const {key,edge,rail,ink,lamps}=style,green=key==='gruen',smith=key==='schmiede',market=key==='kraemer',honey=key==='honig',timber=key==='holz',high=key==='hohe';
  const half=w*.5,road=half*edge,side=half-.23,ash=0xc9bea5,base=0x817567;
  // Keep the all-box geometry intact for snowSurface's deck & light pass.
  const box=(s,h,o,l,y,r,col=ink)=>detail.box(...local(s,h,o),l,y,r,col,th);
  function lathe(s,o,y,h,r,a,color,segments=8){
   const v=(j,H,R)=>local(s+R*cos(j*2*PI/segments),H,o+R*sin(j*2*PI/segments));
   for(let j=0;j<segments;j++){
    metal.face([v(j,y,r),v(j,y+h,a),v(j+1,y+h,a),v(j+1,y,r)],color,null,[.67,1,1,.67]);
    if(a>.04)metal.face([v(j+1,y+h,a),v(j,y+h,a),local(s,y+h,o)],color)
   }
  }
  function lantern(s,o,y,size){
   let h=y;
   lights.push([local(s,y+.5*size,o),size]);
   for(const [dy,r,a,color] of [[.17,.13,.26,ink],[.68,.22,.35,0xffdb9c],[.09,.39,.39,ink],[.3,.39,.075,ink],[.16,.065,.016,0xb7a675]]){
    lathe(s,o,h,dy*size,r*size,a*size,color,6);h+=size*dy
   }
  }
  function post(s,o){
   if(!lamps)return;
   const tall=green?1.26:1;
   box(s,.1,o,.86,.81,.86,base);box(s,.91,o,.97,.14,.97,ash);
   lathe(s,o,1.05,2.4*tall,green?.52:.22,green?.32:.105,green?0xe8dfce:ink);
   const y=1.05+2.4*tall;
   lathe(s,o,y,.15,.23,.35,ink);
   if(lamps>1){
    for(let k of [-1,1]){
     box(s,y+.29,o+k*.34,.075,.09,.75);
     lantern(s,o+k*.65,y+.32,.82);
     if(lamps===5)lantern(s+k*.62,o,y+.32,.82)
    }
    if(lamps===5)box(s,y+.29,o,1.38,.09,.075);
    lathe(s,o,y+.15,.67,.15,.105,ink)
   }
   lantern(s,o,y+(lamps===1?.15:.82),1)
  }
  // The paved surfaces supply the top faces. Close these girders underneath.
  detail.box(...local(n/2,-.51,0),n+2,.509,w,base,th,false);
  // Individual footways, kerbs, side gutters and the centre joint of the leaves.
  const top=(l,r,h,col,scale)=>{
   const coords=[[-1,l],[-1,r],[n+1,r],[n+1,l]];
   ground.face(coords.map(([s,o])=>local(s,h,o)),col,coords.map(([s,o])=>[o/scale,s/scale]))
  };
  top(-road,road,.002,0xc3bfb6,2.56);
  box(n/2,.006,0,.068,.001,road*2,ink);
  const piers=timber?[n*.32,n*.68]:high?[n*.29,n*.71]:green?[n*.30,n*.70]:key==='koettel'?[n*.31,n*.69]:honey?[n*.28,n*.72]:[1.1,n-1.1];
  for(const s of piers){
   const r=timber?2.16:green?1.78:1.04;
   box(s,-4,0,r*1.72,3.54,w-.7,base);
   for(const k of [-1,1]){
    const o=k*(half-.6);
    lathe(s,o,-4,3.32,r,r*.79,green||timber?0xd4cbb9:0x9b8c76,14);
    lathe(s,o,-.68,.27,r*.93,r*.93,ash,14);
    lathe(s,o,-.41,.4,r*.93,r*.84,base,14)
   }
   inRiver.push({p:local(s,0,0),th,r,half})
  }
  for(const k of [-1,1]){
   const o=k*side;
   detail.box(...local(n/2,-.66,k*(road+half)*.5),n+1,.78,half-road,base,th,false);
   top(k*road,k*half,.126,0xe3dbce,2.15);
   box(n/2,.002,k*(road-.16),n+.8,.004,.32,0x776b59);
   const count=Math.ceil(n/1.1);
   for(let j=0;j<count;j++)box((j+.5)*n/count,0,k*road,n/count-.013,.147,.225,j%3?ash:0xb4aa96);
   box(n/2,-.65,o,n+.6,.86,.38);
   // Shallow bowed lower chord on the main opening.
   const [l,r]=piers;
   for(let j=0;j<24;j++){
    const a=j/24,b=(j+1)/24,h=t=>-.68-(honey?.18:1.05)*(2*t-1)**2;
    const at=(t,y)=>local(l+(r-l)*t,y,o+k*.13);
    metal.face([at(a,-.42),at(b,-.42),at(b,h(b)),at(a,h(a))],ink,null,[1,1,.48,.48])
   }
   for(const y of [.23,1.24])box(n/2,y,o,n,.075,.096);
   const bays=Math.round(n/(honey?5:6.2));
   for(let j=0;j<=bays;j++){
    const s=j*n/bays,t=(j+1)*n/bays;
    box(s,.13,o,.108,1.26,.11);
    box(s,1.32,o,.15,.09,.15);
    if(j===bays)break;
    const Y=1-(rail*140+6)/1024;
    lace.face([local(s,.23,o),local(t,.23,o),local(t,1.29,o),local(s,1.29,o)],0xffffff,[[0,Y-.125],[1,Y-.125],[1,Y],[0,Y]])
   }
   if(high){
    // A241. Low bowstring side trusses with a clear central opening.
    const v=(s,h)=>local(s,h,k*road);
    for(let end of [0,1])for(let j=0;j<12;j++){
     const x=t=>end?n-t*l:t*l,h=t=>.28+3.26*sin(t*PI);
     const t=j/12,u=(j+1)/12,a=x(t),b=x(u);
     metal.face([v(a,h(t)),v(b,h(u)),v(b,h(u)+.24),v(a,h(t)+.24)],ink);
     box(a,.14,k*road,.16,h(t),.17);
     metal.face([v(a,.19),v(b,h(u)),v(b,h(u)+.19),v(a,.38)],ink)
    }
   }
   for(const s of green?[1,...piers,n-1]:honey||timber?piers:[1,n-1]){
    if(honey){box(s,0,o,.54,1.55,.54,ash);box(s,1.52,o,.67,.09,.67);continue}
    post(s,o);
    if(Math.abs(s-n*.5)<n*.4)obstacles.push(local(s,0,o))
   }
  }
  // Contact suspension above the 5.46 m wire. The uprights stand at
  // the kerb, leaving both running rails and the collection bow clear.
  for(const s of timber?[n*.18,n*.82]:green?[piers[0]-1,piers[1]+1]:market?[n*.39,n*.61]:smith?[2,n-2]:piers){
   // A275 shows a pendant in the middle of the smiths' portal.
   // Preserve the silhouette while leaving its base above the wire.
   const H=smith?6.62:green?6.28:5.86;
   const [x,,z]=local(s,0,0);
   supports.push({x,z,c:cos(th),d:sin(th),H,road});
   box(s,H,0,.115,.114,road*2+.72);
   for(const k of [-1,1]){
    const o=k*(road+.13);
    obstacles.push(local(s,0,o));
    lathe(s,o,.08,.54,.24,.155,ink);
    lathe(s,o,.62,H-.55,.129,.072,ink);
    lathe(s,o,H,green?.74:smith||timber?1.63:.27,.092,.032,ink);
    for(const y of [.76,H-.12,H+.1])lathe(s,o,y,.103,.155,.16,0x776a4b);
    const v=(a,h)=>local(s,h,o-k*a);
    metal.face([v(0,H-1.24),v(1.34,H),v(1.15,H),v(0,H-1.04)],ink);
    if(smith){
     for(let j=0;j<12;j++){
      const pt=(i,h)=>v(road*i/12,H+.18+1.24*(1-i/12)**2+h);
      metal.face([pt(j,0),pt(j+1,0),pt(j+1,.04),pt(j,.04)],ink)
     }
    }
   }
   if(green){
    for(let k of [-1,1]){
     const v=(o,y)=>local(s+k*.05,H+y,-k*o*road);
     const pts=[v(-1,0),v(1,0),v(1,5.25),v(-1,5.25)];
     // The front normal points along the direction from which one arrives.
     lace.face(pts,0xffffff,[[0,36/1024],[1,36/1024],[1,454/1024],[0,454/1024]])
    }
   }
   if(timber){
    const arch=(j,h)=>local(s,H+h+1.65*sin(j*PI/18),-1.42+2.84*j/18);
    for(let j=0;j<18;j++)metal.face([arch(j,0),arch(j+1,0),arch(j+1,.18),arch(j,.18)],ink);
    lathe(s,0,H+.05,.82,.39,.61,0x806747);
    lathe(s,0,H+.87,.45,.61,.09,ink);
    lathe(s,0,H+1.7,.64,.19,.04,ink)
   }
   if(smith)lantern(s,0,H-.79,.56)
  }
  if(smith){
   for(const k of [-1,1]){
    const o=k*(side-.76),s=n-1.52;
    obstacles.push(local(s,0,o));
    box(s,.13,o,1.52,.98,1.44,0x594532);
    box(s,1.11,o,1.45,.84,1.38,0x253736);
    for(let a of [-.69,0,.69])for(let b of [-.7,.7])box(s+a,1.06,o+b,.065,.93,.065,0x947756);
    box(s,1.95,o,1.86,.13,1.82,0x4c4237);
    for(let k=0;k<4;k++){
     const v=i=>local(s+.94*Math.SQRT2*cos((i+.5)*PI/2),2.08,o+.94*Math.SQRT2*sin((i+.5)*PI/2));
     metal.face([v(k),v(k+1),local(s,2.95,o)],0x4d5250)
    }
    lathe(s,o,2.92,.31,.077,.015,ink)
   }
  }
 }
 const smithSpan=spans.find(b=>b.style?.key==='schmiede');
 if(smithSpan)bridgeHouse(smithSpan,detail,metal);
 const highSpan=spans.find(b=>b.style?.key==='hohe');
 if(highSpan)highHouse(highSpan,detail,metal);
 const iron=metal.done(scene,material());
 const cut=lace.done(scene,material({map:fretwork(),alphaTest:.38,alphaToCoverage:true,side:T.DoubleSide}),false);
 if(iron)iron.name='Прегель · фонари и опоры';
 if(cut)cut.name='Прегель · чугунное кружево';
 return {
  spans,lights,supports,obstacles,
  at(x,z,pad=0){
   return spans.some(b=>{if(!b.style)return false;
    const dx=x-b.x,dz=z-b.z,s=dx*b.c+dz*b.d;
    return s>=-pad&&s<=b.n+pad&&Math.abs(dz*b.c-dx*b.d)<=b.w*.5+pad
   })
  },
  blocked(x,z,pad,boat){
   if(highSpan){
    const {x:u,z:v,c,d}=highSpan,a=x-u,b=z-v;
    if(Math.abs(a*c+b*d-2.2)<3.75+pad&&Math.abs(b*c-a*d+12.6)<4.03+pad)return true
   }
   if(smithSpan){
    const {x:u,z:v,c,d}=smithSpan,a=x-u,b=z-v;
    if(Math.abs(a*c+b*d+3.1)<3.65+pad&&Math.abs(b*c-a*d+11.5)<4.25+pad)return true
   }
   if(!boat)return obstacles.some(([u,,v])=>(u-x)**2+(v-z)**2<(.34+pad)**2);
   return inRiver.some(({p,th,r,half})=>{
    const a=x-p[0],b=z-p[2];
    return Math.abs(a*cos(th)+b*sin(th))<r+pad&&Math.abs(b*cos(th)-a*sin(th))<half+r+pad
   })
  }
 }
}

// In schmiede-2 and schmiede-3 the machinery house rises directly beside
// the Altstadt landing. Gable and pale blind bays are from the photographs.
// The tiny footprint cannot be measured to survey precision on the plan.
function bridgeHouse({local,th},detail,metal){
 const rust=0x9b5039,stone=0x856858,red=0x814031,clay=0x6d433c,pale=0xe6d6b4,voids=0x263336;
 const p=(u,y,v)=>local(-3.1+v,y,-11.5+u);
 const box=(u,y,v,w,h,d,c)=>detail.box(...p(u,y,v),d,h,w,c,th);
 const face=(pts,c)=>metal.face(pts.map(coords=>p(...coords)),c);
 const peak=(u,y,v,w,h,d,c)=>{
  const at=(a,b)=>[u+a*w/2,y,v+b*d/2];
  for(let k of [-1,1]){
   face([at(k,1),at(k,-1),[u,y+h,v]],c);
   face([at(1,k),at(-1,k),[u,y+h,v]],c)
  }
 };
 box(0,-4,0,8.5,4.55,7.2,stone);
 box(0,.55,0,7.4,8.96,6.3,rust);
 for(const [h,w,d,y,c] of [[.25,8.6,7.4,.18,pale],[.6,7.88,6.78,.74,stone],[1.35,7.88,6.78,.18,red],[4.66,7.6,6.56,.23,red],[9.1,7.6,6.56,.32,red],[9.42,7.85,6.64,.18,stone]])box(0,h,0,w,y,d,c);
 function arch(u,y,w,h,depth,c,side=false){
  const pt=(a,b)=>side?[depth,b,a+u]:[a+u,b,depth];
  const r=w/2;
  for(let j=0;j<10;j++){
   const a=j*PI/10,b=(j+1)*PI/10;
   face([pt(r*cos(a),y),pt(r*cos(b),y),pt(r*cos(b),y+h-r+r*sin(b)),pt(r*cos(a),y+h-r+r*sin(a))],c)
  }
 }
 for(const k of [-1,1]){
  const u=k*1.38;
  arch(u,1.52,2.25,7.26,3.16,red);
  arch(u,1.63,1.99,6.99,3.18,pale);
  for(const y of [1.58,4.97]){
   arch(u,y,1.49,2.38,3.21,red);arch(u,y+.08,1.15,2.15,3.24,voids);
   box(u,y+.24,3.26,.072,1.96,.07,stone);box(u,y+1.6,3.26,1.12,.08,.08,stone)
  }
  for(const j of [-1,0,1])arch(j*1.54,1.62,1.55,7.05,k*3.71,pale,true);
  box(k*3.58,.64,-2.61,1.19,9.81,1.26,rust);
  box(k*3.58,10.36,-2.61,1.42,.27,1.5,red);
  peak(k*3.58,10.63,-2.61,1.52,3.69,1.58,clay);
  box(k*3.58,14.31,-2.61,.12,.43,.12,voids);
  box(k*3.27,.53,3.22,.7,9.92,.8,rust);
  peak(k*3.27,10.45,3.22,.84,1.85,.94,red);
  face([[0,15.18,3.26],[0,15.18,-3.35],[k*3.96,9.6,-3.35],[k*3.96,9.6,3.26]],clay);
  for(let j=0;j<6;j++){
   const h=14.97-j*.95;
   box(k*(j+.5)*.57,9.58,3.24,.58,h-9.58,.38,rust);
   box(k*(j+.5)*.57,h,3.24,.61,.16,.51,red)
  }
 }
 face([[-3.72,9.57,-3.15],[3.72,9.57,-3.15],[0,15.15,-3.15]],rust);
 arch(0,9.61,3.17,3.57,3.445,red);arch(0,9.72,2.69,3.18,3.46,pale);
 for(const k of [-1,0,1])arch(k*.72,9.72,.47,1.69,3.48,voids);
 box(0,1.39,3.21,.39,8.24,.34,rust);
 for(let j=0;j<18;j++){
  const at=i=>[.46*cos(i*PI/9),12.04+.46*sin(i*PI/9),3.49];
  face([[0,12.04,3.49],at(j),at(j+1)],voids)
 }
 box(0,14.11,3.36,.41,1.74,.61,red);
 box(0,15.85,3.36,.08,1.27,.08,voids)
}

// A241, the old Hohe Brücke. Two bays in the low wing, a stepped
// gable on the street and a slender turret at the corner by the deck.
function highHouse({th,local},detail,metal){
 const p=(u,y,v)=>local(2.2-v,y,-12.6+u),red=0x9c5037,brick=0x7f402e,slate=0x505054;
 const box=(u,y,v,w,h,d,c)=>detail.box(...p(u,y,v),d,h,w,c,th);
 const face=(pts,c)=>metal.face(pts.map(coords=>p(...coords)),c);
 box(0,-4,0,8.15,4.52,7.52,0x927969);box(0,.52,0,7.6,5.75,7.05,red);
 box(0,.47,0,8.2,.23,7.62,0xb8a084);
 box(0,6.21,0,7.93,.25,7.42,brick);
 for(const k of [-1,1]){
  const e=k*3.86;
  face([[-3.97,6.46,e],[3.97,6.46,e],[3.97,9.3,0],[-3.97,9.3,0]],slate);
  face([[e,6.41,-3.56],[e,6.41,3.56],[e,9.34,0]],brick);
  for(let i=0;i<3;i++){
   const h=10.63-i*1.3;
   box(1.6+k*(.35+i*.69),6.2,3.43,.702,h-6.2,.58,red);
   box(1.6+k*(.35+i*.69),h,3.43,.78,.17,.71,brick)
  }
 }
 box(1.6,0,3.43,4.13,6.21,.56,red);
 function lancet(x,y,h,w,z,k=0){
  const at=(a,b)=>k?[z,b,a]:[a,b,z];
  const a=at(x-w/2,y),b=at(x+w/2,y),c=at(x+w/2,y+h-.68),d=at(x-w/2,y+h-.68);
  face([a,b,c,at(x,y+h),d],0x303636);
  const sill=(l,H,L,t,c)=>{
   if(k)box(z+.052,H,l,.116,t,L,c);
   else box(l,H,z+.052,L,t,.116,c)
  };
  sill(x,y-.084,w+.28,.17,0xc49970);
  sill(x,y+.08,.055,h-.48,0xb9a687);sill(x,y+h-1.11,w,.067,0xb9a687);
  for(let sign of [-1,1]){
   sill(x+sign*(w*.5+.08),y,.128,h-.68,brick);
   for(let i=0;i<5;i++){
    const u=x+sign*(w*.55*(1-i/5));
    sill(u,y+h-.68+i*.137,.19,.175,0xb16b4a)
   }
  }
 }
 for(let x of [-2.95,-1.47])lancet(x,1.37,3.18,1.06,3.55);
 for(let v of [-1.73,1.93])lancet(v,1.35,3.26,1.05,3.82,1);
 box(3.83,1.29,.1,.079,2.84,1.97,brick);
 box(3.88,1.44,.1,.036,2.52,1.8,0xc9a47d);
 box(3.88,1.21,.1,.3,.16,2.14,brick);
 lancet(1.6,1.36,4.14,1.37,3.73);lancet(1.6,6.72,1.86,.94,3.73);
 box(1.6,6.71,3.76,.12,1.66,.08,0xdbbc8f);
 for(let n=0;n<11;n++){
  const y=.86+n*.48;
  box(0,y,3.54,7.58,.028,.045,brick);
  box(1.6,y,3.72,4.12,.028,.045,brick);
  box(3.81,y,0,.043,.028,7.01,brick)
 }
 for(let u of [-3.61,-.37,3.47])box(u,.64,3.68,.34,5.75,.39,brick);
 for(let i=0;i<10;i++)box(-3.48+i*.34,5.75,3.6,.16,.51,.22,brick);
 for(let i=0;i<10;i++){
  const at=(j,y,r)=>[3.18+r*cos(j*PI/5),y,-2.61+r*sin(j*PI/5)];
  for(let [a,h,b,r,c] of [[.62,8.92,.88,.88,red],[8.92,9.29,1.08,1.08,brick],[9.29,12.41,1.09,.025,slate]]){
   face([at(i,a,b),at(i+1,a,b),at(i+1,h,r),at(i,h,r)],c)
  }
 }
 box(3.18,12.4,-2.61,.083,.9,.09,brick)
}
