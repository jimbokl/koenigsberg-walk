// The same setting drives the boarding pan, the castle circuit and night edits.
const $=id=>document.getElementById(id);
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let motion='system',text='regular';
const defaults={motion:['system','calm','normal'],text:['regular','large','larger']};
function read(key){
 try{
  const value=localStorage.getItem('kl-'+key);
  if(defaults[key].includes(value))return value
 }catch{}
 return defaults[key][0]
}
function save(key,value){
 try{localStorage.setItem('kl-'+key,value)}catch{}
}
export const calm=()=>motion==='calm'||motion==='system'&&reduced.matches;
export function comfort(){
 motion=read('motion');text=read('text');
 const hud=$('hud'),lens=$('steadySeat'),guide=$('guide');
 function apply(){
  const fixed=calm();
  root.dataset.motion=fixed?'calm':'normal';root.dataset.type=text;
  $('readingSize').value=text;$('rideMotion').value=motion;
  lens.setAttribute('aria-pressed',String(fixed));
  lens.querySelector('span').textContent=fixed?'Включена':'Выключена';
  dispatchEvent(new CustomEvent('kl:comfort',{detail:{fixed}}))
 }
 function useMode(choice){
  if(!defaults.motion.includes(choice))return;
  motion=choice;save('motion',choice);apply()
 }
 $('readingSize').onchange=e=>{text=e.target.value;save('text',text);apply()};
 $('rideMotion').onchange=e=>useMode(e.target.value);
 lens.onclick=()=>useMode(calm()?'normal':'calm');
 reduced.addEventListener('change',apply);
 // Respect browser minimum font sizes, even when media queries retain the
 // original viewport size. Use a hidden line to measure actual text layout.
 const probe=document.createElement('span');
 probe.setAttribute('aria-hidden','true');probe.textContent='Ш';
 probe.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;line-height:1;font:12px/1 Arial,sans-serif';
 document.body.append(probe);
 const update=()=>root.classList.toggle('largeUI',probe.getBoundingClientRect().height>17);
 new ResizeObserver(update).observe(probe);update();
 // Faded controls keep their position but must not receive Enter or Space.
 function visibility(){
  const hidden=hud.classList.contains('clean')||hud.classList.contains('sleep');
  if(hidden&&hud.contains(document.activeElement))document.activeElement.blur();
  hud.inert=hidden
 }
 new MutationObserver(visibility).observe(hud,{attributes:true,attributeFilter:['class']});
 addEventListener('keydown',e=>{
  if(hud.inert&&e.code==='Tab'&&!document.querySelector('dialog[open]')){
   hud.classList.remove('clean','sleep');document.body.classList.remove('sleeping');visibility()
  }
 },true);
 for(const id of ['leave','firstTrip','earlyRide']){
  const button=$(id);
  button?.addEventListener('click',e=>{
   const keyboard=e.detail===0;
   requestAnimationFrame(()=>{
    if(document.querySelector('dialog[open]')||hud.hidden||hud.inert)return;
    const dest=id==='leave'?$('returnNow'):$('hold');
    if(keyboard&&dest?.getClientRects().length)dest.focus({preventScroll:true})
   })
  })
 }
 guide.addEventListener('close',visibility);
 visibility();apply()
}
