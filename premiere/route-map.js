// Plan coordinates are shared with the street view. All boarding actions go
// through the native stop buttons, including clicks on the lettering.
import {M} from '../blocks.js';
const $=id=>document.getElementById(id);
const side=376,left=709,top=641,colors=['#9c391e','#065e5a','#624284'],paper='#fff8e6';
const countText=n=>n+' '+(n===1?'остановка':n<5?'остановки':'остановок');
// Hand-set labels follow this crop of the 1905 plan. Keep the tracks visible
// under the position arrow even when it passes a bridge.
const labels=[
 [[305,71],[274,124],[241,194],[238,264,'Собор'],[260,316,null,'right'],[321,355]],
 [[155,50,null,'right'],[123,138,null,'right'],[87,212,'Длинная ул.','right'],[91,275],[54,345]],
 [[291,43,'Ворота'],[208,109,'Площадь','center'],[155,23,null,'right'],[244,16]]
];
function style(){
 if($('lineMapStyles'))return;
 const el=document.createElement('style');el.id='lineMapStyles';
 el.textContent=`
 #itinerary #lines h3{display:grid;grid-template-columns:12px 1fr auto;gap:3px 9px;align-items:center;color:var(--route-color);font-size:15px;line-height:1.25;margin:14px 0 7px}
 #itinerary #lines h3:before{margin-left:5px;width:10px;height:10px}
 #itinerary #lines h3 b{font-weight:690}
 #itinerary .lineJump{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 3px}
 #itinerary .lineJump button{color:var(--route-color);padding:6px 12px;min-height:34px;font-size:13px;font-weight:600;gap:8px;border-radius:20px;border:1px solid currentColor}
 #itinerary .lineJump button:before{content:'';width:9px;height:9px;border-radius:50%;background:currentColor}
 #itinerary .lineJump button:is(:hover,:focus-visible,[aria-current]){background:var(--route-color);color:var(--paper)}
 #itinerary .lineJump button:focus-visible{outline:2px solid #182a25;outline-offset:2px}
 #itinerary :is(#lines,.lineJump) [data-route="1"]:before{border-radius:2px}
 #itinerary :is(#lines,.lineJump) [data-route="2"]:before{border-radius:1px;transform:rotate(45deg) scale(.91)}
 #itinerary #lines h3{scroll-margin:12px}
 #itinerary #lines h3 :is(small,em){grid-column:2;font:500 12px/1.35 Golos,sans-serif;letter-spacing:0;text-transform:none}
 #itinerary #lines h3 small{grid-row:2;color:#4b5750}
 #itinerary #lines h3 em{grid-row:3;grid-column:2/-1;color:var(--route-color)}
 #itinerary #lines h3 button{grid-row:1/3;grid-column:3;margin:0;padding:7px 12px;gap:6px;min-height:37px;border:1px solid currentColor}
 #itinerary #lines h3 button:hover,#itinerary #lines h3 button:focus-visible{background:var(--route-color);color:var(--paper)}
 #itinerary #lines h3 button:focus-visible{outline:2px solid #182a25;outline-offset:2px}
 #itinerary #lines h3 button time{font-weight:500;letter-spacing:0;font-variant-numeric:tabular-nums;border-left:1px solid currentColor;padding-left:6px}
 #itinerary #lines>button{padding-left:5px;text-align:left;white-space:normal}
 #itinerary #lines>button:before{box-sizing:border-box;width:11px;height:11px}
 #itinerary #lines>button.litStop{background:#e8dfcb;color:var(--route-color)}
 #itinerary #lines>button[aria-current=step]:before{box-shadow:0 0 0 2px #f8ce74,0 0 0 3px #59421c}
 #itinerary #stopHint{box-sizing:border-box;display:grid;align-content:center;gap:2px;background:#efe7d4;border-radius:12px;min-height:64px;color:#34443e;line-height:1.35;padding:8px 10px;text-wrap:balance}
 #itinerary #stopHint strong{color:var(--preview-ink,#173731);font-size:15px;font-weight:600}
 #itinerary #stopHint span{font-size:13px;font-variant-numeric:tabular-nums}
 #itinerary #unfold{width:100%;font-weight:600;justify-content:start;padding:7px 0;white-space:normal;text-align:left}
 #itinerary #unfold:after{margin-left:auto}
 #itinerary .lineSheet{margin-top:14px}
 @media(max-width:880px){
  #itinerary .lineJump button{flex:1 0 auto;min-height:40px;padding:5px 7px;font-size:12px;gap:6px}
  #itinerary .lineSheet{margin:0}
  #itinerary #lines>button{min-height:42px}
  #itinerary #lines h3 button{min-height:40px}
  #itinerary>p{margin:10px 0;font-size:13px}
  #itinerary #railSheet{scroll-margin:10px 0}
 }
 @media(max-width:490px){
  #itinerary{padding:16px}
  #itinerary #lines h3{grid-template-columns:12px 1fr auto;gap:6px;margin-top:18px}
  #itinerary #lines h3 b{grid-column:2/4;margin-left:4px}
  #itinerary #lines h3 button{grid-row:2;grid-column:3;font-size:12px;min-height:36px;padding:7px 8px;gap:4px}
  #itinerary #lines h3 small{grid-column:1/3;font-size:11.5px}
  #itinerary #lines h3 em{grid-column:1/-1;font-size:11.5px;margin-top:-3px}
  #itinerary #lines>button{gap:9px}
  #itinerary #stopHint strong{font-size:14px}
  #itinerary #stopHint span{font-size:12px}
 }
 @media(max-width:355px){
  #itinerary .lineJump{gap:4px}
  #itinerary .lineJump button{font-size:11.5px;gap:5px;padding:5px}
 }
 @media(max-height:500px) and (min-width:500px) and (max-width:880px){
  #itinerary #railSheet{display:grid;align-items:center;gap:12px;grid-template-columns:1.35fr 1fr}
  #itinerary #stopHint{margin:0}
 }
 @media(max-height:650px) and (min-width:881px){
  #itinerary #lineMap{max-width:calc(88dvh - 100px);margin:auto}
 }
 `;
 document.head.append(el)
}
export function routeMap(w,lines){
 style();
 const c=$('lineMap'),ctx=c.getContext('2d'),scale=c.width/side;
 const hint=$('stopHint'),toggle=$('unfold'),list=$('lines'),dialog=$('itinerary');
 const ring=lines.findIndex(line=>line.loop);
 // The three services share the same two junctions. Separate the symbols
 // locally on this schematic, using the same projection for the moving car.
 function project(p,line){
  const [u,v]=M(p.x,p.z);
  let x=u-left,y=v-top;
  if(ring!==-1){
   if(line===ring)x=225+(x-225)*.82;
   else{
    const t=Math.max(0,Math.min(1,(113-y)/43)),k=t*t*(3-2*t);
    x+=(line===1?-17:10)*k;
    if(line===1)y+=10*k
   }
  }
  return [x,y]
 }
 const stops=[],routes=lines.map(({stops:points,track},line)=>{
  const path=w.tracks[track];
  return points.map(([name,d],i)=>{
   const at=path.station(d),[x,y]=project(path.at(at),line);
   const s={name,line,i,x,y,at};stops.push(s);return s
  })
 });
 // The closing station still belongs in the timetable and the list.
 const pins=stops.filter(s=>s.line!==ring||s!==routes[ring].at(-1));
 const decorate=(button,line)=>{
  button.dataset.route=line;
  button.style.setProperty('--route-color',colors[line])
 };
 const shortcuts=[];
 if(ring!==-1){
  const jump=document.createElement('div');jump.className='lineJump';
  jump.setAttribute('role','navigation');jump.setAttribute('aria-label','Перейти к линии');
  routes.forEach((route,line)=>{
   const button=document.createElement('button');button.type='button';decorate(button,line);
   button.textContent=line===ring?lines[line].name:route.at(-1).name;
   button.setAttribute('aria-label','К маршруту «'+lines[line].name+'»');
   button.onclick=e=>{
    // Keyboard clicks have no screen coordinates for the backdrop test.
    e.stopPropagation();
    const tour=list.querySelector('[data-journey="'+line+'"]');
    tour.focus({preventScroll:true});tour.closest('h3').scrollIntoView({block:'start'})
   };
   jump.append(button);shortcuts.push(button)
  });
  dialog.querySelector('.lineChoice').before(jump)
 }
 const base=document.createElement('canvas');base.width=c.width;base.height=c.height;
 const title=document.createElement('strong'),detail=document.createElement('span');
 hint.replaceChildren(title,detail);hint.setAttribute('role','status');hint.setAttribute('aria-atomic','true');
 list.setAttribute('role','group');list.setAttribute('aria-label','Остановки. Вверх и вниз для выбора, влево и вправо для смены линии. Enter для посадки.');
 let current,hover,ready=false;
 function circle(x,y,r,fill,stroke,width=1.5){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function label(text,x,y,font,color,align='center'){
  ctx.font=font;ctx.textAlign=align;ctx.lineWidth=4;ctx.strokeStyle=paper;
  ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y);
  const width=ctx.measureText(text).width;
  return {x:x-(align==='right'?width:align==='center'?width/2:0),y:y-14,width}
 }
 function compose(){
  w.nav.draw(c,left+side/2,top+side/2,scale,0,0,0,'base');
  ctx.save();ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';
  ctx.fillStyle='#fffae564';ctx.fillRect(0,0,side,side);
  routes.forEach((route,line)=>{
   const path=w.tracks[lines[line].track];
   ctx.beginPath();
   for(let p=route[0].at;p<route.at(-1).at;p++)ctx.lineTo(...project(path.at(p),line));
   ctx.lineTo(...project(path.at(route.at(-1).at),line));
   if(line===ring)ctx.closePath();
   ctx.lineWidth=8.5;ctx.strokeStyle=paper;ctx.stroke();
   ctx.lineWidth=4.4;ctx.strokeStyle=colors[line];ctx.stroke();
   if(line===ring){
    for(const f of [.18,.665]){
     const d=route.at(-1).at*f,[x,y]=project(path.at(d),line),[u,v]=project(path.at(d+4),line);
     ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v-y,u-x));
     ctx.beginPath();ctx.moveTo(-2.8,-3.8);ctx.lineTo(1.7,0);ctx.lineTo(-2.8,3.8);
     ctx.lineWidth=5;ctx.stroke();ctx.lineWidth=1.8;ctx.strokeStyle=paper;ctx.stroke();ctx.restore()
    }
   }
  });
  if(ring!==-1){
   ctx.beginPath();
   for(const [index,u,v] of [[0,286,40],[2,160,20]]){
    const {x,y}=routes[ring][index];ctx.moveTo(x,y);ctx.lineTo(u,v)
   }
   ctx.lineWidth=3.5;ctx.strokeStyle=paper;ctx.stroke();
   ctx.lineWidth=1.2;ctx.strokeStyle=colors[ring];ctx.stroke()
  }
  if(ring===-1)label('Королевский замок',225,25,'400 19px Koenigsberg, Georgia, serif','#283433');
  else label('Замок',225,56,'400 17px Koenigsberg, Georgia, serif','#283433');
  label('Кнайпхоф',158,241,'italic 400 21px Koenigsberg, Georgia, serif','#283433');
  for(const s of pins){
   const {x,y,line,i}=s,ink=colors[line],end=i===routes[line].length-1;
   const r=end||i===0?8:6.8;
   ctx.beginPath();
   if(line===ring){
    const d=r+3;
    ctx.moveTo(x,y-d);ctx.lineTo(x+d,y);ctx.lineTo(x,y+d);ctx.lineTo(x-d,y);ctx.closePath()
   }else if(line)ctx.rect(x-r,y-r,2*r,2*r);else ctx.arc(x,y,r,0,Math.PI*2);
   ctx.fillStyle=ink;ctx.fill();ctx.strokeStyle=paper;ctx.lineWidth=1.7;ctx.stroke();
   circle(x,y,r-4, paper);
   const [u,v,alias,align='left']=ring!==-1&&i===0&&line===1?[138,60,null,'right']:
    ring!==-1&&i===0&&line===0?[312,72]:labels[line][i];
   if(end){
    ctx.fillStyle=ink;ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(u-38,v-17,76,26,8);else ctx.rect(u-38,v-17,76,26);
    ctx.fill();
    ctx.strokeStyle=paper;ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle=paper;ctx.textAlign='center';ctx.font='400 18px Koenigsberg, Georgia, serif';ctx.fillText(s.name,u,v+2);
    s.box={x:u-38,y:v-17,width:76,height:26}
   }else s.box=label(alias||s.name,u,v,'600 13.4px Golos, sans-serif',ink,align)
  }
  ctx.restore();
  base.getContext('2d').drawImage(c,0,0);ready=true
 }
 function vehicle(){
  const {line,along,stop,next,dir}=current;
  const path=w.tracks[lines[line].track],route=routes[line];
  const sign=line===ring?1:Math.sign(next-stop)||dir||1;
  const [x,y]=project(path.at(along),line);
  const [a,b]=project(path.at(Math.max(route[0].at,along-3)),line);
  const [u,v]=project(path.at(Math.min(route.at(-1).at,along+3)),line);
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2((v-b)*sign,(u-a)*sign));
  circle(0,0,13,'#fff9e7','#18342e',1.25);circle(0,0,11,'#ffd168','#18342e',1.6);
  ctx.beginPath();ctx.moveTo(7.5,0);ctx.lineTo(-5.8,-6);ctx.lineTo(-3,0);ctx.lineTo(-5.8,6);
  ctx.fillStyle='#18342e';ctx.fill();ctx.restore()
 }
 function destination(s){
  const route=routes[s.line],loop=s.line===ring;
  const restart=loop&&s===route.at(-1);
  if(restart)s=route[0];
  const end=s===route.at(-1)?route[0]:route.at(-1);
  const direction=loop?(restart?'Новый круг':s.i?'До ворот':'Полный круг'):end.i===0?'До замка':s.line?'До Биржи':'До Ломзе';
  return direction+' · '+Math.round(Math.abs(end.at-s.at))+' м · '+countText(Math.abs(s.i-end.i))
 }
 function mark(s){
  hover?.btn?.classList.remove('litStop');hover=s;
  ctx.drawImage(base,0,0);ctx.save();ctx.scale(scale,scale);
  if(s){
   const r=ring!==-1&&s.y<100?12:15;
   circle(s.x,s.y,r+1,'#fff8e68a',paper,4);
   circle(s.x,s.y,r,'#ffecb9',colors[s.line],2.7);circle(s.x,s.y,r*.53,colors[s.line]);
   s.btn.classList.add('litStop')
  }
  if(current)vehicle();
  ctx.restore();
  const line=s?.line??current?.line;
  hint.style.setProperty('--preview-ink',colors[line]||'#173731');
  if(s){
   title.textContent=s.name;detail.textContent=destination(s)
  }else if(current){
   const route=routes[line],at=route[current.stop],next=route[line===ring&&at===route.at(-1)?1:current.next];
   title.textContent=current.wait&&at?'Вы здесь · '+at.name:next?'Далее · '+next.name:'Вы на маршруте';
   detail.textContent=next?(current.wait?'Далее · '+next.name:'До остановки · '+Math.round(Math.abs(next.at-current.along))+' м'):'Стрелка показывает ваше положение'
  }else{
   title.textContent='Выберите остановку для посадки';
   detail.textContent='Нажмите на название или знак на плане'
  }
 }
 function near(e){
  const box=c.getBoundingClientRect();
  const x=(e.clientX-box.left)*side/box.width,y=(e.clientY-box.top)*side/box.height;
  // Give lettering room for a finger too. Overlapping margins belong to
  // the closest visible feature rather than to whichever line came first.
  let found,dist=(e.pointerType==='touch'?12:7)*side/box.width;
  for(const s of pins){
   const b=s.box;
   const dx=Math.max(0,b.x-x,x-b.x-b.width),dy=Math.max(0,b.y-y,y-b.y-(b.height||18));
   const d=Math.min(Math.hypot(s.x-x,s.y-y)-9,Math.hypot(dx,dy));
   if(d<dist){dist=d;found=s}
  }
  return found
 }
 const focused=()=>stops.find(s=>s.btn===document.activeElement);
 function preview(e){
  const s=near(e);
  c.style.cursor=s?'pointer':'default';
  if(s!==hover)mark(s)
 }
 c.onpointermove=c.onpointerdown=preview;
 c.onpointerleave=c.onpointercancel=()=>mark(focused());
 c.onclick=e=>near(e)?.btn.click();
 toggle.onclick=e=>{
  e.stopPropagation();
  const on=toggle.getAttribute('aria-expanded')!=='true';
  toggle.setAttribute('aria-expanded',String(on));
  if(on)$('railSheet').scrollIntoView({block:'nearest'})
 };
 dialog.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
  const s=focused();
  const shift=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  const adjacent=line=>(line+shift+routes.length)%routes.length;
  if(!s){
   const {journey,route:jump}=e.target.dataset;
   if(shift&&(journey!==undefined||jump!==undefined)){
    const line=adjacent(Number(journey??jump));
    const target=journey===undefined?shortcuts[line]:list.querySelector('[data-journey="'+line+'"]');
    e.preventDefault();target.focus();return
   }
   if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
   const route=routes[journey??jump];
   const first=stops.find(stop=>stop.btn.hasAttribute('aria-current'))||stops[0];
   const target=e.key==='ArrowDown'?(route?.[0]||first):(route||stops).at(-1);
   e.preventDefault();target.btn.focus();return
  }
  let target;
  switch(e.key){
   case 'ArrowDown':target=stops[stops.indexOf(s)+1];break;
   case 'ArrowUp':target=stops[stops.indexOf(s)-1];break;
   case 'ArrowLeft':case 'ArrowRight':{
    const route=routes[adjacent(s.line)];target=route[Math.min(s.i,route.length-1)];break
   }
   case 'Home':target=routes[s.line][0];break;
   case 'End':target=routes[s.line].at(-1);break;
   default:return
  }
  e.preventDefault();target?.btn.focus()
 });
 return (ride,seconds)=>{
  current=ride;
  shortcuts.forEach((button,line)=>{
   if(current?.line===line)button.setAttribute('aria-current','true');
   else button.removeAttribute('aria-current')
  });
  if(!ready){
   compose();
   document.fonts.ready.then(()=>{compose();mark(hover)})
  }
  const buttons=list.querySelectorAll(':scope>button');
  stops.forEach((s,i)=>{
   const b=s.btn=buttons[i];
   decorate(b,s.line);
   b.setAttribute('aria-label',s.name+'. '+destination(s));
   b.onpointerenter=b.onfocus=()=>mark(s);
   b.onpointerleave=()=>mark(focused());
   b.onblur=()=>mark()
  });
  list.querySelectorAll('h3').forEach((heading,line)=>{
   const route=routes[line],tour=heading.querySelector('button');
   decorate(heading,line);
   const name=document.createElement('b'),info=document.createElement('small');
   name.textContent=lines[line].name;
   info.textContent=countText(route.length-(line===ring?1:0))+' · '+Math.round(route.at(-1).at-route[0].at)+' м';
   heading.replaceChildren(name,info,tour);
   if(line===ring){
    const note=document.createElement('em');note.textContent='Экскурсионное кольцо · замок справа';heading.append(note)
   }
   if(seconds?.[line]){
    const duration=Math.round(seconds[line]),time=document.createElement('time');
    time.dateTime='PT'+duration+'S';time.textContent=Math.floor(duration/60)+':'+String(duration%60).padStart(2,'0');
    tour.append(time);tour.setAttribute('aria-label',tour.getAttribute('aria-label')+'. '+Math.floor(duration/60)+' мин '+duration%60+' с')
   }
  });
  mark();dialog.scrollTop=0
 }
}
