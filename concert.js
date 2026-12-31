import {icon} from './icons.js';
import {enableBell,cityVolume} from './rides.js';

const $=id=>document.getElementById(id);
const pieces=[
 ['pregel','Снег над Прегелем',151],
 ['markt','Рождественская ярмарка',146],
 ['dom','Свет в окнах собора',165],
 ['abend','Вечер у ёлки',144],
 ['nacht','Полночь у замка',168],
 ['haltestelle','На пустой остановке',210],
 ['honig','Медовый мост',240],
 ['uhrwerk','Часы в мастерской',200],
 ['kaffee','У окна кофейни',250],
 ['fluss','Зимняя река',270],
 ['fahrgast','Последний пассажир',220],
 ['laternen','Фонари на острове',260],
 ['morgen','Первое утро января',300]
];
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const cycle=i=>(i+pieces.length)%pieces.length;
export function concert(msg,isWinter){
 const air=$('air'),panel=$('concert'),list=$('trackList'),sound=$('sound'),trigger=$('music');
 const prefetched=new Map(),quiet=new Set(),live=new Set(),reload=new Set();
 let compact=!!air.canPlayType('audio/ogg; codecs="opus"')&&new URLSearchParams(location.search).get('music')!=='original';
 const blocked=()=>document.hidden||$('film').open;
 let ctx,bus,now=null,next=null,token=0,index=0,cursor=0,wants=false,playing=false,city=false,hidden=blocked();
 let cityLevel=+$('cityRange').value/100,musicLevel=+$('musicRange').value/100,airToken=0;
 const rows=pieces.map(([,title,secs],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+title+'<time>'+clock(secs)+'</time>';
  b.onclick=()=>i===index?toggle():play(i);
  list.append(b);return b
 });
 function display(){
  rows.forEach((b,i)=>{
   b.setAttribute('aria-current',String(i===index));
   b.firstElementChild.textContent=i===index&&playing?'♫':String(i+1).padStart(2,'0')
  });
  if(!panel.hidden)revealTrack();
  const title=pieces[index][1];
  trigger.title=playing?title+' · Плейлист':'Плейлист · Рождественская музыка';
  trigger.classList.toggle('on',playing);
  $('nowPlaying').textContent=title;
  $('trackToggle').setAttribute('aria-label',wants?'Пауза':'Включить музыку');
  icon($('trackToggle').firstElementChild,wants?'pause':'play');
  sound.setAttribute('aria-pressed',String(city||wants));
  sound.title=city||wants?'Выключить звук':'Включить звук';
  sound.setAttribute('aria-label',sound.title);
  icon(sound.firstElementChild,city||wants?'volume':'mute');
  timeline()
 }
 function timeline(){
  const seek=$('pieceSeek'),p=position();
  if(!seek.matches(':active')){
   seek.max=pieces[index][2];seek.value=p;
   $('pieceTime').textContent=clock(p)+' / '+clock(pieces[index][2])
  }
 }
 function levels(){
  const muted=hidden||!city;
  air.volume=muted?0:Math.min(1,cityLevel*(quiet.size?.52:1.65));
  cityVolume(muted?0:cityLevel*(quiet.size?.32:1));
  if(bus)bus.gain.setTargetAtTime(hidden?0:musicLevel*(quiet.size?.16:1),ctx.currentTime,.22)
 }
 function init(){
  try{
   ctx=enableBell();
   if(!ctx||ctx.state==='closed')return false;
   if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);levels()}
   return true
  }catch{return false}
 }
 function cityOn(on){
  const id=++airToken;
  city=on;levels();
  if(on&&!hidden){
   init();
   // play() alone keeps rejecting after an HTML media network error.
   if(air.error)air.load();
   air.play().catch(()=>{if(id===airToken&&city&&!hidden)msg('Фоновая запись улицы недоступна')})
  }else air.pause();
  display()
 }
 async function download(i,opus){
  const name=pieces[i][0];
  const url=opus?'media/music/compact/'+name+'.ogg':'media/music/'+name+'.mp3?concert28';
  const r=await (window.klFetch??fetch)(url,{cache:reload.has(i)?'reload':'force-cache',signal:AbortSignal.timeout?.(35000)});
  if(opus&&(r.status===404||r.status===410)){
   compact=false;
   return download(i,false)
  }
  if(!r.ok){
   const error=Error(r.status);
   error.busy=r.status===429||r.status>=500;
   throw error
  }
  return {bytes:await r.arrayBuffer(),opus}
 }
 function data(i){
  // Only a small working set, even after a night of listening.
  if(!prefetched.has(i)){
   const req=download(i,compact).catch(err=>{
    if(prefetched.get(i)===req){prefetched.delete(i);reload.add(i)}
    throw err
   });
   prefetched.set(i,req);
   if(prefetched.size>3)prefetched.delete(prefetched.keys().next().value)
  }
  return prefetched.get(i)
 }
 // A rapid sequence of seeks must not keep multiple five-minute PCM buffers
 // decoding together. Superseded jobs skip their turn before allocating audio.
 let decoding=Promise.resolve();
 async function decode(i,id){
  const req=data(i),{bytes,opus}=await req;
  const job=decoding.then(async()=>{
   if(id!==token)return;
   try{
    const buf=await ctx.decodeAudioData(bytes.slice(0));
    // A cut-off file can decode successfully. Allow for rounding and encoder padding.
    if(!(buf.duration>=pieces[i][2]-1))throw Error('Incomplete track');
    reload.delete(i);
    return buf
   }catch(error){
    if(prefetched.get(i)===req)prefetched.delete(i);
    reload.add(i);
    throw error
   }
  });
  decoding=job.then(()=>{},()=>{});
  try{return await job}
  catch(error){
   // Some browsers advertise Opus playback but cannot decode it in Web Audio.
   // Release the decoding queue before requesting the original.
   if(!opus||id!==token)throw error;
   compact=false;
   return decode(i,id)
  }
 }
 function retire(track,seconds){
  if(!track)return;
  const {src,level}=track,t=ctx.currentTime;
  if(t<=track.when||!seconds){
   src.stop(t);track.disconnect();return
  }
  if(track.stop<=t+seconds)return;
  track.stop=t+seconds;
  if(level.gain.cancelAndHoldAtTime)level.gain.cancelAndHoldAtTime(t);
  else level.gain.cancelScheduledValues(t);
  level.gain.setTargetAtTime(0,t,seconds/5);
  src.stop(track.stop)
 }
 function retireAll(seconds){
  // During an overlap the outgoing source is still audible after now changes.
  for(const track of live)retire(track,track===next?Math.min(seconds,.17):seconds);
  now=next=null;preparing=false
 }
 function position(){
  return now?Math.max(0,Math.min(now.length,ctx.currentTime-now.start)):cursor
 }
 function source(i,buf,start,offset,fade){
  const level=ctx.createGain(),src=ctx.createBufferSource();
  src.buffer=buf;src.connect(level);level.connect(bus);
  level.gain.setValueAtTime(0,start);
  level.gain.linearRampToValueAtTime(1,start+fade);
  const track={i,src,level,length:buf.duration,start:start-offset,when:start,disconnect(){
   live.delete(track);src.onended=null;src.disconnect();level.disconnect()
  }};
  src.onended=()=>{
   track.disconnect();
   if(now===track)advance()
  };
  src.start(start,offset);live.add(track);
  return track
 }
 let preparing=false;
 async function prepare(){
  if(!now||next||preparing)return;
  const id=token,old=now,i=cycle(index+1);
  preparing=true;
  try{
   const buf=await decode(i,id);
   if(id!==token||now!==old)return;
   const start=Math.max(ctx.currentTime+.04,old.start+old.length-2.6);
   next=source(i,buf,start,0,1.66)
  }catch{/* advance() retries this download just once at the end of the piece. */}
 }
 function advance(){
  if(!wants||hidden)return;
  if(next){
   now=next;next=null;preparing=false;index=now.i;display()
  }else{now=null;play(cycle(index+1))}
 }
 async function play(i,offset=0,skipped=0,selection={i,offset}){
  const id=++token;
  wants=true;cursor=offset;index=cycle(i);
  retireAll(.48);playing=false;display();
  if(hidden)return;
  if(!init()){pause();msg('Музыка недоступна в этом браузере');return}
  try{
   const buffer=await decode(index,id);
   if(id!==token)return;
   now=source(index,buffer,ctx.currentTime,Math.max(0,Math.min(offset,buffer.duration-.1)),.6);
   playing=true;display()
  }catch(e){
   if(id!==token)return;
   // A busy host won't be helped by downloading twelve more tracks.
   if(!e.busy&&e.name!=='TimeoutError'&&navigator.onLine!==false&&skipped+1<pieces.length)return play(cycle(index+1),0,skipped+1,selection);
   // The whole playlist was unavailable. Retry the passenger's selection.
   index=cycle(selection.i);cursor=selection.offset;
   pause();msg('Музыка недоступна. Проверьте подключение.')
  }
 }
 function pause(temporary=false){
  token++;cursor=position();wants=temporary&&wants;playing=false;
  retireAll(temporary?0:.25);display()
 }
 function toggle(){if(wants)pause();else play(index,cursor)}
 function revealTrack(){
  const b=rows[index],y=b.getBoundingClientRect().top-list.getBoundingClientRect().top;
  if(y<0||y+b.offsetHeight>list.clientHeight)list.scrollTop+=y-(list.clientHeight-b.offsetHeight)/2
 }
 function open(on){
  panel.hidden=!on;if(on){timeline();revealTrack()}if(!on)panel.dispatchEvent(new Event("dismiss"));trigger.setAttribute('aria-expanded',String(on))
 }
 trigger.onclick=()=>open(panel.hidden);
 $('closeMusic').onclick=()=>open(false);
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!trigger.contains(e.target))open(false)});
 $('trackToggle').onclick=toggle;
 $('trackPrev').onclick=()=>play(cycle(index-1));$('trackNext').onclick=()=>play(cycle(index+1));
 $('cityRange').oninput=e=>{cityLevel=+e.target.value/100;if(!city&&cityLevel)cityOn(true);levels()};
 $('musicRange').oninput=e=>{musicLevel=+e.target.value/100;levels()};
 $('pieceSeek').onchange=e=>{cursor=Math.min(+e.target.value, (now?.length||pieces[index][2])-.45);if(wants)play(index,cursor)};
 sound.onclick=()=>{
  if(wants||city){pause();cityOn(false)}
  else{cityOn(true);if(isWinter())play(index,cursor)}
 };
 function sync(){
  if(blocked()===hidden)return;
  hidden=blocked();
  if(hidden){
   pause(true);
   air.pause();levels()
  }else{
   if(city)cityOn(true);else levels();
   if(wants)play(index,cursor)
  }
 }
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe($('film'),{attributes:true,attributeFilter:['open']});
 $('film').addEventListener('toggle',sync);
 $('film').addEventListener('close',sync);
 setInterval(()=>{
  if(now&&!hidden){
   const remaining=now.length-position();
   if(remaining<23&&!next&&!preparing)prepare();
   if(next&&ctx.currentTime>=next.start+.35)advance()
  }
  if(!panel.hidden)timeline()
 },350);
 display();levels();
 return {
  streetVolume:()=>city&&!hidden?cityLevel:0,
  active:()=>wants||city,context:()=>!hidden&&(city&&cityLevel||wants&&musicLevel)?ctx:undefined,open,cityOn,
  start(piece){
   cityOn(true);
   const from=piece?pieces.findIndex(([id])=>id===piece):-1;
   if(from>=0)play(from);else if(!wants)play(index,cursor)
  },
  next(){if(wants)play(cycle(index+1))},
  duck(source,on){if(on)quiet.add(source);else quiet.delete(source);levels()}
 }
}
