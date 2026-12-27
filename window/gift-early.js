// The app may still be fetching Three or waiting for the GPU. This entry point
// intentionally has no renderer and stays idle for normal visits.
const flags=new URLSearchParams(location.search);
if(flags.get('extras')!=='0'&&flags.get('ticket')!=='0'){
 async function early(){
  const hash=location.hash;
  if(!/^#ticket(?:=|$)/.test(hash)||document.body.dataset.ready==='true')return;
  try{
   const {earlyTicket}=await import('../premiere/ticket.js');
   if(hash===location.hash)earlyTicket(hash)
  }catch{/* The app router retries when the city becomes available. */}
 }
 early();
 addEventListener('hashchange',early)
}
