import {CatmullRomCurve3,Vector3} from 'three';
import {X,Z} from './blocks.js';

// Matched camera and sight lines in plan coordinates. Each section takes five seconds.
const keys=[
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
 [1011,886,77,943,903,24]
];
const curve=offset=>new CatmullRomCurve3(keys.map(k=>new Vector3(X(k[offset]),k[offset+2],Z(k[offset+1]))),false,'catmullrom',.48);
const path=curve(0),target=curve(3);
export const duration=(keys.length-1)*5;
export function flight(s,t){
 const u=Math.min(1,Math.max(0,t/duration));
 const p=path.getPoint(u),dir=target.getPoint(u).sub(p);
 s.x=p.x;s.z=p.z;s.h=p.y;
 s.pitch=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
 s.yaw=Math.atan2(dir.x,-dir.z);
 const a=path.getTangent(Math.max(0,u-.012)),b=path.getTangent(Math.min(1,u+.012));
 s.roll=Math.max(-.052,Math.min(.052,(b.x*a.z-b.z*a.x)*.18));
 return t<29?0:t<38?7:t<47?13:t<66?3:2
}
