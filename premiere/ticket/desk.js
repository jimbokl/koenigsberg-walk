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
const share=glyph('M4 13v6q0 2 2 2h12q2 0 2-2v-6M12 15V3m-5 5 5-5 5 5');
const look=glyph('M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0');
const heart=glyph('M12 20C8 16 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-6 8-10 12Z');
const undo=glyph('M9 5l-6 6 6 6M3 11h11q7 0 7 8');
const giftEvent=action=>window.dispatchEvent(new Event('kl:gift_'+action));
const shareTitle='Для вас оставили место у окна';
const shareText='Рождественский трамвай № 27 · Старый Кёнигсберг';
const template=`
 <button type="button" class="kt-close" aria-label="Закрыть билет" autofocus>${close}</button>
 <div class="kt-grid">
  <div class="kt-art">
   <button type="button" class="kt-paper" aria-label="Пробить билет и занять место">
    <canvas width="800" height="1280"></canvas>
    <span class="kt-code" hidden><canvas width="1" height="1"></canvas>Вернуться к билету</span>
   </button>
   <div class="kt-files">
    <button type="button" class="kt-save" aria-label="Сохранить картинку JPEG">${save}Сохранить</button>
    <button type="button" class="kt-print">${print}Печать</button>
    <button type="button" class="kt-qr" aria-label="Увеличить QR-код" aria-pressed="false">${qr}QR</button>
   </div>
  </div>
  <div class="kt-intro">
   <small>Вагон № 27</small>
   <h2 id="kt-title">Подарить место у окна</h2>
   <p class="kt-note" dir="auto"></p>
   <p class="kt-enclosed" hidden>${heart}На стекле вас ждёт рисунок</p>
   <p class="kt-warning" role="alert" hidden>Ссылка на билет неполная или повреждена. Попросите прислать её ещё раз или сохранить билет картинкой.</p>
   <button type="button" class="kt-back" hidden>← Вернуться к оформлению</button>
  </div>
  <div class="kt-body">
   <div class="kt-fields">
    <label>Кому<input class="kt-name" type="text" autocomplete="off" maxlength="28" spellcheck="false" autocorrect="off" placeholder="Имя необязательно" enterkeyhint="next" dir="auto"></label>
    <label>Пожелание<textarea class="kt-wish" rows="2" maxlength="84" autocomplete="off" spellcheck="false" autocorrect="off" dir="auto" placeholder="Хотелось бы сейчас ехать рядом…"></textarea></label>
    <div class="kt-wishes" role="group" aria-label="Готовые пожелания">
     <button type="button">С Новым годом!</button>
     <button type="button">Я рядом</button>
     <button type="button">Скучаю по тебе</button>
    </div>
    <details class="kt-sketch">
     <summary>${heart}<span>Рисунок на стекле</span><em>Добавить</em></summary>
     <div class="kt-pad">
      <canvas width="640" height="400" aria-label="Нарисуйте послание пальцем или мышью"></canvas>
      <div>
       <button type="button" data-draw="heart" title="Добавить сердце" aria-label="Добавить сердце">${heart}</button>
       <button type="button" data-draw="undo" title="Отменить штрих" aria-label="Отменить штрих">${undo}</button>
       <button type="button" data-draw="clear">Стереть</button>
       <button type="button" data-draw="done">Готово</button>
      </div>
      <p role="status">Готовим стекло…</p>
     </div>
    </details>
    <details class="kt-options">
     <summary>Отправление при открытии</summary>
     <div class="kt-pair">
      <label>Маршрут<select class="kt-line"><option value="0">К собору</option><option value="1">К Бирже</option></select></label>
      <label>Отправление<select class="kt-time">
       <option value="any">При открытии</option>
       <optgroup label="Совместная поездка">
        <option value="60">Через минуту</option><option value="300">Через 5 минут</option>
        <option value="hour">В начале часа</option><option value="date">Выбрать дату</option>
       </optgroup>
      </select></label>
     </div>
     <label class="kt-custom" hidden>По Калининграду<input class="kt-date" type="datetime-local" min="2024-01-01T00:00" max="2099-12-31T23:59"></label>
     <button type="button" class="kt-glass">Открыть стекло отдельно ↗</button>
    </details>
   </div>
   <p class="kt-route"></p>
   <div class="kt-timing" hidden>
    <strong class="kt-clock"><span class="kt-city"></span><span class="kt-local" hidden></span><span class="kt-count"></span></strong>
    <p class="kt-info">Если опоздаете, вагон можно догнать. Пауза или пропуск остановки отключат синхронизацию. Вы не видите друг друга.</p>
   </div>
   <div class="kt-actions">
    <button type="button" class="kt-send">${share}Отправить билет</button>
    <button type="button" class="kt-go">${tram}<span>Занять своё место</span></button>
    <button type="button" class="kt-look">${look}Глазами получателя</button>
   </div>
   <p class="kt-info kt-privacy">Имя, пожелание и рисунок увидит каждый, у кого есть ссылка или QR-код.</p>
   <p class="kt-status" role="status"></p>
   <textarea class="kt-address" rows="3" hidden aria-label="Скопируйте текст билета" readonly></textarea>
   <div class="kt-links">
    <button type="button" class="kt-copy">${copy}Скопировать ссылку</button>
    <button type="button" class="kt-message">Скопировать сообщение</button>
   </div>
   <button type="button" class="kt-new">Подарить другой билет</button>
  </div>
 </div>`;

function style(){
 return new Promise((resolve,reject)=>{
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=new URL('./ticket.css?impact27',import.meta.url);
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
 const format={day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'};
 if(date.getUTCSeconds())format.second='2-digit';
 const city=date.toLocaleString('ru-RU',{...format,timeZone:'Europe/Kaliningrad'});
 const local=date.toLocaleString('ru-RU',format);
 return {city,local:local===city?'':local}
}
function countdown(t){
 const s=Math.max(0,Math.ceil(t)),minutes=two(Math.floor(s/60)%60);
 if(s>=86400)return 'До отправления '+Math.floor(s/86400)+' дн.';
 return 'Отправление через '+(s>=3600?two(Math.floor(s/3600))+':':'')+minutes+':'+two(s%60)
}

export async function createDesk(api,{url,clean}){
 let ride,glass,glassModule,openId=0;
 const allowPane=new URLSearchParams(location.search).get('glass')!=='0';
 function attach(){
  if(ride||!api.tours)return;
  ride=createRide(api);
  watchLoad.disconnect();
  if(armed)queueMicrotask(schedule)
 }
 const d=document.createElement('dialog');
 d.id='kl-ticket';d.lang='ru';d.setAttribute('aria-labelledby','kt-title');d.innerHTML=template;
 const el=sel=>d.querySelector('.kt-'+sel);
 const paper=el('paper'),preview=paper.firstElementChild,button=el('go'),status=el('status');
 const panel=el('sketch');
 let pad,editorLoad;
 const name=el('name'),wish=el('wish'),line=el('line'),time=el('time'),date=el('date'),output=el('address');
 const fonts=loadFaces();
 await style();
 document.body.append(d);
 // iOS changes the visual viewport without resizing the layout viewport.
 // Anchor the sheet above the keyboard and only scroll its own contents.
 const viewport=window.visualViewport;
 function fit(){
  const field=document.activeElement;
  const keyboard=d.open&&viewport&&viewport.scale===1&&viewport.height<innerHeight-100;
  d.classList.toggle('kt-typing',!!keyboard);
  d.classList.toggle('kt-narrow-keyboard',!!keyboard&&viewport.height<190);
  if(!keyboard)return;
  d.style.setProperty('--kt-room',viewport.height+'px');
  d.style.setProperty('--kt-top',viewport.offsetTop+'px');
  if(d.contains(field)&&field.matches('input,textarea')){
   const r=field.getBoundingClientRect(),box=d.getBoundingClientRect();
   if(viewport.height<190)d.scrollTop+=r.top-box.top-10;
   else if((field===name||field===wish)&&box.height>260)d.scrollTop+=name.getBoundingClientRect().top-box.top-32;
   else if(r.top<box.top+26||r.bottom>box.bottom-70)d.scrollTop+=r.top-box.top-32
  }
 }
 viewport?.addEventListener('resize',fit);
 viewport?.addEventListener('scroll',fit);
 d.addEventListener('focusin',()=>requestAnimationFrame(fit));
 let activeHash,ticket,previewing=false,guest=false,armed=false,deadline=0,invalid=false;
 let session=0,timer,frame,paintDelay;
 let prepared;
 function ready(){
  if(guest||invalid||prepared===ticket)return;
  prepared=ticket;giftEvent('ready')
 }
 const code=el('code'),square=code.firstElementChild;
 function zoom(on){
  if(on){
   try{enlarge(square,url(ticket))}
   catch{status.textContent='Не удалось показать QR-код. Скопируйте ссылку.';return}
  }else square.width=square.height=1;
  code.hidden=!on;
  paper.disabled=invalid||(!on&&armed);
  paper.setAttribute('aria-label',on?'Вернуться к билету':guest?'Пробить билет и занять место':'Посмотреть глазами получателя');
  paper.title=on?'Вернуться к билету':guest?'Пробить билет № '+serial(ticket.number)+' и занять место':'Посмотреть глазами получателя';
  el('qr').setAttribute('aria-pressed',String(on))
 }
 const lite=()=>!api.world||api.world.getQuality?.()==='low';
 function fresh(){
  const trip=['tram','carriage'].includes(api.state?.mode)&&api.tours?.snapshot();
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
  if(ticket.punched){ticket.punched=false;paint()}
  paper.classList.remove('kt-clack');
  el('fields').hidden=guest;
  button.lastElementChild.textContent=guest?'Занять своё место':ticket.start?'Занять второе место':'Сесть в трамвай';
  el('send').hidden=guest;el('look').hidden=guest;
  el('back').hidden=!previewing;
  el('new').hidden=!guest||previewing;
  el('send').disabled=el('message').disabled=el('look').disabled=invalid;
  paper.disabled=invalid;button.disabled=invalid||previewing;
  paper.setAttribute('aria-label',guest?'Пробить билет и занять место':'Посмотреть глазами получателя');
  el('copy').disabled=el('save').disabled=el('print').disabled=el('qr').disabled=invalid
 }
 // A failed module never attaches a ride. The ticket covers the loading
 // screen, so the passenger needs the error here even after the timer stops.
 const load=document.getElementById('load'),legacy=document.getElementById('status'),app=document.getElementById('cityApp');
 let domReady=document.readyState==='complete';
 function loadFailed(){
  if(!armed||ride||!d.open)return false;
  // If the loader itself failed, index.html reports the error in #status.
  // Showing the fallback links after 15 seconds alone does not mean failure.
  const failed=load?.dataset.wl==='error'||/^Не удалось/.test(legacy?.textContent)||
   (domReady&&app&&!app.dataset.started);
  if(!failed)return false;
  status.textContent='Город не загрузился. Сохраните билет картинкой и откройте ссылку позже.';
  return true
 }
 const watchLoad=new MutationObserver(loadFailed);
 if(load&&!api.tours)watchLoad.observe(load,{attributes:true,attributeFilter:['data-wl']});
 if(legacy&&!api.tours)watchLoad.observe(legacy,{childList:true});
 // The 15 s fallback can already be visible when a module fails. In that
 // case there may be no further changes to the loading screen.
 if(!domReady&&app&&!app.dataset.started)document.addEventListener('DOMContentLoaded',()=>{
  domReady=true;loadFailed()
 },{once:true});
 function finish(){
  if(!ride){
   if(!loadFailed())status.textContent='Готовим вагон. Пока город загружается, билет можно сохранить.';
   return
  }
  armed=false;
  try{
   ride.board(ticket,guest);giftEvent('board');
   d.close();
   if(guest&&ticket.drawing&&allowPane)showDrawing(ticket.drawing)
  }catch{
   cancel();status.textContent='Не удалось сесть в вагон. Попробуйте ещё раз.'
  }
 }
 // Borrow the existing pane on the actual ride. No second route dispatch,
 // rescheduling, auto-play or personal information in a global event.
 async function showDrawing(drawing){
  const id=++openId,hash=location.hash;
  try{
   const module=await (glassModule??=import('../glass.js'));
   if(id!==openId||d.open||location.hash!==hash||api.state.mode!=='tram')return;
   glass??=module.createGlass(api);
   glass.fromTicket(drawing)
  }catch{
   glassModule=null;
   if(id===openId)api.msg?.('Стекло недоступно. Поездка продолжается.')
  }
 }
 function tick(){
  if(!d.open)return;
  const now=Date.now()/1000,left=ticket.start-now;
  if(ticket.start&&!invalid){
   const text=left>0?countdown(left):'Вагон уже в пути. Можно сесть сейчас.';
   if(el('count').textContent!==text)el('count').textContent=text
  }
  if(armed&&now>=deadline&&!document.hidden)finish()
 }
 function schedule(){
  clearTimeout(timer);
  if(document.hidden||!d.open)return;
  tick();
  if(!d.open)return;
  const until=(armed?deadline:ticket.start)*1000-Date.now();
  if(until>0)timer=setTimeout(schedule,Math.max(12,Math.min(1000,until)))
 }
 document.addEventListener('visibilitychange',schedule);
 function syncControls(){
  const dateLabel=ticket.start?departure(ticket.start):{};
  el('city').textContent=ticket.start?'Калининград · '+dateLabel.city:'';
  el('local').hidden=!dateLabel.local;
  el('local').textContent=dateLabel.local?'У вас · '+dateLabel.local:'';
  el('custom').hidden=time.value!=='date';
  el('options').querySelector('summary').textContent=ticket.start?
   (ticket.line?'К Бирже':'К собору')+' · Изменить время':'Отправление при открытии';
  panel.querySelector('em').textContent=ticket.drawing?'В билете':'Добавить';
  panel.classList.toggle('kt-attached',!!ticket.drawing);
  el('enclosed').hidden=!guest||!ticket.drawing||!allowPane;
  el('wishes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===ticket.wish)));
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
  // The input bounds are city wall times. A second UTC year check would
  // reject the first two hours of 1 January in Kaliningrad.
  invalid=custom&&(!date.value||!date.validity.valid||!Number.isFinite(start));
  date.setAttribute('aria-invalid',String(invalid));
  if(invalid)status.textContent='Укажите дату и время отправления.';
  Object.assign(ticket,{name:clean(name.value,28),wish:clean(wish.value,84),line:Number(line.value),
   start:invalid?0:start,punched:false});
  syncControls();refresh()
 }
 name.oninput=wish.oninput=date.oninput=edit;
 name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();wish.focus()}};
 el('wishes').onclick=e=>{
  const option=e.target.closest('button');
  if(!option)return;
  wish.value=option.getAttribute('aria-pressed')==='true'?'':option.textContent;edit()
 };
 panel.hidden=el('glass').hidden=!allowPane;
 el('glass').onclick=()=>{d.close();location.hash='glass'};
 panel.ontoggle=async()=>{
  if(!panel.open){pad?.close();return}
  try{
   const module=await (editorLoad??=import('./sketch.js'));
   if(!panel.open||!d.open||guest)return;
   pad??=module.editor(panel,drawing=>{ticket.drawing=drawing;edit()});
   pad.show(ticket.drawing,ticket.line);
   panel.scrollIntoView({block:'nearest'})
  }catch{
   editorLoad=null;panel.open=false;
   status.textContent='Не удалось открыть стекло. Билет можно отправить и без рисунка.'
  }
 };
 line.onchange=()=>{edit();if(panel.open)pad?.show(ticket.drawing,ticket.line)};
 time.onchange=()=>{
  const now=Math.floor(Date.now()/1000),v=time.value;
  ticket.start=v==='hour'?(Math.floor(now/3600)+1)*3600:v==='any'?0:now+Number(v);
  if(v==='date'&&!date.value){
   date.value=cityClock((now+600)*1000).toISOString().slice(0,16)
  }
  edit()
 };
 function present(){
  ++openId;glass?.close();panel.open=false;pad?.close();
  activeHash=location.hash;resetOutput();invalid=false;
  name.value=ticket.name;wish.value=ticket.wish;line.value=String(ticket.line);
  time.value=ticket.when||'any';date.value=ticket.date||'';
  date.removeAttribute('aria-invalid');
  d.dataset.guest=String(guest);d.dataset.preview=String(previewing);
  el('warning').hidden=true;
  el('intro').querySelector('small').textContent=previewing?'Предпросмотр':guest?'Подарочный билет':'Трамвай № 27';
  d.querySelector('h2').textContent=guest?(ticket.name?ticket.name+', этот билет для вас':'Для вас оставили место у окна'):'Подарить место у окна';
  el('note').hidden=!guest||!ticket.wish;el('note').textContent=guest?ticket.wish:'';
  if(!d.open)d.showModal();
  d.scrollTop=0;el('close').focus({preventScroll:true});
  syncControls();paint()
 }
 fonts.then(()=>{if(d.open)paint()});
 function show(gift,broken){
  previewing=false;el('options').open=false;
  if(gift){ticket=gift;guest=true}
  else if(!ticket||guest||broken){ticket=fresh();guest=false}
  present();
  el('warning').hidden=!broken;
  if(guest)giftEvent('open')
 }
 function viewGuest(on){
  if(on){ready();ticket.when=time.value;ticket.date=date.value}
  guest=previewing=on;present();
  (on?el('back'):el('look')).focus({preventScroll:true})
 }
 el('look').onclick=()=>viewGuest(true);
 el('back').onclick=()=>viewGuest(false);
 function punch(){
  if(previewing){viewGuest(false);return}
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
  el('send').hidden=el('look').hidden=true;
  el('route').hidden=false;
  button.lastElementChild.textContent='Отменить посадку';
  paper.disabled=true;
  status.textContent=ticket.start>Date.now()/1000?'Место занято. Оставьте билет открытым до отправления.':'Билет пробит. Счастливого пути!';
  loadFailed();schedule()
 }
 button.onclick=punch;
 el('qr').onclick=()=>{ready();zoom(code.hidden)};
 paper.onclick=()=>!code.hidden?zoom(false):guest?punch():viewGuest(true);
 el('new').onclick=()=>{guest=false;ticket=fresh();show(null)};
 el('close').onclick=()=>d.close();
 d.onclick=e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 };
 d.onclose=()=>{
  if(d.open)return;
  panel.open=false;pad?.dispose();pad=null;
  if(!api.world&&activeHash===location.hash&&/^#ticket(?:=|$)/.test(activeHash))history.replaceState(null,'','#island');
  if(previewing){guest=previewing=false}
  if(!guest){ticket.when=invalid?'any':time.value;ticket.date=invalid?'':date.value}
  resetOutput();armed=false;clearTimeout(timer);clearTimeout(paintDelay);cancelAnimationFrame(frame);
  preview.width=preview.height=1
 };
 addEventListener('hashchange',()=>{
  ++openId;glass?.close();
  if(d.open&&activeHash!==location.hash)d.close()
 },true);
 function invitation(){
  const target=new URL('./premiere/ticket/',location.href);
  target.hash=new URL(url(ticket)).hash;
  return {title:shareTitle,text:shareTitle+'\n'+shareText,url:target.href}
 }
 async function copyTicket(message){
  const version=session;
  const gift=invitation(),value=message?gift.text+'\n'+gift.url:url(ticket);
  try{
   await navigator.clipboard.writeText(value);
   giftEvent('link_copy');
   if(version===session)status.textContent=message?'Сообщение со ссылкой скопировано. Вставьте его в переписку.':'Ссылка на билет скопирована.'
  }catch{
   if(version!==session)return;
   output.value=value;output.hidden=false;output.focus();output.select();
   status.textContent=message?'Скопируйте сообщение из поля ниже.':'Скопируйте ссылку из поля ниже.'
  }
 }
 el('copy').onclick=()=>{ready();giftEvent('share');copyTicket(false)};
 el('message').onclick=()=>{ready();giftEvent('share');copyTicket(true)};
 el('send').onclick=async()=>{
  if(invalid)return;
  ready();giftEvent('share');status.textContent='';output.hidden=true;
  const version=session;
  if(navigator.share){
   try{const shared=navigator.share(invitation());giftEvent('share_open');await shared;return}
   catch(e){if(version!==session||e.name==='AbortError')return}
  }
  await copyTicket(true)
 };
 el('save').onclick=async()=>{
  ready();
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
  ready();
  const version=session;await fonts;
  if(d.open&&version===session)window.print()
 };
 addEventListener('beforeprint',()=>{if(d.open)paint(lite()?1200:1600,true)});
 addEventListener('afterprint',()=>{if(d.open)paint()});
 function update(dt){
  ride?.update(dt);
  // The host calls ticket.update just before rendering. Read the canvas at
  // the end of that same animation callback, before the browser presents it.
  if(glass?.active())queueMicrotask(()=>glass.update(dt))
 }
 return {show,attach,visible:hash=>d.open&&activeHash===hash,update}
}
