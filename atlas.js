import {X,Z,M} from './blocks.js';
import {places} from './plan.js';

const $=id=>document.getElementById(id);
const normalize=t=>t.toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/\s+/g,' ').trim();

export function atlas(nav,state,selected,jump,move){
 const dialog=$('atlas'),map=$('map'),search=$('search'),list=$('results');
 let cx,cy,r,scale,focus,place,trail,follow,autoFit;
 function fit(){
  const xx=trail.map(a=>a.x),yy=trail.map(a=>a.y);
  const x=Math.min(...xx),y=Math.min(...yy),w=Math.max(...xx)-x,h=Math.max(...yy)-y;
  const W=map.clientWidth,H=map.clientHeight;
  const side=W<450?48:76,foot=H<200?32:48;
  scale=Math.max(.48,Math.min(3.2,(W-side-52)/w,(H-foot-45)/h));
  cx=x+w/2+side/2/scale;cy=y+h/2+foot/2/scale
 }
 function drawTrail(){
  const c=map.getContext('2d');
  c.save();
  c.setTransform(r,0,0,r,map.width/2,map.height/2);
  const xy=a=>[(a.x-cx)*scale,(a.y-cy)*scale];
  c.beginPath();for(const a of trail)c.lineTo(...xy(a));
  c.strokeStyle='#fff9e6';c.lineWidth=4;c.stroke();
  c.setLineDash([3,5]);c.strokeStyle='#8c4528';c.lineWidth=2;c.stroke();c.setLineDash([]);
  c.font='600 14px Golos, sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(const [i,a] of trail.entries()){
   const [x,y]=xy(a),current=place===a;
   c.beginPath();c.arc(x,y,current?17:13,0,Math.PI*2);
   c.fillStyle=current?'#ab4524':'#143e37';c.fill();
   c.strokeStyle='#fff8e9';c.lineWidth=current?3:2;c.stroke();
   c.fillStyle='#fffaee';c.fillText(String(i+1),x,y+1)
  }
  c.restore()
 }
 new ResizeObserver(()=>{if(dialog.open)draw()}).observe(map);
 dialog.addEventListener('kl:address',e=>{
  place=e.detail.r;trail=e.detail.stops;follow=e.detail.select;autoFit=!!trail;
  if(!dialog.open)return;
  if(!place){draw();return}
  if(e.detail.go){
   if(move(X(place.x),Z(place.y),'walk'))dialog.close();
   else $('mapHint').textContent='Близко подойти нельзя. Выберите точку рядом на карте.';
   return
  }
  cx=place.x;cy=place.y;scale=place.precision==='street'?1.45:2.6;focus=-1;draw()
 });
 const keys=nav.entries.map(([n,d],i)=>normalize(n+' '+d+' '+(['замок альбрехта дворец schloss','двор замка','собор остров канта кнайпхоф домский dom','кнайпхоф остров канта длинная улица kneiphöfsche langgasse','биржа','пруд','рыбный рынок','старый город','кнайпхоф ратуша'][i]||'')));
 function draw(){
  if(!dialog.open)return;
  r=Math.min(2,devicePixelRatio);
  const W=Math.round(map.clientWidth*r),H=Math.round(map.clientHeight*r);
  if(W!==map.width||H!==map.height){map.width=W;map.height=H}
  if(trail&&autoFit)fit();
  nav.draw(map,cx,cy,r*scale,...M(state.x,state.z),state.yaw,trail?'base':false,focus);
  if(trail){drawTrail();return}
  if(place){
   const ctx=map.getContext('2d'),wide=place.precision==='street'||place.kind==='street';
   ctx.save();ctx.setTransform(r,0,0,r,W/2+(place.x-cx)*scale*r,H/2+(place.y-cy)*scale*r);
   ctx.beginPath();ctx.arc(0,0,wide?35:18,0,2*Math.PI);
   ctx.fillStyle=wide?'#a0482318':'#90321536';ctx.fill();
   if(wide)ctx.setLineDash([6,4]);
   ctx.strokeStyle='#fff9e6';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#9f3c1f';ctx.lineWidth=2.6;ctx.stroke();
   ctx.restore()
  }
 }
 function zoom(factor,x=0,y=0){
  autoFit=false;let old=scale;scale=Math.min(16,Math.max(.35,scale*factor));
  cx+=x*(1/old-1/scale);cy+=y*(1/old-1/scale);draw()
 }
 function choose(i){dialog.close();jump(i)}
 function filter(){
  const terms=normalize(search.value).split(' ');
  list.replaceChildren();
  nav.entries.forEach(([name,subtitle,x,z],i)=>{
   if(!terms.every(word=>keys[i].includes(word)))return;
   const b=document.createElement('button'),sub=document.createElement('span');
   b.textContent=name;sub.textContent=subtitle;b.append(sub);
   b.setAttribute('aria-current',String(i===selected()));
   b.onclick=()=>choose(i);b.onmouseenter=()=>{focus=i;draw()};list.append(b)
  });
  if(!list.children.length){
   const p=document.createElement('p');p.textContent='Ничего не найдено. Попробуйте другое название.';list.append(p)
  }
  list.scrollTop=0
 }
 function show(entry){
  place=trail=null;focus=selected();
  [cx,cy]=entry?entry.slice(2,4):M(state.x,state.z);
  search.value='';filter();dialog.showModal();
  scale=entry?3.5:Math.min(map.clientWidth/455,map.clientHeight/475);
  draw()
 }
 $('openMap').onclick=()=>show();
 $('locate').onclick=()=>{$('story').close();show(nav.entries[selected()])};
 $('center').onclick=()=>{autoFit=!!trail;[cx,cy]=M(state.x,state.z);focus=selected();draw()};
 $('plus').onclick=()=>zoom(1.5);$('minus').onclick=()=>zoom(1/1.5);
 search.oninput=filter;
 search.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')list.querySelector(':scope > button:not(.klBookMore),.klBookPage .klBookActions button')?.click()};
 map.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),e.offsetX-map.clientWidth/2,e.offsetY-map.clientHeight/2)};
 addEventListener('resize',draw);
 const pointers=new Map();
 const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 let moved=false;
 map.onpointerdown=e=>{
  map.setPointerCapture(e.pointerId);
  moved=!!pointers.size;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY})
 };
 map.onpointermove=e=>{
  let p=pointers.get(e.pointerId);if(!p)return;
  if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>4)moved=true;
  const before=pointers.size===2?distance():0;
  if(moved)autoFit=false;
  if(!before){cx-=(e.clientX-p.x)/scale;cy-=(e.clientY-p.y)/scale}
  p.x=e.clientX;p.y=e.clientY;
  if(before)zoom(distance()/before);else draw()
 };
 map.onpointercancel=e=>pointers.delete(e.pointerId);
 map.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||moved)return;
  const u=cx+(e.offsetX-map.clientWidth/2)/scale,v=cy+(e.offsetY-map.clientHeight/2)/scale;
  if(trail){
   let idx=-1,dist=24;
   trail.forEach((a,i)=>{const d=Math.hypot(a.x-u,a.y-v)*scale;if(d<dist){dist=d;idx=i}});
   if(idx>=0)follow(idx);
   return
  }
  let id=-1,dist=13/scale;
  places.forEach(([,,a,b],i)=>{const d=Math.hypot(a-u,b-v);if(d<dist){dist=d;id=i}});
  if(id>=0){choose(id);return}
  const x=X(u),z=Z(v),mode=nav.cell(x,z)===1?'boat':'walk';
  if(move(x,z,mode))dialog.close();
  else $('mapHint').textContent='Выберите точку ближе к центру'
 };
 dialog.onclose=()=>{pointers.clear();moved=false;$('mapHint').textContent='Нажмите на карту, чтобы переместиться'};
 return show
}
