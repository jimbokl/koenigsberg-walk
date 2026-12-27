// Sample every running road, including the second Langgasse track.
// Distance queries only need the immediate neighbours of a possible
// kerb, carriage, pedestrian or overhead pole.
export function streetGrid(paths){
 const cells=new Map(),key=(i,j)=>i*1024+j;
 for(const p of paths)for(const {t} of p.path){
  const q=p.at(t);
  if(Math.abs(q.x)>990||Math.abs(q.z)>990)continue;
  const id=key(Math.floor(q.x/8),Math.floor(q.z/8));
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push(q)
 }
 return function clearance(x,z){
  const a=Math.floor(x/8),b=Math.floor(z/8);
  let d=64;
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
   const points=cells.get(key(i,j));
   if(points)for(const p of points)d=Math.min(d,(x-p.x)**2+(z-p.z)**2)
  }
  return Math.sqrt(d)
 }
}

// Short walks in front of the shops and turning circles on the larger
// squares. Distances along both tangents and semicircles are in metres.
// The direction is continuous at the joints and at the loop boundary.
function loop(p,side,length,radius){
 const u=Math.sin(p.a),v=-Math.cos(p.a),arc=Math.PI*radius;
 const period=2*(arc+length);
 function at(s){
  const t=(s%period+period)%period,sign=t<period/2?1:-1;
  const d=sign>0?t:t-period/2,a=Math.max(0,d-length)/radius;
  const f=sign*(Math.min(length,d)-length/2+radius*Math.sin(a));
  const l=side+sign*radius*Math.cos(a);
  return {x:p.x+u*f-v*l,z:p.z+v*f+u*l,a:p.a-a+(sign<0?Math.PI:0)}
 }
 return {period,at}
}
export function localTraffic(nav,spans){
 const objects=new Map();
 function cell(x,z){return Math.floor(x/8)*1024+Math.floor(z/8)}
 for(const {x,z,r,mast,trunk} of spans.sight){
  const key=cell(x,z);
  if(!objects.has(key))objects.set(key,[]);
  objects.get(key).push({x,z,r:mast?.22:trunk?.34:Math.max(.32,r-.95)})
 }
 function safe(x,z,pad){
  if(spans.clearance(x,z)<1.76+pad||!nav.valid(x,z,'walk',pad))return false;
  const id=cell(x,z);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const group=objects.get(id+i*1024+j);
   if(group)for(const o of group)if((x-o.x)**2+(z-o.z)**2<(o.r+pad)**2)return false
  }
  return true
 }
 function fits({x,z,a},cart){
  if(!cart)return safe(x,z,.51);
  const u=Math.sin(a),v=-Math.cos(a);
  for(const d of [0,1.1,-1.08,2.4,3.55])
   if(!safe(x+u*d,z+v*d,d>1.5?.87:1.19))return false;
  return true
 }
 function lane(path,start,side,cart,rest){
  const options=cart?[[-8.9,17],[-12.6,22],[9.6,17],[-9.8,9],[10.5,8]]:
    [[-side,19],[-side,10],[side,13],[-Math.sign(side)*3.94,6],[side,6]];
  for(const shift of [0,13,-13,28,-28,43,-43]){
   const p=path.at(start+shift);
   if(!rest)for(const [offset,len] of options){
    const road=loop(p,offset,len,cart?4.7:.47);
    const n=Math.ceil(road.period/(cart?.84:.68));
    let clear=true;
    for(let i=0;i<n;i++)if(!fits(road.at(i*road.period/n),cart)){clear=false;break}
    if(clear)return road
   }
   // A narrow street may accommodate a cab rank but no turning carriage.
   if(rest||Math.abs(shift)>=28)for(const d of [-side,side,-4.8,4.8,-6.2,6.2]){
    const q={x:p.x+d*Math.cos(p.a),z:p.z+d*Math.sin(p.a),a:p.a};
    if(fits(q,cart))return {at:()=>q,period:0}
   }
  }
 }
 return {lane,safe}
}
