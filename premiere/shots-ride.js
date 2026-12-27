// Private bridge. The trip and postcard APIs continue to expose just views 0–5.
const railways=new WeakMap();
export function bindShots(tours,world,bell){
 railways.set(tours,{world,bell});
 return tours
}
export const railway=tours=>railways.get(tours);
