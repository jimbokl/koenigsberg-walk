// Fixed order of the seven historical crossings in media/map.json.
// Two separate pairs have the same endpoints. Crossing one leaves its twin.
export const land=['Северный берег','Кнайпхоф','Ломзе','Южный берег'];
export const ends=[[0,1],[0,1],[0,2],[1,2],[1,3],[1,3],[2,3]];
export const degree=land.map((_,at)=>ends.filter(pair=>pair.includes(at)).length);

// A landfall can change only by crossing one unused incident bridge. Keep
// directed steps so undo restores the exact bank, even on parallel bridges.
export function eulerWalk(){
 let start=0;
 const steps=[];
 const at=()=>steps.at(-1)?.to??start;
 function status(i){
  if(!Number.isInteger(i)||!ends[i])return 'unknown';
  if(steps.some(step=>step.id===i))return 'used';
  return ends[i].includes(at())?'open':'far'
 }
 function snapshot(){
  const states=ends.map((_,i)=>status(i));
  return {start,at:at(),steps:steps.map(s=>({...s})),states,stuck:!states.includes('open')}
 }
 return {
  snapshot,
  choose(place){
   if(steps.length||!Number.isInteger(place)||!land[place])return false;
   start=place;return true
  },
  cross(i){
   const state=status(i);
   if(state!=='open')return state;
   const from=at(),[a,b]=ends[i];
   steps.push({id:i,from,to:from===a?b:a});
   return 'crossed'
  },
  undo(){return !!steps.pop()},
  clear(){steps.length=0}
 }
}
