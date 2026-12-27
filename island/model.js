import * as T from 'three';
import {generate} from './textures.js';
import {X,Z} from '../blocks.js';
// Least-squares registration against five bridge landings and the Dom portal.
const project=(x,z)=>[.46446*x-.08971*z+750.875,.06444*x+.46243*z+745.713];
export const footprints=[],vessels=[];
const ring=P=>[P.flatMap(([x,z])=>project(x,z))];
footprints.push(ring([[449,268],[511,274],[511,281],[559,285],[559,307],[511,302],[511,309],[446,303]]));
const batches={},ink='#463832',iron='#344346',green='#4f7368',brass='#e9af51',limestone='#e3cda9',oak='#865937',red='#a94d30',slate='#596062';
let seed=1938;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)],range=(a,b)=>a+rnd()*(b-a);
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),mid=(a,b)=>lerp(a,b,.5),dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),off=(p,x,z)=>[p[0]+x,p[1]+z],unit=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)],move=(p,d,s)=>off(p,d[0]*s,d[1]*s),perp=([x,z])=>[-z,x],up=([x,z],h)=>[x,z,h];
const col=new T.Color(),cols=new Map();
function shade(c){if(!cols.has(c))cols.set(c,col.set(c).toArray());return cols.get(c)}
let group='Остров',count=0;
function face(points,c,m='',uv=null,ao=null){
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
function house(P,o={}){
 footprints.push(ring(P));
 count++;
 let p=[...P],w=dist(p[0],p[1]),depth=dist(p[0],p[3]),floors=o.f||pick([3,3,3,4,4,4,4,5]),h=o.h||floors*range(3.64,4.14)+.65;
 const c=o.c||pick(paints),rc=o.rc||pick(tiles),style=o.style??pick([0,1,2,2,3,4]),shop=o.shop??(rnd()<.29),cap=pick([limestone,c,'#eee0ca']),base=1.1;
 let bigger=size(p,.35),tiny=size(p,.12)
 p.forEach((a,i)=>{
 let b=p[(i+1)%4],len=dist(a,b),n=Math.max(2,Math.round(len/(o.bay||3.38))),sf=pick([5,6,7]),s=pick([0,.25,.5,.75]);
 let h1=base+(h-base)/floors*1.12;
 wall(a,b,-.12,base,'#9b8064','quay',len/7,.18,.39);
 const normal=perp(unit(a,b)),near=i%2===0&&roadside(mid(a,b),normal);
 const storefront=i%2===0&&(shop||near&&count%4!==1);
 wall(a,b,base,h1,storefront?'#fff5df':c,'fac'+(storefront?sf:style),n/4,1,.63,s);
 wall(a,b,h1,h,c,'fac'+style,n/4,floors-1,.88,s);
 ledge(a,b,normal,.19,h1+.16,.30,cap);
 if(near)frontage(a,b,n,h1,h,floors,sf,storefront,normal,cap);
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
}
function block(p,settings={}){
 const [a,b,c,d]=p; // front left, front right, rear right, rear left
 let w=(dist(a,b)+dist(c,d))/2,n=settings.n||Math.max(1,Math.round(w/(settings.avg||11.4)));
 let T=Array.from({length:n+1},(_,i)=>i===0?0:i===n?1:(i+range(-.17,.17))/n);
 for(let i=0;i<n;i++){
 let u=T[i],v=T[i+1];let q=[lerp(a,b,u),lerp(a,b,v),lerp(d,c,v),lerp(d,c,u)];
 house(size(q,-.08),settings)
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
 [[139,327],[244,343],[239,366],[133,354],{n:4,f:3,cross:false,hip:.19,r:5,shop:false}],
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
function town(){
 const coast=[...coastline,coastline[0]]
 paving(coastline,0,'#c8b49b','paving',9);
 sides(coastline,-4,0,'#98897e','quay',7,.28)
 strip(coast,1.1,0,.39,'#c6af8e');
 for(let i=1;i<coast.length;i++){
 let a=coast[i-1],b=coast[i],n=dist(a,b)/4.3,d=perp(unit(a,b));
 for(let k=0;k<n;k++){let p=move(lerp(a,b,k/n),d,-.73);pole(p,.38,-3.9,.68,ink,6);if(k%3===0)pole(p,.42,.67,.95,'#ccbda0',6)}
 }
 for(const [a,b,c,d,o] of blocks){
 const p=[a,b,c,d];prism(size(p,1.35),.014,.21,'#bdae95','paving',8)
 if(o.bank){house(p,{f:4,c:'#f6ead3',rc:slate,style:1,hip:.25,r:8,shop:false,flat:false});prism(size(p,-5),20,22,slate);continue}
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
function cathedral(){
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
 // Kant colonnade by the north-east choir wall
 for(let i=0;i<7;i++)for(let z of [-17,-12.1])stone(94+2.4*i,z,.64,.64,.35,5.3,'#ac6b50')
 prism(slab(101,-14.5,16,6.5),.02,.52,limestone);prism(slab(101,-14.5,16.3,6.7),5.25,5.95,metal);
 // Westwerk
 stone(6,0,12,36,0,29.3);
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
function institutions(){
 group='Общественные здания';
 let opt={cross:false,f:3,style:4,hip:.18,r:6.7,flat:false,shop:false,c:'#e6c696',rc:'#85503c'};
 // Rathaus, south annexes, courtyard
 const a=[225,257],b=[272,268],D=unit(a,b),N=perp(D),L=dist(a,b),t=(x,z)=>move(move(a,D,x),N,z);
 house([a,b,t(L,17),t(0,17)],{...opt,style:1,h:17,bay:4.5,rc:slate,r:8.5,c:'#e9cfac'});
 for(let x of [0,5,10,15,19,L-19,L-15,L-10,L-5,L])beam(t(x,-.45),t(x,.42),.72,1.12,16.63,limestone);
 for(let x of [0,L])pole(t(x,0),.32,17,20,brass)
 beam(t(19,-1.4),t(L-19,-1.4),3.7,0,3.7,'#af987b');
 for(let i=0;i<10;i++)for(let sign of [1,-1]){
 let x=sign==1?L-19+i*.55:19-i*.55;
 beam(t(x,-3.3),t(x,.1),.6,.08,3.68-i*.35,limestone)
 }
 clock(t(L/2,-.25),D,10,1.31)
 for(let [x,w,z,d,f] of [[1,12,17,37,2],[36,12,17,29,3],[14,22,37,17,2],[0,23,55,15,3],[22,22,54,16,3]]){
 house([t(x,z),t(x+w,z),t(x+w,z+d),t(x,z+d)],{...opt,f,cross:d>w,hip:.17,rc:pick(tiles)})
 }
 // school, library and old university wing
 house([[463,217],[548,238],[541,260],[456,238]],{...opt,c:'#bc8364',h:16.5,rc:'#66554a',r:3.72,hip:.14,bay:3.94})
 for(let i=1;i<=2;i++){let p=lerp([463,217],[548,238],i/3);beam(p,move(p,perp(unit([463,217],[548,238])),21),.84,0,17.3,'#e1bd96')}
 house([[554,239],[590,249],[589,265],[550,256]],{...opt,f:2,h:9.6,rc:'#845241'});
 house([[589,265],[590,312],[564,310],[569,260]],{...opt,f:2,h:10,rc:'#905638'});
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
 [[554,269],[558,307],6,1.02],[[592,250],[593,311],8,.87],[[381,190],[396,169],3,.57],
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
 if(rnd()<.48||steamer){
 let m=at(.33,0),h=L*.32;pole(m,.15,-2.55,h,ink,5);
 for(let t of [.04,.94])rod(up(at(t,0),-2.5),up(m,h-.32),.072,ink)
 face([up(m,h),up(m,h-1.25),up(off(m,2,-.44),h-.82)],pick([red,limestone]))
 }
}
function docks(){
 group='Суда';
 for(let [a,b,n] of [[[252,389],[347,403],3],[[354,406],[502,427],4],[[505,428],[594,434],3],
 [[274,401],[364,413],2],[[382,418],[498,434],3],[[147,372],[220,384],2],[[85,242],[62,331],3],[[92,206],[108,148],2],
 [[174,63],[203,65],1],[[235,72],[320,99],3],[[415,167],[499,210],3],[[602,253],[605,337],2]]){
 for(let j=0;j<n;j++){
 let u=lerp(a,b,(j+.045)/n),v=lerp(a,b,(j+.94)/n);if(rnd()<.55)[u,v]=[v,u];boat(u,v,range(4.5,6.24))
 }
 }
 boat([142,381],[179,387],6.4,true);boat([541,452],[496,448],7,true);boat([51,234],[57,202],6.1,true)
}
export function build(){
 const textures=generate();
 let model=new T.Group();town();cathedral();institutions();gardens();docks();
 for(let [name,B] of Object.entries(batches)){
 let [g,m]=name.split('@');
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(B.pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(B.color,3));
 if(m)geo.setAttribute('uv',new T.Float32BufferAttribute(B.tex,2))
 geo.setIndex(B.idx);geo.computeVertexNormals();
 let mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:textures[m]||null,flatShading:true});
 if(m==='portals')mat.alphaTest=.48;
 if(textures[m]?.userData.windowLight)mat.userData.windowLight=textures[m].userData.windowLight;
 mat.shadowSide=T.DoubleSide;
 let mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
 if(g==='Окружение'){mesh.castShadow=false;mesh.userData.context=true;}
 model.add(mesh);delete batches[name]
 }
 return model
}
