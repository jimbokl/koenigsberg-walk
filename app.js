import {bindPresent} from './window/now.js?winter30';
import {createFirst} from './window/first.js?winter30';
import {comfort,calm} from './window/comfort.js?impact1';
import {initHistory} from './window/history/history.js?winter30';
import {createReturn,dialogHistory} from './window/return.js?winter30';
import {createStory} from './window/story.js?impact2';
import {createAlbum} from './history/album.js';
import {createSeats} from './premiere/seats.js';
import {bridgeHunt} from './bridges.js';
import {parking,drive} from './motor.js';
import {transportTours,mixWheels} from './rides.js';
import {flight,duration,nightFlight,nightDuration} from './flight.js';
import {Vector3} from 'three';
import {makeWorld} from './engine.js';
import {X,Z,M} from './blocks.js';
import {places} from './plan.js';
import {icon} from './icons.js';
import {atlas} from './atlas.js';

import {concert} from './concert.js';
import {createGuide} from './guide.js';
import {createDirector} from './director.js';
import {createMemories} from './memories.js';
import {epoch,nextDay} from './memories/clock.js';

const $=id=>document.getElementById(id);
const {sin,cos,hypot,atan2,PI}=Math, clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const modes=[...document.querySelectorAll('#modes [data-mode]')];
const timeNames=['Утро','День','Вечер','Ночь'],weatherNames=['Ясно','Туман','Дождь','Снег'];
const slugs=['gate','court','dom','langgasse','exchange','lake','fish','altstadt','rathaus','steindamm','synagogue','garden','church'];
const state={mode:'fly',x:0,z:0,h:78,yaw:0,pitch:0};
let festive=new URLSearchParams(location.search).get('season')!=='classic';
let classic=[0,0],holiday=[2,3];
const landing=['','#story','#night'].includes(location.hash)&&festive&&!new URLSearchParams(location.search).has('card');
let music,guide,director,memories,narrative,first,returnTrip,leavingCover=false;
let world,nav,photos,tours,hunt,selected=0,overview='',seconds=0,time=festive?2:0,weather=festive?3:0,iceX=0,iceZ=0;
const riding=()=>state.mode==='tram'||state.mode==='carriage';
let mx=0,mz=0,lift=0,toast,refresh=true,ready=false;
const down=new Set(),keys=(...list)=>list.some(k=>down.has(k))?1:0;
const modal=()=>document.querySelector('dialog[open]');
const vec=new Vector3();

function msg(text){
 $('message').textContent=text;$('message').classList.add('show');
 clearTimeout(toast);toast=setTimeout(()=>$('message').classList.remove('show'),2350)
}
let boardingView=null,touring=false,skyFlying=false,paused=false,elapsed=0,flightStarted=false;
let scrubPointer=null;
function playPause(hold){
 paused=hold;
 icon($('play').firstElementChild,hold?'play':'pause');
 $('play').setAttribute('aria-label',hold?'Продолжить облёт':'Приостановить облёт')
}
function follow(){
 const current=(skyFlying?nightFlight:flight)(state,elapsed);
 if(calm())state.roll=0;
 if(current!==selected||overview)label(current);
 const seek=$('seek'),clock=$('clock');
 if(scrubPointer===null)seek.value=elapsed;
 const time=Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0');
 if(clock.textContent!==time||!seek.hasAttribute('aria-valuetext')){
  clock.textContent=time;seek.setAttribute('aria-valuetext',time)
 }
}
// One shortcut for the current transport. Share the night camera without changing the light, audio or timetable.
let autoActive=false,flightOrigin=null;
function setAutoButton(active=false){
 autoActive=active;
 const [name,hint]={
  fly:['Автооблёт','Облёт замка и острова · 2 минуты по кругу'],
  walk:['Автообход','Пройти пешком по городу'],
  car:['Автопоездка','Вокруг замка со сменой ракурсов'],
  boat:['Автопрогулка',weather===3?'Прокатиться на коньках':'Проплыть на лодке'],
  tram:['Автопоездка','Смена ракурсов как в ночном рейсе'],
  carriage:['Автопоездка','Вид с места кучера, с улицы и сверху']
 }[state.mode];
 const button=$('tour');
 button.lastElementChild.textContent=name;
 button.title=active?(riding()?'Вернуться к ручному выбору камеры':'Вернуться к ручному управлению'):hint;
 button.setAttribute('aria-label',name+' · '+button.title);
 button.setAttribute('aria-pressed',String(active));
 icon(button.firstElementChild,active?'pause':'play')
}
function stopAutoRide(){
 if(!director?.scenic())return;
 director.stopRide();setAutoButton()
}
function resumeAutoRide(){
 director.startRide(true);setAutoButton(true)
}
// Walking, driving and travelling on the river use the same controls,
// but separate routes. Don't load any of them until requested.
let journey=null;
function stopJourney(){
 if(!journey)return;
 const old=journey;journey=null;
 old.path?.stop();iceX=iceZ=0;
 $('curtain').style.opacity='0';setAutoButton()
}
async function toggleJourney(mode){
 if(journey){stopJourney();return}
 const run=journey={mode,phase:0,opened:false};
 reset();$('message').classList.remove('show');setAutoButton(true);
 try{
  const path=mode==='walk'?(await import('./window/auto-walk.js?impact2')).createAutoWalk:
   (await import('./window/autodrive.js?winter30')).createAutoDrive;
  if(run!==journey)return;
  run.path=path({world,nav,state,msg,getWeather:()=>weather})
 }catch{
  if(run===journey){stopJourney();msg('Маршрут не загрузился. Повторите ещё раз.')}
 }
}
function travel(dt){
 const run=journey;
 if(!run)return false;
 if(keys('KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Space')||mx||mz||run.mode!==state.mode){
  stopJourney();return false
 }
 if(!run.path)return false;
 const step=calm()?1:dt/.4;
 run.phase=clamp(run.phase+(run.opened?-step:step),0,1);
 $('curtain').style.opacity=String(run.phase*run.phase*(3-2*run.phase));
 if(!run.opened){
  if(run.phase<1)return true;
  iceX=iceZ=0;
  if(!run.path.start()){
   stopJourney();msg('Не удалось выйти на маршрут');return false
  }
  run.opened=true;
  dispatchEvent(new Event('kl:'+run.mode+'_start'));
  label(closest(state.x,state.z));positionLink()
 }
 if(!run.path.update(dt)){stopJourney();return false}
 const id=closest(state.x,state.z);
 if(id!==selected)label(id);
 return true
}
function toggleAuto(){
 if(state.mode==='fly'){
  const origin={pose:{...state},selected,overview,hash:location.hash};
  startTour();flightOrigin=origin;
  $('stop').title='Вернуться к исходной точке · Esc';
  $('play').focus({preventScroll:true})
 }else if(riding()){
  if(director.scenic()){stopAutoRide();return}
  if(director.active())return;
  guide.focus.manual();boardingView=null;
  if(tours.snapshot().paused)$('hold').click();
  director.startRide();setAutoButton(true)
 }else toggleJourney(state.mode)
}
function closeTour(){
 const origin=flightOrigin;
 endTour();
 if(!origin)return;
 Object.assign(state,origin.pose);label(origin.selected,origin.overview);
 if(origin.overview)slug(origin.hash);else positionLink();
 $('tour').focus({preventScroll:true})
}
function startTour(sky=false,gesture=false){
 setMode('fly');reset();elapsed=0;touring=true;skyFlying=sky;flightStarted=false;
 playPause(sky&&!gesture&&calm());
 $('seek').max=sky?nightDuration:duration;
 $('flySound').hidden=!sky||gesture;
 $('player').hidden=false;$('hud').classList.add('touring');
 if(sky){
  if(!festive)changeSeason();
  if(time!==2||weather!==3)setSky({time:2,weather:3});
  director.startSky(()=>paused||scrubPointer!==null,gesture)
 }
 follow();slug(sky?'fpv':'flight')
}
function endTour(){
 if(!touring)return;
 flightOrigin=null;scrubPointer=null;$('stop').title='Свободный полёт · Esc';
 touring=false;state.roll=0;$('player').hidden=true;$('hud').classList.remove('touring');
 if(skyFlying){skyFlying=false;director.end()}
 if(location.hash==='#fpv'||location.hash==='#flight')positionLink()
}
function setMode(mode){
 stopJourney();
 boardingView=null;
 if(!leavingCover&&riding()&&mode!==state.mode&&!['tram','carriage'].includes(mode))returnTrip?.depart();
 if(mode!=='tram'){director?.end();stopGuide()}
 endTour();
 $('message').classList.remove('show');
 $('curtain').style.opacity='0';state.mode=mode;refresh=true;nav.route=null;iceX=iceZ=0;
 document.querySelector('.location').hidden=riding();
 $('ride').hidden=!riding();
 for(let b of modes)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 $('vertical').hidden=mode!=='fly';$('stick').hidden=riding();
 // A map jump already owns the new pose. Don't restore a seat over it.
 director?.stopRide(false);setAutoButton();
 if(riding())icon($('returnNow').firstElementChild,mode==='tram'?'tram':'coach');
 document.body.dataset.mode=mode;returnTrip?.display()
}
function slug(s){
 if(landing&&!ready)return;
 const url=new URL(location.href);
 if(ready)url.searchParams.delete('card');
 url.hash=s;
 history.replaceState(null,'',url)
}
// Preserve a map selection or the start of a free flight when this URL is reopened.
function positionLink(){
 const value=position();
 if(value)slug('view='+value)
}
function position(){
 const {mode,x,z,h,yaw,pitch}=state;
 if(!['walk','fly','boat'].includes(mode))return;
 const view=mode==='boat'&&weather===3?'ice':mode;
 return [view,x.toFixed(2),z.toFixed(2),h.toFixed(2),atan2(sin(yaw),cos(yaw)).toFixed(4),pitch.toFixed(4)].join(',')
}
function restorePosition(value){
 const bits=value.split(',');
 if(bits.length!==6||!bits.slice(1).every(v=>/^-?\d{1,4}(?:\.\d{1,4})?$/.test(v)))return false;
 const mode=bits[0],[x,z,h,yaw,pitch]=bits.slice(1).map(Number);
 if(Math.abs(yaw)>3.142||Math.abs(pitch)>1.571||nav.cell(x,z)===4)return false;
 if(mode==='fly'&&h>=-2.5&&h<=420){
  setMode(mode);Object.assign(state,{x,z,h});label(closest(x,z))
 }else if(mode==='ice'||mode==='boat'){
  if(!move(x,z,'boat'))return false;
  if((mode==='ice')!==(weather===3)){weather=mode==='ice'?3:0;environment(null)}
 }else if(mode!=='walk'||!move(x,z,'walk'))return false;
 Object.assign(state,{yaw,pitch});return true
}
function label(id,wide=''){
 selected=id;overview=wide;
 $('browse').hidden=!!wide;
 const [n,d]=nav.entries[id];
 $('russian').textContent=n;$('german').textContent=wide==='island'?'Kneiphof':d;
 $('go').firstElementChild.textContent=wide==='castle'?'К воротам':wide==='island'?'К собору':id===0?'Во двор':id===1?'К собору':id===2?'На Длинную':id===3?'К ратуше':'Об этом месте';
 for(let name of ['castle','island'])$(name).setAttribute('aria-pressed',String(name===wide));
 refresh=true
}
function aerial(which){
 const island=which==='island';
 const [x,z,h,u,v,a]=island?(innerWidth<innerHeight?[858,1028,155,919,893,15]:[835,990,127,900,888,7]):[850,736,78,913,695,innerWidth<innerHeight?38:35];
 const dx=X(u)-X(x),dz=Z(v)-Z(z);
 Object.assign(state,{x:X(x),z:Z(z),h,yaw:atan2(dx,-dz),pitch:atan2(a-h,hypot(dx,dz))});
 setMode('fly');label(island?3:0,which);slug(which)
}
function closest(x,z){
 let id=0,best=Infinity;
 places.forEach(([,,a,b],i)=>{
  let dist=hypot(X(a)-x,Z(b)-z);
  if(dist<best){id=i;best=dist}
 });
 return id
}
function move(x,z,mode='walk',id=null){
 const pos=nav.nearest(x,z,mode,95);
 if(!pos)return false;
 [state.x,state.z]=pos;
 state.h=mode==='boat'?(weather===3?-1.73:-2.17):1.82;
 state.pitch=mode==='boat'?-.09:.045;
 setMode(mode);label(id??closest(...pos));return true
}
function jump(id){
 if(photos?.extra(id)&&photos.visit(photos.place(id),true))return;
 const [n,,x,z,a,b]=nav.entries[id];
 if(!move(X(x),Z(z),'walk',id)){msg('Эта точка за границей модели');return}
 state.yaw=atan2(X(a)-state.x,state.z-Z(b));
 state.pitch=[.1,.22,.46,.104,.23,.015,.05,.08,.23,.18,.33,.115,.36][id]??.115;
 slug(slugs[id]||'p'+id)
}
// The standard tram, map and film stay usable even if an extra module fails.
let era,glass,ticket,dawn,turn,turnLoad;
function loadTurn(resume=false){
 if(!feature('era')||!feature('turn')||calm())return;
 turnLoad??=import('./premiere/era.js')
  .then(m=>turn=m.createEraTurn({world,state}))
  .catch(e=>{turnLoad=null;console.warn('Остров из окна',e)});
 if(resume)turnLoad.then(()=>turn?.update(tours.snapshot(),narrative.active()&&!calm(),true))
}
const flags=new URLSearchParams(location.search);
const feature=k=>flags.get('extras')!=='0'&&flags.get(k)!=='0';
const available=['era','glass','ticket','dawn'];
let january=false,afterHoliday=false,coverLight=-1,coverSecond=-1;
const coverTitle=$('welcomeTitle'),coverText=document.querySelector('#welcome p');
const tripInfo=$('tripInfo'),singleInfo=tripInfo.innerHTML;
function coverProgramme(){
 tripInfo.innerHTML=!january&&first?.offered()?'3 экскурсии подряд <span>·</span> 9 минут <span>·</span> Со звуком':singleInfo
}
const defaultTitle=coverTitle.innerHTML,defaultText=coverText.innerHTML;
function coverCalendar(){
 const now=Date.now(),second=Math.floor(now/1000);
 if(coverSecond===second)return;
 coverSecond=second;
 const today=feature('dawn')&&now>=epoch&&now<nextDay&&location.hash!=='#story';
 const winter=now>=epoch&&!today;
 if(january!==today||afterHoliday!==winter){
  january=today;afterHoliday=winter;coverProgramme();
  coverTitle.innerHTML=today?'Первый трамвай<br><em>нового года</em>':winter?'Зимний трамвай<br><em>Кёнигсберга</em>':defaultTitle;
  document.title=today?'Первый трамвай нового года · Кёнигсберг':winter?'Зимний трамвай Кёнигсберга':'Последний трамвай уходящего года · Кёнигсберг';
  coverText.innerHTML=today?'От замка к собору на первом трамвае. За окном светлеет над Прегелем.':defaultText;
  $('firstTrip').innerHTML='<i></i>'+(today?'Встретить первое утро':'Сесть в трамвай № 27')+'<i></i>';
  icon($('firstTrip').firstElementChild,today?'dawn':'tram');
  icon($('firstTrip').lastElementChild,'arrow');
  $('boardCar').setAttribute('aria-label',$('firstTrip').textContent);
  $('boardCar').title=$('firstTrip').textContent
 }
 // Keep the fireworks in the night sky before the morning preview.
 const light=today&&now>=epoch+300000?0:2;
 if(light!==coverLight){
  if(light!==time)setSky({time:light,weather:3});
  coverLight=light
 }
}
const inFlight={};
let launchId=0;
async function special(key,hash=null){
 if(!available.includes(key)||!feature(key))return;
 music.open(false);
 if(key==='dawn'&&!hash)music.start('morgen');
 const args={world,state,msg,tours,enter,slug,music,setSky,director,stopGuide,
  jump,aerial,setMode,getSky:()=>({time,weather,festive}),scene:world.scene,island:world.island,camera:world.camera};
 const request=++launchId;
 const valid=()=>request===launchId&&(hash===null||location.hash===hash);
 try{
  await (inFlight[key]??={
   ticket:async()=>{ticket=(await import('./premiere/ticket.js')).createTicket(args)},
   glass:async()=>{glass=(await import('./premiere/glass.js')).createGlass(args)},
   era:async()=>{era=(await import('./premiere/era.js')).createEra(args)},
   dawn:async()=>{dawn=(await import('./premiere/dawn.js')).createDawn(args)}
  }[key]());
  if(!valid())return;
  if(key!=='dawn')dawn?.stop();
  if(key!=='glass')glass?.close();
  if(key==='ticket'){
   if(!hash||hash==='#ticket')await ticket.open();
   else if(!ticket.restore(hash))throw Error('ticket');
  }
  if(key==='glass'){
   if(hash){if(!glass.restore())throw Error('glass')}
   else glass.open()
  }
  if(key==='era'){
   reset();
   if(!era.start())throw Error('era');
  }
  if(key==='dawn'&&!dawn.start())throw Error('dawn')
 }catch(e){
  delete inFlight[key];
  console.warn('Зимняя прогулка',key,e);
  if(!valid())return;
  if(!hash){$('deskTitle').textContent='Попробуйте ещё раз';$('winterDesk').showModal()}
  else{aerial('island');msg('Не удалось открыть прогулку по ссылке')}
 }
}
function deskControls(){
 const desk=$('winterDesk');
 const title=$('deskTitle').innerHTML;
 const open=()=>{music.open(false);reset();$('deskTitle').innerHTML=title;desk.showModal()};
 $('moreTrips').onclick=$('winterTrips').onclick=open;
 $('deskToday').onclick=()=>{
  $('atlas').dataset.now='yes';
  $('deskMap').click()
 };
 $('deskMap').onclick=()=>{
  desk.close();
  if(!$('welcome').hidden){enter();aerial('castle')}
  $('openMap').click()
 };
 $('boarding').onclick=()=>{desk.close();tours.choose()};
 $('giveTrip').hidden=!feature('ticket');
 $('giveTrip').onclick=()=>special('ticket');
 $('boardCar').onclick=()=>$('firstTrip').click();
 $('evening').onclick=()=>$('eveningChoice').showModal();
 for(const d of document.querySelectorAll('.windowChoice')){
  d.querySelector('.deskClose').onclick=()=>d.close();
  d.onclick=e=>{
   const r=d.getBoundingClientRect();
   if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
  }
 }
 $('lines').addEventListener('click',e=>{
  if(!e.target.closest('button'))return;
  if(!$('welcome').hidden){enter();music.start()}
  if(director.active())director.end();
  if(guide.active())stopGuide()
 },true);
 for(const btn of desk.querySelectorAll('[data-trip]')){
  const key=btn.dataset.trip;btn.hidden=!feature(key);
  btn.onclick=()=>{desk.close();special(key)}
 }
 desk.querySelector('.deskClose').onclick=()=>desk.close();
 desk.onclick=e=>{
  if(e.target===desk){
   const b=desk.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)desk.close()
  }
 };
}
function route(){
 const key=location.hash.slice(1);
 if(key==='night'||key==='story'){
  if(festive)$('home').click();else{enter();tours.board(0)}
  if(key==='night')$('eveningChoice').showModal();
  return
 }
 const idTrip=key.split('=')[0];
 if(key.startsWith('view=')&&restorePosition(key.slice(5)))return;
 if(/^(frame|house)=/.test(key)&&photos.visit(key.slice(6),key.startsWith('house=')))return;
 if(key==='photos'||/^(photo|compare|details)=/.test(key)){
  aerial('island');slug(key);
  requestAnimationFrame(()=>{if(location.hash==='#'+key)photos.open(key.split('=')[1],idTrip)});return
 }
 if(key==='feedback'){location.replace('feedback/');return}
 if(key==='lines'){
  tours.board(0);slug('lines');
  requestAnimationFrame(()=>{if(location.hash==='#lines')tours.choose()});return
 }
 if(available.includes(idTrip)&&feature(idTrip)){
  const hash=location.hash;
  aerial('island');history.replaceState(null,'',hash);
  special(idTrip,hash);return
 }
 if(key==='stories'){
  aerial('castle');slug('stories');
  requestAnimationFrame(()=>{if(location.hash==='#stories')$('winterDesk').showModal()});return
 }
 if(key==='then-now'||key==='type'){
  const dest=key;
  aerial(dest==='then-now'?'island':'castle');slug(dest);
  requestAnimationFrame(()=>{if(location.hash==='#'+dest)dest==='then-now'?guide.openHistory():$('type').showModal()});
  return
 }
 if(key==='bridges'){aerial('island');hunt.show();return}
 if(key==='map'||key==='book'||key==='kaliningrad'||/^address=[a-z0-9_-]+$/i.test(key)){
  aerial('castle');slug(key);
  requestAnimationFrame(()=>{if(location.hash==='#'+key)$('openMap').click()});
  return
 }
 if(key==='midnight'){
  aerial('castle');slug('midnight');
  requestAnimationFrame(()=>{if(location.hash==='#midnight')memories.openCelebration()});
  return
 }
 if(key==='fpv-film'){aerial('castle');slug('fpv-film');watch(true);return}
 if(key==='fpv'){startTour(true);return}
 if(key==='flight'){startTour();return}
 const seat=/^tram(-exchange|-ring)?-(right|left|rear|sky)$/.exec(key);
 if(seat){
  tours.board(seat[1]==='-ring'?2:seat[1]?1:0);
  tours.selectView(['right','left','rear','sky'].indexOf(seat[2])+2);return
 }
 if(/^(tram|horse)(-exchange|-ring)?(-cab)?$/.test(key)){
  tours.board(key.includes('ring')?2:key.includes('exchange')?1:0,0,key.startsWith('horse')?'carriage':'tram',key.endsWith('cab'));return
 }
 if(key==='car'){aerial('castle');transport('car');return}
 if(key==='ice'||key==='boat'){aerial('island');weather=key==='ice'?2:3;environment(true);transport('boat');return}
 const id=slugs.indexOf(key)>=0?slugs.indexOf(key):/^p\d+$/.test(key)?Number(key.slice(1)):-1;
 if(id>=0&&id<nav.entries.length)jump(id);
 else aerial(key==='island'?'island':'castle')
}
function story(){
 const [n,d,,,,,text]=nav.entries[selected];
 $('placeName').textContent=d;$('placeTitle').textContent=n;
 $('description').textContent=text||'Название и положение улицы взяты с городского плана 1905 года. Точка привязана к подписи на плане.';
 $('placePhotos').hidden=!photos.place(selected);
 $('story').showModal()
}
function transport(mode){
 if(mode==='tram'||mode==='carriage'){
  if(mode===state.mode){tours.choose();return}
  const west=overview==='island'||!overview&&[3,4,8,13,17,18].includes(selected);
  const stop=overview?0:west?({13:1,3:2,8:2,17:3,18:3,4:4}[selected]||0):({7:1,14:2,2:3,16:4,10:5}[selected]||0);
  tours.board(west?1:0,stop,mode);
 }else if(mode==='car'){
  if(mode===state.mode)return;
  if(overview)jump(overview==='island'?3:0);
  if(state.mode==='boat')move(state.x,state.z);
  const pos=parking(nav,state.x,state.z,state.yaw);
  if(!pos){msg('Выберите на карте более широкую улицу');return}
  [state.x,state.z]=pos;
  Object.assign(state,{heading:state.yaw,steer:0,speed:0,spin:0,h:3.47,pitch:-.23});
  setMode(mode);label(closest(...pos));slug('car');msg('Авто · Вперёд и назад — газ и реверс, влево и вправо — руль')
 }else if(mode==='boat'){
  const atStart=overview||!nav.nearest(state.x,state.z,'boat',90);
  if(atStart){move(X(855),Z(789.8),'boat');state.yaw=2.087}
  else {move(state.x,state.z,'boat');state.yaw=2.06}
  slug(weather===3?'ice':'boat');
  msg(weather===3?'Коньки · Разгонитесь и скользите по льду':'Лодка · Вперёд по направлению взгляда')
 }else if(mode==='fly'){
  if(state.mode==='fly')return;
  state.h=58;state.pitch=-.39;setMode(mode);label(selected);positionLink();
  msg('Высота · Q и E или колёсико мыши')
 }else if(overview)jump(overview==='castle'?0:2);
 else if(state.mode!=='walk'){
  if(riding()){$('leave').click();return}
  if(!move(state.x,state.z))jump(selected);else slug('p'+selected)
 }
}
function step(dx,dz){
 const pieces=Math.ceil(hypot(dx,dz)/.27);
 if(!pieces)return;
 dx/=pieces;dz/=pieces;
 for(let j=0;j<pieces;j++){
  const {x,z,mode}=state;
  if(nav.valid(x+dx,z+dz,mode)){state.x+=dx;state.z+=dz}
  else if(nav.valid(x+dx,z,mode))state.x+=dx;
  else if(nav.valid(x,z+dz,mode))state.z+=dz
 }
}
function motion(dt){
 if(era?.update(dt)||travel(dt))return;
 if(touring){
  if(keys('KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyE','KeyQ'))endTour();
  else{
   if(!paused&&scrubPointer===null){
    if(!flightStarted){
     flightStarted=true;
     dispatchEvent(new Event(skyFlying?'kl:fpv_start':'kl:flight_start'))
    }
    elapsed=(elapsed+dt)%(skyFlying?nightDuration:duration);
    follow();
   }
   return
  }
 }
 if(riding()){
  if(boardingView?.base&&tours.snapshot().view===0)Object.assign(state,boardingView.base);
  if(director.scenic()&&guide.focus.automatic())stopAutoRide();
  tours.update(dt);director.update(dt);
  const ride=tours.snapshot();
  if(voiceLine!==ride.line)voiceLabel();
  if(guide.active()){guide.update(ride);if(!guide.active())voiceLabel()}
  narrative?.update(dt,first.active()||director.scenic());
  first.update(ride,dt);
  turn?.update(ride,narrative.active()&&!calm());
  if(boardingView){
   const b=boardingView;
   if(ride.view||ride.stop||director.active()||!narrative.active()){boardingView=null;return}
   if(!ride.paused)b.t=Math.min(1,b.t+dt/1.65);
   b.base={yaw:state.yaw,pitch:state.pitch};
   const v=1-b.t*b.t*(3-2*b.t);
   state.yaw+=atan2(sin(b.yaw-state.yaw),cos(b.yaw-state.yaw))*v;
   state.pitch+=v*(b.pitch-state.pitch);
   if(!v)boardingView=null
  }
  return
 }
 let forward=keys('KeyW','ArrowUp')-keys('KeyS','ArrowDown')+mz;
 let right=keys('KeyD','ArrowRight')-keys('KeyA','ArrowLeft')+mx;
 if(state.mode==='car'){drive(state,nav,forward,right,keys('Space'),dt);return}
 const fly=state.mode==='fly',boat=state.mode==='boat';
 // Continue the same height transition if a passenger takes control
 // while the river is freezing or thawing.
 if(boat)state.h+=clamp((weather===3?-1.73:-2.17)-state.h,-dt,dt);
 if(boat&&weather===3){
  const a=state.yaw,q=dt*7/Math.max(1,hypot(forward,right));
  iceX=(iceX+q*(sin(a)*forward+cos(a)*right))*Math.exp(-dt*.96);
  iceZ=(iceZ+q*(sin(a)*right-cos(a)*forward))*Math.exp(-dt*.96);
  step(iceX*dt,iceZ*dt);return
 }
 const fast=keys('ShiftLeft','ShiftRight');
 let speed=(fly?clamp(state.h*.26,14,54):boat?5.5:2.55)*(fast?2.45:1)*dt/Math.max(1,hypot(forward,right));
 if(fly){
  const dh=keys('KeyE')-keys('KeyQ')+lift;
  if(dh)state.h=clamp(state.h+dt*dh*(fast?66:34),5,420)
 }
 if(!forward&&!right)return;
 let a=state.yaw;
 step((sin(a)*forward+cos(a)*right)*speed,(sin(a)*right-cos(a)*forward)*speed);
 if(overview)label(selected)
}
function look(dx,dy){
 const v=PI/Math.max(innerHeight,480)*.8;
 if(riding()){
  if(boardingView?.base)Object.assign(state,boardingView.base);
  boardingView=null;director.manual();tours.look(dx*v)
 }
 else state.yaw+=dx*v;
 state.pitch=clamp(state.pitch-dy*v,-1.51,1.48)
}
function streetAt(x,y){
 if(riding())return;
 const p=world.camera.position;
 vec.set(2*x/innerWidth-1,1-2*y/innerHeight,.5).unproject(world.camera).sub(p).normalize();
 if(vec.y>=-.008)return;
 const t=((state.mode==='boat'?-3.37:0)-state.h)/vec.y;
 if(t>840)return;
 const a=state.x+vec.x*t,b=state.z+vec.z*t;
 const water=nav.cell(a,b)===1;
 if(move(a,b,water?'boat':'walk')){positionLink();msg(water?'На воде':'Пешком')}
}
function changeSeason(){
 if(festive)holiday=[time,weather];else classic=[time,weather];
 festive=!festive;
 [time,weather]=festive?holiday:classic;
 environment(null);
 if(state.mode==='walk'&&!nav.valid(state.x,state.z)){
  const spot=nav.nearest(state.x,state.z);
  if(spot)[state.x,state.z]=spot
 }
 if(festive&&state.mode==='car'){
  const spot=parking(nav,state.x,state.z,state.heading);
  if(spot)[state.x,state.z]=spot
 }
 const link=new URL(location.href);
 if(festive)link.searchParams.delete('season');else link.searchParams.set('season','classic');
 history.replaceState(null,'',link);
 msg(festive?'Новогодний Кёнигсберг':'Обычная прогулка')
}
function environment(air,cycle=false){
 if(air===true)weather=(weather+1)%4;
 if(air===false)time=(time+1)%4;
 world.environment(time,weather,festive,cycle);
 $('festive').setAttribute('aria-pressed',String(festive));
 const boat=document.querySelector('#modes [data-mode=boat]');
 icon(boat.firstElementChild,weather===3?'skate':'boat');
 boat.lastChild.textContent=weather===3?'Коньки':'Лодка';iceX=iceZ=0;
 if(state.mode==='boat'){slug(weather===3?'ice':'boat');setAutoButton(autoActive)}
 $('time').lastElementChild.textContent=timeNames[time];
 icon($('time').firstElementChild,['dawn','sun','dusk','moon'][time]);
 icon($('weather').firstElementChild,['cloud','fog','rain','snow'][weather]);
 $('weather').classList.toggle('on',!!weather);
 $('weather').title=weatherNames[weather]+' · P';
 if(air!==null)msg(timeNames[time]+' · '+weatherNames[weather])
}
function reset(){
 down.clear();lift=mx=mz=0;scrubPointer=null;
 $('stick').firstElementChild.style.transform=''
}
let voiceLine=-1;
function voiceLabel(){
 voiceLine=tours.snapshot().line;
 const on=guide.active();
 $('listen').setAttribute('aria-pressed',String(on));
 $('listen').title=on?'Завершить экскурсию':tours.snapshot().line===2?'Слушать экскурсию вокруг замка':'Экскурсия от замка';
 $('listen').setAttribute('aria-label',$('listen').title);
 $('tripVoice').lastElementChild.textContent=$('listen').title
}
function stopGuide(){first?.cancel();turn?.stop();narrative?.stop();if(guide?.active()){guide.stop();voiceLabel()}}
function excursion(line=0,quiet=false){
 director.end();stopGuide();tours.board(line,0,'tram');
 if(!quiet)music.start();
 guide.start(line,quiet);voiceLabel();
 if(line===0){narrative?.start();loadTurn()}
}
function beginTrip(quiet=false){
 const view={yaw:state.yaw,pitch:state.pitch,t:0};
 const programme=first.offered();
 enter();excursion(0,quiet);
 if(programme){first.start();coverProgramme()}
 if(!calm())boardingView=view
}
function enter(){
 if(!$('welcome').hidden){
  // The cover borrows a stationary tram. It is not a ride to resume when
  // someone chooses a photo, walk or map from the opening menu.
  leavingCover=true;queueMicrotask(()=>{leavingCover=false});
  if(ready&&(!location.hash||location.hash==='#story'||location.hash==='#night')&&!history.state?.klPanel)history.pushState(null,'',location.href);
  tours.shot(0)
 }
 $('welcome').hidden=true;$('hud').hidden=false;reset()
}
function setSky(sky,cycle=false){
 time=sky.time??time;weather=sky.weather??weather;festive=sky.festive??festive;
 environment(null,cycle)
}
function joinMidnight(){
 // The live view stays in winter when the visitor shares or reloads it.
 // A preview, in contrast, restores the visitor's previous sky.
 if(!festive){
  classic=[time,weather];
  const url=new URL(location.href);
  url.searchParams.delete('season');
  history.replaceState(history.state,'',url)
 }
 setSky({time:3,weather:3,festive:true});
 // The music player can run separately from the city and its bells.
 if(!music.active())music.start();
 else if(!music.streetVolume()&&+$('cityRange').value)music.cityOn(true)
}
function controls(){
 const canvas=world.canvas;
 $('cityPhotos').onclick=$('deskPhotos').onclick=()=>{
  music.open(false);$('winterDesk').close();reset();photos.open()
 };
 $('placePhotos').onclick=()=>{$('story').close();photos.open(photos.place(selected))};
 const seats=createSeats(tours,director,music);
 $('tour').onclick=toggleAuto;
 for(const id of ['night','lastTrip'])$(id).addEventListener('click',stopAutoRide,true);
 $('followStory').addEventListener('click',stopAutoRide);
 $('coverFlight').onclick=event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();enter();startTour(true,true)
 };
 $('skyTrip').onclick=$('deskFlight').onclick=()=>{
  $('winterDesk').close();$('eveningChoice').close();enter();startTour(true,true)
 };
 $('flySound').onclick=()=>{
  director.skySound();$('flySound').hidden=true;
  if(paused)playPause(false)
 };
 $('play').onclick=()=>{
  if(elapsed>=+$('seek').max)elapsed=0;
  playPause(!paused);director.reveal()
 };
 // Keep playback still under the thumb without changing the pause button.
 // A drag can finish outside the slider or be cancelled by the OS.
 const seek=$('seek');
 seek.onpointerdown=e=>{if(e.isPrimary&&e.button===0)scrubPointer=e.pointerId};
 seek.oninput=()=>{elapsed=+seek.value;follow()};
 function releaseSeek(e){
  if(scrubPointer!==e.pointerId)return;
  scrubPointer=null;director.reveal()
 }
 for(const type of ['pointerup','pointercancel'])addEventListener(type,releaseSeek,true);
 $('stop').onclick=closeTour;
 const open=atlas(nav,state,()=>selected,jump,(x,z,mode)=>{
  if(!move(x,z,mode))return false;
  positionLink();return true
 });
 $('castle').onclick=()=>aerial('castle');
 $('home').onclick=()=>{
  if(!festive){aerial('castle');return}
  returnTrip?.remember();
  ++launchId;director.end();stopGuide();music.open(false);dawn?.stop();reset();
  coverYawReset=true;coverLight=coverSecond=-1;coverCalendar();
  tours.board(0);$('hold').click();frameCover();slug('');
  $('hud').hidden=true;$('hud').classList.remove('clean');$('welcome').hidden=false;
  returnTrip?.display();$('firstTrip').focus({preventScroll:true})
 };
 $('island').onclick=()=>aerial('island');
 $('prev').onclick=()=>jump((selected+places.length-1)%places.length);
 $('next').onclick=()=>jump((selected+1)%places.length);
 $('info').onclick=story;
 $('go').onclick=()=>{
  if(overview)jump(overview==='castle'?0:2);
  else if(selected<4)jump([1,2,3,8][selected]);else story()
 };
 modes.forEach(b=>b.onclick=()=>transport(b.dataset.mode));
 $('festive').onclick=changeSeason;
 $('time').onclick=()=>environment(false);
 $('weather').onclick=()=>environment(true);
 $('quality').value=world.getQualityMode();
 $('quality').onchange=e=>{world.setQuality(e.target.value);redraw=true};
 // Resizing clears the WebGL framebuffer even when a dialog has stopped time.
 addEventListener('resize',()=>{redraw=true});
 $('concert').addEventListener('dismiss',director.reveal);
 $('captions').onclick=()=>$('captions').setAttribute('aria-pressed',String(guide.toggleCaptions()));
 $('tripVoice').onclick=$('listen').onclick=()=>{
  music.open(false);
  if(guide.active()){stopGuide();msg('Экскурсия завершена');return}
  if(state.mode==='tram'){
   const r=tours.snapshot();
   if(r.stop||r.dir<0||!r.wait){$('narrationChoice').showModal();return}
  }
  excursion(state.mode==='tram'?tours.snapshot().line:0)
 };
 $('compare').onclick=()=>{music.open(false);guide.openHistory()};
 $('thenNow').onclick=()=>{$('winterDesk').close();guide.openHistory()};
 $('restartVoice').onclick=()=>{$('narrationChoice').close();excursion(tours.snapshot().line)};
 $('keepRide').onclick=()=>$('narrationChoice').close();
 $('lettering').onclick=e=>{e.preventDefault();$('guide').close();$('type').showModal()};
 $('photoPair').onclick=()=>{$('guide').close();guide.openHistory()};
 $('typeInput').oninput=e=>{
  for(const el of $('type').querySelectorAll('h2,em,h3')){
   el.dataset.sample??=el.textContent;el.textContent=e.target.value.trim()||el.dataset.sample
  }
 };
 $('event').onclick=()=>memories.openCelebration();
 $('postcard').onclick=()=>memories.openCard();
 $('wholeTrip').onclick=()=>{
  $('itinerary').close();enter();excursion(0);first.start();coverProgramme()
 };
 $('firstTrip').onclick=()=>{
  coverCalendar();if(january)return special('dawn');
  beginTrip()
 };
 $('lastTrip').onclick=()=>{$('eveningChoice').close();enter();if(state.mode!=='tram')tours.board(0);slug('tram');director.start()};
 $('freeWalk').onclick=()=>{enter();jump(0)};
 $('sound').addEventListener('click',()=>{if(narrative?.active()||first.active())guide.setMuted(!music.active());else if(!music.active())stopGuide()});
 $('help').onclick=()=>$('guide').showModal();
 for(const d of document.querySelectorAll('dialog.paper,#atlas')){
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
  });
  d.addEventListener('close',reset)
 }
 if(!document.fullscreenEnabled)$('full').hidden=true;
 $('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{msg('Полный экран недоступен')}
 };
 document.onfullscreenchange=()=>icon($('full').firstElementChild,document.fullscreenElement?'shrink':'full');
 $('engine').textContent=document.documentElement.dataset.engine+' · '+document.documentElement.dataset.spatial;
 $('change').href=(world.gpu?'?engine=webgl':'?engine=gpu')+location.hash;
 $('change').textContent=world.gpu?'Включить WebGL2':'Проверить WebGPU';
 $('guide').addEventListener('toggle',()=>{
  const link=new URL(location.href);
  link.searchParams.set('engine',world.gpu?'webgl':'gpu');
  $('change').href=link
 });
 document.addEventListener('close',e=>{
  if(e.target.open)return;
  director.reveal();reset()
 },true);
 addEventListener('hashchange',()=>{
  ++launchId;stopGuide();glass?.close();dawn?.stop();music.open(false);
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  $('hud').classList.remove('clean');
  // Back from the evening chooser can already be on the cover. Its parked
  // tram should never become a saved journey just because the URL changed.
  if(!location.hash&&festive&&!$('welcome').hidden)return;
  enter();
  if(returnTrip?.fromHistory())return;
  if(!location.hash&&festive)$('home').click();else route()
 });
 addEventListener('keydown',e=>{
  if($('load').dataset.wlLost)return;
  if(e.isComposing||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||!$('welcome').hidden)return;
  if(e.repeat&&['KeyH','KeyM','KeyF','KeyP','KeyN','KeyT','Slash','KeyC','KeyV'].includes(e.code))return;
  if(e.code==='Tab')$('hud').classList.remove('clean');
  if(state.mode==='tram'&&(!modal()||$('seats').open)&&!e.target.matches('input,select,textarea')&&seats.shortcut(e))return;
  if(modal()){if(e.code==='KeyM'&&$('atlas').open&&e.target!==$('search'))$('atlas').close();return}
  if(e.code==='Escape'){
   if($('hud').classList.contains('clean')){$('hud').classList.remove('clean');return}
   if(!$('concert').hidden){music.open(false);return}
   if(touring){closeTour();return}
   if(director.scenic()){stopAutoRide();return}
   if(journey){stopJourney();return}
   if(director.active()){director.end();return}
  }
  if(e.target.matches('input,select,textarea')||e.code==='Space'&&e.target.matches('button:focus-visible'))return;
  if(riding()&&['Space','KeyC'].includes(e.code)){
   e.preventDefault();if(!e.repeat)$(e.code==='Space'?'hold':'cab').click();return
  }
  if(state.mode==='car'&&e.code==='Space')e.preventDefault();
  if(touring&&e.code==='Space'){e.preventDefault();if(!e.repeat)$('play').click();return}
  if(touring&&e.target===$('seek')&&e.code.startsWith('Arrow'))return;
  down.add(e.code);
  if(e.code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;
  if(e.code==='KeyM')open();
  if(e.code==='KeyH')$('hud').classList.toggle('clean');
  if(e.code==='Escape')$('hud').classList.remove('clean');
  if(e.code==='KeyF')$('full').click();
  if(e.code==='KeyN')changeSeason();
  if(e.code==='KeyT')environment(false);
  if(e.code==='KeyP')environment(true);
  if(e.code==='Slash')$('help').click();
 });
 addEventListener('keyup',e=>down.delete(e.code));
 addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{reset();if(document.hidden)mixWheels(state,false)});
 let drag=null,tap=null;
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  if($('hud').classList.contains('clean')){$('hud').classList.remove('clean');return}
  stopJourney();
  if(skyFlying)return;
  endTour();
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0}
 };
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.d+=hypot(dx,dy);
  look(dx,dy);drag.x=e.clientX;drag.y=e.clientY
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.d<6){
   if(photos.hit(e.clientX,e.clientY)){drag=tap=null;return}
   if(tap&&performance.now()-tap.t<350&&hypot(tap.x-e.clientX,tap.y-e.clientY)<25){
    streetAt(e.clientX,e.clientY);tap=null
   }else tap={x:e.clientX,y:e.clientY,t:performance.now()}
  }
  drag=null
 };
 canvas.onwheel=e=>{
  e.preventDefault();
  if(skyFlying){director.reveal();return}
  endTour();
  if(state.mode==='fly')state.h=clamp(state.h*Math.exp(e.deltaY*.00125),5,420);
  else if(e.deltaY&&!riding()&&state.mode!=='car'){
   stopJourney();
   step(-sin(state.yaw)*e.deltaY*.011,cos(state.yaw)*e.deltaY*.011)
  }
 };
 [...$('vertical').children].forEach((b,i)=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);lift=i?-1:1;state.h=clamp(state.h+3*lift,5,420)};
  b.onlostpointercapture=()=>lift=0
 });
 const stick=$('stick');
 stick.onpointerdown=e=>{stopJourney();stick.setPointerCapture(e.pointerId);stick.onpointermove(e)};
 stick.onpointermove=e=>{
  if(!stick.hasPointerCapture(e.pointerId))return;
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const q=Math.max(r.width*.35,hypot(x,y));
  mx=x/q;mz=-y/q;stick.firstElementChild.style.transform='translate('+mx*24+'px,'+(-mz*24)+'px)'
 };
 stick.onlostpointercapture=()=>{mx=mz=0;stick.firstElementChild.style.transform=''}
}

// Keep the tram above the boarding panel even after the phone rotates.
let welcomeYaw=0,coverYawReset=true;
function frameCover(){
 // Place the front of the tram to the right of the invitation in landscape.
 if(coverYawReset){welcomeYaw=state.yaw;coverYawReset=false}
 state.yaw=welcomeYaw-(innerWidth>=innerHeight?Math.min(.37,.22*innerWidth/innerHeight):0);
 state.pitch=innerWidth<innerHeight?(innerHeight<680?-.668:-.622):-.224
}
let last=0,lastMini=0,prev,redraw=true;
function frame(now){
 if($('load').dataset.wlLost){
  // A lost context cannot display the next stop or flight frame.
  last=now;redraw=true;mixWheels(state,false);
  if(guide.active())guide.update({...tours.snapshot(),paused:true});
  requestAnimationFrame(frame);return
 }
 if(ready&&(director.active()||!$('welcome').hidden)&&now-last<31){requestAnimationFrame(frame);return}
 const dt=clamp((now-last)/1000,0,.08);last=now;
 photos.update(state,!$('hud').hidden&&!$('hud').classList.contains('clean')&&$('welcome').hidden&&!director.active()&&!touring&&['tram','carriage','walk','car'].includes(state.mode));
 if(modal()&&!document.hidden&&redraw){
  const view=guide.active()&&state.mode==='tram'?guide.view(state,tours.snapshot(),0):state;
  world.renderFrame(view,seconds,0)
 }else if(!modal()&&!document.hidden&&!$('welcome').hidden){
  seconds+=dt;coverCalendar();frameCover();world.renderFrame(state,seconds,dt);memories.update(dt)
 }else if(!modal()&&!document.hidden){
  seconds+=dt;motion(dt);ticket?.update(dt);dawn?.update(dt);
  if(guide.active()&&state.mode==='tram'){
   world.renderFrame(guide.view(state,tours.snapshot(),dt),seconds,dt);
   guide.focus.finish(world.canvas)
  }else world.renderFrame(state,seconds,dt);
  glass?.update(dt);
  memories.update(dt);
  if(refresh||now-lastMini>125){
   hunt.check();
   const {x,z,yaw,mode}=state;
   if(!prev||refresh||hypot(prev.x-x,prev.z-z)>1||Math.abs(yaw-prev.yaw)>.04){
    const [u,v]=M(x,z);
    if(!refresh&&!overview&&mode!=='fly'&&!touring&&!riding()){
     const entry=nav.entries[selected];
     if(hypot(X(entry[2])-x,Z(entry[3])-z)>84){
      const id=closest(x,z);
      if(id!==selected&&hypot(X(places[id][2])-x,Z(places[id][3])-z)<70)label(id)
     }
    }
    nav.draw($('mini'),u,v,mode==='fly'?1.68:2.9,u,v,yaw,true,selected);
    prev={x,z,yaw};refresh=false
   }
   lastMini=now
  }
 }
 if(!document.hidden)redraw=false;
 mixWheels(state,!modal()&&!document.hidden,dt);
 if(!ready){
  ready=true;progress(100);$('hud').hidden=landing;$('welcome').hidden=!landing;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   document.body.dataset.ready='true';
   dispatchEvent(new Event('kl:interactive'));
   window.klDeparture?.commit((quiet,flight)=>{
    if(!landing||$('welcome').hidden)return;
    if(!flight)return beginTrip(quiet);
    // The tap unlocked the music context, but fullscreen needs a fresh gesture.
    enter();startTour(true);playPause(false);
    if(!quiet){music.start();$('flySound').hidden=true}
   });
   $('load').style.opacity=0;$('load').style.pointerEvents='none';
   setTimeout(()=>$('load').hidden=true,480)
  }))
 }
 requestAnimationFrame(frame)
}
function progress(n){
 $('status').textContent=(n<30?'Загружаем город':n<85?'Собираем кварталы':'Открываем панораму')+' · '+n+'%';
 document.querySelector('.line div').style.width=n+'%'
}
const cinema=$('film'),fpv=$('fpvFilm'),tramFilm=$('tramFilm'),chapters=$('filmChapters');
const chaptersByTime=[...chapters.querySelectorAll('button')];
function watch(castle){
 $('guide').close();$('winterDesk').close();
 const own=castle?fpv:tramFilm,other=castle?tramFilm:fpv;
 other.pause();other.hidden=true;
 if(castle&&!fpv.hasAttribute('src')){
  // Load the long film only when requested, even on a metered connection.
  fpv.poster='media/castle-fpv.jpg';
  const sub=document.createElement('track');
  sub.kind='subtitles';sub.label='Русский';sub.srclang='ru';sub.default=true;
  sub.src='media/castle-fpv.ru.vtt';fpv.append(sub);
  fpv.src='media/castle-fpv.mp4'
 }
 $('filmError').hidden=true;
 $('fpvTab').setAttribute('aria-pressed',String(castle));
 $('tramTab').setAttribute('aria-pressed',String(!castle));
 chapters.hidden=!castle;own.hidden=false;
 if(!cinema.open)cinema.showModal();
 // A failed media element keeps its error until the resource is reselected.
 if(own.error)own.load();
 own.play().catch(()=>{}) // Native play controls remain available if autoplay is blocked.
}
for(const v of [fpv,tramFilm])v.onerror=()=>{
 if(!v.hidden){$('filmError').hidden=false;$('filmError').querySelector('a').href=v.src}
};
fpv.ontimeupdate=()=>{
 for(const [i,btn] of chaptersByTime.entries()){
  const here=fpv.currentTime>=+btn.dataset.sec&&(!chaptersByTime[i+1]||fpv.currentTime<+chaptersByTime[i+1].dataset.sec);
  if(here)btn.setAttribute('aria-current','true');else btn.removeAttribute('aria-current')
 }
};
for(const btn of chaptersByTime)btn.onclick=()=>{
 if(fpv.error)watch(true);
 fpv.currentTime=+btn.dataset.sec+.3;
 fpv.play().catch(()=>{})
};
cinema.querySelector('.close').onclick=()=>cinema.close();
cinema.onclose=()=>{
 if(cinema.open)return;
 fpv.pause();tramFilm.pause();
 if(location.hash==='#fpv-film')slug('castle')
};
for(const id of ['deskFpv','fallbackFpv','fpvTab','filmButton'])$(id).onclick=e=>{e.preventDefault();watch(true)};
$('watch').onclick=$('preview').onclick=$('tramTab').onclick=e=>{e.preventDefault();watch(false)};
async function start(){
 world=await makeWorld($('city'),progress);nav=world.nav;window.klLoading?.attach(world);
 photos=createAlbum(world,(key,pos,id,wide)=>{
  enter();dawn?.stop();
  if(wide){
   // Street-level viewpoints. Rooflines and widths are approximate, so these
   // never imply a pixel-registered overlay with a scanned photograph.
   const views={
    schmiede:[909,841,929,833,6],hohe:[1087,1291,1089,1309,4.2],
    'alt-rathaus':[921,763,928.17,780.435,21],
    bank:[770.1,932.6,776.9,910.3,12],langgasse:[784.02,904.14,828.76,816,8],
    rathaus:[835.12,874.34,841.96,882.72,10],albertina:[945.63,893.26,955.77,891.28,9],
    'altstadt-3':[914.56,758.87,908.04,764.21,9.5],'altstadt-4':[921.05,795.07,914.65,783.97,10],
    'castle-gate':[981,703.4,963,699,10],'castle-yard':[936,700,903,689,18],
    cathedral:[919,904,934,907,20],exchange:[763,951.6,772.89,954.29,11],synagogue:[1027,958,1049,954,19]
   };
   const [u,v,a,b,h]=views[key];
   if(!move(X(u),Z(v),'walk',id))return;
   state.yaw=atan2(X(a)-state.x,state.z-Z(b));
   state.pitch=atan2(h-state.h,hypot(X(a)-state.x,Z(b)-state.z));
   slug('house='+key);return
  }
  if(!move(pos.x,pos.z,'walk',id<0?null:id))return;
  state.yaw=pos.yaw;state.pitch=pos.pitch;slug('frame='+key);
  msg('Нажмите на фотографию, чтобы рассмотреть её')
 },(view,canvas)=>world.photograph(view,state,seconds,canvas),view=>{
  enter();dawn?.stop();setMode('fly');
  Object.assign(state,view,{roll:0});label(closest(view.x,view.z));
  positionLink()
 });
 hunt=bridgeHunt(nav,state,jump,msg);
 tours=transportTours(world,state,{setMode,slug,label,move,positionLink,excursion,manual:()=>{stopAutoRide();guide?.focus.manual()},
  transferring:()=>first?.transferring(),circuit:()=>director.circuit(),fixedView:()=>director.fixedView()});
 comfort();
 let wasCalm=calm();
 addEventListener('kl:comfort',()=>{
  const nowCalm=calm();
  if(nowCalm&&!wasCalm){boardingView=null;stopAutoRide();stopJourney()}
  wasCalm=nowCalm
 });
 music=concert(msg,()=>festive);
 guide=createGuide({msg,duck:on=>music.duck('guide',on)});
 director=createDirector({tours,state,music,nightSky:t=>setSky({time:t,weather:3,festive:true},!dawn?.active()),stopGuide,msg});
 first=createFirst({tours,state,guide,music,msg,calm,voiceLabel,scenic:director.scenic,resumeRide:resumeAutoRide});
 coverProgramme();bindPresent({guide,tours,msg});
 narrative=createStory({tours,state,guide,music,msg,openGift:()=>special('ticket'),openEra:()=>special('era')});
 memories=createMemories({
  world,state,msg,move,setMode,label,slug,enter,getSky:()=>({time,weather,festive}),setSky,joinMidnight,
  duck:on=>music.duck('event',on),hasSound:music.active,streetVolume:music.streetVolume,getAudioContext:music.context,nextMusic:music.next,
  getRide:()=>riding()?tours.snapshot():null,restoreRide:tours.restore
 });
 environment(null);
 const reloadSeat=!landing&&history.state?.klRide;
 if(landing){coverCalendar();tours.board(0);$('hold').click();frameCover()}
 else route();
 controls();deskControls();memories.restore();
 returnTrip=createReturn({tours,state,enter,stopGuide,director,showMode:()=>riding()&&$('welcome').hidden,msg,
  context:()=>({guided:guide.active(),firstRun:first.active(),scenic:director.scenic(),follow:guide.focus.chosen(),story:narrative.active(),at:narrative.seconds()}),
  place:()=>!touring&&!overview&&position(),
  goToPlace(value){
   if(!restorePosition(value))return false;
   positionLink();return true
  },
  near:(x,z)=>nav.entries[closest(x,z)][0],
  continueStory(saved){
   if(saved.scenic===true)resumeAutoRide();
   if(saved.guided&&saved.mode==='tram'&&saved.dir===1){
    guide.start(saved.line,!music.active(),saved.follow??saved.view===0);
    guide.update(tours.snapshot());voiceLabel();
    if(saved.story){narrative.resumeStory(saved.at);loadTurn(true)}
   }
   if(saved.firstRun)first.restore();
  }
 });
 if(reloadSeat)returnTrip.fromHistory(reloadSeat);
 initHistory({nav,state,photos,jump,getSelected:()=>selected});
 dialogHistory(returnTrip);
 if(landing&&location.hash==='#night')$('eveningChoice').showModal();
 progress(94);frame(performance.now())
}
// A shared film link should also work on machines unable to create a WebGL context.
async function launchCity(){
 if(location.hash==='#fpv-film'){
  $('status').textContent='Полёт над Королевским замком';
  const early=window.klLoading?.flightFilm;
  if(early){
   // The independent player already handled this link while the modules loaded.
   await early;
   if(location.hash==='#fpv-film')slug('castle')
  }else{
   watch(true);
   const leave=()=>cinema.close();
   window.addEventListener('hashchange',leave);
   await new Promise(resolve=>cinema.addEventListener('close',resolve,{once:true}));
   window.removeEventListener('hashchange',leave)
  }
 }
 await start()
}
$('cityApp').dataset.started='true';
launchCity().catch(e=>{
 dispatchEvent(new Event('kl:scene_error'));
 console.error(e);
 // A missing model, map or texture cannot be fixed by changing the renderer.
 if(!e?.asset&&document.documentElement.dataset.engine==='WebGPU'&&!location.search.includes('engine=webgl')){
  const url=new URL(location.href);url.searchParams.set('engine','webgl');location.replace(url);return
 }
 if(window.klLoading){window.klLoading.fail();return}
 $('status').textContent='Не удалось открыть 3D-город';
 $('fallback').hidden=false
})
