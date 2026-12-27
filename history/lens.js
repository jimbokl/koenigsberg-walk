import {X,Z} from '../blocks.js';
const $=id=>document.getElementById(id);
function camera([u,v,h,a,b,y]){
 const x=X(u),z=Z(v),dx=X(a)-x,dz=Z(b)-z;
 return {x,z,h,yaw:Math.atan2(dx,-dz),pitch:Math.atan2(y-h,Math.hypot(dx,dz))}
}

export function createLens(capture,go){
 const dialog=$('album'),image=$('albumPrint'),panel=$('printScene'),target=$('albumRender');
 const pins=$('albumPins'),options=$('pinOptions'),modes=$('albumModes'),info=$('albumInfo');
 let current,study,mode='photo',queued=0,last='',active=0;
 function clear(){
  cancelAnimationFrame(queued);mode='photo';study=null;last='';
  dialog.removeAttribute('data-lens');panel.hidden=pins.hidden=true;
  target.width=target.height=1
 }
 function pin(n){
  active=n;
  $('pinLabel').textContent=study.pins[n][2];
  $('pinDescription').textContent=study.pins[n][3];
  for(const list of [pins,options])for(const [j,b] of [...list.children].entries())b.setAttribute('aria-pressed',String(n===j));
  info.scrollTop=info.firstElementChild.scrollTop=0
 }
 function layout(){
  if(!dialog.open||!study||dialog.classList.contains('zoomed'))return;
  if(mode==='details'&&image.naturalWidth){
   // Object-fit: contain leaves margins. Place annotations in the scan's
   // coordinate system, independent of resolution, crop and orientation.
   const w=image.clientWidth,h=image.clientHeight,s=Math.min(w/image.naturalWidth,h/image.naturalHeight);
   const a=image.naturalWidth*s,b=image.naturalHeight*s;
   for(const [j,btn] of [...pins.children].entries()){
    const [x,y]=study.pins[j];
    btn.style.left=Math.max(16,Math.min(w-16,(w-a)*.5+a*x/100))+'px';
    btn.style.top=Math.max(16,Math.min(h-16,(h-b)*.5+b*y/100))+'px'
   }
  }
  if(mode!=='compare'||!panel.clientWidth||!panel.clientHeight)return;
  const ratio=Math.max(.92,Math.min(2,panel.clientWidth/panel.clientHeight));
  const w=Math.min(1536,Math.round(panel.clientWidth*Math.min(devicePixelRatio,2))),h=Math.round(w/ratio);
  const key=current.id+'@'+w+'x'+h;
  if(key===last)return;
  target.width=w;target.height=h;target.setAttribute('aria-label','Реконструкция · '+current.title);
  try{
   capture(camera(study.view),target);
   last=key;target.hidden=false;$('renderError').hidden=true
  }catch(e){
   target.hidden=true;$('renderError').hidden=false;console.warn('Ракурс',e)
  }
 }
 function schedule(){
  cancelAnimationFrame(queued);queued=requestAnimationFrame(layout)
 }
 function choose(next){
  mode=study&&['details','compare'].includes(next)?next:'photo';
  const details=mode==='details',compare=mode==='compare';
  dialog.dataset.lens=mode;
  modes.hidden=!study;
  for(const btn of modes.children)btn.setAttribute('aria-pressed',String(btn.dataset.lens===mode));
  panel.hidden=!compare;pins.hidden=$('pinNote').hidden=$('pinDescription').hidden=!details;
  $('albumFly').hidden=!compare;
  $('albumText').hidden=details;
  $('albumText').textContent=compare?study.note:current.comment;
  if(details)pin(active);
  info.scrollTop=info.firstElementChild.scrollTop=0;
  schedule()
 }
 function set(item,entry,initial=mode){
  current=item;study=entry;active=0;
  for(const list of [pins,options]){
   list.replaceChildren();
   study?.pins.forEach(([, ,name],i)=>{
    const b=document.createElement('button');
    b.textContent=String(i+1);b.setAttribute('aria-label',(i+1)+'. '+name);
    b.onclick=()=>pin(i);list.append(b)
   })
  }
  choose(initial)
 }
 const observer=new ResizeObserver(schedule);
 observer.observe(panel);observer.observe(image);
 image.addEventListener('load',schedule);
 for(const btn of modes.children)btn.onclick=()=>choose(btn.dataset.lens);
 $('albumFly').onclick=()=>{
  const pose=camera(study.view);
  // A few very wide street views need a tighter aim on portrait phones.
  pose.yaw+=(study.portraitYaw||0)*Math.min(1,Math.max(0,(.86-innerWidth/innerHeight)/.36));
  dialog.close();go(pose)
 };
 return {set,clear,schedule,mode:()=>mode,number:n=>{
  if(mode==='details'&&n>=1&&n<=3)pin(n-1)
 }}
}
