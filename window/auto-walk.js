// A continuous walk on the 1905 plan. The centreline is in world metres.
// Surveyed on foot against the collision grid, including the winter market,
// lamps, trees, bridge rails and raised river banks. Keep clear of the tracks.
const line=[
 95.8,-118.8,96.8,-117,97.5,-112.7,97.5,-108,97.1,-100,95.8,-91,94.8,-87,93,-82,
 90.3,-76.1,87.2,-70.3,84.2,-65.8,77.9,-57.7,74.6,-51.9,73.1,-48,72.1,-44,70.5,-31.1,
 69.6,-27.3,69.7,-25.3,69,-24.5,68.7,-23.5,67.6,-22.8,62.4,-14.7,55.7,-2,52.1,4,
 48.2,10,46.4,12,46.4,13,45,14,45.5,15,45.4,16,42.2,25,37.3,33.9,
 36.5,35,35,36,35.5,37.8,34.2,41.6,33.5,45.4,32.2,54.1,32.5,55,31.7,56,
 30.1,61,27.6,66,21.4,76,19.4,80,15,91,9.2,103,4.8,115,-1.5,127,
 -6.4,139,-13.6,154,-14.9,156.2,-16.4,158.1,-20.1,161.4,-25.8,167.4,-29,171.3,-29.5,172.3,
 -29.4,173.6,-31.2,174.6,-32.5,174.6,-33.4,175,-35.2,176,-52,182.9,-58,185.7,-62.9,188.4,
 -66.7,190.9,-70.1,193.8,-72.9,197,-75.6,201.2,-76.7,202,-76.7,204,-76.3,205.1,-77.1,211,
 -77.9,214,-79.9,219,-86.7,233,-87.6,238,-88.1,242,-88,246.9,-87,250.5,-87.5,251.8,
 -86.9,252.5,-84.8,253.6,-83.4,255,-74.2,261,-73.1,261.5,-72.3,262.3,-71,262,-70.4,263.5,
 -69.4,264.2,-69.1,266.3,-68.2,268.1,-66.9,272.1,-64.9,282,-63.5,287,-61.6,292,-55.4,306,
 -53.5,311,-52.7,314,-52.2,317,-52.3,320,-53,322.9,-54.1,325.8,-55.6,328.6,-58,331.8,
 -60.1,333.9,-63.9,336.8,-69.2,339.4,-75,341.5,-80,342.5,-85,342.9,-106,343.5,-111,343,
 -116,341.6,-124,338.1,-157.4,320.6,-174,314,-205,299.6,-218,294,-230.7,287.7,-246.1,281.6,
 -306,253.3,-312.5,249.8,-317.8,245.3,-318.1,244.5,-319.6,243,-319.7,241.2,-317.7,239.3,-316.4,236.6,
 -307.4,222,-301.8,212,-301.6,211,-300.6,210,-292.2,197,-283.6,182,-275.8,170,-272.3,164,
 -269.7,158,-267.5,151,-267.6,150,-268,149,-265.6,147,-259.7,136,-248.7,112,-239.6,90,
 -230.4,69,-228,64,-220,49,-216.7,40,-215,34,-214.2,30,-213.8,25,-213.4,24,
 -213.5,23,-213.9,22,-214.5,16,-214.5,13,-213.9,9,-212.7,5,-205.8,-12,-203.7,-16,
 -198.7,-24,-196.7,-28,-191.6,-43,-189.2,-49,-186.6,-53.9,-186.6,-55,-185.4,-55.9,-182.7,-59.5,
 -180.3,-61.8,-178.6,-63.1,-175.8,-64.6,-173.9,-65.3,-171,-65.9,-170,-66.6,-169,-66,-153,-65.1,
 -140,-65.1,-132,-65.6,-127,-66.4,-122,-67.8,-118,-69.4,-108,-74.4,-102,-76.2,-94,-76.9,
 -76,-76.9,-68,-76,-60,-73.8,-23,-58.6,-15,-55.6,-9,-54.4,-6,-54.3,-3,-54.7,
 1,-55.9,5.9,-58.3,25.1,-70.1,30,-73.5,38,-80.3,59,-100.5,64,-104.7,68,-107.5,
 85.9,-117.8,89.7,-119.6,93,-120.2,95.6,-122,94.9,-119.7
];
const K=100/40.938;
const {sin,cos,hypot,atan2,abs,min,max,exp}=Math;
const angle=(to,from)=>atan2(sin(to-from),cos(to-from));
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const metric=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const mix=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];

// Resample by arclength before filtering. Dense corners and long straight
// sections thus have the same speed. Both filters wrap around the seam.
function course(){
 let path=[];
 for(let i=0;i<line.length;i+=2){
  const a=line.slice(i,i+2),j=(i+2)%line.length,b=line.slice(j,j+2),n=Math.ceil(metric(a,b)/.45);
  for(let k=0;k<n;k++)path.push(mix(a,b,k/n))
 }
 const N=path.length;
 for(let pass=0;pass<3;pass++)path=path.map((_,i)=>{
  let x=0,z=0;
  for(let j=-3;j<=3;j++){const p=path[(i+j+N)%N];x+=p[0];z+=p[1]}
  return [x/7,z/7]
 });
 const lengths=[0];
 for(let i=0;i<N;i++)lengths.push(lengths[i]+metric(path[i],path[(i+1)%N]));
 const size=lengths[N];
 function at(s){
  s=(s%size+size)%size;
  let i=0,j=N;
  while(j-i>1){let m=(i+j)>>1;if(lengths[m]<=s)i=m;else j=m}
  return mix(path[i],path[j%N],(s-lengths[i])/(lengths[j]-lengths[i]))
 }
 function near(x,z){
  let best=Infinity,index=0;
  for(let i=0;i<N;i++){
   const p=path[i],d=(p[0]-x)**2+(p[1]-z)**2;
   if(d<best){best=d;index=i}
  }
  return lengths[index]
 }
 function heading(s){
  const a=at(s-2.6),b=at(s+5.4);
  return atan2(b[0]-a[0],a[1]-b[1])
 }
 // Vantage, subject and subject height. Camera itself never leaves eye level.
 const views=[
  [976,713,963,699,10], // Albrecht gate
  [956.3,772,941,788,7], // Altstadt
  [919,836,941,852,4], // Pregel, from the Schmiedebrücke
  [918.6,890.2,934,907,22], // cathedral
  [848.9,879.4,841,884,8], // Kneiphof town hall
  [826,829,833,825,8], // Langgasse shopfronts
  [847.9,784,863,791,5], // Krämerbrücke
  [875,731,893,702,36], // castle tower
  [925,734,939,740,8] // bookshops
 ].map(([u,v,a,b,h])=>{
  const s=near((u-940)*K,(v-760)*K),[x,z]=at(s),tx=(a-940)*K,tz=(b-760)*K;
  return {s,tx,tz,h,bearing:heading(s),aim:atan2(tx-x,z-tz)}
 });
 const map=path.filter((_,i)=>!(i%8)).map(([x,z])=>[x/K+940,z/K+760]);
 map.push(map[0]);
 return {size,at,near,heading,views,map}
}
export function createAutoWalk({world,nav,state,msg}){
 let route,s=0,active=false,pace=1,passing=null;
 // Paired approach/departure chainages of live tram tracks. At each
 // crossing, let an approaching vehicle clear the whole crossing first.
 const crossings=[[8,188,193],[16,365,388],[16,428,447],[11,918,924],
  [11,1053,1064],[8,1141,1146],[11,1160,1166]];
 function clearToCross(){
  passing=null;
  for(const [id,a,b] of crossings){
   if(s<a-7||s>a-2)continue;
   const [x,z]=route.at((a+b)/2);
   for(const train of world?.trains||[]){
    if(train.i!==id||!train.object?.position)continue;
    const {position,rotation}=train.object;
    const dx=x-position.x,dz=z-position.z,dist=hypot(dx,dz);
    if(dist>23+(b-a)*3.9)continue;
    if(dist<11||dx*cos(rotation.y)-dz*sin(rotation.y)>0){
     passing=position;
     return ease((a-3-s)/4)
    }
   }
  }
  return 1
 }
 function stop(){
  active=false;
  if(route&&nav.route===route.map)nav.route=null
 }
 function pose(dt,initial=false){
  const {size,at,heading,views}=route;
  let view=null,d=19;
  for(const v of views){
   const diff=((s-v.s+1.5*size)%size)-size/2;
   if(abs(diff)<abs(d)){d=diff;view=v}
  }
  const linger=ease((9-abs(d))/8.5);
  // A slow step through each vista, and a modest slowdown on tight corners.
  const bend=abs(angle(heading(s+3),heading(s-3)));
  const limitPace=clearToCross();
  pace=min(limitPace,pace+dt*1.25);
  const speed=pace*(1.97-.55*ease(bend/1.3))*(1-.82*linger);
  s=(s+dt*speed)%size;
  const [x,z]=at(s);
  if(!nav.valid(x,z,'walk')){
   stop();msg?.('Дальше проход закрыт. Можно продолжить пешком.');return false
  }
  let yaw=heading(s),pitch=.079;
  if(view){
   const weight=ease((16-abs(d))/13);
   // Unwrap both bearings around this particular vista, including ±π.
   const turn=angle(view.aim,view.bearing)+angle(atan2(view.tx-x,z-view.tz),view.aim)-angle(yaw,view.bearing);
   yaw+=turn*weight;
   pitch+=(atan2(view.h-1.82,hypot(view.tx-x,view.tz-z))-pitch)*weight
  }
  if(passing){
   const turn=angle(atan2(passing.x-x,z-passing.z),yaw);
   yaw+=max(-1.25,min(1.25,turn))*(1-pace)
  }
  const k=initial?1:1-exp(-dt*3.6),limit=initial?7:dt*.58;
  state.x=x;state.z=z;state.h=1.82;state.roll=0;
  state.yaw+=max(-limit,min(limit,angle(yaw,state.yaw)*k));
  state.pitch+=(pitch-state.pitch)*k;
  return true
 }
 function start(){
  if(!nav||!state||state.mode!=='walk')return false;
  route??=course();
  s=route.near(state.x,state.z);
  for(const [,a,b] of crossings)if(s>=a-3&&s<b)s=a-7;
  pace=1;active=pose(0,true);
  if(active)nav.route=route.map;
  return active
 }
 function update(dt){
  if(!active)return false;
  if(state.mode!=='walk'){stop();return false}
  return !(dt>0)||pose(min(.1,dt))
 }
 return {start,stop,update}
}
