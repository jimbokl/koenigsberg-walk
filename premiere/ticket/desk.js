import {draw,enlarge,loadFaces,lines,serial} from './print.js';
import {cityClock,cityInstant} from '../../memories/clock.js';
import {createRide} from './ride.js';

const glyph=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const close=glyph('M5 5l14 14M19 5L5 19');
const copy=glyph('M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2');
const save=glyph('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4');
const qr=glyph('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v4m-7 3h3m4 0h-1');
const print=glyph('M6 8V3h12v5M6 17H2v-7q0-2 2-2h16q2 0 2 2v7h-4M6 14h12v7H6zM17 11h1');
const tram=glyph('M5 15V7q0-3 3-3h8q3 0 3 3v8q0 3-3 3H8q-3 0-3-3zM6 11h12M12 4v7M9 2h6M8 15h1m6 0h1m-8 3-3 4m11-4 3 4M7 21h10');
const template=`
 <button type="button" class="kt-close" aria-label="Закрыть билет" autofocus>${close}</button>
 <div class="kt-grid">
  <div class="kt-art">
   <button type="button" class="kt-paper" aria-label="Пробить билет и занять место">
    <canvas width="800" height="1280"></canvas>
    <span class="kt-code" hidden><canvas width="1" height="1"></canvas>Вернуться к билету</span>
   </button>
   <div class="kt-files">
    <button type="button" class="kt-save" aria-label="Скачать JPEG">${save}JPEG</button>
    <button type="button" class="kt-print">${print}Печать</button>
    <button type="button" class="kt-qr" aria-label="Увеличить QR-код" aria-pressed="false">${qr}QR</button>
   </div>
  </div>
  <div class="kt-intro">
   <small>Вагон № 27</small>
   <h2 id="kt-title">Подарить билет</h2>
   <p class="kt-note" dir="auto"></p>
  </div>
  <div class="kt-body">
   <div class="kt-fields">
    <label>Имя получателя<input class="kt-name" type="text" autocomplete="off" maxlength="28" spellcheck="false" autocorrect="off" placeholder="Можно оставить пустым" dir="auto"></label>
    <label>Пожелание<textarea class="kt-wish" rows="2" maxlength="84" autocomplete="off" spellcheck="false" autocorrect="off" dir="auto" placeholder="С Новым годом!"></textarea></label>
    <div class="kt-pair">
     <label>Маршрут<select class="kt-line"><option value="0">К собору</option><option value="1">К Бирже</option></select></label>
     <label>Отправление<select class="kt-time">
      <option value="any">В любое время</option>
      <optgroup label="Совместная поездка">
       <option value="60">Через минуту</option><option value="300">Через 5 минут</option>
       <option value="hour">В начале часа</option><option value="date">Выбрать дату</option>
      </optgroup>
     </select></label>
    </div>
    <label class="kt-custom" hidden>По Калининграду<input class="kt-date" type="datetime-local" min="2024-01-01T00:00" max="2099-12-30T23:59"></label>
   </div>
   <p class="kt-route"></p>
   <div class="kt-timing" hidden>
    <strong class="kt-clock"></strong>
    <p class="kt-info">Если опоздаете, вагон можно догнать. Пауза или пропуск остановки отключат синхронизацию. Вы не видите друг друга.</p>
   </div>
   <div class="kt-actions">
    <button type="button" class="kt-copy">${copy}Скопировать ссылку</button>
    <button type="button" class="kt-go">${tram}<span>Занять место</span></button>
   </div>
   <input class="kt-address" hidden aria-label="Ссылка на билет" readonly>
   <p class="kt-status" role="status"></p>
   <p class="kt-info kt-privacy">Имя и пожелание остаются в ссылке и QR-коде. Сервер их не получает. Прочитать их сможет любой, у кого есть билет.</p>
   <button type="button" class="kt-new">Подарить другой билет</button>
  </div>
 </div>`;

function style(){
 return new Promise((resolve,reject)=>{
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=new URL('./ticket.css',import.meta.url);
  link.onload=resolve;link.onerror=()=>{link.remove();reject(Error('Ticket styles unavailable'))};
  document.head.append(link)
 })
}

// A tiny mechanical double click only through an already enabled sound system.
// Never create or resume an AudioContext, start music or request sound access.
function punchSound(music){
 if(!music?.active?.())return;
 const air=document.getElementById('air');
 if(air&&(air.paused||air.muted||!air.volume))return;
 const ctx=music.context?.();
 if(!ctx||ctx.state!=='running')return;
 try{
  const sound=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.078),ctx.sampleRate);
  const x=sound.getChannelData(0),gain=.24*(air?.volume??1);
  for(let i=0;i<x.length;i++){
   const t=i/ctx.sampleRate;
   x[i]=(Math.random()-.5)*gain*(Math.exp(-t*135)+(t>.043?.46*Math.exp((.043-t)*195):0))
  }
  const src=ctx.createBufferSource();src.buffer=sound;src.connect(ctx.destination);src.start()
 }catch{/* Sound is optional. */}
}

const two=n=>String(n).padStart(2,'0');
function departure(start){
 const date=new Date(start*1000);
 return date.toLocaleString('ru-RU',{timeZone:'Europe/Kaliningrad',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'})
}
function countdown(t){
 const s=Math.max(0,Math.ceil(t)),minutes=two(Math.floor(s/60)%60);
 if(s>=86400)return 'До отправления '+Math.floor(s/86400)+' дн.';
 return 'Отправление через '+(s>=3600?two(Math.floor(s/3600))+':':'')+minutes+':'+two(s%60)
}

export async function createDesk(api,{url,clean}){
 const ride=createRide(api);
 const d=document.createElement('dialog');
 d.id='kl-ticket';d.lang='ru';d.setAttribute('aria-labelledby','kt-title');d.innerHTML=template;
 const el=sel=>d.querySelector('.kt-'+sel);
 const paper=el('paper'),preview=paper.firstElementChild,button=el('go'),status=el('status');
 const name=el('name'),wish=el('wish'),line=el('line'),time=el('time'),date=el('date'),output=el('address');
 const fonts=loadFaces();
 await style();
 document.body.append(d);
 let activeHash,ticket,guest=false,armed=false,deadline=0,invalid=false;
 let session=0,timer,frame,paintDelay,dateLabel;
 const code=el('code'),square=code.firstElementChild;
 function zoom(on){
  if(on){
   try{enlarge(square,url(ticket))}
   catch{status.textContent='Не удалось показать QR-код. Скопируйте ссылку.';return}
  }else square.width=square.height=1;
  code.hidden=!on;
  paper.disabled=invalid||(!on&&armed);
  paper.setAttribute('aria-label',on?'Вернуться к билету':'Пробить билет и занять место');
  paper.title=on?'Вернуться к билету':'Пробить билет № '+serial(ticket.number)+' и занять место';
  el('qr').setAttribute('aria-pressed',String(on))
 }
 const lite=()=>api.world?.getQuality?.()==='low';
 function fresh(){
  const trip=['tram','carriage'].includes(api.state.mode)&&api.tours.snapshot();
  return {number:Math.floor(Math.random()*1e6),line:trip?.line===1?1:0,name:'',wish:'',start:0}
 }
 function paint(width=lite()?800:1000,white=false){
  clearTimeout(paintDelay);cancelAnimationFrame(frame);
  if(!d.open)return;
  const ok=draw(preview,ticket,url(ticket),width,white);
  if(!ok)status.textContent='QR-код недоступен. Скопируйте ссылку отдельно.'
 }
 function refresh(){
  clearTimeout(paintDelay);cancelAnimationFrame(frame);
  paintDelay=setTimeout(()=>{frame=requestAnimationFrame(()=>paint())},85)
 }
 function resetOutput(){
  session++;output.hidden=true;output.value='';status.textContent='';zoom(false)
 }
 function cancel(){
  armed=false;deadline=0;
  paper.classList.remove('kt-clack');
  el('fields').hidden=guest;el('new').hidden=!guest&&!ticket?.punched;
  button.lastElementChild.textContent='Занять место';
  paper.disabled=button.disabled=invalid;
  paper.setAttribute('aria-label','Пробить билет и занять место');
  el('copy').disabled=el('save').disabled=el('print').disabled=el('qr').disabled=invalid
 }
 function finish(){
  armed=false;
  try{
   ride.board(ticket,guest);
   d.close()
  }catch{
   cancel();status.textContent='Не удалось сесть в вагон. Попробуйте ещё раз.'
  }
 }
 function tick(){
  if(!d.open)return;
  const now=Date.now()/1000,left=ticket.start-now;
  if(ticket.start&&!invalid){
   const text='Калининград · '+dateLabel+'\n'+(left>0?countdown(left):'Вагон в пути');
   if(el('clock').textContent!==text)el('clock').textContent=text
  }
  if(armed&&now>=deadline&&!document.hidden)finish()
 }
 function schedule(){
  clearTimeout(timer);
  if(document.hidden||!d.open)return;
  tick();
  if(!d.open)return;
  const until=(armed?deadline:ticket.start)*1000-Date.now();
  if(until>0||armed)timer=setTimeout(schedule,Math.max(12,Math.min(1000,until)))
 }
 document.addEventListener('visibilitychange',schedule);
 function syncControls(){
  dateLabel=ticket.start?departure(ticket.start):'';
  el('custom').hidden=time.value!=='date';
  el('timing').hidden=!ticket.start||invalid;
  el('route').textContent=(ticket.start?'Совместная поездка':'Трамвай № 27')+' · '+lines[ticket.line];
  el('route').hidden=!guest&&!armed;
  paper.setAttribute('aria-description',[paper.title,lines[ticket.line],ticket.name||'На предъявителя',ticket.wish].join('. '));
  el('privacy').hidden=guest||armed;
  cancel();schedule()
 }
 function edit(){
  resetOutput();
  const custom=time.value==='date',start=custom?Math.floor(cityInstant(date.value)/1000):ticket.start;
  invalid=custom&&(!date.value||!date.validity.valid||!Number.isFinite(start)||start<1704067200||start>4102444799);
  date.setAttribute('aria-invalid',String(invalid));
  if(invalid)status.textContent='Укажите дату и время отправления.';
  Object.assign(ticket,{name:clean(name.value,28),wish:clean(wish.value,84),line:Number(line.value),
   start:invalid?0:start,punched:false});
  syncControls();refresh()
 }
 name.oninput=wish.oninput=date.oninput=line.onchange=edit;
 time.onchange=()=>{
  const now=Math.floor(Date.now()/1000),v=time.value;
  ticket.start=v==='hour'?(Math.floor(now/3600)+1)*3600:v==='any'?0:now+Number(v);
  if(v==='date'&&!date.value){
   date.value=cityClock((now+600)*1000).toISOString().slice(0,16)
  }
  edit()
 };
 function present(){
  activeHash=location.hash;resetOutput();invalid=false;
  name.value=ticket.name;wish.value=ticket.wish;line.value=String(ticket.line);
  time.value=ticket.when||'any';date.value=ticket.date||'';
  date.removeAttribute('aria-invalid');
  d.dataset.guest=String(guest);
  el('intro').querySelector('small').textContent=guest?'Подарочный билет':'Вагон № 27';
  d.querySelector('h2').textContent=guest?(ticket.name?ticket.name+', для тебя оставили место у окна':'Для тебя оставили место у окна'):'Подарить билет';
  el('note').hidden=!guest||!ticket.wish;el('note').textContent=guest?ticket.wish:'';
  if(!d.open)d.showModal();
  d.scrollTop=0;el('close').focus({preventScroll:true});
  syncControls();paint()
 }
 fonts.then(()=>{if(d.open)paint()});
 function show(gift){
  if(gift){ticket=gift;guest=true}
  else if(!ticket)ticket=fresh();
  present()
 }
 function punch(){
  if(invalid)return;
  if(!code.hidden)zoom(false);
  if(armed){
   cancel();schedule();status.textContent='Посадка отменена.';el('privacy').hidden=guest;el('route').hidden=!guest;
   return
  }
  ticket.punched=true;armed=true;
  deadline=Math.max(ticket.start,Date.now()/1000+(matchMedia('(prefers-reduced-motion: reduce)').matches?.12:.61));
  paint();paper.classList.add('kt-clack');punchSound(api.music);
  el('fields').hidden=el('privacy').hidden=el('new').hidden=true;
  el('route').hidden=false;
  button.lastElementChild.textContent='Отменить посадку';
  paper.disabled=true;
  status.textContent=ticket.start>Date.now()/1000?'Место занято. Оставьте билет открытым до отправления.':'Билет пробит. Счастливого пути!';
  schedule()
 }
 button.onclick=punch;
 el('qr').onclick=()=>zoom(code.hidden);
 paper.onclick=()=>code.hidden?punch():zoom(false);
 el('new').onclick=()=>{guest=false;ticket=fresh();present()};
 el('close').onclick=()=>d.close();
 d.onclick=e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 };
 d.onclose=()=>{
  if(d.open)return;
  if(!guest){ticket.when=invalid?'any':time.value;ticket.date=invalid?'':date.value}
  resetOutput();armed=false;clearTimeout(timer);clearTimeout(paintDelay);cancelAnimationFrame(frame);
  preview.width=preview.height=1
 };
 addEventListener('hashchange',()=>{if(d.open&&activeHash!==location.hash)d.close()});
 el('copy').onclick=async()=>{
  const link=url(ticket),version=session;
  try{
   await navigator.clipboard.writeText(link);
   if(version===session)status.textContent='Ссылка на билет скопирована.'
  }catch{
   if(version!==session)return;
   output.value=link;output.hidden=false;output.focus();output.select();
   status.textContent='Скопируйте ссылку из поля выше.'
  }
 };
 el('save').onclick=async()=>{
  const version=session;
  await fonts;
  if(!d.open||version!==session)return;
  const canvas=document.createElement('canvas'),filename='Kenigsberg-'+serial(ticket.number)+'.jpg';
  try{
   const ok=draw(canvas,ticket,url(ticket),lite()?1200:1600,true);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.965));
   if(!blob)throw Error('JPEG unavailable');
   const a=document.createElement('a');
   a.download=filename;a.href=URL.createObjectURL(blob);
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   if(!ok&&version===session)status.textContent='JPEG без QR-кода. Скопируйте ссылку отдельно.'
  }catch{
   if(version===session)status.textContent='Не удалось сохранить JPEG. Попробуйте печать.'
  }finally{canvas.width=canvas.height=1}
 };
 el('print').onclick=async()=>{
  const version=session;await fonts;
  if(d.open&&version===session)window.print()
 };
 addEventListener('beforeprint',()=>{if(d.open)paint(lite()?1200:1600,true)});
 addEventListener('afterprint',()=>{if(d.open)paint()});
 return {show,update:ride.update}
}
