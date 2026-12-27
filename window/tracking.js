// The same optical fade for the railway edit and both road vehicles.
// At 80 ms (the longest simulation step) the actual cut still lands in black.
export function dissolve(curtain,distance){
 const k=Math.max(0,Math.min(1,(.47-Math.abs(distance))/.375));
 curtain.style.opacity=String(Math.max(+curtain.style.opacity,k*k*(3-2*k)))
}

// Shot lengths in seconds. Look-ahead shots use the real lane, not a
// rod fixed to the driver's heading that sweeps through walls on bends.
const edit=[['seat',8],['lead',10],['wheels',6],['rise',10],['seat',9],
 ['roofs',11],['trail',9],['lead',8],['roofline',9],['rise',10]];
// An initial boarding or turnaround may already provide a full blackout.
export function createTracking(covered=false){
 let index=-1,elapsed=covered?.48:0;
 return function track(dt,curtain,v,at,onCut){
  elapsed+=dt;
  const length=index<0?.48:edit[index][1];
  if(elapsed>=length){
   elapsed-=length;
   index=(index+1)%edit.length;
   onCut?.(edit[index][0]==='seat'?1:0)
  }
  if(index<0){dissolve(curtain,length-elapsed);return}
  const [name,span]=edit[index];
  dissolve(curtain,Math.min(elapsed,span-elapsed));
  const {x,z,a,horse}=v,{atan2,hypot,sin,cos}=Math;
  const k=elapsed/span,u=k*k*(3-2*k);
  function mount(f,side,h,yaw,pitch){
   return {x:x+f*sin(a)+side*cos(a),z:z-f*cos(a)+side*sin(a),h,yaw:a+yaw,pitch}
  }
  function aim(from,h,to=v,y=horse?1.34:1.04){
   const p=at(from),dx=to.x-p.x,dz=p.z-to.z;
   return {x:p.x,z:p.z,h,yaw:atan2(dx,dz),pitch:atan2(y-h,hypot(dx,dz))}
  }
  switch(name){
   case 'seat':return horse?mount(.15,.06,2.44,-.09+.18*u,-.24+.16*u)
    :mount(-.09,.21,1.62,-.09+.16*u,-.072+.08*u);
   case 'lead':return aim(9.8+1.6*u,.93+1.63*u);
   case 'wheels':return horse?mount(-3.55+.47*u,-1.92,.48+.41*u,.56-.17*u,.10)
    :mount(-2.87+.65*u,-1.85,.41+.42*u,.58-.19*u,.08);
   case 'rise':return aim(-8.6-u,1.1+4.9*u);
   case 'roofs':return aim(-17-6*u,23+10*u,at(5),1.5);
   case 'trail':return aim(-10.2+2*u,3.8-1.6*u);
   case 'roofline':return mount(horse?-.8:.52,0,horse?2.95:2.57,.15-.3*u,-.125+.12*u)
  }
 }
}
