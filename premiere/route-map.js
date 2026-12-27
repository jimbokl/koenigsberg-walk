// Plan coordinates are shared with the street view. All boarding actions go
// through the same eleven native buttons, including clicks on the lettering.
import {M} from '../blocks.js';
const $=id=>document.getElementById(id);
const side=376,left=709,top=641,colors=['#9c391e','#065e5a'],paper='#fff8e6';
const project=p=>{const [u,v]=M(p.x,p.z);return [u-left,v-top]};
// Hand-set labels follow this crop of the 1905 plan. Keep the tracks visible
// under the position arrow even when it passes a bridge.
const labels=[
 [[305,71],[274,124],[241,194],[238,264,'Собор'],[260,316,null,'right'],[321,355]],
 [[155,50,null,'right'],[123,138,null,'right'],[87,212,'Длинная ул.','right'],[91,275],[54,345]]
];
function style(){
 if($('lineMapStyles'))return;
 const el=document.createElement('style');el.id='lineMapStyles';
 el.textContent=`
 #itinerary #lines h3{display:grid;grid-template-columns:12px 1fr auto;gap:3px 9px;align-items:center;color:var(--route-color);font-size:15px;line-height:1.25;margin:14px 0 7px}
 #itinerary #lines h3:before{margin-left:5px;width:10px;height:10px}
 #itinerary #lines h3 b{font-weight:690}
 #itinerary #lines h3:nth-of-type(2):before,#itinerary #lines h3:nth-of-type(2)~button:before{border-radius:2px}
 #itinerary #lines h3 small{grid-column:2;grid-row:2;font:500 12px/1.35 Golos,sans-serif;letter-spacing:0;text-transform:none;color:#4b5750}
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
  #itinerary #lines>button{gap:9px}
  #itinerary #stopHint strong{font-size:14px}
  #itinerary #stopHint span{font-size:12px}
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
 const stops=[],routes=lines.map(({stops:points,track},line)=>{
  const path=w.tracks[track];
  return points.map(([name,d],i)=>{
   const at=path.station(d),[x,y]=project(path.at(at));
   const s={name,line,i,x,y,at};stops.push(s);return s
  })
 });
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
   for(let p=route[0].at;p<route.at(-1).at;p++)ctx.lineTo(...project(path.at(p)));
   ctx.lineTo(...project(path.at(route.at(-1).at)));
   ctx.lineWidth=8.5;ctx.strokeStyle=paper;ctx.stroke();
   ctx.lineWidth=4.4;ctx.strokeStyle=colors[line];ctx.stroke()
  });
  label('Королевский замок',225,25,'400 19px Koenigsberg, Georgia, serif','#283433');
  label('Кнайпхоф',158,241,'italic 400 21px Koenigsberg, Georgia, serif','#283433');
  for(const s of stops){
   const {x,y,line,i}=s,ink=colors[line],end=i===routes[line].length-1;
   const r=end||i===0?8:6.8;
   ctx.beginPath();
   if(line)ctx.rect(x-r,y-r,2*r,2*r);else ctx.arc(x,y,r,0,Math.PI*2);
   ctx.fillStyle=ink;ctx.fill();ctx.strokeStyle=paper;ctx.lineWidth=1.7;ctx.stroke();
   circle(x,y,r-4, paper);
   const [u,v,alias,align='left']=labels[line][i];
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
  const sign=Math.sign(next-stop)||dir||1;
  const [x,y]=project(path.at(along));
  const [a,b]=project(path.at(Math.max(route[0].at,along-3)));
  const [u,v]=project(path.at(Math.min(route.at(-1).at,along+3)));
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2((v-b)*sign,(u-a)*sign));
  circle(0,0,13,'#fff9e7','#18342e',1.25);circle(0,0,11,'#ffd168','#18342e',1.6);
  ctx.beginPath();ctx.moveTo(7.5,0);ctx.lineTo(-5.8,-6);ctx.lineTo(-3,0);ctx.lineTo(-5.8,6);
  ctx.fillStyle='#18342e';ctx.fill();ctx.restore()
 }
 function destination(s){
  const route=routes[s.line],end=s===route.at(-1)?route[0]:route.at(-1);
  const n=Math.abs(s.i-end.i),suffix=n===1?'остановка':n<5?'остановки':'остановок';
  return 'До '+(end.i===0?'замка':s.line?'Биржи':'Ломзе')+' · '+Math.round(Math.abs(end.at-s.at))+' м · '+n+' '+suffix
 }
 function mark(s){
  hover?.btn?.classList.remove('litStop');hover=s;
  ctx.drawImage(base,0,0);ctx.save();ctx.scale(scale,scale);
  if(s){
   circle(s.x,s.y,16,'#fff8e68a',paper,4);
   circle(s.x,s.y,15,'#ffecb9',colors[s.line],2.7);circle(s.x,s.y,8,colors[s.line]);
   s.btn.classList.add('litStop')
  }
  if(current)vehicle();
  ctx.restore();
  const line=s?.line??current?.line;
  hint.style.setProperty('--preview-ink',colors[line]||'#173731');
  if(s){
   title.textContent=s.name;detail.textContent=destination(s)
  }else if(current){
   const route=routes[line],at=route[current.stop],next=route[current.next];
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
  let found,dist=Math.max(15,18*side/box.width);
  for(const s of stops){
   const d=Math.hypot(s.x-x,s.y-y);
   if(d<dist){dist=d;found=s}
  }
  return found||stops.find(({box:b})=>x>=b.x-2&&x<=b.x+b.width+2&&y>=b.y-2&&y<=b.y+(b.height||18)+2)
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
  if(!s){
   if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
   const route=routes[e.target.dataset.journey];
   const first=stops.find(stop=>stop.btn.hasAttribute('aria-current'))||stops[0];
   const target=e.key==='ArrowDown'?(route?.[0]||first):(route||stops).at(-1);
   e.preventDefault();target.btn.focus();return
  }
  let target;
  switch(e.key){
   case 'ArrowDown':target=stops[stops.indexOf(s)+1];break;
   case 'ArrowUp':target=stops[stops.indexOf(s)-1];break;
   case 'ArrowLeft':case 'ArrowRight':{
    const route=routes[1-s.line];target=route[Math.min(s.i,route.length-1)];break
   }
   case 'Home':target=routes[s.line][0];break;
   case 'End':target=routes[s.line].at(-1);break;
   default:return
  }
  e.preventDefault();target?.btn.focus()
 });
 return (ride,seconds)=>{
  current=ride;
  if(!ready){
   compose();
   document.fonts.ready.then(()=>{compose();mark(hover)})
  }
  const buttons=list.querySelectorAll(':scope>button');
  stops.forEach((s,i)=>{
   const b=s.btn=buttons[i];
   b.setAttribute('aria-label',s.name+'. '+destination(s));
   b.onpointerenter=b.onfocus=()=>mark(s);
   b.onpointerleave=()=>mark(focused());
   b.onblur=()=>mark()
  });
  list.querySelectorAll('h3').forEach((heading,line)=>{
   const route=routes[line],tour=heading.querySelector('button');
   const name=document.createElement('b'),info=document.createElement('small');
   name.textContent=lines[line].name;
   info.textContent=route.length+' остановок · '+Math.round(route.at(-1).at-route[0].at)+' м';
   heading.replaceChildren(name,info,tour);
   if(seconds?.[line]){
    const duration=Math.round(seconds[line]),time=document.createElement('time');
    time.dateTime='PT'+duration+'S';time.textContent=Math.floor(duration/60)+':'+String(duration%60).padStart(2,'0');
    tour.append(time);tour.setAttribute('aria-label',tour.getAttribute('aria-label')+'. '+Math.floor(duration/60)+' мин '+duration%60+' с')
   }
  });
  mark();dialog.scrollTop=0
 }
}
