import {morningLight} from './dawn/light.js';
import {earlyShift} from './dawn/street.js';

// The preview app exposes setSky only. Its three controls are updated together
// in environment(null), including during startup before the first frame.
function controlsSky(){
 const $=id=>document.getElementById(id);
 const time=['Утро','День','Вечер','Ночь'].indexOf($('time')?.lastElementChild?.textContent);
 const weather=['Ясно','Туман','Дождь','Снег'].indexOf($('weather')?.title.split(' · ')[0]);
 return {time:time<0?2:time,weather:weather<0?3:weather,festive:$('festive')?.getAttribute('aria-pressed')!=='false'}
}

export function createDawn({world,state,msg,tours,enter,slug,music,setSky,director,stopGuide,
 scene=world.scene,camera=world.camera,getSky=controlsSky}){
 let trip=null;
 function current(){
  return state.mode==='tram'&&world.nav.route===trip.route&&scene.fog===trip.fog&&!director?.active()
 }
 function start(){
  // The host can route #dawn again from the cab before the next animation frame.
  if(trip&&current())return true;
  if(trip)stop();
  if(!scene||!camera)return false;
  try{
   director?.end();stopGuide?.();music?.open(false);
   const sky=getSky();
   enter();tours.board(0,0,'tram');
   // Compose the opening once. All subsequent camera changes belong to rides.js.
   state.pitch=camera.aspect<1?-.14:-.134;
   trip={sky,route:world.nav.route,seconds:0};
   setSky({time:0,weather:3,festive:true});
   trip.fog=scene.fog;
   const lite=world.getQuality?.()==='low';
   trip.light=morningLight(scene,lite);
   trip.street=earlyShift(scene,world,lite);
   slug('dawn');
   update(0);
   dispatchEvent(new Event('kl:dawn_start'));
   return true
  }catch(error){
   console.warn('Первое утро',error);
   stop();
   return false
  }
 }
 function update(dt=0){
  if(!trip)return;
  // environment() replaces the fog even when weather alone changes. A new
  // boarding also replaces nav.route. Never overwrite another mode's choices.
  if(!current()){stop();return}
  const ride=tours.snapshot();
  // The existing curtain covers the change of direction at the terminus.
  if(ride.dir<0){stop();return}
  if(!ride.paused)trip.seconds+=dt;
  // Give memories/party.js its first frame. On January 1 its own morning
  // banner takes precedence over the small greeting for manual previews.
  if(!trip.greeted&&trip.seconds>=.12){
   trip.greeted=true;
   if(!document.querySelector('.kl-midnight:not([hidden]), #message.show'))msg?.('Доброе утро, Калининград.')
  }
  trip.light.update(state,trip.seconds);
  trip.street.update(state,trip.seconds)
 }
 function stop(){
  if(!trip)return;
  const {sky,fog,street,light}=trip;
  trip=null;
  street?.dispose();light?.dispose();
  if(scene.fog===fog&&!director?.active())setSky(sky);
  if(location.hash==='#dawn'&&state.mode==='tram'){
   const {line,inside}=tours.snapshot();
   slug('tram'+(line?'-exchange':'')+(inside?'-cab':''))
  }
 }
 return {start,update,stop,active:()=>!!trip}
}
