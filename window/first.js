// Three parts once by default, repeated only on an explicit automatic ride.
// All timing is driven by the existing tram clock. Never store a passenger ID.
const marker='kl.firstTram.v1';
export function createFirst({tours,state,guide,music,msg,calm,voiceLabel,scenic=()=>false,resumeRide}){
 const curtain=document.getElementById('curtain');
 let used=false,line=-1,previous=0,fade=0,opening=false;
 const active=()=>line!==-1;
 function offered(){
  const url=new URL(location.href);
  if(used||url.hash||url.searchParams.has('card')||url.searchParams.get('season')==='classic')return false;
  for(const name of ['localStorage','sessionStorage']){
   try{if(window[name].getItem(marker)==='1')return false}catch{}
  }
  return true
 }
 function start(){
  used=true;
  // A restricted browser can fall back to the tab, then to this document.
  for(const name of ['localStorage','sessionStorage']){
   try{window[name].setItem(marker,'1');break}catch{}
  }
  restore()
 }
 function restore(){
  const ride=tours.snapshot();
  if(ride.mode!=='tram'||ride.dir!==1||!guide.active())return;
  line=ride.line;previous=ride.stop;fade=0;opening=false
 }
 function cancel(){
  if(!active())return;
  if(fade)curtain.style.opacity='0';
  line=-1;fade=0;opening=false
 }
 // Explicitly choosing a stop or another tour supersedes the whole programme.
 // Opening the map for a look, changing seats and using pause do not.
 document.getElementById('lines').addEventListener('click',event=>{
  if(active()&&event.target.closest('button'))cancel()
 },true);
 function update(ride,dt){
  if(!active())return;
  if(state.mode!=='tram'||ride.line!==line)return cancel();
  if(ride.paused||document.hidden){
   if(fade)curtain.style.opacity=String(fade*fade*(3-2*fade));
   return
  }
  const last=previous;previous=ride.stop;
  const complete=line===2&&ride.stop===0&&(last===3||!opening&&fade>0);
  if(complete&&!scenic()){
   cancel();msg('Три экскурсии позади · Дальше можно ехать или гулять');return
  }
  const end=complete||line<2&&ride.stop===(line?4:5)&&ride.wait>0;
  if(!guide.active()&&!end)return cancel();
  if(!opening&&!end)return;
  // A final phrase may extend into the existing turnaround blackout.
  // Begin before the 2.5 s flip, then hold full cover until speech ends.
  if(end&&guide.busy()&&ride.wait>2.96)return;
  const step=calm()?1:Math.min(dt,.1)/.42;
  fade=Math.max(0,Math.min(1,fade+(opening?-step:step)));
  if(opening&&fade===0)opening=false;
  if(!opening&&fade===1&&!guide.busy()){
   // Remain in the current audio session. A muted passenger stays muted,
   // and a manual camera selection is not replaced by automatic focus.
   const resume=scenic(),follow=!resume&&guide.focus.chosen(),view=resume?0:ride.view;
   guide.stop();
   line=(line+1)%3;previous=0;opening=true;
   tours.board(line,0,'tram',view!==0&&ride.inside);
   if(resume)resumeRide();else if(view>1)tours.selectView(view);
   guide.start(line,!music.active(),follow);
   voiceLabel();
   msg(line===0?'1 из 3 · От замка к собору':line===1?'2 из 3 · От замка к Бирже':'3 из 3 · Вокруг замка')
  }
  curtain.style.opacity=String(fade*fade*(3-2*fade))
 }
 return {offered,start,restore,active,cancel,update}
}
