import {pane,clamp,fit} from './pane.js';
import {address,download,fileToken,reduce} from './post.js';

const icons={
 open:'M3 19V5h7l2 3h8v3M3 19l3-8h16l-3 8z',
 close:'M5 5l14 14M19 5L5 19',
 hold:'M8 5v14M16 5v14',
 ride:'M6 4l13 8-13 8z',
 clear:'M3 7h18M9 7V4h6v3m-9 0 1 13h10l1-13m-8 4v5m4-5v5',
 again:'M3 10V4m0 6h6M3 10a9 9 0 1 1 2.5 9',
 heart:'M12 20C8 16 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-6 8-10 12Z',
 undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 share:'M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3',
 copy:'M9 14l6-6m-2-2 2-2a4 4 0 1 1 6 6l-4 4a4 4 0 0 1-5 0m-1 4-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 5 0'
};
function icon(key){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>'
}
function button(key,name,text=''){
 return '<button type="button" data-kg="'+key+'" title="'+name+'" aria-label="'+name+'">'+icon(key)+(text?'<span>'+text+'</span>':'')+'</button>'
}

// Two irregular sweeps, with the overlap and short tail of a real hand.
export function heart(){
 const points=[];
 let a=[.512,.85];
 function arc(b,c,d){
  for(let i=0;i<24;i++){
   const t=i/24,u=1-t;
   points.push(a.map((x,j)=>u**3*x+3*u*u*t*b[j]+3*u*t*t*c[j]+t**3*d[j]))
  }
  a=d
 }
 arc([.47,.76],[.105,.568],[.102,.35]);
 arc([.1,.063],[.372,.076],[.475,.325]);
 arc([.568,.037],[.884,.054],[.877,.305]);
 arc([.875,.542],[.502,.785],[.455,.89]);
 return {strokes:[points.map(([x,y])=>[.5+(x-.48)*.926,.474+(y-.5)*.918])],aspect:1.13}
}
export function mount({world,state,tours,close,getSky,drawing,openFile,attached=false}){
 const root=document.createElement('section'),native=typeof navigator.share==='function';
 root.id='kgWindow';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.setAttribute('aria-label','Место у окна');root.tabIndex=-1;
 root.innerHTML=`
 <canvas aria-label="Запотевшее стекло. Рисуйте пальцем или мышью"></canvas>
 <div class="kg-top">
  <div class="kg-title"><small>Вагон № 27</small><h2>Место у окна</h2></div>
  <div class="kg-tools">${button('open','Открыть рисунок из файла JPEG')}${button('hold','Приостановить трамвай')}${button('close','Закрыть')}</div>
 </div>
 <div class="kg-bottom">
  <button type="button" class="kg-reply" data-kg="reply" hidden>${icon('undo')}<span>Нарисовать ответ</span></button>
  <p role="status"></p><input hidden type="text" aria-label="Адрес послания" readonly>
  <div class="kg-bar">
   <div class="kg-tools">${button('heart','Нарисовать сердце')}${button('again','Показать ещё раз')}${button('undo','Отменить штрих')}${button('clear','Стереть рисунок')}</div>
   <div class="kg-tools">${button('save','Сохранить фотографию','Сохранить')}${native?button('copy','Скопировать ссылку'):''}</div>
   ${native?button('share','Поделиться рисунком и поездкой','Поделиться'):button('copy','Скопировать ссылку на рисунок и поездку','Скопировать ссылку')}
  </div>
 </div>`;
 const find=key=>root.querySelector('[data-kg="'+key+'"]');
 const canvas=root.querySelector('canvas'),info=root.querySelector('p'),output=root.querySelector('input');
 const surface=pane(canvas,world,state),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const listeners=new AbortController(),options={signal:listeners.signal,capture:true};
 const file=document.createElement('input');
 file.hidden=true;file.type='file';file.accept='image/jpeg';root.append(file);
 document.fonts?.load('italic 400 74px Koenigsberg','Место у окна').catch(()=>{});
 let playing=true,active=null,lastTime=0,age=0,mode,dirty=true,save=false,flashTimer,closed=false;
 const art={revision:0,fade:1,progress:0};
 let erased,route,replying=false,draft;
 const title=root.querySelector('h2'),reply=find('reply');
 reply.hidden=!drawing;
 function replyMode(on){
  if(active||!drawing)return;
  if(!on)draft={strokes:art.strokes,aspect:art.aspect};
  replying=on;erased=null;
  setMode(on?'own':'gift',on?draft:drawing);
  controls()
 }
 reply.onclick=()=>replyMode(!replying);
 function setMode(next,source){
  active=null;mode=next;
  art.strokes=source?.strokes||[];art.aspect=source?.aspect||1;
  age=0;art.progress=motion.matches||next==='own'?1:0;art.fade=1;
  art.revision++;dirty=true;caption()
 }
 function hint(){
  if(art.strokes.length&&!art.fade)return 'Стекло запотело. Можно вернуть рисунок';
  if(mode==='gift')return attached?'Этот рисунок приехал с вашим билетом':'Для вас оставили рисунок в трамвае';
  if(replying)return art.strokes.length?'Передайте ссылку на ответ в своей переписке':'Нарисуйте ответ пальцем на стекле';
  if(mode==='demo'||!art.strokes.length)return 'Нарисуйте своё послание пальцем на стекле';
  return 'По ссылке увидят ваш рисунок в этом трамвае'
 }
 function caption(text){
  clearTimeout(flashTimer);output.hidden=true;
  info.textContent=text||hint();
  if(text)flashTimer=setTimeout(()=>{if(!closed)caption()},3400)
 }
 function controls(){
  const empty=!art.strokes.length;
  if(drawing){
   title.textContent=replying?'Ваш ответ':'Место у окна';
   reply.lastElementChild.textContent=replying?'К рисунку':draft?.strokes.length?'К ответу':'Нарисовать ответ';
   root.dataset.reply=String(replying);
   const send=find(native?'share':'copy');
   send.lastElementChild.textContent=replying?(native?'Поделиться ответом':'Ссылка на ответ'):(native?'Поделиться':'Скопировать ссылку');
   send.title=replying?(native?'Поделиться ответом':'Скопировать ссылку на ответ'):(native?'Поделиться рисунком и поездкой':'Скопировать ссылку на рисунок и поездку');
   send.setAttribute('aria-label',send.title)
  }
  find('again').hidden=empty;find('heart').hidden=!empty;
  find('undo').disabled=empty?!erased:mode!=='own';
  find('clear').disabled=empty;
  find('save').disabled=find('copy').disabled=empty;
  if(native)find('share').disabled=empty;
  dirty=false
 }
 function pauseName(paused){
  const key=find('hold');
  key.setAttribute('aria-label',key.title=paused?'Продолжить поездку':'Приостановить трамвай');
  key.innerHTML=icon(paused?'ride':'hold');playing=!paused
 }
 function replay(){
  if(active)return;
  setMode(mode,{strokes:art.strokes,aspect:art.aspect});
  if(!motion.matches)art.progress=0
 }
 function undo(){
  if(!art.strokes.length&&erased){setMode(erased.mode,erased);erased=null;return}
  if(mode!=='own'||!art.strokes.length)return;
  art.strokes.pop();setMode('own',art)
 }
 function begin(e){
  if(e.button!==0||!e.isPrimary||active)return;
  const box=surface.box();
  if(!box)return;
  const {x,y,w,h}=box;
  if(e.clientX<x||e.clientX>x+w||e.clientY<y||e.clientY>y+h){
   caption('Рисуйте на стекле между стойками');return
  }
  if(drawing&&!replying)replyMode(true);
  if(mode!=='own'||!art.fade){
   erased={...art,mode};setMode('own')
  }
  if(art.strokes.length>=48){caption('Уже 48 штрихов. Сохраните рисунок или отмените штрих');return}
  canvas.setPointerCapture(e.pointerId);
  active={id:e.pointerId,stroke:[]};
  const next=Math.min(4,Math.max(.25,w/h));
  if(Math.abs(art.aspect-next)>.05){
   const old=fit(box,art.aspect);
   for(const s of art.strokes)for(const p of s){
    p[0]=clamp((old.x+old.w*p[0]-x)/w);p[1]=clamp((old.y+old.h*p[1]-y)/h)
   }
  }
  art.aspect=next;art.progress=1;
  art.strokes.push(active.stroke);art.revision++;dirty=true;
  age=0;art.fade=1;caption();point(e)
 }
 function point(e){
  if(active?.id!==e.pointerId)return;
  const {stroke}=active,box=fit(surface.box(),art.aspect);
  const x=clamp((e.clientX-box.x)/box.w),y=clamp((e.clientY-box.y)/box.h);
  const a=stroke.at(-1);
  if(a&&Math.hypot((a[0]-x)*box.w,(a[1]-y)*box.h)<2.5)return;
  if(stroke.length>=768){
   const less=reduce(stroke,art.aspect,.003);
   stroke.splice(0,stroke.length,...(less.length<700?less:less.filter((_,i)=>!(i%2))))
  }
  stroke.push([x,y]);art.revision++
 }
 function finish(e){
  if(active?.id!==e.pointerId)return;
  if(e.type==='pointerup')point(e);
  const s=active.stroke;
  if(s.length>4)s.splice(0,s.length,...reduce(s,art.aspect,.0018*Math.min(1,art.aspect)));
  art.revision++;
  active=null;age=0
 }
 const url=()=>address(art,tours.snapshot(),getSky());
 async function copy(link){
  try{
   await navigator.clipboard.writeText(link);
   if(!closed)caption(replying?'Ссылка на ответ скопирована. Вставьте её в переписку.':'Ссылка на поездку с рисунком скопирована')
  }catch{
   if(closed)return;
   clearTimeout(flashTimer);info.textContent='Скопируйте ссылку из поля';
   output.value=link;output.hidden=false;output.focus();output.select()
  }
 }
 async function share(){
  const link=url();
  try{
   await navigator.share({title:'Место у окна · Кёнигсберг',text:replying?'Мой ответ на стекле трамвая № 27':'Для тебя — место у окна в последнем трамвае.',url:link})
  }catch(e){if(!closed&&e.name!=='AbortError')copy(link)}
 }
 function keys(e){
  if(e.code==='Tab'){
   const list=[...root.querySelectorAll('button:enabled:not([hidden]),input:not([hidden])')];
   if(!list.length)return;
   const index=list.indexOf(document.activeElement);
   const i=(index<0&&e.shiftKey?0:index)+(e.shiftKey?-1:1);
   list[(i+list.length)%list.length].focus();e.preventDefault();return
  }
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(output.hidden)close();else caption();return}
  if((e.metaKey||e.ctrlKey)&&e.code==='KeyZ'){e.preventDefault();undo()}
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  e.stopImmediatePropagation();
  if(e.code==='Space'&&!e.target.matches('button:focus-visible,input')){
   e.preventDefault();if(!e.repeat)find('hold').click()
  }
 }
 function frame(dt){
  const trip=tours.snapshot();
  const next=trip.line===2?'Вокруг замка':trip.dir<0?'К замку':trip.line?'К Бирже':'К собору';
  if(route!==next){
   route=next;root.querySelector('small').textContent='Вагон № 27  ·  '+route
  }
  if(trip.paused===playing)pauseName(trip.paused);
  const now=performance.now();
  const elapsed=lastTime?Math.min(.25,(now-lastTime)/1000):dt;
  lastTime=now;
  if(!active)age+=elapsed;
  if(art.progress<1){
   const duration=mode==='demo'?1.65:Math.min(5,1.9+art.strokes.length*.17);
   art.progress=clamp((age-.2)/duration);
   art.revision++
  }
  const fade=1-clamp((age-31)/34);
  if(!fade&&art.fade&&art.strokes.length)caption('Стекло запотело. Можно вернуть рисунок');
  art.fade=fade;
  if(dirty)controls();
  if(save){
   save=false;art.progress=1;art.fade=1;art.revision++;age=5;
   surface.render(art);
   download(world.canvas,canvas,trip,url(),ok=>{if(!closed)caption(ok?'Откройте JPEG кнопкой с папкой, чтобы повторить поездку':'Не удалось сохранить фотографию')});
  }else surface.render(art)
 }
 function dispose(){
  closed=true;listeners.abort();clearTimeout(flashTimer);
  root.remove();document.body.classList.remove('kg-open')
 }
 canvas.onpointerdown=begin;canvas.onpointermove=point;
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=finish;
 canvas.oncontextmenu=e=>e.preventDefault();
 find('close').onclick=close;
 find('open').onclick=()=>file.click();
 file.onchange=async()=>{
  const input=file.files?.[0];file.value='';
  if(!input)return;
  try{
   const token=await fileToken(input);
   if(closed||openFile(token))return
  }catch{}
  caption('Нужен исходный JPEG, сохранённый в «Месте у окна»')
 };
 find('hold').onclick=()=>document.getElementById('hold').click();
 find('again').onclick=replay;find('heart').onclick=()=>setMode(replying?'own':'demo',heart());
 find('clear').onclick=()=>{
  if(drawing&&!replying){replyMode(true);return}
  erased={...art,mode};setMode('own')
 };
 find('undo').onclick=undo;
 find('save').onclick=()=>{save=true};
 find('copy').onclick=()=>copy(url());
 if(native)find('share').onclick=share;
 setMode(drawing?'gift':'demo',drawing||heart());
 controls();pauseName(tours.snapshot().paused);
 window.addEventListener('keydown',keys,options);
 document.body.append(root);document.body.classList.add('kg-open');
 root.focus({preventScroll:true});
 return {frame,dispose}
}
