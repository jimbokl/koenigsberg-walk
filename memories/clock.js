// Resolve the instant from local civil time once. The server and device timezone need not match.
const kaliningrad=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kaliningrad',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
const local=Date.UTC(2027,0,1);
const parts=Object.fromEntries(kaliningrad.formatToParts(local).map(({type,value})=>[type,Number(value)]));
export const epoch=2*local-Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute,parts.second);
export const midnight={snow:false,lights:false,company:false,burst:null,allowFireworks:true};
try{midnight.allowFireworks=localStorage.getItem('kl.fireworks')!=='off'}catch{}
export function flashes(on){
 midnight.allowFireworks=on;
 try{localStorage.setItem('kl.fireworks',on?'on':'off')}catch{}
}
