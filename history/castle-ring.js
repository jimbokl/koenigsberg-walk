import {track} from '../rails.js';
import {X,Z} from '../blocks.js';

// Existing tram alignments on the west and north. The connection across
// the square and this circular service are interpretive, not a timetable
// or a claim that a third line used to run here.
export const ringIndex=35;
export function castleRing(west,east){
 const north=west.nearest(east.at(0).x,east.at(0).z),join=2708,fork=37;
 const src=[];
 function add(q){src.push(q.x,q.z)}
 for(let j=fork-25;j<=fork;j++)add(east.at(j));
 for(const [x,z] of [[985.6,681.1],[988.3,683.6],[989,687],[987.5,691.8],
   [970.8,727.9],[967.8,734],[963.4,737.1],[958.6,737.5],[953,735.7],
   [902,714.83],[886,708.7],[879.5,706.1],[876.7,704],[875.88,701.1]])add({x:X(x),z:Z(z)});
 for(let j=join;j>=join-25;j--)add(west.at(j));
 const road=track(src,x=>x,z=>z,6.6);
 const first=east.at(fork),last=west.at(join);
 const lo=road.nearest(first.x,first.z),hi=road.nearest(last.x,last.z);
 const backward=s=>{const q=west.at(s);return {...q,a:q.a+Math.PI}};
 function mix(a,b,k){
  const u=k*k*(3-2*k);
  return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u}
 }
 const gap=hi-lo;
 function position(s){
  if(s<0)return east.at(fork+s);
  if(s>gap)return backward(join-(s-gap));
  const q=road.at(lo+s);
  if(s<15)return mix(east.at(fork+s),q,s/15);
  if(s>gap-12)return mix(backward(join+gap-s),q,(gap-s)/12);
  return q
 }
 function link(s){
  const p=position(s),a=position(s-.08),b=position(s+.08);
  return {...p,a:Math.atan2(b.x-a.x,a.z-b.z)}
 }
 // Keep the old lines' rails and wires exactly once in the render.
 // The new piece owns only the two switch toes and the southern arc.
 const trace=length=>Array.from({length:Math.ceil(length/.79)},(_,i)=>({t:i*length/Math.ceil(length/.79)}));
 const extension={total:gap,at:link,path:trace(gap)};
 const total=gap+join-north+fork;
 const zero=road.nearest(X(981.7),Z(704.1))-lo;
 function sample(s){
  const t=((s+zero)%total+total)%total;
  if(t<=gap)return link(t);
  const u=t-(total-fork);
  if(u<=-7)return backward(north-u);
  if(u>=7)return east.at(u);
  const transition=v=>{
   const a=backward(north+7),b=east.at(7);
   // Cubic Hermite with unit tangent at each end of the junction.
   const k=(v+7)/14,m=k*k*(3-2*k),l=14*k*(1-k);
   return {x:a.x+(b.x-a.x)*m+l*((1-k)*Math.sin(a.a)-k*Math.sin(b.a)),
           z:a.z+(b.z-a.z)*m-l*((1-k)*Math.cos(a.a)-k*Math.cos(b.a))}
  };
  const p=transition(u),a=transition(u-.05),b=transition(u+.05);
  return {...p,a:Math.atan2(b.x-a.x,a.z-b.z)}
 }
 // Re-parameterise the blended switch curves by their measured length.
 // At the seam the bogies, cab view and shoulder see one periodic curve.
 const N=Math.ceil(total/.22),meter=new Float64Array(N+1);
 let prev=sample(0);
 for(let j=1;j<=N;j++){
  const p=sample(total*j/N);
  meter[j]=meter[j-1]+Math.hypot(p.x-prev.x,p.z-prev.z);prev=p
 }
 const length=meter[N];
 function at(s){
  const u=(s%length+length)%length;
  let i=0,k=N;
  while(k>i+1){
   const j=(i+k)>>1;
   if(meter[j]>u)k=j;else i=j
  }
  return sample((i+(u-meter[i])/(meter[k]-meter[i]))*total/N)
 }
 const path=trace(length).map(({t})=>({t,...at(t)}));
 const station=t=>t*length;
 function nearest(x,z){
  let d=Infinity,t=0;
  for(const p of path){
   const q=(p.x-x)**2+(p.z-z)**2;
   if(q<d){d=q;t=p.t}
  }
  return t
 }
 return {extension,path,total:length,at,station,nearest}
}
