import {X,Z} from './blocks.js';

// Fit both position and viewing angles to the same closed spline.
function key([x,z,h,u,v,y,id]){
 return {x:X(x),z:Z(z),h,id,yaw:Math.atan2(u-x,z-v),
  pitch:Math.atan2(y-h,Math.hypot(X(u)-X(x),Z(v)-Z(z)))}
}
const day=[
 [850,736,78,913,695,35],
 [838,703,73,907,700,34],
 [849,665,79,906,700,32],
 [878,643,96,912,701,33],
 [920,646,110,917,708,28],
 [960,666,87,922,718,21],
 [973,709,66,928,750,14],
 [950,759,52,908,827,13],
 [908,800,41,884,859,19],
 [857,802,48,837,873,13],
 [810,806,52,826,873,13],
 [780,851,62,847,895,12],
 [771,913,68,858,898,15],
 [813,961,84,906,893,21],
 [870,983,91,940,898,25],
 [925,987,82,956,905,25],
 [976,965,66,951,910,23],
 [1005,928,58,944,903,21],
 [1011,886,77,943,903,24],
 // Return over the north arm of the river, turning towards the castle
 // before crossing the first knot. No duplicated end frame.
 [989,849,84,906,857,24],
 [951,820,82,872,798,19],
 [914,805,76,848,750,28],
 [884,791,69,865,716,33],
 [865,766,74,899,698,38]
].map((p,i)=>key([...p,i<6||i>=22?0:i<8||i>=20?7:i<10?13:i<14?3:2]));
const dayStep=5;
export const duration=day.length*dayStep;
export const flight=(s,t)=>sample(s,t,day,dayStep);

// A periodic cubic B-spline keeps velocity and acceleration continuous,
// including the seam. Coordinates on the plan, metres above the water,
// sight line on the plan, target height and the place shown in the HUD.
const lap=[
 // From the bell tower to the eastern gate and along the main façade.
 [874,733,61,893,701,46,0],
 [857,710,73,894,701,45,0],
 [862,681,78,897,701,45,0],
 [885,659,86,904,698,34,0],
 [918,655,81,915,696,23,1],
 [951,666,64,922,695,22,1],
 [979,687,44,948,695,19,0],
 [989,711,36,950,696,17,0],
 [971,732,31,935,701,20,0],
 [946,732,32,907,705,23,0],
 [918,723,34,893,701,36,0],
 [893,724,42,845,735,22,0],
 // Catch the tram over the northern arm of the river, descend on Langgasse.
 [870,749,52,840,800,16,7],
 [848.8,776.9,42,824,835,12,7],
 [833.8,811.5,23,814,848,9,13],
 [821.2,836.7,14,801,871,7,3],
 [806.5,860.8,12,788,895,7,3],
 [793.2,885.7,15,778,920,8,3],
 [781.4,911.3,29,772,951,14,3],
 [778,942,42,804,963,18,4],
 // Riverbank, eastern apse, north side of the cathedral and the town hall.
 [803,970,46,850,951,14,4],
 [836,980,32,891,945,12,3],
 [866,975,24,923,931,12,3],
 [895,961,27,937,914,28,2],
 [925,952,40,937,914,34,2],
 [962,955,57,950,915,25,2],
 [992,942,51,965,918,24,2],
 [994,912,49,964,917,22,2],
 [978,883,58,956,915,24,2],
 [946,875,54,938,913,31,2],
 [917,884,52,936,913,35,2],
 [895,896,47,938,913,29,2],
 [865,887,40,921,900,20,8],
 [853,861,39,875,894,17,8],
 [867,836,36,912,878,15,8],
 [902,831,33,939,840,13,6],
 // Cross the old market and bank towards the clock again.
 [937,823,49,954,780,17,6],
 [962,800,54,930,775,20,7],
 [960,764,65,913,708,23,7],
 [943,745,62,899,705,24,0],
 [914,741,46,893,701,35,0],
 [892,739,44,893,701,42,0]
].map(key);
const interval=6;
export const nightDuration=lap.length*interval;
export const nightFlight=(s,t)=>sample(s,t,lap,interval);
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function sample(s,t,lap,interval){
 const n=lap.length;
 const k=t/interval,i=Math.floor(k)%n,u=k-Math.floor(k),v=1-u;
 const a=lap[(i+n-1)%n],b=lap[i],c=lap[(i+1)%n],d=lap[(i+2)%n];
 const A=v*v*v/6,B=(4-6*u*u+3*u*u*u)/6,C=(4-6*v*v+3*v*v*v)/6,D=u*u*u/6;
 s.x=A*a.x+B*b.x+C*c.x+D*d.x;
 s.z=A*a.z+B*b.z+C*c.z+D*d.z;
 s.h=A*a.h+B*b.h+C*c.h+D*d.h;
 s.pitch=A*a.pitch+B*b.pitch+C*c.pitch+D*d.pitch;
 // Unwrap locally so a pan across south takes the shortest arc.
 const pan=b.yaw-A*angle(a.yaw,b.yaw)+(C+D)*angle(b.yaw,c.yaw)+D*angle(c.yaw,d.yaw);
 s.yaw=Math.atan2(Math.sin(pan),Math.cos(pan));
 // Bank into horizontal bends. Derivatives are with respect to the knot interval.
 const dx=(b.x-a.x)*v*v/2+(c.x-b.x)*(.5+u*v)+(d.x-c.x)*u*u/2;
 const dz=(b.z-a.z)*v*v/2+(c.z-b.z)*(.5+u*v)+(d.z-c.z)*u*u/2;
 const ax=(a.x-2*b.x+c.x)*v+(b.x-2*c.x+d.x)*u;
 const az=(a.z-2*b.z+c.z)*v+(b.z-2*c.z+d.z)*u;
 s.roll=.096*Math.tanh((dx*az-dz*ax)/(dx*dx+dz*dz+1));
 return u<.5?b.id:c.id
}
