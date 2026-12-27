import * as T from 'three';
import {memorial} from './kant.js?impact2';
import {generate} from './textures.js';
import {X,Z} from '../blocks.js';
// Least-squares registration against five bridge landings and the Dom portal.
const project=(x,z)=>[.46446*x-.08971*z+750.875,.06444*x+.46243*z+745.713];
export const footprints=[],vessels=[],mounts={},housePlans=[],frontages=[];
// Compute the wall normal after registration: the old plan is slightly skewed.
function picture(id,a,b,x,y,depth,width=2.2){
 const u=unit(a,b),pt=move(move(a,u,x),perp(u),-depth);
 const [v,w]=project(...pt),[dx,dz]=unit(project(...a),project(...b));
 mounts[id]=[X(v),y,Z(w),dz,-dx,width]
}
const ring=P=>[P.flatMap(([x,z])=>project(x,z))];
footprints.push(ring([[449,268],[511,274],[511,281],[559,285],[559,307],[511,302],[511,309],[446,303]]));
const batches={},ink='#463832',iron='#344346',green='#4f7368',brass='#e9af51',limestone='#e3cda9',oak='#865937',red='#a94d30',slate='#596062';
let seed=1938;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)],range=(a,b)=>a+rnd()*(b-a);
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),mid=(a,b)=>lerp(a,b,.5),dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),off=(p,x,z)=>[p[0]+x,p[1]+z],unit=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)],move=(p,d,s)=>off(p,d[0]*s,d[1]*s),perp=([x,z])=>[-z,x],up=([x,z],h)=>[x,z,h];
const col=new T.Color(),cols=new Map();
function shade(c){if(!cols.has(c))cols.set(c,col.set(c).toArray());return cols.get(c)}
let group='Остров',count=0,omit=false;
function face(points,c,m='',uv=null,ao=null){
 if(omit)return;
 const k=group+'@'+m,B=batches[k]??={pos:[],tex:[],color:[],idx:[]},b=B.pos.length/3,clr=shade(c);
 for(let i=0;i<points.length;i++){
 const [x,z,y]=points[i],v=ao?ao[i]:1;
 const [u,w]=project(x,z);
 B.pos.push(X(u),group==='Суда'?y-.15:y*1.03,Z(w));B.color.push(clr[0]*v,clr[1]*v,clr[2]*v);
 if(m)B.tex.push(m.startsWith('fac')?-uv[i][0]:uv[i][0],uv[i][1]);
 if(i>=2)B.idx.push(b,b+i-1,b+i)
 }
}
function wall(a,b,l,h,c,m='',u=1,v=1,ao=.7,start=0){
 face([up(a,l),up(b,l),up(b,h),up(a,h)],c,m,[[start,0],[start+u,0],[start+u,v],[start,v]],[ao,ao,1,1])
}
function top(p,h,c,m='',scale=8){
 face(p.map(a=>up(a,h)),c,m,p.map(([x,z])=>[x/scale,z/scale]))
}
function paving(p,h,c,m='paving',scale=8){
 const points=p.map(([x,y])=>new T.Vector2(x,y));
 for(let ids of T.ShapeUtils.triangulateShape(points,[]))top(ids.map(i=>p[i]),h,c,m,scale)
}
function sides(p,l,h,c,m='',scale=6,ao=.65){
 p.forEach((a,i)=>{const b=p[(i+1)%p.length];wall(a,b,l,h,c,m,dist(a,b)/scale,(h-l)/scale,ao)})
}
function prism(p,l,h,c,m='',scale=6){sides(p,l,h,c,m,scale);top(p,h,c,m,scale)}
function rect(a,b,w){const n=perp(unit(a,b));return [move(a,n,-w/2),move(b,n,-w/2),move(b,n,w/2),move(a,n,w/2)]}
function beam(a,b,w,l,h,c,m='',scale){if(dist(a,b)>.0001)prism(rect(a,b,w),l,h,c,m,scale)}
function box(p,w,d,l,h,c,m='',scale){beam(off(p,-w/2,0),off(p,w/2,0),d,l,h,c,m,scale)}
function strip(ps,w,l,h,c,m='',scale=8){
 for(let i=1;i<ps.length;i++)beam(ps[i-1],ps[i],w,l,h,c,m,scale)
}
function circle(p,r,n=10,rot=0){return Array.from({length:n},(_,i)=>off(p,r*Math.cos(rot+Math.PI*2*i/n),r*Math.sin(rot+Math.PI*2*i/n)))}
function lathe(p,profile,c,n=10,rot=0){
 let last;for(let [h,r,color] of profile){
 const row=circle(p,r,n,rot).map(a=>up(a,h));
 if(last)for(let i=0;i<n;i++){let j=(i+1)%n;face([last[i],last[j],row[j],row[i]],color||c,'',null,[.78,.78,1,1])}
 last=row
 }
 face(last,c)
}
function pole(p,r,l,h,c,n=7){lathe(p,[[l,r],[h,r]],c,n)}
function rod(a,b,w,c){
 const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
 let u=new T.Vector3(0,0,1);if(Math.abs(dir.z)>.99)u.set(1,0,0);
 u.cross(dir).normalize().multiplyScalar(w*.5);let v=u.clone().cross(dir);
 const ring=p=>[u,v,u.clone().negate(),v.clone().negate()].map(d=>[p[0]+d.x,p[1]+d.y,p[2]+d.z]);
 let x=ring(a),y=ring(b);for(let i=0;i<4;i++){let j=(i+1)%4;face([x[i],x[j],y[j],y[i]],c)}
}
function size(p,r){
 let ctr=mid(mid(p[0],p[2]),mid(p[1],p[3]));return p.map(a=>move(a,unit(ctr,a),r))
}
function roof(p,h,rise,c,hip=0,m='roof',dormers=0){
 let [a,b,d,e]=p, w=dist(a,b),depth=dist(a,e),len=Math.hypot(rise,depth/2),high=h+rise;
 let A=lerp(mid(a,e),mid(b,d),hip), B=lerp(mid(b,d),mid(a,e),hip);
 for(const [a0,b0,aa,bb] of [[a,b,A,B],[d,e,B,A]]){
 face([up(a0,h),up(b0,h),up(bb,high),up(aa,high)],c,m,[[0,0],[w/9,0],[w*(1-hip)/9,len/8],[w*hip/9,len/8]]);
 if(dormers){
 const dir=unit(a0,b0),n=unit(mid(a0,b0),mid(aa,bb));
 for(let i=0;i<dormers;i++){
 const pos=lerp(a0,b0,(i+1)/(dormers+1)),dp=move(pos,n,depth*.082);
 let l=h+.125*rise,t=l+Math.min(1.7,rise*.52),q=move(dp,dir,-.79),s=move(dp,dir,.79);
 const z=move(dp,n,Math.min(depth*.33,2.4));
 wall(q,s,l,t,limestone,'fac2',.25,1);
 for(let pt of [q,s]){face([up(pt,l),up(pt,t),up(z,t)],ink);face([up(pt,t),up(dp,t+.64),up(z,t+.32)],slate)}
 face([up(q,t),up(s,t),up(dp,t+.64)],limestone)
 }
 }
 }
 if(hip)for(let [u,v,w0] of [[a,e,A],[b,d,B]])face([up(u,h),up(v,h),up(w0,high)],c,m,[[0,0],[depth/9,0],[depth/18,len/8]]);
 if(dist(A,B)>.15)beam(A,B,.27,high-.09,high+.11,c)
}
const paints=['#e3bf91','#e5cfa5','#f8e6c6','#d39873','#e0b07d','#d5c0a3','#e0d7b8','#dcd2ba','#d1aa87','#f3e0bf','#dca073','#be805d','#cec8b6','#efe2cc','#f6d69d','#c3c4a8','#d1aa89','#f0dab7'];
const tiles=['#ad4929','#c05d38','#a0482d','#9f4f37','#bb4d2e','#ae5539','#c16440','#ae5835','#974429','#874235','#bc5031','#d4774c','#815044','#994936','#934635','#6b5650','#69544c','#514c49','#605c58'];
function gable(a,b,h,r,c,fancy,front){
 const w=dist(a,b),u=unit(a,b),n=perp(u),t=h+r,pt=(x,y=0)=>move(lerp(a,b,x),n,y);
 face([up(a,h-.02),up(b,h-.02),up(mid(a,b),t)],c)
 if(fancy){
 for(let k=0;k<5;k++){
 const s=.097*k,hi=h+r*(k+1)/5+.35;
 beam(pt(s),pt(1-s),.42,h+r*k/5-.15,hi,c);
 beam(pt(s-.021),pt(1.021-s),.6,hi-.07,hi+.09,limestone);
 }
 }
 if(r>2.8){
 let num=Math.max(1,Math.floor(w/4.2)),l=h+.45,dy=fancy?.24:.04;
 for(let j=0;j<num;j++){let off=(j-(num-1)/2)*.49/num+.5;wall(pt(off-.63/w,-dy),pt(off+.63/w,-dy),l,l+1.9,limestone,'fac0',.25,1)}
 if(r>5)wall(pt(.5-.61/w,-dy),pt(.5+.61/w,-dy),h+2.7,h+4.25,limestone,'fac2',.25,1);
 }
 for(let e of [a,b])if(!fancy)rod(up(e,h),up(mid(a,b),t),.28,front?limestone:c)
}
// Island-local waypoints sampled from the two existing rails. These only select
// embellishments and never participate in parcel generation or navigation.
const promenades=[
 [[221,27],[192,152],[161,232],[132,335],[118,370]],
 [[414,125],[379,149],[363,187],[372,203],[412,220],[434,281],[435,303],[465,328],[527,353],[567,365]]
];
function roadside(p,normal){
 for(const path of promenades)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],x=b[0]-a[0],z=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z)));
  const u=a[0]+t*x-p[0],v=a[1]+t*z-p[1];
  if(u*u+v*v<24*24&&u*normal[0]+v*normal[1]<-3.5)return true
 }
 return false
}
// Project the exposed face and horizontal lip, leaving the hidden back open.
function ledge(a,b,n,depth,y,height,c){
 const l=move(a,n,-depth),r=move(b,n,-depth);
 wall(l,r,y-height,y,c,'',1,1,.65);
 face([up(a,y),up(b,y),up(r,y),up(l,y)],c)
}
function frontage(a,b,n,h1,h,floors,sf,market,normal,cap){
 const u=unit(a,b),len=dist(a,b),bay=len/n;
 for(let j=0;j<n;j++){
  const center=lerp(a,b,(j+.5)/n),w=bay*(market?.45:.34);
  for(let f=0;f<floors-1;f++){
   const y=h1+(f+.205)*(h-h1)/(floors-1);
   const v=bay*.328;
   ledge(move(center,u,-v),move(center,u,v),normal,.24,y,.10,limestone)
  }
  if(j!==1)ledge(move(center,u,-w),move(center,u,w),normal,.21,1.1+(h1-1.1)*(market?.089:.207),.14,cap)
 }
 for(const p of [move(a,u,.19),move(b,u,-.19)]){
  const q=move(p,normal,-.085);
  wall(move(q,u,-.13),move(q,u,.13),.24,h-.64,cap,'',1,1,.57)
 }
 if(count%3===0&&len>6.25){
  const y=h1+.19*(h-h1)/(floors-1),c=mid(a,b);
  const a0=move(c,u,-1.69),b0=move(c,u,1.69),l=move(a0,normal,-.89),r=move(b0,normal,-.89);
  prism([a0,b0,r,l],y-.15,y,'#b19e86');
  for(const [a,b] of [[a0,l],[l,r],[r,b0]]){
   wall(a,b,y,y+.94,'#ffffff','portals',.246,.246,1,.752)
  }
  for(const q of [l,r])rod(up(move(q,normal,.86),y-.7),up(q,y-.11),.095,iron)
 }
 if(market){
  const plank=move(lerp(a,b,.19),normal,-.11);
  const hanger=move(plank,normal,-1.52);
  beam(plank,hanger,.085,h1-.29,h1-.19,iron);
  const l=move(plank,normal,-.28),r=move(hanger,normal,.11);
  for(const p of [l,r])rod(up(p,h1-.2),up(p,h1-.50),.044,brass);
  // One two-sided enamel sign, an icon without reversed lettering.
  wall(l,r,h1-1.33,h1-.47,'#ffffff','portals',.246,.247,1,(sf-5)/4+.002)
 }
}
// The southern end of Langgasse. E037 shows the five-bay central pavilion,
// two splayed returns, the high basement and the cornice opposite the bank.
function classicalBank([a,b,c,d]){
 const inset=(p,q,k)=>move(p,unit(p,q),k);
 const arc=(a,b,c)=>[inset(b,a,7),lerp(inset(b,a,4.4),inset(b,c,4.4),.5),inset(b,c,7)];
 const p=[a,b,...arc(b,c,d),...arc(c,d,a)];
 footprints[footprints.length-1]=ring(p);
 const ash='#d6c5a9',chalk='#fff3d8',stone='#efe5cf',course='#b7a688';
 for(let i=0;i<p.length;i++){
  const A=p[i],B=p[(i+1)%p.length],L=dist(A,B),U=unit(A,B),N=perp(U),main=i===4,side=i===1;
  const at=(x,d=.04)=>move(move(A,U,x),N,-d);
  const bayCount=main?5:i===0?10:side?5:i===7?4:1;
  const margin=main?2.45:.03,bay=(L-2*margin)/bayCount;
  wall(A,B,0,20.45,stone);
  wall(at(0),at(L),.07,3.54,ash,'quay',L/9,.4);
  for(const [h,w,r,col] of [[.63,.19,.44,course],[3.56,.31,.32,chalk],[3.75,.2,.17,ash],[8.06,.38,.28,chalk],[8.25,.25,.16,ash],[16.18,.27,.15,ash],[16.65,.53,.28,chalk],[16.95,.36,.25,course],[20.41,.4,.35,chalk]])
   beam(at(0,0),at(L,0),w*2,h-r,h,col);
  if(main||side)for(let x=.35;x<L;x+=.71)beam(at(x-.12,.31),at(x+.12,.31),.21,16.05,16.4,stone);
  if(main)picture('bank',A,B,margin+bay*.5,1.94,.11,2.52);
  const left=at(margin,.055),right=at(L-margin,.055);
  for(const [lo,hi] of [[3.75,7.88],[8.25,12.41],[12.41,16.04],[16.95,20.09]])
   wall(left,right,lo,hi,stone,'fac1',bayCount/4,1,.88,i%4*.25);
  for(let j=0;j<bayCount;j++){
   const x=margin+bay*(j+.5);
   if(side&&j===1){
    const l=at(x-1.11,.12),r=at(x+1.11,.12);
    wall(l,r,.16,3.44,'#e1c3a3','portals',.25,.74,1,.5);
    for(const s of [-1,1])pole(at(x+s*1.22,.13),.18,.15,3.41,chalk,8);
   }else if(!main||j!==0){
    const w=bay*.216;
    wall(at(x-w,.09),at(x+w,.09),.98,2.4,'#423e38');
    for(let s=-3;s<=3;s++)pole(at(x+s*w/3.5,.1),.029,.99,2.4,'#817560',4);
    ledge(at(x-w-.09),at(x+w+.09),N,.18,2.54,.18,stone)
   }
   for(let h of [4.68,9.12,13.21,17.64])ledge(at(x-bay*.31),at(x+bay*.31),N,.25,h,.135,chalk);
   if(main){
    const w=bay*.345,tip=up(at(x,.36),12.65);
    const l=up(at(x-w,.36),11.93),r=up(at(x+w,.36),11.93);
    face([l,r,tip],ash);rod(l,tip,.24,chalk);rod(tip,r,.24,chalk);
    beam(at(x-w,.19),at(x+w,.19),.56,11.74,11.97,chalk);
    if(j){
     const u=x-bay/2;
     beam(at(u,-.04),at(u,.39),.72,8.28,15.95,chalk);
     for(const [h,w] of [[8.39,.53],[8.53,.47],[15.67,.49],[15.92,.59]])
      beam(at(u-w,.24),at(u+w,.24),.53,h-.16,h,chalk)
    }
   }
  }
  if(main){
   for(const x of [1.13,L-1.13])for(let i=0;i<16;i++)
    beam(at(x-1.12,-.02),at(x+1.12,-.02),.4,3.79+.76*i,4.50+.76*i,stone);
   beam(at(0,0),at(L,0),.55,20.42,21.82,stone);
   beam(at(0,0),at(L,0),.74,21.82,22.03,chalk);
   for(const x of [1.2,L*.3,L*.5,L*.7,L-1.2]){
    lathe(at(x,.23),[[20.42,.09],[20.99,.5],[21.5,.46],[21.74,.07]],ash,8);
    if(x===1.2||x===L-1.2){
     lathe(at(x),[[22,.36],[22.29,.21],[22.63,.4],[23,.11]],stone);
     pole(at(x),.052,23,26.8,iron)
    }
   }
  }
 }
 top(p,20.29,slate);
 const q=[lerp(a,b,.12),lerp(a,b,.88),p[4],p[5]];
 roof(q,20.36,7.05,'#56575a',.23,'roof');
 for(const [x,y,z] of [[a,p[6],p[5]],[b,p[2],p[4]]]){
  const m=mid(x,y);
  face([up(x,20.31),up(y,20.31),up(z,20.31),up(m,22.72)],slate)
 }
}
function oppositeBank(p){
 const c='#ead9bc',trim='#fff1d2';
 for(let i=0;i<4;i++){
  const a=p[i],b=p[(i+1)%4],U=unit(a,b),N=perp(U),L=dist(a,b),n=i%2?8:10,dx=L/n;
  const at=(x,d=0)=>move(move(a,U,x),N,-d);
  wall(a,b,-.06,.66,'#806750','quay',L/6,.14);
  if(i===3){
   wall(at(dx,.044),at(2*dx,.044),.67,3.98,'#714530');
   picture('langgasse',a,b,dx*1.5,2.26,.15,2.35)
  }
  wall(a,b,.66,5.08,'#fff6df',i===3?'fac6':'fac0',n/4);
  wall(a,b,5.08,17.76,c,'fac0',n/4,3);
  for(let h of [5.06,9.31,13.52,17.71,18.05])beam(a,b,h<17?.36:.74,h-.21,h,trim);
  if(i<2)continue;
  for(let x of [.22,L-.22,dx*2,L-dx*2])beam(at(x,-.02),at(x,.22),.41,.28,17.67,trim);
  for(let j=0;j<n;j++){
   const x=(j+.5)*dx;
   for(let h of [6.04,10.26,14.48])ledge(at(x-.87),at(x+.87),N,.18,h,.14,trim);
   for(let k=0;k<6;k++){
    const u=(k-3)/3,v=(k-2)/3;
    rod(up(at(x+u,.21),12.91+.26*(1-u*u)),up(at(x+v,.21),12.91+.26*(1-v*v)),.15,trim)
   }
  }
  const l=at(2*dx),r=at(L-2*dx),q=at(2*dx,1.19),v=at(L-2*dx,1.19);
  prism([l,r,v,q],9.11,9.39,trim);
  wall(q,v,9.39,10.27,'#fff','portals',(n-4)*.25,.245,1,.752);
  for(let j=2;j<n-1;j++)rod(up(at(dx*j),8.36),up(at(dx*j,1.04),9.11),.15,iron)
 }
 prism(p,18.05,18.55,c);roof(p,18.56,2.14,slate,.35,'roof');
 for(let i=0;i<=5;i++){
  const z=lerp(p[2],p[3],i/5);
  lathe(z,[[18.55,.28],[19,.24],[19.25,.38],[19.63,.05]],trim,8)
 }
}
// Street details from A168 and A201. Keep the slabs on the building side
// of the rails and stop the curb at the openings of the cross streets.
function footway(a,b,width,endWidth=width){
 const L=dist(a,b),u=unit(a,b),N=perp(u);
 const at=(x,d)=>move(move(a,u,x),N,-(d+Math.min(1,d/width)*(endWidth-width)*x/L));
 const strip=(lo,hi,d,e,h,col,m='',s=1,t=1,ao=.84)=>{
  face([up(at(lo,d),h),up(at(hi,d),h),up(at(hi,e),h),up(at(lo,e),h)],col,m,
   [[0,0],[s,0],[s,t],[0,t]],[ao,ao,1,1])
 };
 // The 26 by 32 sett map also gives long paving slabs when aligned to
 // the house line. The narrow rows at each edge keep their smaller scale.
 const j=width-.46;
 strip(0,L,0,.34,.237,'#b3a08d','paving',L/5.5,.065,.51);
 strip(0,L,.34,j,.237,'#eee4d6','paving',Math.round(L/1.26)/26,2/32);
 strip(0,L,j,width-.21,.237,'#baab99','paving',L/4.7,.062);
 strip(0,L,width-.21,width,.237,'#e1d5c1','paving',L/27,1/32);
 wall(at(0,width),at(L,width),0,.237,'#ad9e89','quay',L/6,.081);
 for(const x of [0,L])wall(at(x,0),at(x,width),0,.237,'#b3a18a','quay',width/6,.081);
 strip(0,L,width,width+.28,.008,'#978b7e','paving',L/5,.06,.47);
 for(let x=3.4;x<L-1;x+=17.3){
  strip(x-.3,x+.3,width,width+.27,.021,iron);
  for(let n=-3;n<=3;n++){
   const z=x+n*.073;
   strip(z-.019,z+.019,width+.018,width+.253,.028,'#171c1b')
  }
 }
}
function langgasseWalks(){
 // Leave the original narrow pavement near the Krämerbrücke. The
 // aligned slabs widen where the rails pull away from the houses.
 for(const [a,b,w,end] of [
  [[199.4,105],[191,135],1.36,1.9],[[190,138],[159,219],2.08],
  [[158,223],[131,319],1.98,1.52],[[129,322],[122.3,341.45],1.85],
  [[211,107],[218,86],1.99],[[202,144],[210,108],2.07],
  [[173,223],[198,151],2.23],[[144,320],[169,231],2.24],
  [[133,354],[139,327],1.61,2.12]
 ])footway(a,b,w,end)
}
// A168 & A201: projecting entablatures, pilasters, narrow shopfronts and globe lamps.
function langgasse(a,b,n,h1,h,floors,normal,cap){
 const u=unit(a,b),L=dist(a,b),w=L/n,step=(h-h1)/(floors-1),at=(x,d=0)=>move(move(a,u,x),normal,-d);
 const limestone=count%3===0?'#ead6ae':'#fff0d6';
 for(const x of [.3,L-.3]){
  beam(at(x),at(x,.22),.32,h1,h-.53,cap);
  for(const y of [h1+.35,h-.6])beam(at(x),at(x,.32),.58,y-.21,y,limestone)
 }
 for(let i=0;i<n;i++){
  const x=(i+.5)*w,z=h1+.85*step,d=w*.32;
  ledge(at(x-d),at(x+d),normal,.37,z,.15,limestone);
  if(count%3){
   for(const s of [-1,1]){
    rod(up(at(x+s*d,.22),z),up(at(x,.22),z+(count%2?.54:.27)),.16,limestone);
    beam(at(x+s*.87*d),at(x+s*.87*d,.15),.14,h1+.2*step,z,cap)
   }
  }
 }
 for(const [y,d] of [[h-.51,.32],[h-.19,.49],[h1+.29,.4]])ledge(a,b,normal,d,y,.17,limestone);
 if(count%2===0)for(let x=.58;x<L-.35;x+=.59)beam(at(x),at(x,.33),.16,h-.83,h-.5,cap);
 // Downpipes, the moulded supports visible below the balconies in A168,
 // and an occasional stone vase. All variations depend on the parcel.
 if(!omit){
  const pipe=at(.34,.32);
  pole(pipe,.074,.26,h-.29,'#53605a',6);
  for(let y=.46;y<h-.55;y+=step) pole(pipe,.098,y,y+.11,iron,6);
  rod(up(pipe,.36),up(at(.34,.57),.27),.15,iron);
  if(count%3===0&&L>6.25){
   const y=h1+step*.19;
   beam(at(L/2-1.77,.89),at(L/2+1.77,.89),.16,y-.2,y+.02,limestone);
   for(const s of [-1,1]){
    const x=L/2+1.47*s;
    for(let d of [0,.17,.34]){
     beam(at(x,d),at(x,d+.26),.23,y-.73+1.08*d,y-.15,cap)
    }
    if(count%2===0)lathe(at(x,.88),[[y+.9,.12],[y+1,.07],[y+1.19,.17],[y+1.23,.18],[y+1.27,.13]],limestone,7)
   }
  }
 }
 if(count%3!==0){
  const pos=(d,y)=>up(at(L-.48,d),y);
  rod(pos(0,4.6),pos(1.57,4.6),.079,iron);
  rod(pos(0,4.05),pos(1.16,4.6),.079,iron);
  rod(pos(1.45,4.6),pos(1.45,4.15),.058,iron);
  const lamp=at(L-.48,1.45);
  if(count%4===1){
   lathe(lamp,[[3.49,.045],[3.62,.22],[3.69,.2],[4.04,.26,'#ffe8be'],[4.08,.32],[4.25,.08]],iron,6);
   for(const r of circle(lamp,.24,6))rod(up(lerp(lamp,r,.83),3.64),up(lerp(lamp,r,1.09),4.09),.041,iron)
  }else lathe(lamp,[[3.48,.06],[3.62,.26],[3.83,.34],[4.04,.26],[4.11,.15],[4.21,.18,iron],[4.25,.06,iron]],'#ffe6b4',10);
  // Wrought scroll turning back towards the support.
  let prev=pos(.13,4.59);
  for(let i=0;i<11;i++){
   const t=i*.62,r=.21-i*.014,next=pos(.33+i*.04-r*Math.cos(t),4.78+r*Math.sin(t));
   rod(prev,next,.043,iron);prev=next
  }
 }
}

function house(P,o={}){
 footprints.push(ring(P));
 // Keep the four plan corners for the park transition even where the
 // collision polygon follows a chamfer or the plinth has more faces.
 housePlans.push(P.map(p=>{const [u,v]=project(...p);return [X(u),Z(v)]}));
 count++;
 let p=[...P],w=dist(p[0],p[1]),depth=dist(p[0],p[3]),floors=o.f||pick([3,3,3,4,4,4,4,5]),h=o.h||floors*range(3.64,4.14)+.65;
 const c=o.c||pick(paints),rc=o.rc||pick(tiles),style=o.style??pick([0,1,2,2,3,4]),shop=o.shop??(rnd()<.29),cap=pick([limestone,c,'#eee0ca']),base=1.1;
 let bigger=size(p,.35),tiny=size(p,.12)
 p.forEach((a,i)=>{
 // Consume the same seeded draws for a replacement facade as for the original parcel.
 omit=o.customFront===i||o.replace===true;
 let b=p[(i+1)%4],len=dist(a,b),n=Math.max(2,Math.round(len/(o.bay||3.38))),sf=pick([5,6,7]),s=pick([0,.25,.5,.75]);
 let h1=base+(h-base)/floors*1.12;
 wall(a,b,-.12,base,'#9b8064','quay',len/7,.18,.39);
 // Shopfronts and globe lamps opposite the Rathaus, as seen on C150.
 const breadSt=i===3&&a[0]>215&&a[0]<283&&a[1]>236&&a[1]<256&&b[0]+18<a[0];
 const normal=perp(unit(a,b)),near=breadSt||i%2===0&&roadside(mid(a,b),normal);
 const storefront=breadSt||i%2===0&&(shop||near&&count%4!==1);
 wall(a,b,base,h1,storefront?'#fff5df':c,'fac'+(storefront?sf:style),n/4,1,.63,s);
 wall(a,b,h1,h,c,'fac'+style,n/4,floors-1,.88,s);
 ledge(a,b,normal,.19,h1+.16,.30,cap);
 // Project both ends rather than scaling a doorway by an average map factor.
 // The animation and upper-floor joinery use precisely the same bays as wall().
 if(!omit&&group==='Остров'&&len>5){
  const [u,v]=project(...a),[r,t]=project(...b);
  const x=X(u),z=Z(v),dx=X(r)-x,dz=Z(t)-z,w=Math.hypot(dx,dz);
  frontages.push({x:x+dx/2,z:z+dz/2,nx:dz/w,nz:-dx/w,w,h:h*1.03,base:h1*1.03,
   island:true,n,floors:floors-1,style,seed:count*73+i*19,offset:s*4,
   balcony:near&&count%3===0&&len>6.25,near,scale:w/len})
 }
 if(near){
  frontage(a,b,n,h1,h,floors,sf,storefront,normal,cap);
  if(breadSt||mid(a,b)[0]<230)langgasse(a,b,n,h1,h,floors,normal,cap)
  if(breadSt){
   const A=move(lerp(a,b,.31),normal,-.2),B=move(A,normal,-1.66);
   beam(A,B,.086,4.36,4.47,iron);
   rod(up(A,3.8),up(B,4.39),.057,iron);
   lathe(B,[[3.41,.054],[3.57,.246],[3.76,.303],[3.94,.235],[4.02,.148],[4.11,.192,iron],[4.13,.061,iron],[4.43,.04,iron]],'#f7e6bd',9)
  }
 }
 if(i===0||i===2){
 const u=unit(a,b),normal=perp(u),d=move(lerp(a,b,Math.min(.5,1.5/n)),normal,-.065);
 const A=move(d,u,-.96),B=move(d,u,.96);
 // Select paint using the same single draw as the original solid-colour doors.
 const wood=pick(['#ecd5b7','#e7e2d5','#c6dcca','#daced2']),door=((count+i)%4)*.25;
 face([up(A,.06),up(B,.06),up(B,3.54),up(A,3.54)],wood,'portals',
  [[door+.249,.252],[door+.001,.252],[door+.001,.998],[door+.249,.998]]);
 if(near)ledge(A,B,normal,.4,.32,.16,'#9b8a78');
 beam(A,B,.37,3.53,3.79,limestone);
 for(let e of [A,B])beam(move(e,u,-.11),move(e,u,.11),.26,0,3.56,limestone)
 if(shop&&len>8&&rnd()<.55){
 let ac=pick([green,'#a3412b','#a67840']);for(let j=0;j<n*3;j++){
 let a1=lerp(a,b,j/(n*3)),b1=lerp(a,b,(j+1)/(n*3));
 let a2=move(a1,normal,-1.23),b2=move(b1,normal,-1.23),color=j%2?ac:'#f6deb3'
 face([up(a1,3.9),up(b1,3.9),up(b2,3.1),up(a2,3.1)],color);wall(a2,b2,2.86,3.1,color)
 }
 }
 }
 });
 omit=o.replace===true;
 prism(tiny,h-.58,h-.22,cap);prism(bigger,h-.22,h+.12,rc);
 let cross=o.cross??(depth>w*1.2&&rnd()<.74),hip=o.hip??(cross?(rnd()<.24?.24:0):pick([0,.18,.3])),flat=o.flat??(rnd()<.08);
 if(cross){p.push(p.shift());bigger.push(bigger.shift())}
 let a=dist(p[0],p[1]),b=dist(p[0],p[3]),rise=o.r||Math.min(range(.32,.54)*b,range(5,9));
 if(flat)prism(p,h+.12,h+.31,slate);
 else{
 roof(bigger,h+.12,rise,rc,hip,'roof',a>11&&rise>3.7&&rnd()<.71?Math.floor(a/6.5):0);
 if(!hip){let fancy=o.steps??(cross&&rnd()<.38);gable(p[3],p[0],h,rise,c,fancy,cross);gable(p[1],p[2],h,rise,c,fancy,cross)}
 }
 for(let i=0;i<Math.max(1,Math.round(a/13));i++){
 let t=range(.08,.27),pos=lerp(lerp(p[0],p[1],t),lerp(p[3],p[2],t),pick([.29,.75]));
 if(i%2)pos=lerp(mid(p[1],p[2]),p[0],.22);
 let high=h+(flat?0:rise*.75)+range(1.15,2.1);
 box(pos,1,1.16,h,high,pick([c,red,ink]));box(pos,1.23,1.35,high,high+.28,'#694633');
 }
 omit=false;
}
function block(p,settings={}){
 const [a,b,c,d]=p; // front left, front right, rear right, rear left
 let w=(dist(a,b)+dist(c,d))/2,n=settings.n||Math.max(1,Math.round(w/(settings.avg||11.4)));
 let T=Array.from({length:n+1},(_,i)=>i===0?0:i===n?1:(i+range(-.17,.17))/n);
 for(let i=0;i<n;i++){
 let u=T[i],v=T[i+1];let q=[lerp(a,b,u),lerp(a,b,v),lerp(d,c,v),lerp(d,c,u)];
 const parcel=size(q,-.08);
 if(settings.quay&&i===0){
  house(parcel,{...settings,replace:true});
  oppositeBank(parcel)
 }else house(parcel,settings)
 }
}
const coastline=[[71,339],[77,298],[87,251],[98,196],[112,151],[134,106],[149,86],[164,75],[179,70],[201,70],[221,76],[259,86],[287,94],[322,106],[349,124],[374,142],[391,154],[409,172],[440,193],[461,204],[505,219],[555,235],[595,245],[595,313],[596,359],[601,426],[562,424],[512,420],[446,409],[379,401],[310,391],[253,383],[223,377],[177,370],[133,363],[106,352]];
const blocks=[
 [[173,80],[205,85],[191,135],[146,116],{n:3,f:4}],
 [[144,118],[166,128],[139,212],[112,206],{n:7,turn:true}],
 [[167,129],[190,138],[159,219],[140,212],{n:7,turn:true}],
 [[110,211],[135,217],[113,287],[96,282],{n:6,turn:true}],
 [[136,217],[158,223],[131,319],[109,316],{n:8,turn:true}],
 [[95,283],[113,288],[108,315],[89,311],{n:3,turn:true}],
 [[88,313],[129,322],[120,348],[82,335],{bank:1}],
 [[218,86],[274,101],[266,121],[211,107],{n:4}],
 [[210,108],[264,122],[250,159],[202,144],{n:4}],
 [[281,104],[326,120],[316,143],[270,129],{n:3}],
 [[270,130],[315,144],[302,177],[255,161],{n:4}],
 [[329,123],[369,149],[358,170],[320,150],{n:3}],
 [[319,151],[357,171],[351,194],[308,179],{n:4}],
 [[198,151],[222,158],[200,232],[173,223],{n:6,turn:true}],
 [[223,158],[247,165],[225,239],[201,232],{n:6,turn:true}],
 [[253,168],[275,175],[252,247],[230,241],{n:6,turn:true}],
 [[276,175],[301,183],[281,255],[253,247],{n:6,turn:true}],
 [[307,185],[329,192],[308,263],[286,257],{n:6,turn:true}],
 [[330,192],[353,199],[335,271],[309,263],{n:6,turn:true}],
 [[360,202],[386,211],[367,282],[341,273],{n:5,turn:true}],
 [[169,231],[193,238],[168,324],[144,320],{n:8,turn:true}],
 [[194,238],[220,246],[197,329],[169,324],{n:8,turn:true}],
 [[139,327],[244,343],[239,366],[133,354],{n:4,f:3,cross:false,hip:.19,r:5,shop:false,quay:true}],
 [[280,264],[304,272],[281,344],[258,340],{n:7,turn:true}],
 [[305,272],[329,280],[309,349],[282,345],{n:6,turn:true}],
 [[336,282],[361,290],[343,355],[315,350],{n:6,turn:true}],
 [[368,295],[390,304],[376,361],[351,356],{n:5,turn:true}],
 [[391,304],[431,322],[411,367],[377,361],{n:3}],
 [[437,325],[465,335],[450,375],[417,369],{n:3}],
 [[466,336],[510,352],[502,384],[452,375],{n:5}],
 [[514,356],[563,365],[563,391],[508,384],{n:4}],
 [[571,375],[596,376],[599,418],[571,417],{n:3,turn:true}],
 [[571,316],[592,316],[594,365],[570,364],{n:3,turn:true}],
 [[256,348],[346,363],[341,389],[250,377],{n:6}],
 [[349,364],[413,373],[407,397],[345,389],{n:5}],
 [[417,376],[500,390],[496,410],[412,397],{n:8}],
 [[504,391],[563,397],[564,419],[500,411],{n:4}],
 [[385,159],[403,172],[391,206],[372,201],{n:2}],
 [[403,174],[427,192],[414,212],[394,207],{n:2}]
];
// Bridge mouths from media/map.json, ordered island end first. The shore
// sometimes intersects the span several metres before its mapped endpoint.
// Clip the raised curb in bridge coordinates, not by deleting entire edges.
const bridgeMouths=[
 [840.396,795.648,849,778,11.45],
 [910.483,840.038,928.3,831.7,5.9],
 [993.107,955.025,1016.5,959,5.36],
 [779.497,917.79,767.1,941.7,8.52],
 [829.739,936.633,821,961.5,9.23]
].map(([x,z,a,b,w])=>{
 const p=[X(x),Z(z)],q=[X(a),Z(b)],d=unit(p,q);
 const limit=dist(p,q)+5,radius=(X(x+w)-p[0])*.5+2;
 function local(point){
  const [u,v]=project(...point),dx=X(u)-p[0],dz=Z(v)-p[1];
  return [dx*d[0]+dz*d[1],dx*d[1]-dz*d[0]]
 }
 return {local,limit,radius}
});
function bridgeClear(p,pad){
 return bridgeMouths.every(({local,limit,radius})=>{
  const [along,across]=local(p);
  return along< -5-pad||along>limit+pad||Math.abs(across)>radius+pad
 })
}
function quayEdge(a,b){
 const breaks=[0,1],pad=.7;
 for(const {local,limit,radius} of bridgeMouths){
  const [s,t]=local(a),[v,w]=local(b);
  if(Math.max(s,v)<-5-pad||Math.min(s,v)>limit+pad||
     Math.min(t,w)>radius+pad||Math.max(t,w)<-radius-pad)continue;
  for(const f of [(-5-pad-s)/(v-s),(limit+pad-s)/(v-s),(-radius-pad-t)/(w-t),(radius+pad-t)/(w-t)])
   if(f>0&&f<1)breaks.push(f)
 }
 breaks.sort((x,y)=>x-y);
 for(let i=1;i<breaks.length;i++){
  const l=breaks[i-1],r=breaks[i];
  if(bridgeClear(lerp(a,b,(l+r)/2),pad))beam(lerp(a,b,l),lerp(a,b,r),1.1,0,.39,'#c6af8e')
 }
}
function town(){
 const coast=[...coastline,coastline[0]]
 paving(coastline,0,'#c8b49b','paving',9);
 langgasseWalks();
 sides(coastline,-4,0,'#98897e','quay',7,.28)
 for(let i=1;i<coast.length;i++){
 let a=coast[i-1],b=coast[i],n=dist(a,b)/4.3,d=perp(unit(a,b));
 quayEdge(a,b);
 for(let k=0;k<n;k++){
  let p=move(lerp(a,b,k/n),d,-.73);
  if(!bridgeClear(p,.53))continue;
  pole(p,.38,-3.9,.68,ink,6);
  if(k%3===0)pole(p,.42,.67,.95,'#ccbda0',6)
 }
 }
 for(const [a,b,c,d,o] of blocks){
 const p=[a,b,c,d];prism(size(p,1.35),.014,.21,'#bdae95','paving',8)
 if(o.bank){house(p,{replace:true,f:4,c:'#f6ead3',rc:slate,style:1,hip:.25,r:8,shop:false,flat:false});classicalBank(p);continue}
 block(o.turn?[d,a,b,c]:p,o)
 }
}
const brick='#b55839',brickLight='#cc6945',metal='#536e69';
function clock(center,dir,h,r){
 let C=up(center,h),p=[];
 for(let i=0;i<32;i++){
 const a=i/16*Math.PI,x=Math.cos(a),y=Math.sin(a);
 p.push([up(move(center,dir,x*r),h+y*r),[.5+.499*x,.5+.499*y]]);
 }
 face(p.map(a=>a[0]),'#ffffff','clock',p.map(a=>a[1]))
}
function cathedral(textures){
 group='Собор';
 const U=unit([449,286],[559,296]),V=perp(U),at=(x,z)=>move(move([449,286],U,x),V,z);
 const slab=(x,z,w,d)=>[at(x-w/2,z-d/2),at(x+w/2,z-d/2),at(x+w/2,z+d/2),at(x-w/2,z+d/2)]
 const stone=(x,z,w,d,l,h,c=brick)=>prism(slab(x,z,w,d),l,h,c,'brick',5.8)
 const front=(x,z,w,l,h,m)=>wall(at(x,z+w/2),at(x,z-w/2),l,h,'#fff',m);
 // Nave and narrower choir, with a continuous ridge
 for(let [x0,x1,d,h,N] of [[11,62,34,21.5,6],[62,109,22,25.9,6]]){
 let p=slab((x0+x1)/2,0,x1-x0,d);
 prism(p,0,h,brick,'brick',5.8);
 prism(size(p,.36),0,1.3,'#9b806d','quay');
 prism(size(p,.34),h-.6,h,brickLight,'brick');
 roof(size(p,.49),h,38-h,'#a24b31',0);
 for(let x of [x0,x1]){
 if(x===11)continue;
 face([up(at(x,-d/2),h),up(at(x,d/2),h),up(at(x,0),38)],brick,'brick',[[0,0],[d/5.8,0],[d/11.6,(38-h)/5.8]]);
 }
 for(let s of [1,-1]){
 let z=s*d/2;
 for(let i=0;i<=N;i++){
 let x=x0+(x1-x0)*i/N;
 if(s===-1&&x===109){stone(x,z,1.3,2.88,9,h-2.8);continue}
 stone(x,z,1.6,3.8,0,6);stone(x,z,1.3,2.88,6,h-2.8);
 stone(x,z,1.65,4.1,5.75,6.17,brickLight);stone(x,z,1.57,3,h-3,h-2.5,brickLight)
 if(i===N)continue;
 let xw=x+(x1-x0)/(2*N);
 wall(at(xw-s*2.35,z+s*.04),at(xw+s*2.35,z+s*.04),x0===11?3:6,h-1.42,'#fff','goth')
 if(i%2===0&&x0===11){
 let q=at(xw,z*.67),t=27.2;
 wall(move(q,U,-1),move(q,U,1),t,t+1.6,ink);
 for(let side of [-1,1])face([up(move(q,U,side*1.14),t),up(q,t+2.35),up(at(xw,z*.43),t+3.1)],'#82402e')
 face([up(move(q,U,-1),t),up(move(q,U,1),t),up(q,t+2.25)],ink)
 }
 }
 }
 }
 for(let z=-7;z<=7;z+=3.5)wall(at(109.04,z-1.5),at(109.04,z+1.5),5.5,23,'#fff','goth');
 for(let z=-6;z<=6;z+=3)wall(at(109.06,z-1.25),at(109.06,z+1.25),26,35-Math.abs(z),'#fff','niche');
 memorial({at,prism,face,wall,up,beam,textures});
 // Westwerk
 stone(6,0,12,36,0,29.3);
 picture('cathedral',at(0,18),at(0,-18),11.74,2.55,.18,2.3);
 for(let h of [1.4,8.5,16.8,29.3])stone(6,0,12.65,36.6,h-.34,h+.18,h==1.4?'#917863':brickLight)
 for(let i=-5;i<=5;i++){
 let z=i*3.13;
 front(-.08,z,3.06,9.1,16.7,i%4===0?'goth':'niche');
 if(Math.abs(i)>1)front(-.1,z,2.34,1.4,7.88,i%3===0?'goth':'niche');
 }
 for(let z of [-16,-11,11,16])stone(0,z,.7,.52,0,17);
 for(let i=0;i<4;i++){
 let w=6.9-i*.75,h=8.5-i*.43;
 front(-.42-i*.065,0,w,.5,h,i<3?'niche':'goth')
 }
 wall(at(-.7,1.83),at(-.7,-1.83),.2,4.62,'#43261c')
 for(let i=0;i<4;i++)stone(-1.5+i*.32,0,.4,6,0,.13*(i+1),'#aa9077')
 for(let [z,w,h] of [[-11.78,12.44,33.6],[0,11.12,29.35],[11.78,12.44,33.1]]){
 stone(5.85,z,12.2,w,17,h);
 stone(5.85,z,12.59,w+.36,h-.32,h+.12,brickLight)
 let n=z===0?5:6;
 for(let j=0;j<n;j++){
 let zz=z+w*((j+.5)/n-.5)
 for(let k=0;k<2;k++){
 front(-.31,zz,w/n*.94,17.42+k*5.96,22.94+k*5.96,j%4===0?'niche':'goth')
 if(z!==0){
 const x=w*((j+.5)/n);
 wall(at(x-.91,Math.sign(z)*18.08),at(x+.91,Math.sign(z)*18.08),17.42+k*5.96,23.1+k*5.96,'#fff',j%3?'goth':'niche')
 }
 }
 if(z!==0)front(-.31,zz,w/n*.96,29.86,32.9,'niche')
 }
 if(z<=0){
 const peak=z===0?40:42;
 let P=slab(5.74,z,12.65,w+.45);roof(P,h,peak-h,'#8e3f2a');
 for(let x of [-.585,12.065]){
 face([up(at(x,z-w/2),h),up(at(x,z+w/2),h),up(at(x,z),peak)],brick,'brick',[[0,0],[2,0],[1,1.5]]);
 }
 for(let j=-1;j<=1;j++)front(-.66,z+j*2.7,2.28,h+.28,peak-1.56-Math.abs(j)*3.45,j==0?'goth':'niche')
 if(!z)for(let k of [-1,1])stone(-.55,k*1.93,.84,.59,17,39.61)
 let cross=at(0,z);pole(cross,.13,peak-.39,peak+2.48,iron);
 beam(move(cross,V,-.96),move(cross,V,.96),.17,peak+1.7,peak+1.92,iron)
 }
 }
 const C=at(5.85,11.78),rot=Math.atan2(U[1],U[0])+Math.PI/12;
 lathe(C,[[33.1,8.35],[35.3,6.6]],metal,12,rot);
 const ring=circle(C,6.53,12,rot)
 sides(ring,35,47.5,brick,'brick',5.8)
 ring.forEach((a,i)=>{
 let b=ring[(i+1)%12],dir=unit(a,b),out=perp(dir),f=move(mid(a,b),out,-.055);
 pole(a,.32,35.27,47.98,brickLight,5);
 wall(move(f,dir,-1.16),move(f,dir,1.16),36.18,43.53,'#fff',i%3===0?'goth':'niche')
 if(i%3===2)clock(move(f,out,-.66),dir,44.82,2.64);
 });
 lathe(C,[[47.2,6.68],[47.6,6.97],[48.17,6.97],[48.28,7.03]],'#67372c',12,rot);
 lathe(C,[[48.26,7.19],[50.12,5.95],[53.9,4.18],[58.05,2.46],[61.3,1.48],[65.1,.37,metal],[67.84,.086,metal]],'#863d31',12,rot);
 for(let a of circle(C,7.17,12,rot)){
 let d=unit(C,a),prev=up(a,48.26);
 for(let [y,r] of [[50.12,5.95],[53.9,4.18],[58.05,2.46],[61.3,1.48],[65.1,.37]]){
 let next=up(move(C,d,r),y);rod(prev,next,.126,'#5e3b2b');prev=next
 }
 }
 pole(C,.115,65.1,70.2,brass);
 lathe(C,[[66.8,.12],[67.45,.64],[68.12,.08]],brass);
 face([up(move(C,U,-1.02),69.05),up(move(C,U,1.75),68.73),up(move(C,U,1.75),69.96),up(C,69.6)],brass)
 let L=at(62,0);
 lathe(L,[[37,1.62],[38.96,1.5],[39.34,1.9],[40,1.58],[41.4,1.25],[42.1,1.45],[42.9,1.52],[44,.36],[47.6,.06]],metal,8);
 for(let a of circle(L,1.49,8))pole(a,.12,39.4,42,ink,4)
 pole(L,.135,47,48.8,brass)
}
// Kneiphöfisches Rathaus. Street facade after B 102 and the frontal view of the Freitreppe.
function historicalRathaus(a,b,t,L,D){
 const stucco='#e9cfac',trim='#f3dfc1',ashlar='#c6b198',stone='#ae967d',shade='#887460',soot='#544940',bronze='#394745';
 house([a,b,t(L,17),t(0,17)],{cross:false,f:3,style:1,hip:.18,flat:false,shop:false,h:17,bay:4.5,rc:slate,r:8.5,c:stucco,customFront:0});
 // Local x is signed distance from the entrance. Positive depth faces the street.
 const q=L/11.24,p=(x,d)=>t(L/2+x,-d),u=(x,d,y)=>up(p(x,d),y);
 const block=(x,d,w,l,h,c,z=0)=>beam(p(x-w/2,(z+d)/2),p(x+w/2,(z+d)/2),d-z,l,h,c);
 const band=(x,d,w,l,h,c)=>wall(p(x-w/2,d),p(x+w/2,d),l,h,c);
 const oval=(x,d,y,w,h,c,n=20)=>face(Array.from({length:n},(_,i)=>u(x+w*Math.cos(2*Math.PI*i/n),d,y+h*Math.sin(2*Math.PI*i/n))),c);
 function pane(x,d,w,l,h,k){
  const v=.25*k;
  band(x,d-.038,w+.34,l-.19,h+.14,stone);
  band(x,d-.018,w+.18,l-.08,h+.07,soot);
  face([u(x-w/2,d,l),u(x+w/2,d,l),u(x+w/2,d,h),u(x-w/2,d,h)],'#ffeed7','fac1',[[v+.066,.243],[v+.184,.243],[v+.184,.818],[v+.066,.818]]);
 }
 function door(d,w,l,h,k){
  const v=.25*k;
  band(0,d-.02,w+.12,l,h,soot);
  face([u(-w/2,d,l),u(w/2,d,l),u(w/2,d,h),u(-w/2,d,h)],'#e4cbaf','portals',[[v+.249,.252],[v+.001,.252],[v+.001,.998],[v+.249,.998]]);
 }
 function rail(x,d,w,l,h,n){
  band(x,d-.12,w,l,h,shade);
  block(x,d+.03,w+.1,l,l+.1,limestone,d-.18);
  for(let i=0;i<n;i++){
   let c=x+w*((i+.5)/n-.5),r=w/n*.21;
   band(c,d-.045,2*r,l,h,trim);
   face([u(c-r,d,l+.09),u(c-r*1.7,d,l+.22),u(c,d,h-.11),u(c+r*1.7,d,l+.22),u(c+r,d,l+.09)],trim)
  }
  block(x,d+.04,w+.13,h-.1,h,trim,d-.21)
 }
 band(0,0,L,.94,17,stucco);
 wall(a,b,-.12,.94,'#a49282','quay',L/7,.18,.44);
 block(0,.075,L,.91,1.04,ashlar);
 for(let i=0;i<8;i++){
  const y=1.04+i*.55;
  band(0,.02,L,y,y+.55,shade);
  band(0,.054,L,y+.024,y+.54,i%2?stucco:'#e3c9a7');
  band(0,.075,L,y+.024,y+.064,trim)
 }
 for(const s of [-1,1]){
  // Ten window axes. Crossbars on the rusticated floor, triangular hoods on the piano nobile.
  for(let i=1;i<=5;i++){
   const x=s*i*q;
   pane(x,.12,1.67,1.29,4.59,i%4);
   block(x,.2,1.98,1.12,1.25,limestone);
   for(let j=-1;j<2;j++)band(x+j*.43,.14,.048,1.26,4.61,'#937f66');
   band(x,.16,1.8,2.93,3,soot);
   face([u(x-.14,.13,4.63),u(x+.14,.13,4.63),u(x+.23,.13,5.2),u(x-.23,.13,5.2)],trim);
   pane(x,.102,1.74,6.14,10.05,(i+2)%4);
   rail(x,.33,1.99,5.39,6.13,7);
   pane(x,.098,1.72,12.02,14.18,(i+1)%4);
   for(let j of [-1,1]){
    block(x+j*1.02,.185,.135,6.06,10.45,trim);
    block(x+j*.993,.15,.113,11.86,14.32,trim);
    block(x+j*1.085,.325,.19,9.97,10.56,limestone)
   }
   block(x,.18,2.18,14.28,14.4,trim);
   block(x,.21,2.22,11.8,11.94,trim);
   block(x,.2,2.15,10.11,10.33,trim);
   band(x,.096,2.43,10.22,10.45,stone);
   block(x,.35,2.49,10.45,10.61,ashlar);
   block(x,.42,2.62,10.59,10.69,trim);
   face([u(x-1.29,.29,10.68),u(x+1.29,.29,10.68),u(x,.29,11.24)],shade);
   for(const j of [-1,1])rod(u(x+j*1.32,.37,10.67),u(x,.37,11.25),.21,trim)
  }
  for(const x of [1.73,1.5*q-.34,1.5*q+.34,L/2-.55]){
   block(s*x,.27,.54,5.47,15.31,'#ebd7b6');
   for(let y of [5.47,5.66,14.95,15.21])block(s*x,.36,.71,y,y+.16,trim)
  }
 }
 for(const [y,h,d,c] of [[5.24,.19,.28,limestone],[5.41,.11,.34,trim],[15.34,.14,.23,trim],[16.19,.25,.35,shade],[16.47,.24,.63,trim],[16.73,.19,.71,limestone],[16.92,.29,.49,stucco]])block(0,d,L+.18,y,y+h,c);
 for(let i=-40;i<=40;i++)block(i*.59,.52,.24,16.21,16.49,limestone,.33);
 rail(0,.29,L-.55,17.2,18.16,124);
 block(0,.5,L+.12,18.16,18.33,trim,-.23);
 // Draped silhouettes on the parapet. Ulbrich's three studies give the
 // folds, weight shift and gesture, but not a full sequence of portraits.
 for(const s of [-1,1])for(const x of [1.5*q,L/2-.56]){
  block(s*x,.44,1.08,17,18.52,stucco,-.39);
  block(s*x,.56,1.17,18.48,18.65,trim,-.48);
  const pose=x<q*2,sx=s*x,at=(a,d,y)=>u(sx+s*a,d,y);
  lathe(p(sx,0),[[18.65,.32],[18.73,.31]],limestone,8);
  for(let j of [-1,1]){
   const foot=p(sx+j*.105,j===s?.146:.06);
   lathe(foot,[[18.72,.085],[18.81,.088],[18.94,.064]],limestone,6)
  }
  // Twisted elliptical sections give the robe deep vertical pleats.
  let prev;
  for(const [h,r,shift,t] of [[18.84,.274,.009,.05],[19.19,.235,-.012,.32],[19.52,.234,-.048,.62],[19.72,.158,-.048,.86],[19.97,.23,.012,1.05],[20.08,.244,.029,1.18],[20.15,.087,.045,1.3]]){
   const row=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8+t,f=r*(i%2?.91:1.04);
    return at(shift+f*Math.cos(a),.04+.76*f*Math.sin(a),h+.045*Math.cos(a))
   });
   if(prev)for(let i=0;i<16;i++){
    const j=(i+1)%16;
    face([prev[i],prev[j],row[j],row[i]],i%2?limestone:trim)
   }
   prev=row
  }
  const head=p(sx+s*.059,.082);
  lathe(head,[[20.05,.072],[20.186,.071],[20.24,.104],[20.34,.126],[20.411,.106],[20.463,.058]],limestone,9);
  lathe(p(sx+s*.072,-.009),[[20.21,.074],[20.41,.117],[20.48,.06]],ashlar,8);
  rod(at(.087,.174,20.32),at(.105,.219,20.278),.065,trim);
  for(let j of [-1,1]){
   const elbow=at(j*.285,.16,j<0?19.83:19.77);
   const hand=j<0?at(.019,.264,19.65):pose?at(.15,.202,20.24):at(.24,.26,19.52);
   rod(at(j*.183,.066,20.026),elbow,.204,trim);
   rod(elbow,hand,.131,limestone);
   lathe(hand,[[hand[2]-.064,.039],[hand[2],.067],[hand[2]+.079,.039]],trim,6)
  }
  for(let j=0;j<3;j++)rod(at(-.23,.16,19.87-j*.092),at(.168,.188,19.68-j*.064),.078,trim)
 }
 // Central bay, clock and shallow balcony over the main doorway.
 block(0,.22,3.44,2.24,16.1,stucco);
 door(.255,2.1,2.26,5.07,0);
 for(const s of [-1,1]){
  const x=s*1.3;
  block(x,.54,.35,2.28,5.16,limestone);
  block(x,.61,.52,2.28,2.55,trim);
  block(x,.65,.53,4.91,5.14,trim);
  block(x,.47,.21,6.14,10.44,trim);
  block(x,.52,.32,10.2,10.58,limestone)
 }
 block(0,.61,3.1,5.08,5.33,limestone);
 for(let i=-5;i<=5;i++)band(i*.25,.625,.04,5.1,5.32,stone);
 block(0,1.02,3.74,5.34,5.55,trim);
 band(0,.26,2.32,5.55,10.03,soot);
 pane(0,.29,1.96,6.21,7.86,2);
 rail(0,1.01,3.44,5.52,6.31,11);
 for(let i of [-1,1])block(i*1.61,.99,.3,5.52,6.34,limestone,.22);
 oval(0,.32,8.94,.97,.97,ashlar,32);
 clock(p(0,.349),[-D[0],-D[1]],8.94,.86);
 block(0,.62,3.36,10.45,10.62,trim);
 block(0,.47,2.38,9.99,10.11,trim,.24);
 oval(0,.4,10.26,.53,.129,stone,16);
 oval(0,.42,10.26,.42,.072,limestone,16);
 for(let i=-7;i<7;i++){
  const pt=j=>u(j*.24,.57,11.31-.7*(j/7)**2);
  rod(pt(i),pt(i+1),.2,trim);
  face([u(i*.24,.4,10.61),u((i+1)*.24,.4,10.61),pt(i+1),pt(i)],ashlar)
 }
 // Only the outline of the escutcheon is distinguishable in the street view.
 for(let s of [-1,1]){
  oval(.4*s,.27,13.04,.21,.23,stone,12);
  oval(.4*s,.29,13.04,.14,.16,trim,12);
  rod(u(0,.27,12.11),u(.44*s,.27,12.81),.14,stone)
 }
 face([u(-.41,.295,13.31),u(.41,.295,13.31),u(.32,.295,12.71),u(0,.295,12.4),u(-.32,.295,12.71)],shade);
 oval(0,.31,12.97,.24,.31,ashlar);
 block(0,.38,.9,13.32,13.45,trim,.24);
 // Cellar openings and two flights of the double stair.
 block(0,3.35,8.2,.015,2.31,stone);
 for(let y=.22;y<2.2;y+=.42)band(0,3.38,8.2,y,y+.033,soot);
 block(0,3.49,8.29,2.22,2.35,limestone);
 block(0,3.54,8.27,2.35,2.49,ashlar,3.18);
 door(3.43,1.29,.05,1.91,2);
 block(0,3.6,1.73,1.91,2.05,ashlar,3.33);
 function pier(x,h){
  block(x,3.66,.63,.01,h,stone,3.09);
  block(x,3.69,.75,Math.max(.01,h-.22),h+.07,ashlar,3.03);
  block(x,3.6,.59,h+.07,h+1.17,limestone,3.14);
  band(x,3.62,.39,h+.24,h+.97,shade);
  oval(x,3.64,h+.6,.14,.25,ashlar,8);
  block(x,3.69,.72,h+1.14,h+1.31,trim,3.07)
 }
 function grille(x0,x1,y0,y1,n){
  const at=(s,h)=>u(x0+s*(x1-x0),3.51,y0+h+s*(y1-y0));
  for(let h of [.14,1.09])rod(at(0,h),at(1,h),.24,ashlar);
  for(let i=0;i<n;i++){
   const mid=(i+.5)/n;
   for(const j of [-1,1]){
    const a=mid+j*.43/n;
    for(const h of [.21,1]){
     rod(at(a,.61),at(mid,h),.065,bronze);
     rod(at(mid,.61),at(a,h),.042,bronze)
    }
   }
   rod(at(i/n,.18),at(i/n,1.08),.084,bronze);
   const x=x0+mid*(x1-x0),y=y0+.61+mid*(y1-y0);
   oval(x,3.55,y,.156,.163,bronze,12);
   oval(x,3.57,y,.093,.104,brass,8)
  }
 }
 grille(-1.23,1.23,2.35,2.35,3);
 for(let s of [-1,1]){
  const x=s*2.52;
  for(let [d,w,h,c] of [[3.417,.8,.69,shade],[3.46,.75,.64,limestone],[3.48,.65,.55,stone],[3.5,.58,.48,soot]])oval(x,d,1.15,w,h,c);
  band(x,3.53,.05,.67,1.63,ashlar);
  band(x,3.53,1.16,1.12,1.18,ashlar);
  for(let j=0;j<12;j++){
   const x=s*(4.1+(j+.5)*.37),h=2.35-(j+1)*.18;
   block(x,3.46,.37,.015,h,stone,.48);
   block(x,3.51,.367,h-.052,h,ashlar,.46)
  }
  for(let z of [.43,3.57]){
   const at=(x,y)=>u(x*s,z,y);
   face([at(4.05,.014),at(8.55,.014),at(8.55,.43),at(4.05,2.59)],stone);
   rod(at(4.05,2.51),at(8.38,.431),.37,limestone);
   for(let j=1;j<=4;j++){
    const y=.44*j;
    rod(at(4.05,y),at(4.05+(2.32-y)/.48,y),.027,shade)
   }
  }
  grille(1.23*s,3.86*s,2.35,2.35,3);
  grille(3.86*s,8.39*s,2.35,.2,6);
  pier(1.23*s,2.35);pier(3.86*s,2.35);pier(8.39*s,.2);
  lathe(p(8.39*s,3.36),[[1.51,.25],[1.61,.27],[1.68,.145],[2.04,.308],[2.16,.295],[2.21,.2],[2.26,.26],[2.31,.221]],bronze,8);
  lathe(p(3.86*s,3.34),[[3.64,.24],[3.75,.22],[3.95,.064],[4.69,.06],[4.77,.17],[4.88,.14],[4.99,.23],[5.48,.32,'#ffde98'],[5.52,.38],[5.72,.09],[5.93,.041]],bronze,6);
  for(let j=-1;j<=1;j++)rod(u(3.86*s+j*.19,3.51,4.99),u(3.86*s+j*.27,3.56,5.49),.042,bronze)
 }
 // The belfry stands proud of the roof slope.
 block(0,.46,4.21,16.75,25.09,stucco,-3.35);
 block(0,.69,2.84,16.75,25.1,limestone,-.3);
 for(const s of [-1,1]){
  block(s*1.83,.56,.45,18.17,24.52,trim);
  band(s*.53,.71,.45,19.05,23.72,shade);
  for(let i=0;i<12;i++)band(s*.53,.73,.43,19.15+i*.38,19.24+i*.38,ashlar)
 }
 for(const s of [-1,1]){
  for(const z of [-3.11,.07])beam(p(2.1*s,z-.19),p(2.1*s,z+.19),.16,18.19,24.83,trim);
  for(let y of [18.83,23.98])beam(p(2.1*s,-2.61),p(2.1*s,-.37),.19,y,y+.12,trim)
 }
 for(const y of [17.14,18.28,24.12,24.59,24.96]){
  const c=y>24.9?green:trim;
  block(0,.66,4.72,y,y+.21,c,-3.55);
  block(0,.92,3.12,y,y+.21,c,.45)
 }
 const spire=p(0,-1.4);
 lathe(spire,[[25.1,2.12],[25.46,1.68],[25.56,1.81],[25.7,1.59]],green,8);
 lathe(spire,[[26.06,.81],[26.22,.69],[26.43,.47],[27.49,.37]],bronze,8);
 for(const e of circle(spire,1.39,8))lathe(e,[[25.61,.192],[25.89,.192],[25.97,.136],[27.43,.123],[27.51,.198],[27.78,.198]],limestone,6);
 lathe(spire,[[27.64,1.69],[27.83,1.88],[28.17,1.42],[28.41,1.33],[28.98,.59],[29.21,.42],[29.38,.49],[31.25,.072],[31.47,.19,brass],[31.65,.062,brass],[32.5,.033,brass]],green,8);
 face([u(0,-1.4,32.33),u(.9,-1.4,32.14),u(0,-1.4,31.98)],brass)
}

// B178 looks across the river at the school. Six large hall windows
// span two storeys, with a continuous row of smaller openings below.
function schoolFront(a,b){
 const D=unit(a,b),N=perp(D),L=dist(a,b),w=L/21;
 const at=(x,d=0)=>move(move(a,D,L-x),N,-d);
 const slab=(lo,hi,d,l,h,col,back=0)=>beam(at(lo,(d+back)/2),at(hi,(d+back)/2),d-back,l,h,col);
 const cream='#e5c097',sand='#d6a77e',red='#ae7151',trim='#eccca8',dark='#613f31';
 function opening(j,d,y,h,r,arch=true,hall=false){
  const c=w*(j+.5),end=h-(arch?r:0);
  const pt=(x,z)=>up(at(c+x,d+z),end);
  // Sample only the glass from the existing day/night window pair.
  const v=(j%4)/4;
  const edge=(x,l)=>up(at(c+x,d+.044),l);
  wall(at(c-r-.095,d+.01),at(c+r+.095,d+.01),y-.09,end,dark);
  face([edge(-r,y),edge(r,y),edge(r,end),edge(-r,end)],'#dec8af','fac1',
   [[v+.066,.243],[v+.184,.243],[v+.184,.818],[v+.066,.818]]);
  if(arch){
   function arc(r,t,z){return up(at(c+r*Math.cos(t),d+z),end+r*Math.sin(t))}
   const base=pt(0,.046);
   for(let i=0;i<10;i++){
    const t=i*Math.PI/10,u=(i+1)*Math.PI/10;
    face([base,arc(r,t,.046),arc(r,u,.046)],hall?'#493b34':'#373233');
    face([arc(r,t,.085),arc(r+.15,t,.085),arc(r+.15,u,.085),arc(r,u,.085)],i===4||i===5?trim:sand);
    if(i%2===1)rod(base,arc(r,t,.059),.044,cream)
   }
  }
  const wood=hall?trim:cream;
  for(let dx of [-r,r])slab(c+dx-.067,c+dx+.067,d+.105,y,end,wood,d);
  slab(c-r-.22,c+r+.22,d+.22,y-.19,y-.035,cream,d);
  slab(c-r-.17,c+r+.17,d+.135,end-.055,end+.052,wood,d);
  if(hall){
   for(let s of [-1,1])slab(c+s*r/3-.055,c+s*r/3+.055,d+.11,y,end,trim,d+.05);
   slab(c-r,c+r,d+.135,end-1.11,end-.99,trim,d+.05)
  }
 }
 for(const [lo,hi,d,col] of [[0,3,.18,red],[3,9,.58,'#be805b'],[9,11,.18,red],[11,16,.47,'#d7ad81'],[16,21,.11,'#cc956c']]){
  slab(lo*w,hi*w,d,.05,16.42,col);
  wall(at(lo*w,d+.01),at(hi*w,d+.01),-.05,1.32,'#b19175','quay',(hi-lo)*w/7,.18,.38);
  for(const [y,r,c] of [[1.41,.2,cream],[5.91,.24,sand],[6.06,.3,trim],[15.86,.24,sand],[16.27,.39,trim],[16.52,.47,cream]])
   slab(lo*w,hi*w,d+r,y-.16,y,c,d-.08);
  if(lo!==3)slab(lo*w,hi*w,d+.13,10.81,10.97,sand,d);
  for(const x of [lo*w+.22,hi*w-.22]){
   slab(x-.22,x+.22,d+.14,1.41,16.23,sand,d);
   slab(x-.34,x+.34,d+.26,15.51,15.86,cream,d);
   slab(x-.41,x+.41,d+.26,16.52,16.91,cream,d-.47)
  }
  for(let j=lo;j<hi;j++){
   const hall=lo===3,wide=hall?1.31:.93;
   opening(j,d,1.88,5.19,wide);
   if(hall)opening(j,d,6.88,13.43,wide,true,true);
   else{
    opening(j,d,6.83,10.22,.93);
    opening(j,d,11.67,14.31,.84,false)
   }
   const x=(j+.5)*w;
   wall(at(x-.44,d+.04),at(x+.44,d+.04),14.97,15.29,dark);
   for(let v of [-.25,0,.25])wall(at(x+v-.036,d+.06),at(x+v+.036,d+.06),14.96,15.3,cream)
  }
 }
}
function institutions(){
 group='Общественные здания';
 let opt={cross:false,f:3,style:4,hip:.18,r:6.7,flat:false,shop:false,c:'#e6c696',rc:'#85503c'};
 // Rathaus, south annexes, courtyard
 const a=[225,257],b=[272,268],D=unit(a,b),N=perp(D),L=dist(a,b),t=(x,z)=>move(move(a,D,x),N,z);
 picture('rathaus',a,b,L/2-2.5*L/11.24,2.04,.18);
 historicalRathaus(a,b,t,L,D);
 for(let [x,w,z,d,f] of [[1,12,17,37,2],[36,12,17,29,3],[14,22,37,17,2],[0,23,55,15,3],[22,22,54,16,3]]){
 house([t(x,z),t(x+w,z),t(x+w,z+d),t(x,z+d)],{...opt,f,cross:d>w,hip:.17,rc:pick(tiles)})
 }
 // school, library and old university wing
 const east=[541,260],west=[456,238],U=unit(east,west),V=perp(U);
 const pt=(x,d)=>move(move(east,U,x),V,-d);
 const twin=dist(east,west)/22*13.5;
 beam(pt(twin-1.42,.03),pt(twin+1.42,.03),.12,.96,4.27,'#814d36');
 beam(pt(twin-1.48,.06),pt(twin+1.48,.06),.24,4.16,4.33,oak);
 picture('albertina',east,west,twin,2.5,.18);
 const school=[[463,217],[548,238],[541,260],[456,238]];
 house(school,{...opt,customFront:0,c:'#bc8364',h:16.5,rc:'#66554a',r:3.72,hip:.14,bay:3.94});
 schoolFront(school[0],school[1]);
 // The older university by the bend of the river has two low storeys,
 // a tiled roof and small sash windows set in a plain wall.
 house([[554,239],[590,249],[589,265],[550,256]],{...opt,style:1,c:'#c2a883',f:2,h:9.6,rc:'#845241'});
 house([[589,265],[590,312],[564,310],[569,260]],{...opt,style:1,c:'#c2a883',f:2,h:10,rc:'#905638'});
 house([[421,202],[454,220],[452,238],[433,248],[417,214]].slice(0,4),{...opt,rc:slate,h:14,style:2})
 house([[514,309],[555,315],[553,331],[510,326]],{...opt,f:2,c:'#deb48d'});
 house([[553,331],[553,355],[531,351],[530,329]],{...opt,h:12.4});
}
const ico=new T.IcosahedronGeometry(1,1).getAttribute('position');
function crown(p,h,r,c,elong=1.12){
 let original=group;group='Листва';
 let v=[],ao=[];
 for(let i=0;i<ico.count;i++){
 let x=ico.getX(i),y=ico.getY(i),z=ico.getZ(i);
 let dr=1+.14*Math.sin(x*22+z*9+h)+.07*Math.cos(h+y*18-x*13);
 v.push(up(off(p,x*r*dr,z*r*dr),h+y*elong*r*dr));ao.push(.78+.36*y);
 if(v.length===3){face(v,c,'',null,ao);v=[];ao=[]}
 }
 group=original
}
function tree(p,s=1){
 const h=range(6.7,10.6)*s,r=range(2.2,3.55)*s;
 pole(p,.41*s,0,h,ink,6)
 let colors=pick([['#747c35','#909442','#808d45'],['#4a6833','#728542','#7e9043'],['#51652e','#81913f','#69792c'],['#87964b','#8c9a50','#98a452']])
 for(let q of circle(p,r*.75,6,h)){
 let t=h+range(-1.4,1.4);
 rod(up(p,h*.35),up(q,t),.39*s,ink);
 let original=group;group='Иней';
 for(let i=0;i<5;i++){
  const a=i*2.39+h,b=off(q,Math.cos(a)*r*.77,Math.sin(a)*r*.77),l=t+r*(.26+i*.29);
  rod(up(lerp(p,q,.78),t-r*.48),up(b,l),.123*s,ink);
  const c=off(b,Math.cos(a+.74)*r*.51,Math.sin(a+.74)*r*.51);
  rod(up(b,l),up(c,l+r*.47),.061*s,'#7c7774');
  rod(up(b,l),up(lerp(c,q,.33),l+r*.63),.055*s,'#c6cddd')
 }
 group=original;crown(q,t,r*range(.75,1.13),pick(colors),1.26)
 }
 crown(p,h+r,r*1.17,colors[2])
}
function gardens(){
 group='Сады и площади';
 // Fixed riverbank trees in the Albertinum view. No new seeded draws.
 for(const [x,z,r] of [[555,237,2.1],[581,243.5,2.45],[589,245.4,1.64]]){
  const root=[x,z],h=3.24*r;
  pole(root,.104*r,0,h,ink,7);
  for(const s of [-1,1]){
   const b=off(root,s*r*.91,.15*r);
   rod(up(root,h*.45),up(b,h),.233,ink);
   crown(b,h,r*1.14,s<0?'#697744':'#849145',1.55)
  }
  crown(root,h+r,r*1.16,'#899050',1.34)
 }
 const lawns=[
 [[396,220],[411,222],[421,258],[392,263]],[[389,266],[414,268],[389,294],[377,290]],
 [[430,279],[429,305],[408,297]],[[448,309],[504,315],[500,340],[444,319]],
 [[448,254],[461,242],[536,265],[539,273],[453,264]]
 ];
 for(let l of lawns){paving(l,.16,'#899153','paving',6);strip([...l,l[0]],.52,.1,.4,'#c7b28a')}
 strip([[411,299],[427,285],[451,287]],2.2,.08,.2,'#d7c6a9','paving')
 lathe([418,294],[[0,2.1],[.55,2],[.62,1.35],[3.6,.81],[4,1.13],[4.3,.52],[6.3,.6],[7,.2]],'#746a51',8)
 for(let [a,b,n,s] of [
 [[143,359],[230,371],12,.77],[[147,363],[225,374],10,.69],
 [[211,321],[226,262],8,.7],[[253,329],[270,274],7,.66],
 [[451,312],[494,324],7,1.12],[[466,320],[501,338],6,1.03],[[453,261],[533,272],10,.93],
 [[571,268],[580,305],6,1.02],[[592,250],[593,311],8,.87],[[381,190],[396,169],3,.57],
 [[401,224],[416,259],4,.73],[[441,250],[461,241],3,.92],[[524,333],[520,345],3,.73],
 [[97,227],[81,327],8,.59],[[104,190],[141,106],7,.67],[[158,87],[194,75],4,.59]
 ])for(let i=0;i<n;i++)tree(lerp(a,b,(i+.38)/n),s*range(.91,1.15))
 for(let a of [[432,228],[406,301],[430,312],[441,302],[442,267],[507,244],[547,273],[561,324],[511,334],[216,309],[267,260]])tree(a)
}
function lamp(p,h=0){
 lathe(p,[[h,.42],[h+1,.32],[h+1.4,.15],[h+4.8,.114],[h+4.92,.36],[h+5.73,.46,'#ffdea1'],[h+6.13,.14],[h+6.38,.05]],iron,5)
}
function boat(a,b,w,steamer=false){
 let u=unit(a,b),v=perp(u),L=dist(a,b),at=(t,z)=>move(lerp(a,b,t),v,z*w);
 let p=[[0,0],[.06,-.34],[.17,-.5],[.82,-.5],[.94,-.35],[1,0],[.92,.38],[.8,.5],[.14,.5],[.05,.34]].map(t=>at(...t));
 vessels.push(ring(p));
 prism(p,-3.69,-2.61,pick([ink,iron,'#673c30']));top(size(p.slice(1,5),-.19),-2.56,oak)
 top(p,-2.54,'#ad8255');
 for(let i=0;i<p.length;i++)beam(p[i],p[(i+1)%p.length],.23,-2.74,-2.31,steamer?'#f8eaca':ink)
 beam(at(.16,0),at(.3,0),w*.76,-2.52,-.96,steamer?'#e7d4b0':'#895e39');
 beam(at(.14,0),at(.33,0),w*.79,-1,-.77,slate);
 if(steamer){
 beam(at(.33,0),at(.81,0),w*.78,-2.53,-.42,'#e5d7b8');
 for(let s of [-1,1])for(let i=0;i<9;i++)wall(at(.34+i*.05,s*.396),at(.38+i*.05,s*.396),-1.83,-.69,iron)
 beam(at(.27,0),at(.84,0),w*.9,-.44,-.16,'#fbedd1');pole(at(.42,0),.67,-.3,3.41,ink);pole(at(.42,0),.684,2.1,2.84,red)
 }else{
 let col=pick(['#a0917c','#6a4635','#cebc97','#665644','#774832','#887764']);
 beam(at(.35,0),at(.8,0),w*.77,-2.56,-1.97,col);roof(rect(at(.35,0),at(.8,0),w*.77),-1.97,.72,col,.02,'')
 for(let i=0;i<5;i++)for(let s of [-1,1])rod(up(at(.36+i*.104,.4*s),-1.92),up(at(.36+i*.104,0),-1.18),.13,ink)
 }
 const val=rnd();
 if(val<.48||steamer){
 let m=at(.33,0),h=L*.32;pole(m,.15,-2.55,h,ink,5);
 for(let t of [.04,.94])rod(up(at(t,0),-2.5),up(m,h-.32),.072,ink)
 face([up(m,h),up(m,h-1.25),up(off(m,2,-.44),h-.82)],pick([red,limestone]))
 }else if((a[1]>380&&a[0]>250)||(a[0]>410&&a[1]<228)){
  // Rigged working boats along the quays in A271 and B178.
  const mast=at(.64,0),height=L*.41;
  pole(mast,.122,-2.46,height,oak,6);
  for(const t of [.09,.93])rod(up(at(t,0),-2.27),up(mast,height-.24),.054,ink);
  const q=at(.28,0);
  rod(up(mast,.48),up(q,.07),.19,oak);
  rod(up(mast,.91),up(q,.31),.35,'#c9b797');
  rod(up(mast,height-.42),up(q,.26),.046,ink)
 }
}
// E037. Open-sided landing under a shallow vaulted roof west of the
// bridge. Posts follow the existing row of quay piles, clear of the lane.
function bankLanding(){
 const a=[71,339],D=unit(a,[106,352]),N=perp(D);
 const p=(x,z)=>move(move(a,D,22.4+x),N,z),u=(x,z,h)=>up(p(x,z),h);
 const rib='#3e514f',rim='#c4aa7e',roof='#5c736e',wood='#584132';
 beam(p(-13,.4),p(13,.4),1.43,-3.39,-2.36,wood);
 beam(p(-13,1.1),p(13,1.1),.18,-2.63,-2.33,rim);
 for(let i=-6;i<=6;i++){
  const x=i*2;
  pole(p(x,.76),.112,-3.61,1.1,rib,6);
  pole(p(x,.76),.171,-2.4,-1.62,wood,6);
  if(i<-2||i>=2&&i<6){
   wall(p(x,.83),p(x+2,.83),-2.33,-1.52,wood);
   beam(p(x,.88),p(x+2,.88),.12,-1.55,-1.43,rim);
   for(const j of [0,1])rod(u(x+2*j,.76,-.11),u(x+.49+j,.76,.53),.086,rib)
  }
 }
 for(const [x0,x1] of [[-12.5,-4],[4,12.5]]){
  const pos=(x,t)=>u(x,.36+t*1.72,.59+.41*(1-t*t));
  for(let i=-3;i<3;i++){
   const t=i/3,v=(i+1)/3;
   face([pos(x0,t),pos(x1,t),pos(x1,v),pos(x0,v)],roof)
  }
  for(let j=0;j<=4;j++){
   const x=x0+(x1-x0)*j/4;
   for(let i=-3;i<3;i++)rod(pos(x,i/3),pos(x,(i+1)/3),.084,rib)
  }
  beam(p(x0,2.06),p(x1,2.06),.14,.46,.64,rib)
 }
 const vault=(i,z)=>u(i*.57,z,2.29-1.42*(i/8)**2);
 for(let i=-8;i<8;i++){
  face([vault(i,-1.68),vault(i+1,-1.68),vault(i+1,2.46),vault(i,2.46)],roof);
  for(let z of [-1.68,.37,2.46])rod(vault(i,z),vault(i+1,z),.14,rib);
  rod(vault(i,2.46),u(i*.57,2.46,.82),.048,rim)
 }
 beam(p(-4.6,2.46),p(4.6,2.46),.13,.77,.91,rib);
 for(const s of [-1,1]){
  rod(u(4*s,.72,.07),u(4*s,2.37,.81),.14,rib);
  pole(p(4*s,2.44),.067,.81,1.84,rim,6)
 }
 // Boarding steps alongside the quay wall.
 for(let i=0;i<13;i++)beam(p(-2+i*.33,-.18),p(-2+i*.33,.79),.33,-2.4,.15-i*.19,'#9b7955');
 rod(u(-2,.84,1.12),u(2,.84,-1.18),.073,rib)
}
function docks(){
 group='Суда';
 bankLanding();
 for(let [a,b,n] of [[[252,389],[347,403],3],[[354,406],[502,427],4],[[505,428],[594,434],3],
 [[274,401],[364,413],2],[[382,418],[498,434],3],[[147,372],[220,384],2],[[85,242],[62,331],3],[[92,206],[108,148],2],
 [[174,63],[203,65],1],[[235,72],[320,99],3],[[415,167],[499,210],3],[[602,253],[605,337],2]]){
 for(let j=0;j<n;j++){
 let u=lerp(a,b,(j+.045)/n),v=lerp(a,b,(j+.94)/n);if(rnd()<.55)[u,v]=[v,u];boat(u,v,range(4.5,6.24))
 }
 }
 boat([142,381],[179,387],6.4,true);boat([541,452],[496,448],7,true);boat([51,234],[57,202],6.1,true)
}
export function build(prepared){
 const textures=generate(prepared);
 let model=new T.Group();town();cathedral(textures);institutions();gardens();docks();
 for(let [name,B] of Object.entries(batches)){
 let [g,m]=name.split('@');
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(B.pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(B.color,3));
 if(m)geo.setAttribute('uv',new T.Float32BufferAttribute(B.tex,2))
 geo.setIndex(B.idx);geo.computeVertexNormals();
 let mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:textures[m]||null,flatShading:true});
 if(m==='kantIron'){mat.alphaTest=.28;mat.alphaToCoverage=true}
 if(m==='granite'){mat.emissiveMap=textures[m];mat.emissive.setHex(0xfaf0e0);mat.emissiveIntensity=.08}
 if(m==='porphyry'||m==='kantName'||m==='coffers'){
  mat.emissiveMap=textures[m];mat.emissive.setHex(m==='kantName'?0xffd0a6:0xffae79);mat.emissiveIntensity=m==='kantName'?.4:.145
 }
 if(m==='portals')mat.alphaTest=.48;
 if(textures[m]?.userData.windowLight)mat.userData.windowLight=textures[m].userData.windowLight;
 mat.shadowSide=T.DoubleSide;
 let mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
 if(g==='Окружение'){mesh.castShadow=false;mesh.userData.context=true;}
 model.add(mesh);delete batches[name]
 }
 return model
}
