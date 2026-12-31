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
// Mobile browsers may shrink the layout viewport or only the visible area.
// Keep the result list stable when a tap moves focus onto a result.
function mapKeyboard(){
 const map=$('atlas'),input=$('search'),view=window.visualViewport;
 function fit(){
  const height=view?.height??innerHeight;
  const focus=document.activeElement;
  const typing=focus===input||map.hasAttribute('data-keyboard')&&focus?.closest('#results button,#atlas .close');
  const small=(innerWidth<=960&&height<innerHeight-80)||(innerWidth<=465&&height<420)||height<245;
  if(!map.open||!typing||!small||view?.scale>1.01){
   map.removeAttribute('data-keyboard');return
  }
  map.style.setProperty('--visible-height',height+'px');
  map.style.setProperty('--visible-top',(view?.offsetTop??0)+'px');
  map.setAttribute('data-keyboard','')
 }
 map.addEventListener('focusin',fit);
 map.addEventListener('focusout',()=>requestAnimationFrame(fit));
 map.addEventListener('close',fit);
 addEventListener('resize',fit);
 view?.addEventListener('resize',fit);
 view?.addEventListener('scroll',fit)
}
export function comfort(){
 mapKeyboard();
 const ride=$('ride');
 new ResizeObserver(()=>{
  if(!ride.hidden&&root.classList.contains('largeUI'))document.body.style.setProperty('--ride-height',ride.offsetHeight+'px')
 }).observe(ride);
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
 // Re-entering a ride from a different mode or rotating the phone can leave
 // the current choice outside the horizontally scrolling group.
 for(const bar of [$('modes'),hud.querySelector('nav')]){
  const reveal=()=>{
   if(!root.classList.contains('largeUI')||!bar.clientWidth||bar.clientWidth>=bar.scrollWidth)return;
   bar.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  };
  new ResizeObserver(reveal).observe(bar);
  new MutationObserver(reveal).observe(bar,{attributes:true,attributeFilter:['aria-pressed'],subtree:true})
 }
 // Faded controls keep their position but must not receive Enter or Space.
 function visibility(){
  const hidden=hud.classList.contains('clean')||hud.classList.contains('sleep');
  if(hidden&&hud.contains(document.activeElement))document.activeElement.blur();
  hud.inert=hidden
 }
 new MutationObserver(visibility).observe(hud,{attributes:true,attributeFilter:['class']});
 // A touch that wakes the HUD belongs to the city. Chrome can synthesize a
 // second click on the newly exposed stop, leave or seek control at touchend.
 let waking=false;
 addEventListener('pointerdown',e=>{
  if(e.isPrimary)waking=e.pointerType==='touch'&&hud.inert&&e.target===$('city')
 },true);
 $('city').addEventListener('touchend',e=>{
  if(waking&&e.cancelable)e.preventDefault();
  waking=false
 },{passive:false});
 addEventListener('keydown',e=>{
  if(hud.inert&&e.code==='Tab'&&!document.querySelector('dialog[open]')){
   hud.classList.remove('clean','sleep');document.body.classList.remove('sleeping');visibility()
  }
 },true);
 function focusAfter(id){
  requestAnimationFrame(()=>{
   if(document.querySelector('dialog[open]')||hud.hidden||hud.inert)return;
   const dest=$(id);
   if(dest?.getClientRects().length)dest.focus({preventScroll:true})
  })
 }
 const keyboardTargets={leave:'returnNow',firstTrip:'hold',coverFlight:'play',skyTrip:'play',deskFlight:'play',stop:'tour'};
 for(const [id,target] of Object.entries(keyboardTargets)){
  $(id)?.addEventListener('click',e=>{if(e.detail===0)focusAfter(target)})
 }
 // The early controls may have been activated before this module loaded.
 addEventListener('kl:interactive',()=>{
  if($('earlySound')?.matches(':focus-visible'))focusAfter($('load').hasAttribute('data-flight')?'play':'hold')
 },{once:true});
 guide.addEventListener('close',visibility);
 visibility();apply()
}
