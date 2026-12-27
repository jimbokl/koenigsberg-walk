// Resolve the instant from local civil time once. The server and device timezone need not match.
const kaliningrad=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kaliningrad',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
// UTC fields on this auxiliary Date represent city wall time, never the device zone.
export function cityClock(ms){
 const p=Object.fromEntries(kaliningrad.formatToParts(ms).map(({type,value})=>[type,Number(value)]));
 return new Date(Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second))
}
export function cityInstant(input){
 if(!input)return NaN;
 const wall=Date.parse(input+'Z');
 if(!Number.isFinite(wall))return NaN;
 const guess=2*wall-cityClock(wall).getTime();
 return cityClock(guess).getTime()===wall?guess:NaN
}
export const epoch=cityInstant('2027-01-01T00:00');
export const nextDay=cityInstant('2027-01-02T00:00');
export const midnight={snow:false,lights:false,company:false,burst:null,allowFireworks:true};
try{midnight.allowFireworks=localStorage.getItem('kl.fireworks')!=='off'}catch{}
export function flashes(on){
 midnight.allowFireworks=on;
 try{localStorage.setItem('kl.fireworks',on?'on':'off')}catch{}
}
