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
 const prefetched=new Map(),quiet=new Set();
 let ctx,bus,now=null,next=null,token=0,index=0,cursor=0,wants=false,playing=false,city=false,hidden=false;
 let failures=0,cityLevel=.53,musicLevel=.7;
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
  icon(sound.firstElementChild,city||wants?'volume':'mute')
 }
 function levels(){
  const muted=hidden||!city;
  air.volume=muted?0:Math.min(1,cityLevel*(quiet.size?.52:1.65));
  cityVolume(muted?0:cityLevel*(quiet.size?.32:1));
  if(bus)bus.gain.setTargetAtTime(musicLevel*(quiet.size?.16:1),ctx.currentTime,.22)
 }
 function init(){
  ctx=enableBell();
  if(!ctx)return false;
  if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);levels()}
  return true
 }
 function cityOn(on){
  city=on;levels();
  if(on&&!hidden){
   init();air.play().catch(()=>{if(city&&!hidden)msg('Звуки улицы недоступны')})
  }else air.pause();
  display()
 }
 function data(i){
  // Only a small working set, even after a night of listening.
  if(!prefetched.has(i)){
   const req=fetch('media/music/'+pieces[i][0]+'.mp3?concert28',{cache:'force-cache',signal:AbortSignal.timeout?.(35000)}).then(r=>{
    if(!r.ok)throw Error(r.status);
    return r.arrayBuffer()
   }).catch(err=>{if(prefetched.get(i)===req)prefetched.delete(i);throw err});
   prefetched.set(i,req);
   if(prefetched.size>3)prefetched.delete(prefetched.keys().next().value)
  }
  return prefetched.get(i)
 }
 function retire(track,seconds){
  if(!track)return;
  const {src,level}=track,t=ctx.currentTime;
  src.onended=null;
  level.gain.cancelScheduledValues(t);level.gain.setTargetAtTime(0,t,seconds/5);
  src.stop(t+seconds);
  src.onended=()=>{src.disconnect();level.disconnect();src.onended=null}
 }
 function position(){
  return now?Math.max(0,Math.min(now.length,ctx.currentTime-now.start)):cursor
 }
 function source(i,buf,start,offset,fade){
  const level=ctx.createGain(),src=ctx.createBufferSource();
  src.buffer=buf;src.connect(level);level.connect(bus);
  level.gain.setValueAtTime(0,start);
  level.gain.linearRampToValueAtTime(1,start+fade);
  const track={i,src,level,length:buf.duration,start:start-offset};
  src.onended=()=>{src.disconnect();level.disconnect();src.onended=null;
   if(now===track)advance()
  };
  src.start(start,offset);
  return track
 }
 let preparing=false;
 async function prepare(){
  if(!now||next||preparing)return;
  const id=token,old=now,i=cycle(index+1);
  preparing=true;
  try{
   const bytes=await data(i);
   if(id!==token||now!==old)return;
   const buf=await ctx.decodeAudioData(bytes.slice(0));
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
 async function play(i,offset=0){
  if(!init()){msg('Музыка недоступна в этом браузере');return}
  const id=++token;
  wants=true;cursor=offset;index=cycle(i);
  if(next){retire(next,.17);next=null}
  if(now){retire(now,.48);now=null}
  preparing=false;playing=false;display();
  try{
   const bytes=await data(index);
   if(id!==token)return;
   const buffer=await ctx.decodeAudioData(bytes.slice(0));
   if(id!==token)return;
   now=source(index,buffer,ctx.currentTime,Math.min(offset,buffer.duration-.1),.6);
   failures=0;playing=true;display()
  }catch(e){
   if(id!==token)return;
   if(++failures<pieces.length)return play(cycle(index+1));
   failures=0;pause();msg('Музыка недоступна. Проверьте подключение.')
  }
 }
 function pause(){
  token++;cursor=position();wants=playing=preparing=false;
  retire(now,.25);retire(next,.25);now=next=null;display()
 }
 function toggle(){if(wants)pause();else play(index,cursor)}
 function revealTrack(){
  const b=rows[index],y=b.getBoundingClientRect().top-list.getBoundingClientRect().top;
  if(y<0||y+b.offsetHeight>list.clientHeight)list.scrollTop+=y-(list.clientHeight-b.offsetHeight)/2
 }
 function open(on){
  panel.hidden=!on;if(on)revealTrack();if(!on)panel.dispatchEvent(new Event("dismiss"));trigger.setAttribute('aria-expanded',String(on))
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
 let resume=false;
 function sync(){
  const blocked=document.hidden||$('film').open;
  if(blocked===hidden)return;
  hidden=blocked;
  if(hidden){
   resume=wants;if(wants)pause();
   air.pause();levels()
  }else{
   if(city)cityOn(true);
   if(resume){resume=false;play(index,cursor)}
  }
 }
 document.addEventListener('visibilitychange',sync);
 $('film').addEventListener('toggle',sync);
 $('film').addEventListener('close',sync);
 setInterval(()=>{
  if(now&&!hidden){
   const remaining=now.length-position();
   if(remaining<23&&!next&&!preparing)prepare();
   if(next&&ctx.currentTime>=next.start+.35)advance()
  }
  if(panel.hidden)return;
  const seek=$('pieceSeek'),p=position();
  if(!seek.matches(':active')){
   seek.max=pieces[index][2];seek.value=p;
   $('pieceTime').textContent=clock(p)+' / '+clock(pieces[index][2])
  }
 },350);
 display();levels();
 return {
  active:()=>wants||city,context:()=>ctx,open,cityOn,
  start(piece){
   cityOn(true);
   const from=piece?pieces.findIndex(([id])=>id===piece):-1;
   if(from>=0)play(from);else if(!wants)play(index,cursor)
  },
  next(){if(wants)play(cycle(index+1))},
  duck(source,on){if(on)quiet.add(source);else quiet.delete(source);levels()}
 }
}
