// Two cars abreast on the A168 card (c. 1904). The survey gives the
// street axis, not the switch toes. Ease the return road into that axis
// where the pavement narrows. Keep the guided route's arc lengths intact.
export function langgasse(path,landing){
 const zero=path.nearest(...landing),start=zero-331,end=zero-13;
 const pathSamples=path.path.filter(({t})=>t>start&&t<end).map(({t})=>({t:t-start}));
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 function offset(t){
  return -2.69*smooth((t-start)/31)*smooth((end-t)/39)
 }
 function center(t){
  const q=path.at(t),d=offset(t);
  return {x:q.x+Math.cos(q.a)*d,z:q.z+Math.sin(q.a)*d}
 }
 function at(t){
  const q=center(t),a=center(t-.12),b=center(t+.12);
  return {...q,a:Math.atan2(b.x-a.x,a.z-b.z)}
 }
 return {
  rails:{total:end-start,path:[{t:0},...pathSamples],at:s=>at(start+s)},
  offset,
  // This is the background car only. Its reverse travel is on the
  // original street axis, as are the player's cab and tour cameras.
  traffic(t){
   const s=t%(2*path.total);
   return s>start&&s<end?at(s):path.at(t)
  }
 }
}
