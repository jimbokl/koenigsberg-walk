// The paper ticket follows the same ride as the existing two-voice dialogue.
// No second clock, camera controls, queued timers, or passenger data.
const car=`<svg aria-hidden="true" focusable="false" viewBox="0 0 58 76" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
 <path d="M25 14 16 6l12-4 14 5-9 7M8 18q21-8 42 0l3 4H5zM7 22v31q0 7 22 7t22-7V22M11 25h36v17H11zM22 25v17m14 0V25M7 45h44M7 49h13m18 0h13M7 52h13m18 0h13M4 57l4 4q21 6 42 0l4-4M13 63v3h6v-2m20 0v2h6v-3M17 67 6 74m35-7 11 7M15 71h28"/>
 <circle cx="29" cy="52" r="4.3" fill="#edb866"/><path d="M29 51v2m-1-1h2" stroke="#fff9db"/>
</svg>`;
const star=`<svg aria-hidden="true" focusable="false" viewBox="0 0 48 48"><path d="m24 3 5.2 14.8L45 18l-12.5 9.6 4.7 15.1L24 33.6l-13.2 9.1 4.7-15.1L3 18l15.8-.2z" fill="currentColor"/></svg>`;
const punch=`<svg aria-hidden="true" class="klPunch" focusable="false" viewBox="0 0 144 64">
 <defs>
 <linearGradient id="klBrass" x2="0" y2="1">
 <stop stop-color="#714321"/><stop offset=".14" stop-color="#f8d994"/><stop offset=".32" stop-color="#b07c39"/><stop offset=".68" stop-color="#946029"/><stop offset=".88" stop-color="#f2bc71"/><stop offset="1" stop-color="#704121"/>
 </linearGradient></defs>
 <g fill="url(#klBrass)" stroke="#654321" stroke-width="1.5">
 <path d="M3 42v-9h35c17 0 41-28 97-28 7 0 10 8 2 10-42 6-54 16-74 24-19 8-47 8-60 3Z"/>
 <path class="klLever" d="M5 31V21c15-6 28-4 56 1 43 12 38 20 74 25 8 1 8 12 0 12-36-2-58-17-78-24L5 31Z"/>
 <circle cx="55" cy="29" r="9"/><circle cx="55" cy="29" r="4"/><path d="m52 29 6 1M9 29l13 1v5H9Z"/>
 </g></svg>`;

// A short paper snap and the lighter return of the brass jaw. The actual
// departure bell still belongs to rides.js. Respect the city volume control.
function click(music){
 const ctx=music.context?.(),level=Number(document.getElementById('cityRange')?.value??50)/100;
 if(!ctx||ctx.state!=='running'||!level||!music.active()||document.getElementById('air')?.paused)return;
 const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(rate*.19),rate),x=b.getChannelData(0);
 let seed=27;
 for(const [offset,gain,frequency] of [[0,1,1120],[.074,.44,1680]]){
  for(let i=0;i<rate*.11;i++){
   const t=i/rate;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const hit=(seed/2147483648-1)*Math.exp(-t*248);
   const ring=.28*Math.sin(2*Math.PI*frequency*t)*Math.exp(-t*61);
   x[i+Math.round(offset*rate)]+=level*.32*gain*(hit+ring)*Math.min(1,t*1800)
  }
 }
 const source=ctx.createBufferSource();
 source.buffer=b;source.connect(ctx.destination);
 source.onended=()=>source.disconnect();
 source.start()
}

export function createStory({tours,state,guide,music,openGift,openEra}){
 const ticket=document.createElement('div');
 ticket.id='klBoarding';ticket.hidden=true;ticket.setAttribute('role','status');
 ticket.innerHTML=`
  <div class="klStub">${car}<b>№ 27</b></div>
  <div class="klWords"><span>Кондуктор</span>
   <strong>Вы успели! Я оставил <br>вам место у окна.</strong>
   <small>Замок &nbsp;—&nbsp; Собор &nbsp;—&nbsp; Ломзе</small>
  </div>
  <div class="klSeal">${star}${punch}</div>`;
 const end=document.createElement('dialog');
 end.id='klArrival';
 end.setAttribute('aria-labelledby','klThanks');
 end.setAttribute('aria-describedby','klInvitation');
 end.innerHTML=`
  <div class="klArrivalArt" aria-hidden="true">
   <div>${car}</div>
   <span>№ 27</span><span>Ломзе</span>
  </div>
  <button type="button" class="klResume" aria-label="Закрыть и продолжить поездку">×</button>
  <div class="klArrivalText">
   <small>№ 27 &nbsp;·&nbsp; Ломзе &nbsp;·&nbsp; Конечная остановка</small>
   <h2 id="klThanks">Спасибо, что приехали.</h2>
   <p id="klInvitation">На скамье напротив&nbsp;— второй билет.<br>Для кого его оставить?</p>
   <button type="button" id="klGiftSeat" autofocus>${star}Подарить место у окна</button>
   <div class="klMore">
    <button type="button" id="klSketchSeat" aria-label="Добавить рисунок на стекле к билету"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13 21C9 18 2 12 2 8C2 3 8 1 11 8C14 2 18 2 21 5C25 10 16 17 10 22"/></svg>Рисунок на стекле</button>
    <button type="button" id="klBringBack">Вернуть город <span>на остров Канта</span></button>
   </div>
   <div class="klFarewell"><button type="button" id="klKeepRiding">Продолжить поездку</button>
    <a id="klWrite" href="feedback/#story" target="_blank" rel="noopener noreferrer">Оставить отзыв ↗</a></div>
  </div>`;
 document.body.append(ticket,end);
 const resume=()=>end.close();
 end.querySelector('.klResume').onclick=resume;
 end.querySelector('#klKeepRiding').onclick=resume;
 const art=end.querySelector('.klArrivalArt'),gift=end.querySelector('#klGiftSeat');
 const sketch=end.querySelector('#klSketchSeat'),era=end.querySelector('#klBringBack');
 const flags=new URLSearchParams(location.search);
 gift.hidden=flags.get('extras')==='0'||flags.get('ticket')==='0';
 sketch.hidden=gift.hidden||flags.get('glass')==='0';
 era.hidden=flags.get('extras')==='0'||flags.get('era')==='0';
 gift.onclick=()=>{resume();openGift()};
 era.onclick=()=>{resume();openEra()};
 sketch.onclick=async()=>{
  resume();
  // The desk owns the drawing, privacy settings and preview. Wait until it
  // has opened. Never change a guest ticket or insert a drawing for them.
  await openGift();
  const panel=document.querySelector('#kl-ticket[open][data-guest="false"] .kt-sketch:not([hidden])');
  if(panel){
   panel.open=true;
   panel.querySelector('summary')?.focus({preventScroll:true})
  }
 };
 let painting;
 function revealSeat(){
  // Leave the original engraved tram in place if canvas or this optional
  // module is unavailable. Render once, only when we reach the terminus.
  painting??=import('./seat.js?seat1').then(({drawSeat})=>{
   const image=document.createElement('canvas');
   drawSeat(image);
   if(!gift.hidden){
    // Mouse/touch shortcuts mirror the two labelled keyboard actions.
    const action=e=>!sketch.hidden&&e.clientY<image.getBoundingClientRect().top+image.clientHeight*.42?sketch:gift;
    image.className='klSeatLink';
    image.onpointermove=e=>{image.title=action(e).textContent.trim()};
    image.onclick=e=>action(e).click()
   }
   art.replaceChildren(image)
  }).catch(()=>{painting=null})
 }
 let live=false,elapsed=0,passed=false,punched=false,station=0;
 const send=name=>window.dispatchEvent(new Event('kl:story_'+name));
 function stop(){
  ticket.hidden=true;
  if(end.open)resume();
  if(!live)return;
  live=false;
  send('exit')
 }
 function start(){
  stop();
  const ride=tours.snapshot();
  if(state.mode!=='tram'||ride.line!==0||ride.stop!==0||ride.dir!==1)return;
  live=true;station=0;elapsed=0;passed=punched=false;
  ticket.className='';ticket.hidden=false;
  send('start')
 }
 function update(dt,through=false){
  if(!live)return;
  const ride=tours.snapshot();
  // A slow last download can run into the direction change. The driver
  // then finishes the guide automatically. Only accept that turnaround
  // if we actually reached Lomse in the outbound direction.
  const reversing=station===5&&ride.stop===5&&ride.dir===-1&&ride.wait>0;
  if(state.mode!=='tram'||ride.line!==0||ride.stop<station)return stop();
  if(!reversing&&(ride.dir!==1||!guide.active()))return stop();
  // A passenger who pauses immediately needs the archive and menu now.
  // Keep the ticket's punch on the simulation clock, and show it on resume.
  ticket.classList.toggle('klOnHold',!!ride.paused);
  if(ride.paused||document.hidden)return;
  station=ride.stop;
  elapsed+=dt;
  if(!passed&&elapsed>=30){passed=true;send('30')}
  if(!ticket.hidden){
   if(station!==0||elapsed>5.6)ticket.hidden=true;
   else if(!punched&&ride.wait<=.64){
    punched=true;ticket.classList.add('klStamped');
    click(music)
   }else if(punched&&elapsed>5)ticket.classList.add('klDeparted')
  }
  if(station!==5||guide.busy()||(!through&&Math.abs(ride.wait-2.5)<.44)||document.querySelector('dialog[open]'))return;
  live=false;music.open(false);
  if(through){send('complete');return}
  revealSeat();
  end.showModal();end.scrollTop=0;
  send('complete')
 }
 function resumeStory(at){
  const r=tours.snapshot();
  if(state.mode!=='tram'||r.line!==0||r.dir!==1||!guide.active())return;
  live=true;station=r.stop;elapsed=Number.isFinite(at)?Math.min(300,Math.max(0,at)):0;
  passed=elapsed>=30;punched=true;ticket.hidden=true
 }
 return {start,stop,update,active:()=>live,resumeStory,seconds:()=>elapsed}
}
