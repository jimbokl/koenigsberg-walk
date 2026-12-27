// A seat changes only the lens. The same vehicle, audio and timetable keep running.
const names=['За вагоном','Из кабины','Окно справа','Окно слева','Вид назад','Над крышами'];
const $=id=>document.getElementById(id);
export function createSeats(tours,director,music){
 const panel=$('seats'),grid=$('seatGrid'),hud=$('hud');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const buttons=[];
 let fade;
 function soften(){
  if(reduce.matches||document.documentElement.dataset.motion==='calm'||!$('city').animate)return;
  fade?.cancel();
  fade=$('city').animate([{opacity:.34},{opacity:1}],{duration:285,easing:'ease-out'})
 }
 function choose(i){
  if(panel.open)panel.close();
  director.select();
  tours.selectView(i);
  soften()
 }
 function build(){
  names.forEach((name,i)=>{
   const button=document.createElement('button'),pic=new Image(),label=document.createElement('span'),num=document.createElement('kbd');
   button.type='button';button.dataset.seat=i;
   pic.alt='';pic.src=new URL('../media/seats/'+i+'.jpg',import.meta.url);
   pic.onerror=()=>pic.hidden=true;
   num.textContent=i+1;label.textContent=name;
   button.append(pic,label,num);
   button.onclick=()=>choose(i);
   grid.append(button);buttons.push(button)
  })
 }
 function show(){
  if(panel.open)return;
  music.open(false);
  if(!buttons.length)build();
  const following=$('followStory');
  const current=director.automatic()||(!following.hidden&&following.getAttribute('aria-pressed')==='true')?-1:tours.snapshot().view;
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
  panel.showModal();
  (buttons[current]||buttons[0]).focus({preventScroll:true});
  panel.scrollTop=0;
  if(current>=0&&panel.scrollHeight>panel.clientHeight)buttons[current].scrollIntoView({block:'nearest'})
 }
 function clear(){
  if(panel.open)panel.close();
  $('lenses').blur();
  hud.classList.add('clean')
 }
 panel.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||!e.key.startsWith('Arrow'))return;
  const from=buttons.indexOf(e.target);
  if(from<0)return;
  const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
  e.preventDefault();
  buttons[from+step]?.focus()
 });
 $('lenses').onclick=show;
 $('cab').addEventListener('click',soften);
 $('clearView').onclick=clear;
 panel.querySelector('.close').onclick=()=>panel.close();
 panel.onclick=e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 };
 function shortcut(e){
  if(e.repeat||e.shiftKey)return false;
  const n=/^(?:Digit|Numpad)([1-6])$/.exec(e.code);
  if(n)choose(+n[1]-1);
  else if(e.code==='KeyV'){if(panel.open)panel.close();else show()}
  else if(e.code==='KeyH'&&panel.open)clear();
  else return false;
  e.preventDefault();return true
 }
 return {shortcut}
}
