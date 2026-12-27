// Distances are in metres. Resample before rounding corners so the original
// survey's uneven spacing doesn't change either vehicle speed or turn radius.
const {hypot,atan2,cos,sin,PI}=Math;
export const delta=(to,from)=>atan2(sin(to-from),cos(to-from));
export function track(l,X,Z,sigma=5.5){
 const src=[],path=[];
 let length=0,total=0;
 for(let j=0;j<l.length;j+=2){
  const x=X(l[j]),z=Z(l[j+1]),p=src.at(-1);
  if(p){
   const dx=x-p.x,dz=z-p.z,r=hypot(dx,dz);
   if(r<.04)continue;
   length+=r
  }
  src.push({x,z,t:length})
 }
 const count=Math.max(2,Math.ceil(length/.84)),ds=length/count;
 const rawX=[],rawZ=[],radius=Math.min(Math.ceil(3.6*sigma/ds),Math.floor(count/2));
 let idx=0;
 for(let i=0;i<=count;i++){
  const t=ds*i;
  while(idx+2<src.length&&src[idx+1].t<t)idx++;
  const a=src[idx],b=src[idx+1],f=(t-a.t)/(b.t-a.t);
  rawX.push(a.x+(b.x-a.x)*f);rawZ.push(a.z+(b.z-a.z)*f)
 }
 const pts=[],weights=[];
 for(let i=0;i<=radius;i++)weights.push(Math.exp(-.5*(i*ds/sigma)**2));
 const sum=weights.reduce((a,b)=>a+2*b,-1);
 for(let i=0;i<=count;i++){
  let x=rawX[i],z=rawZ[i];
  for(let k=1;k<=radius;k++){
   const j=i-k,h=i+k;
   x+=weights[k]*((j<0?2*rawX[0]-rawX[-j]:rawX[j])+(h>count?2*rawX[count]-rawX[2*count-h]:rawX[h]));
   z+=weights[k]*((j<0?2*rawZ[0]-rawZ[-j]:rawZ[j])+(h>count?2*rawZ[count]-rawZ[2*count-h]:rawZ[h]))
  }
  x/=sum;z/=sum;
  const p=pts.at(-1);
  if(p){
   const dx=x-p.x,dz=z-p.z,r=hypot(dx,dz);
   if(r<1e-5)continue;
   path.push({x:p.x,z:p.z,dx,dz,r,t:total,a:atan2(dx,-dz)});total+=r
  }
  pts.push({x,z,t:total})
 }
 for(let i=0;i<pts.length;i++){
  const prev=path[Math.max(0,i-1)],next=path[Math.min(i,path.length-1)];
  const a=prev.a+delta(next.a,prev.a)*.5;
  pts[i].vx=sin(a);pts[i].vz=-cos(a)
 }
 function at(t){
  let f=t%(2*total);if(f<0)f+=2*total;
  const rev=f>total;if(rev)f=2*total-f;
  let i=0,h=path.length-1;
  while(i<h){let k=(i+h+1)>>1;if(pts[k].t<=f)i=k;else h=k-1}
  const a=pts[i],b=pts[i+1],p=path[i],u=(f-a.t)/p.r,v=1-u;
  const m=u*u*(3-2*u),n=u*v*v*p.r,o=-u*u*v*p.r;
  const dm=6*u*v/p.r,dn=v*(1-3*u),dO=u*(3*u-2);
  return {x:a.x+p.dx*m+n*a.vx+o*b.vx,z:a.z+p.dz*m+n*a.vz+o*b.vz,
   a:atan2(dm*p.dx+dn*a.vx+dO*b.vx,-dm*p.dz-dn*a.vz-dO*b.vz)+(rev?PI:0)}
 }
 function nearest(x,z){
  let dist=Infinity,s=0;
  for(let p of path){
   const u=Math.min(1,Math.max(0,((x-p.x)*p.dx+(z-p.z)*p.dz)/(p.r*p.r)));
   const d=(x-p.x-u*p.dx)**2+(z-p.z-u*p.dz)**2;
   if(d<dist){dist=d;s=p.t+u*p.r}
  }
  return s
 }
 function station(t){
  const q=Math.min(count-1,Math.floor(t/ds)),a=pts[q],b=pts[q+1];
  return a.t+(b.t-a.t)*(t/ds-q)
 }
 return {path,total,at,nearest,station}
}

// Speed limits follow both the lateral acceleration and angular velocity of the
// car. Two passes propagate braking limits back from the next bend and stop.
export function timetable(path,stops,horse){
 const start=stops[0][1],end=stops.at(-1)[1];
 const run=[],cruise=horse?3.5:7.1,acc=horse?.86:1.04;
 for(let i=1;i<stops.length;i++){
  let origin=stops[i-1][1],length=stops[i][1]-origin;
  const n=Math.ceil(length/.4),ds=length/n,speeds=new Float64Array(n+1);
  for(let j=1;j<n;j++){
   const s=origin+j*ds,curvature=t=>Math.abs(delta(path.at(t+1.9).a,path.at(t-1.9).a))/3.8;
   const k=curvature(s);
   // Allow the whole train and the following camera to clear a bend in either direction.
   let bend=k;
   for(let diff of [-11,-8,-5,-2,2,5,8,11])bend=Math.max(bend,curvature(s+diff));
   speeds[j]=Math.min(cruise,.333/(bend+.00001),Math.sqrt(1.02/(k+.00001)),.26/(k+.00001),Math.sqrt(speeds[j-1]**2+2*acc*ds))
  }
  for(let j=n-1;j>0;j--)speeds[j]=Math.min(speeds[j],Math.sqrt(speeds[j+1]**2+2*acc*ds));
  // Smooth the speed envelope, retaining zero velocity at the stops.
  for(let k=0;k<4;k++){
   const prev=speeds.slice();
   for(let j=1;j<n;j++){
    const r=Math.min(j-1,n-j-1,7);let sum=0;
    for(let d=-r;d<=r;d++)sum+=prev[j+d];
    speeds[j]=Math.min(prev[j]*1.012,sum/(2*r+1))
   }
  }
  const times=[0];
  for(let j=1;j<=n;j++)times.push(times[j-1]+2*ds/(speeds[j-1]+speeds[j]));
  const duration=times[n];
  run.push({duration,at(t,dir){
   const time=dir>0?t:duration-t;
   let a=0,b=n-1;
   while(a<b){const m=(a+b+1)>>1;if(times[m]<=time)a=m;else b=m-1}
   const dt=time-times[a],v=speeds[a]+(speeds[a+1]-speeds[a])*dt/(times[a+1]-times[a]);
   return {s:origin+a*ds+dt*.5*(speeds[a]+v),speed:v}
  }})
 }
 return {start,end,run}
}
