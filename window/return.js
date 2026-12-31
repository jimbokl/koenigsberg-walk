// Deep links need a real place underneath the panel. Set it before opening
// the history entry. A dialog's close event can arrive before or after
// history.back(), so changing the hash in close can reopen the same dialog.
const backgrounds = {
 atlas: [/^#(?:map$|book$|kaliningrad$|address=)/,'castle'],
 album: [/^#(?:photos$|(?:photo|compare|details)=)/,'island'],
 klParty: [/^#midnight$/,'castle'],
 itinerary: [/^#lines$/,'tram'],
 winterDesk: [/^#stories$/,'castle'],
 'kl-ticket': [/^#ticket(?:=|$)/,'island'],
 tramHistory: [/^#then-now$/,'island'],
 type: [/^#type$/,'castle'],
 eveningChoice: [/^#night$/,'']
};
// A modal is a step in browser history, not a second copy of the running
// simulation. The renderer and guide already pause while a dialog is open.
export function dialogHistory(trip){
 let current=null,popping=false;
 const top=()=>Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 const observer=new MutationObserver(sync);
 function sync(){
  const next=top();
  if(popping||current===next)return;
  if(next){
   // A change of panel within an overlay is one task (e.g. More → Album).
   if(!history.state?.klPanel){
    const url=location.href;
    const target=backgrounds[next.id];
    if(target?.[0].test(location.hash)){
     const city=new URL(url);city.hash=target[1];
     history.replaceState(null,'',city)
    }else trip.checkpoint();
    history.pushState({klPanel:true},'',url)
   }
  }else if(current&&history.state?.klPanel){
   // Button closes with no navigation. Remove our temporary entry.
   popping=true;
   history.back()
  }
  current=next
 }
 addEventListener('popstate',()=>{
  if(popping){popping=false;sync();return}
  if(!current||!current.open)return;
  const panel=current;current=null;
  panel.close()
 });
 observer.observe(document.body,{attributes:true,subtree:true,attributeFilter:['open'],childList:true});
 sync()
}


// Store only numerical ride / viewpoint data, never a gift, name, URL or drawing.
// History pins the exact ride immediately before a visitor steps off.
// The local copy also works when the next visit starts on the cover.
const $=id=>document.getElementById(id);
const vehicleURL=()=>/^#(?:tram|horse)(?:-exchange|-ring)?(?:-cab|-right|-left|-rear|-sky)?$/.test(location.hash);
const valid=r=>r&&['tram','carriage'].includes(r.mode)&&Number.isInteger(r.line)&&r.line>=0&&r.line<=2&&
 Number.isInteger(r.stop)&&r.stop>=0&&r.stop<=(r.line?4:5)&&[1,-1].includes(r.dir)&&Number.isFinite(r.elapsed);
export function createReturn({tours,state,enter,stopGuide,director,showMode,msg,context,continueStory,place,goToPlace,near}){
 const key='kl-seat-1',cover=$('resumeRide'),desk=$('returnSeat'),quick=$('returnNow');
 const back=$('returnWalk'),walkKey='kl-stroll-1';
 let last=null,away=false,restoring=false,lastRide=0,stroll=null;
 function recent(value){
  return Number.isFinite(value?.when)&&value.when<=Date.now()+60000&&Date.now()-value.when<30*86400000
 }
 const validPlace=s=>typeof s==='string'&&/^(walk|fly|boat|ice)(,-?\d{1,4}(?:\.\d{1,4})?){5}$/.test(s);
 try{
  const v=JSON.parse(localStorage.getItem(walkKey));
  if(recent(v)&&validPlace(v.position))stroll=v
 }catch{}
 try{
  const value=JSON.parse(localStorage.getItem(key));
  if(valid(value?.ride)&&recent(value)){last=value.ride;lastRide=value.when}
 }catch{}
 function display(){
  cover.hidden=!last&&!stroll;
  back.hidden=!stroll;
  const prefer=stroll&&stroll.when>=lastRide;
  if(stroll){
   const [mode,x,z]=stroll.position.split(',');
   const label={walk:'Пешком',fly:'Полёт',boat:'На лодке',ice:'По льду'}[mode]+' · '+near(+x,+z);
   back.querySelector('small').textContent=label;
   if(prefer){cover.title=label;cover.setAttribute('aria-label','Продолжить · '+label)}
  }
  desk.hidden=!last||showMode();
  quick.hidden=!last||showMode()||!away||!['walk','fly','boat'].includes(state.mode);
  if(!last)return;
  const tram=last.mode==='tram';
  const caption=(tram?'Трамвай':'Повозка')+' · '+['К собору','К Бирже','Вокруг замка'][last.line];
  if(!prefer){cover.title=caption;cover.setAttribute('aria-label','Продолжить · '+caption)}
  quick.querySelector('span').textContent=tram?'В трамвай':'В повозку';
  quick.title='Вернуться · '+caption;
  desk.querySelector('small').textContent=caption+(last.paused?' · На паузе':'')
 }
 function snapshot(){
  if(!showMode()||restoring||!$('welcome').hidden)return;
  const {line,stop,dir,elapsed,wait,inside,view,mode,turn,pitch,paused,wrapped}=tours.snapshot();
  return {line,stop,dir,elapsed,wait,inside,view,mode,turn,pitch,paused,wrapped,...context()}
 }
 function remember(){
  const ride=snapshot();
  if(!ride){
   if(restoring||!$('welcome').hidden||document.querySelector('dialog[open]'))return;
   const position=place();
   if(!validPlace(position))return;
   stroll={position,when:Date.now()};
   try{localStorage.setItem(walkKey,JSON.stringify(stroll))}catch{}
   display();return
  }
  last=ride;lastRide=Date.now();
  try{localStorage.setItem(key,JSON.stringify({ride,when:lastRide}))}catch{}
  display();
  return ride
 }
 function checkpoint(){
  if(!vehicleURL()||history.state?.klPanel)return;
  const ride=snapshot();
  if(!ride)return;
  history.replaceState({klRide:ride},'',location.href);
  return true
 }
 function depart(){
  const saved=remember();
  if(!saved)return;
  away=true;
  // A modal already owns one entry. A direct exit needs its own.
  if(checkpoint())history.pushState(null,'',location.href)
 }
 function resume(saved){
  if(!valid(saved)||restoring)return false;
  restoring=true;
  try{
   $('winterDesk').close();
   enter();director.end();stopGuide();
   if(!tours.restore(saved,{precise:true})){last=null;display();return false}
   away=false;display();
   continueStory(saved);
   msg(saved.mode==='tram'?'Вернулись в трамвай':'Вернулись в повозку');
   if(document.activeElement===document.body)$('hold').focus({preventScroll:true});
   return true
  }finally{restoring=false}
 }
 function fromHistory(saved=history.state?.klRide){
  return vehicleURL()&&resume(saved)
 }
 function walk(){
  if(!stroll||restoring)return;
  // If leaving a ride for a saved viewpoint, Back should return to that ride.
  if(showMode())depart();
  restoring=true;
  try{
   $('winterDesk').close();
   enter();director.end();stopGuide();
   if(!goToPlace(stroll.position)){
    stroll=null;try{localStorage.removeItem(walkKey)}catch{}
    display();msg('Место стало недоступно. Выберите точку на карте');return
   }
   away=!!last;display();
   msg('Прогулка продолжается');
   if(document.activeElement===document.body)$('openMap').focus({preventScroll:true})
  }finally{restoring=false}
 }
 cover.onclick=()=>stroll&&stroll.when>=lastRide?walk():resume(last);
 back.onclick=walk;
 desk.onclick=quick.onclick=()=>resume(last);
 function leaving(){remember();checkpoint()}
 addEventListener('pagehide',leaving);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leaving()});
 $('winterDesk').addEventListener('beforetoggle',display);
 setInterval(remember,15000);
 display();
 return {remember,display,checkpoint,depart,fromHistory}
}
