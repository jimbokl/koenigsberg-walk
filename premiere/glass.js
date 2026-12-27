// The renderer, the touch UI and the texture are only requested on entry.
// v1: flags, stop, centiseconds into the leg, paper aspect, then length / XY pairs.
const prefix='#glass=v1.';
const $=id=>document.getElementById(id);
function read(hash){
 if(!hash.startsWith(prefix)||hash.length>1800)return;
 const data=hash.slice(prefix.length);
 if(!/^[a-zA-Z0-9_-]+$/.test(data))return;
 let bin;
 try{bin=atob(data.replaceAll('-','+').replaceAll('_','/'))}catch{return}
 const bytes=Uint8Array.from(bin,s=>s.charCodeAt(0));
 const [flags,rawStop,hi,lo,ratio]=bytes,stop=rawStop&127;
 const line=rawStop&128?2:flags&1,dir=flags&2?-1:1,wait=flags&4,elapsed=(256*hi+lo)/100;
 const end=line?4:5;
 if(line===2&&(stop===4||dir<0))return;
 if(!(ratio>=8&&ratio<=128)||stop>end||elapsed>200||(!wait&&(stop+dir<0||stop+dir>end)))return;
 const strokes=[];
 for(let i=5;i<bytes.length;){
  const n=bytes[i++]*256+bytes[i++];
  if(!n||i+2*n>bytes.length||strokes.length>=48)return;
  const stroke=[];
  for(let j=0;j<n;j++)stroke.push([bytes[i++]/255,bytes[i++]/255]);
  strokes.push(stroke)
 }
 if(!strokes.length)return;
 return {
  sky:{time:(flags>>3)&3,weather:(flags>>5)&3,festive:!!(flags&128)},
  ride:{line,stop,dir,elapsed,wait,mode:'tram',inside:true,view:1},
  drawing:{strokes,aspect:ratio/32}
 }
}
function currentSky(){
 const hour=['Утро','День','Вечер','Ночь'].indexOf($('time')?.lastElementChild?.textContent);
 const air=['Ясно','Туман','Дождь','Снег'].indexOf($('weather')?.title.split(' · ')[0]);
 return {time:hour<0?2:hour,weather:air<0?3:air,festive:$('festive')?.getAttribute('aria-pressed')!=='false'}
}
let style;
function loadStyle(){
 return new Promise((ok,fail)=>{
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=new URL('./glass/glass.css?impact27',import.meta.url);
  link.onload=ok;link.onerror=()=>{link.remove();fail()};
  document.head.append(link)
 })
}
export function createGlass({world,state,msg,tours,enter,slug,music,director,stopGuide,setSky,getSky=currentSky}){
 let visit;
 const off=new URLSearchParams(location.search).get('glass')==='0';

 function close(){
  if(!visit)return;
  const {hash,back,ui,focus,attached}=visit;
  visit=null;ui?.dispose();
  if(state.mode==='tram'){
   const {line,view}=tours.snapshot();
   if(view===1){
    tours.shot(back?.view??1);
    if(back){tours.look(back.turn-tours.snapshot().turn);state.pitch=back.pitch}
   }
   if(!attached&&location.hash===hash)slug('tram'+(line===2?'-ring':line?'-exchange':'')+(tours.snapshot().inside?'-cab':''))
  }
  if(focus?.isConnected)focus.focus({preventScroll:true})
 }
 function failed(){
  close();msg('Не удалось открыть окно трамвая. Попробуйте ещё раз.')
 }
 function start(hash,letter,attached=false){
  close();
  const focus=document.activeElement;
  const welcome=$('welcome')&&!$('welcome').hidden;
  if(!attached){enter();music?.open(false);director?.end();stopGuide?.()}
  let back;
  if(letter&&!attached){
   setSky(letter.sky);
   if(!tours.restore(letter.ride))return false
  }else if(state.mode==='tram'){
   if(!welcome)back={...tours.snapshot(),pitch:state.pitch};
   if(welcome&&tours.snapshot().paused)$('hold').click();
   tours.shot(1)
  }else if(state.mode==='carriage'){
   const {line,stop}=tours.snapshot();
   tours.board(line,stop,'tram',true)
  }else tours.board(0,0,'tram',true);

  state.pitch=0; // level with the pane, including on bends
  // A ticket already boarded the correct car. Only borrow the forward pane.
  // Never run the #glass router or restore a second copy of this journey.
  if(!attached)slug(hash.slice(1));
  const item=visit={hash,back,focus,attached};
  style??=loadStyle().catch(e=>{style=null;throw e});
  Promise.all([import('./glass/window.js'),style]).then(([module])=>{
   if(visit===item)item.ui=module.mount({world,state,tours,close,getSky,drawing:letter?.drawing,attached,
    openFile:token=>{
     const data=read(token);
     return !!data&&start(token,data)
    }
   })
  }).catch(()=>{if(visit===item)failed()});
  return true
 }
 function restore(){
  if(off)return false;
  const hash=location.hash;
  if(visit?.hash===hash)return true;
  const letter=read(hash);
  if(hash==='#glass'||letter)return start(hash,letter);
  close();
  if(hash.startsWith('#glass='))queueMicrotask(()=>msg('Ссылка на рисунок неполная или устарела'));
  return false
 }
 function update(dt){
  if(!visit)return;
  if(state.mode!=='tram'||!state.vehicle.cab){close();return}
  try{visit.ui?.frame(dt)}catch{failed()}
 }
 return {open:()=>!off&&(!visit?start('#glass'):true),restore,close,update,
  active:()=>!!visit,
  fromTicket:drawing=>!off&&state.mode==='tram'&&start(location.hash,{drawing},true)
 }
}
