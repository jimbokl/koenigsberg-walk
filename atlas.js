import {X,Z,M} from './blocks.js';
import {places} from './plan.js';

const $=id=>document.getElementById(id);
const normalize=t=>t.toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/\s+/g,' ').trim();

export function atlas(nav,state,selected,jump,move){
 const dialog=$('atlas'),map=$('map'),search=$('search'),list=$('results');
 let cx,cy,r,scale,focus;
 const keys=nav.entries.map(([n,d],i)=>normalize(n+' '+d+' '+(['замок альбрехта дворец schloss','двор замка','собор остров канта кнайпхоф домский dom','кнайпхоф остров канта длинная улица kneiphöfsche langgasse','биржа','пруд','рыбный рынок','старый город','кнайпхоф ратуша'][i]||'')));
 function draw(){
  if(!dialog.open)return;
  r=Math.min(2,devicePixelRatio);
  const W=Math.round(map.clientWidth*r),H=Math.round(map.clientHeight*r);
  if(W!==map.width||H!==map.height){map.width=W;map.height=H}
  nav.draw(map,cx,cy,r*scale,...M(state.x,state.z),state.yaw,false,focus);
 }
 function zoom(factor,x=0,y=0){
  let old=scale;scale=Math.min(16,Math.max(.35,scale*factor));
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
  focus=selected();
  [cx,cy]=entry?entry.slice(2,4):M(state.x,state.z);
  search.value='';filter();dialog.showModal();
  scale=entry?3.5:Math.min(map.clientWidth/455,map.clientHeight/475);
  draw()
 }
 $('openMap').onclick=()=>show();
 $('locate').onclick=()=>{$('story').close();show(nav.entries[selected()])};
 $('center').onclick=()=>{[cx,cy]=M(state.x,state.z);focus=selected();draw()};
 $('plus').onclick=()=>zoom(1.5);$('minus').onclick=()=>zoom(1/1.5);
 search.oninput=filter;
 search.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')list.querySelector('button')?.click()};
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
  if(!before){cx-=(e.clientX-p.x)/scale;cy-=(e.clientY-p.y)/scale}
  p.x=e.clientX;p.y=e.clientY;
  if(before)zoom(distance()/before);else draw()
 };
 map.onpointercancel=e=>pointers.delete(e.pointerId);
 map.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||moved)return;
  const u=cx+(e.offsetX-map.clientWidth/2)/scale,v=cy+(e.offsetY-map.clientHeight/2)/scale;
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
