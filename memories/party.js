import {midnight,epoch,flashes} from './clock.js';

const interval=1.65,strikes=12;

// Interleaved tolls of three bells. The hum and the tierce outlive the bright attack.
function toll(ctx,i,active,volume){
 if(!ctx||ctx.state!=='running'||!volume)return;
 const t=ctx.currentTime,base=[196,293.66,246.94,196][i%4];
 for(const [ratio,peak,decay] of [[.5,.053,5],[1,.09,4.7],[1.195,.044,3.8],[1.501,.033,2.4],[2.012,.05,2],[2.714,.023,1],[3.031,.02,.71],[4.18,.012,.36],[6.26,.012,.17]]){
  const voice=ctx.createOscillator(),gain=ctx.createGain();
  voice.frequency.value=base*ratio;
  gain.gain.setValueAtTime(0,t).linearRampToValueAtTime(peak*volume,t+.008).exponentialRampToValueAtTime(.00005,t+decay);
  active.set(voice,gain);
  voice.onended=()=>{active.delete(voice);voice.disconnect();gain.disconnect()};
  voice.connect(gain);gain.connect(ctx.destination);voice.start(t);voice.stop(t+decay)
 }
}

export function celebration(api){
 const d=document.createElement('dialog'),banner=document.createElement('div');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 d.id='klParty';d.className='kl-memory';d.setAttribute('aria-labelledby','klNightTitle');
 d.innerHTML=`
 <div class="kl-heading"><div><small>31 декабря · Калининград</small><h2 id="klNightTitle">Новогодняя ночь</h2></div>
 <button type="button" class="kl-close" aria-label="Закрыть">×</button></div>
 <p class="kl-help">В 23:45 на улицах собираются горожане. За десять секунд до полуночи начинается отсчёт. С первым из двенадцати ударов над замком расцветает салют.</p>
 <label><input id="klQuiet" type="checkbox">Без вспышек и салюта</label>
 <div id="klLive" hidden>
  <p role="timer"></p>
  <button type="button" class="kl-main">К замку со звуком</button>
 </div>
 <button id="klReplay" class="kl-main">Встретить Новый год ещё раз</button>
 <p class="kl-help">Повтор длится 50 секунд. Камера остаётся на месте. Чтобы услышать колокола, включите звук города. Сцена посвящена встрече 2027 года.</p>`;
 banner.className='kl-midnight';banner.hidden=true;
 banner.innerHTML='<small></small><strong></strong><button id="klSpire" type="button">Подняться над замком</button>';
 document.body.append(d,banner);
 const replay=d.querySelector('#klReplay'),quiet=d.querySelector('input'),spire=banner.querySelector('button');
 const live=d.querySelector('#klLive'),clock=live.querySelector('p');
 const headline=banner.querySelector('strong'),sub=banner.querySelector('small');
 let start=null,oldSky,muted=false,lastBell=-1,changed=false,greeted=false,until=0;
 const replayTitle=replay.textContent;
 const bells=new Map();
 const volume=()=>api.streetVolume?.()??1;
 function hush(){
  for(const [voice,node] of bells){
   const t=node.context.currentTime;
   const level=node.gain.value;
   node.gain.cancelScheduledValues(t);
   node.gain.setValueAtTime(level,t).linearRampToValueAtTime(0,t+.025);
   voice.stop(t+.03)
  }
  bells.clear()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 document.getElementById('film')?.addEventListener('toggle',e=>{if(e.target.open)hush()});
 let timer;
 function schedule(){
  const diff=Math.ceil((epoch-Date.now())/1000);
  live.hidden=diff>86400||diff<=-180;
  if(!live.hidden){
   const two=n=>String(Math.floor(n)%60).padStart(2,'0');
   clock.textContent=diff>0?'До полуночи в Калининграде · '+Math.floor(diff/3600)+':'+two(diff/60)+':'+two(diff):'Новый год в Калининграде!';
  }
  const text=start!==null?'Завершить повтор':diff>0?'Посмотреть заранее':replayTitle;
  if(replay.textContent!==text)replay.textContent=text
 }
 function open(){
  quiet.checked=!midnight.allowFireworks||reduced.matches;quiet.disabled=reduced.matches;
  schedule();d.showModal();clearInterval(timer);timer=setInterval(schedule,1000)
 }
 d.addEventListener('close',()=>{if(!d.open)clearInterval(timer)});
 d.querySelector('.kl-close').onclick=()=>d.close();
 quiet.onchange=()=>flashes(!quiet.checked);
 spire.onclick=()=>{api.enter?.();document.getElementById('castle').click();spire.hidden=true};
 live.querySelector('button').onclick=()=>{
  d.close();
  if(start!==null)stop();
  api.joinMidnight();
  spire.click();
  update()
 };
 function stop(){
  start=null;hush();
  const {time,weather,festive}=api.getSky();
  if(oldSky&&time===3&&weather===3&&festive)api.setSky(oldSky);
  oldSky=null;lastBell=-1;changed=false
 }
 replay.onclick=()=>{
  d.close();
  if(start!==null){stop();update();return}
  oldSky=api.getSky();api.setSky({time:3,weather:3,festive:true});
  start=Date.now()+10000;lastBell=-1;changed=false;update()
 };
 function notice(title='',tag='',offer=false,count=false){
  if(!title){if(!banner.hidden)banner.hidden=true;return}
  if(title===headline.textContent&&!banner.hidden)return;
  banner.hidden=false;banner.toggleAttribute('data-count',count);
  headline.textContent=title;sub.textContent=tag;spire.hidden=!offer
 }
 function update(){
  const now=Date.now(),actual=(now-epoch)/1000;
  let t=actual;
  if(start!==null){
   const elapsed=(now-start)/1000;
   // Keep all twelve chimes evenly spaced. Only accelerate the finale.
   if(elapsed>=40)stop();
   else t=elapsed<20?elapsed:20+(elapsed-20)*14;
  }
  const enabled=t>=-900&&t<300&&api.getSky().festive;
  midnight.company=enabled;
  midnight.snow=enabled&&t>=-600;
  midnight.lights=enabled&&t>=-300;
  midnight.burst=enabled&&t>=0&&t<180?t:null;
  const fade=enabled&&t>=-120&&t<180;
  if(fade!==muted){api.duck(fade);muted=fade}
  if(bells.size&&(!enabled||!volume()||!api.getAudioContext?.()))hush();
  if(!enabled){
   if(actual>=21600&&actual<43200&&!greeted&&api.getSky().festive){
    greeted=true;until=now+9400
   }
   if(now<until)notice('С первым утром нового года!','1 января 2027  ·  Калининград');
   else notice();
   changed=false;lastBell=-1;return
  }
  if(t>=0&&t<interval*strikes){
   const bell=Math.floor(t/interval);
   if(lastBell!==bell){
    if(api.hasSound())toll(api.getAudioContext?.(),bell,bells,volume());
    lastBell=bell
   }
  }
  if(t>=180&&!changed){
   changed=true;if(api.hasSound())api.nextMusic?.()
  }
  if(t>=-60&&t< -10)notice('Скоро полночь','Калининград  ·  23:59',true);
  else if(t>=-10&&t<0)notice(String(Math.ceil(-t)),'До Нового года',false,true);
  else if(t>=0&&t<6)notice('С Новым годом!','1 января 2027');
  else if(t>=60&&t<115)notice('Калининградцы, пусть в каждом доме будет тепло!','С берегов Прегеля  ·  2027');
  else notice()
 }
 return {open,update}
}
