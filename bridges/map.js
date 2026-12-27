import {land,ends} from './path.js?impact1';

// This is a topological plan, not an eighteenth-century street survey.
// The four land areas have the same ordering as path.js. Orient each span
// from its first endpoint to its second so the route can be traced either way.
const centers=[[235,34],[121,195],[374,195],[235,356]];
const spans=[
 [80,61,72,168],[185,66,182,163],[393,65,385,165],[210,195,323,195],
 [72,224,64,326],[183,220,186,330],[386,221,400,329]
];
const banks=[
 'M-8 -8H488V85L455 78 423 82 386 79 349 81 324 77 259 83 230 78 193 81 154 76 112 83 74 77 51 84 15 79 -8 83Z',
 'M11 201Q24 179 41 167L64 153 124 148 169 143 204 146 218 151 230 171 227 195 232 210 211 231 184 241 129 244 81 241 49 231 27 218Z',
 'M298 167L309 150 359 154 404 146 463 154 488 146V243L454 238 421 241 379 235 348 240 311 225 304 216 301 197 294 192Z',
 'M-8 304L29 310 64 302 125 311 190 307 231 313 281 307 352 315 399 310 449 304 488 309V398H-8Z'
].join(' ');
function span([x,y,u,v]){
 const length=Math.hypot(u-x,v-y);
 const angle=Math.atan2(v-y,u-x)*180/Math.PI;
 let deck='';
 for(let i=8;i<length-7;i+=5)deck+='M'+i+' -6v12';
 return `<g transform="translate(${x} ${y}) rotate(${angle})">
  <path d="M3 4H${length+2}" stroke="#365d643b" stroke-width="18"/>
  <rect x="2" y="-8" width="${length-4}" height="16" fill="#fcf1d5" stroke="#84603b" stroke-width="1.7" rx="1"/>
  <path d="${deck}" stroke="#b4885d" stroke-width=".7"/>
  <path d="M6 -5.8H${length-7}M6 5.8H${length-7}" stroke="#906b46" stroke-width="1"/>
  <path d="M3 -11v22M${length-3} -11v22" stroke="#836349" stroke-width="5"/>
 </g>`
}
function plan(prefix){
 return `<svg viewBox="0 0 480 390" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <defs>
   <pattern id="${prefix}Water" width="36" height="14" patternUnits="userSpaceOnUse">
    <rect width="36" height="14" fill="#a2cacf"/>
    <path d="M0 5q5-2 10 0t10 0t10 0t10 0M-6 12q5-2 10 0t10 0t10 0t10 0t10 0" fill="none" stroke="#eff5ed" opacity=".6" stroke-width=".85"/>
   </pattern>
   <pattern id="${prefix}Town" width="148" height="98" patternUnits="userSpaceOnUse" patternTransform="rotate(-13)">
    <rect width="148" height="98" fill="#fbf1d9"/>
    <g fill="#e1cfab" stroke="#937045" stroke-opacity=".43" stroke-width=".8">
     <path d="M4 3H47V27H4zM53 3h54v24H53zM113 3h29v39h-29zM4 33h43v23H4zM53 33h26v59H53zM85 33h22v32H85zM4 62h43v30H4zM113 48h29v44h-29z"/>
     <path d="M85 71h22v21H85z" fill="#c6ceac"/>
    </g>
    <path d="M9 10h32m19 5h39M60 38v48M119 55v31M8 68h34M119 8v28M9 38h30" fill="none" stroke-width="5" stroke="#bd865e" opacity=".3"/>
    <path d="M8 19h27m29 0h31M8 82h31m29-46v35m58-17v26" stroke-width="3.7" stroke="#fff5df" opacity=".7"/>
   </pattern>
   <g id="${prefix}Sail" stroke="#34575a" stroke-linejoin="round" stroke-width="1.3">
    <path d="M-16 0q13 4 32-1l-5 5h-21z" fill="#be7950"/>
    <path d="M0-20V1M-1-18l-11 15h11zM3-15v12h9z" fill="#fff5dc"/>
    <path d="M-17 8q5-2 10 0t10 0t10 0t10 0" fill="none" stroke-width=".7"/>
   </g>
  </defs>
  <rect width="480" height="390" fill="url(#${prefix}Water)"/>
  <path d="${banks}" fill="none" stroke="#3b6871" stroke-width="13" opacity=".2"/>
  <path d="${banks}" stroke="#628c91" stroke-width="2.5" fill="url(#${prefix}Town)"/>
  <path d="${banks}" fill="none" stroke="#fef3da" stroke-width="2" transform="translate(0 2)"/>
  <path d="M110 57l34-13 9 23-38 7zM29 324l73 18-12 37-81-23zM434 162l51 13v46l-37-4zM242 329l29-8 22 5 2 32-12 16-8-24z" fill="#bec69b" stroke="#789573" stroke-width="1" opacity=".86"/>
  <g stroke="#8c583f" fill="#b2714d">
   <path d="M137 153l56-3 3 12-55 5zM77 222l22-3 2 10-22 3zM368 52l23 5-2 11-22-5z"/>
   <path d="M281 41l23-8 3 10-23 8zM333 324l26-5 2 9-26 6zM422 218l27-5 2 10-27 6z"/>
  </g>
  <g transform="translate(35 37)" stroke="#294d47" stroke-width="1.2">
   <circle r="19" fill="#fff0d6"/>
   <path d="M0-28 3-4 23 0 3 4 0 24-3 4-23 0-3-4Z" fill="#274b43"/>
   <path d="M0-28V0L3-4ZM0 24V0L-3 4Z" fill="#c57840"/>
  </g>
  <use href="#${prefix}Sail" transform="translate(126 122) scale(.8)"/>
  <use href="#${prefix}Sail" transform="translate(331 286) scale(.86)"/>
  <g fill="#224c57" text-anchor="middle" font-family="Koenigsberg, Georgia, serif" font-style="italic" font-size="24">
   <text x="284" y="122" transform="rotate(-3 284 122)">Прегель</text>
  </g>
  ${spans.map(span).join('')}
  <g class="kb-trace" stroke-linecap="round" stroke-linejoin="round" fill="none"></g>
 </svg>`
}

export function diagram(prefix,bridges,onCross,onStart){
 const box=document.createElement('div');
 box.className='kb-map';
 box.id=prefix;
 box.setAttribute('role','group');
 box.setAttribute('aria-label',onStart?'Схема ходов на двух берегах и двух островах':'Перейти к мосту в городе');
 box.innerHTML=plan(prefix);
 const trace=box.querySelector('.kb-trace');
 function place(el,x,y){
  el.style.left=x/480*100+'%';el.style.top=y/390*100+'%';
  box.append(el);return el
 }
 const areas=centers.map(([x,y],i)=>{
  const area=document.createElement(onStart?'button':'span');
  area.className='kb-area';area.textContent=land[i];
  if(onStart){
   area.type='button';area.dataset.land=i;
   area.onclick=()=>onStart(i)
  }
  return place(area,x,y)
 });
 const gates=spans.map(([x,y,u,v],i)=>{
  const b=document.createElement('button');
  b.type='button';b.className='kb-gate';b.dataset.bridge=i+1;
  b.title=bridges[i][0];
  const number=document.createElement('span');number.textContent=i+1;
  b.append(number);b.onclick=()=>onCross(i);
  if(!onStart){
   // The equivalent city links are also keyboard-accessible in #bridgeList.
   b.tabIndex=-1;b.setAttribute('aria-label',bridges[i][0]+'. В город')
  }
  return place(b,(x+u)/2,(y+v)/2)
 });
 function route({steps,at}){
  areas.forEach((area,i)=>{
   area.setAttribute('aria-pressed',String(i===at));
   area.setAttribute('aria-disabled',String(steps.length>0));
   area.title=steps.length?(i===at?'Вы здесь':'Для смены старта начните сначала'):'Начать здесь';
   area.setAttribute('aria-label',land[i]+'. '+area.title)
  });
  const d=steps.map(({from,to,id})=>{
   const [x,y,u,v]=spans[id];
   const span=ends[id][0]===from?[x,y,u,v]:[u,v,x,y];
   return 'M'+centers[from]+'L'+span+' '+centers[to]
  }).join(' ');
  // Paths contain only fixed diagram coordinates, never the displayed names.
  trace.innerHTML=d?`<path d="${d}" stroke="#fff8df" stroke-width="6"/><path d="${d}" stroke="#a83c1e" stroke-width="3" stroke-dasharray="4 5"/>`:''
 }
 return {box,areas,gates,route}
}
