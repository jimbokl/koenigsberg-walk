// A modal is a step in browser history, not a second copy of the running
// simulation. The renderer and guide already pause while a dialog is open.
export function dialogHistory(){
 let current=null,popping=false;
 const top=()=>Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 const observer=new MutationObserver(sync);
 function sync(){
  const next=top();
  if(popping||current===next)return;
  if(next){
   // A change of panel within an overlay is one task (e.g. More → Album).
   if(!current||!history.state?.klPanel){
    history.pushState({klPanel:true},'',location.href)
   }
  }else if(current&&history.state?.klPanel){
   // Button closes with no navigation. Remove our temporary entry.
   popping=true;
   history.back()
  }
  current=next
 }
 addEventListener('popstate',()=>{
  if(popping){popping=false;sync();return}
  if(!current||!current.open)return;
  const panel=current;current=null;
  panel.close()
 });
 observer.observe(document.body,{attributes:true,subtree:true,attributeFilter:['open'],childList:true});
 sync()
}

// Only numerical ride progress is kept on the device. Never copy a URL,
// invitation, drawing, wish or voice data into the saved journey.
export function createReturn({tours,state,enter,stopGuide,director,showMode,msg}){
 const key='kl-seat-1',cover=document.getElementById('resumeRide'),desk=document.getElementById('returnSeat');
 let last=null;
 try{
  const value=JSON.parse(localStorage.getItem(key));
  if(value?.ride&&Number.isFinite(value.when)&&Date.now()-value.when<30*86400000)last=value.ride
 }catch{}
 function display(){
  cover.hidden=!last;
  desk.hidden=!last||showMode();
  if(!last)return;
  const caption=(last.mode==='tram'?'Трамвай':'Повозка')+' · '+['К собору','К Бирже','Вокруг замка'][last.line];
  cover.title=caption;desk.querySelector('small').textContent=caption+' · Без перезапуска рассказа'
 }
 function remember(){
  if(!showMode()||!document.getElementById('welcome').hidden)return;
  const {line,stop,dir,elapsed,wait,inside,view,mode,turn}=tours.snapshot();
  last={line,stop,dir,elapsed,wait,inside,view,mode,turn};
  try{localStorage.setItem(key,JSON.stringify({ride:last,when:Date.now()}))}catch{}
  display()
 }
 function resume(){
  if(!last)return;
  document.getElementById('winterDesk').close();
  const saved=last;
  enter();director.end();stopGuide();
  if(!tours.restore(saved)){last=null;display();tours.board(0);return}
  if(tours.snapshot().paused)document.getElementById('hold').click();
  msg(saved.mode==='tram'?'Вернулись в трамвай':'Вернулись в повозку')
 }
 cover.onclick=desk.onclick=resume;
 addEventListener('pagehide',remember);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
 document.getElementById('winterDesk').addEventListener('beforetoggle',display);
 setInterval(remember,15000);
 display();
 return {remember,display}
}
