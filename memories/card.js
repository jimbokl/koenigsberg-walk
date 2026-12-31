const formats=[
 [1920,1080,'Панорама'],[1080,1920,'Истории'],[1080,1350,'Портрет'],[1800,1200,'Печать 15 × 10 см']
];
const modes=['fly','walk','boat','car','tram','carriage'];
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
const bounded=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;

function shareURL({state,world,getSky,getRide}){
 const {x,y,z}=world.camera.position,{time,weather,festive}=getSky(),trip=getRide?.();
 const lens=state.mode==='car'&&state.carLens;
 const fields=[1,modes.indexOf(state.mode),100*x,100*z,100*y,1e4*angle(lens?lens.yaw:state.yaw),1e4*(lens?lens.pitch:state.pitch),
  1e4*(state.roll||0),time,weather,+festive];
 if(trip)fields.push(trip.line,trip.stop,trip.dir,trip.along*100,trip.wait*100,+trip.inside,trip.elapsed*100,trip.view??+trip.inside,angle(trip.turn||0)*1e4);
 if(state.mode==='car')fields.push(state.x*100,state.z*100,angle(state.heading)*1e4);
 // Keep regular v1 links unchanged. The optional last field marks a
 // paused ride or a separate tracking camera, depending on the mode.
 if(trip?.paused||lens)fields.push(1);
 const url=new URL(location.pathname,location.origin);
 url.searchParams.set('card',fields.map(n=>Math.round(n).toString(36)).join('.'));
 url.hash=location.hash||'#castle';return url.href
}
export function restoreView(api){
 const value=new URL(location.href).searchParams.get('card');
 if(!value||value.length>162||!/^-?[0-9a-z]+(\.-?[0-9a-z]+){10,20}$/.test(value))return false;
 const [ver,id,xx,zz,yy,ya,pi,ro,time,weather,winter,...extra]=value.split('.').map(x=>parseInt(x,36));
 const x=xx/100,z=zz/100,h=yy/100,mode=modes[id];
 const {state,world,setMode,setSky,move,label,msg}=api;
 if(ver!==1||!mode||!bounded(xx,-240000,240000)||!bounded(zz,-195000,195000)||!bounded(h,-3,421)||
  !bounded(ya,-31416,31416)||!bounded(pi,-15709,15709)||!bounded(ro,-31416,31416)||
  !bounded(time,0,3)||!bounded(weather,0,3)||!bounded(winter,0,1)||world.nav.cell(x,z)===4)return false;
 const pose={yaw:ya/1e4,pitch:pi/1e4,roll:ro/1e4},sky={time,weather,festive:Boolean(winter)};
 // Reject damaged transport data before it can change the light or
 // turn a perfectly good route underneath the card into a free flight.
 if(id>=4){
  const [line,stop,dir,along,wait,inside,elapsed,view,turn,paused]=extra;
  if(!api.restoreRide||!(extra.length===9||extra.length===10&&paused===1)||
     !bounded(line,0,2)||!bounded(stop,0,line===2?3:line?4:5)||Math.abs(dir)!==1||
     (line===2&&dir!==1)||!bounded(along,0,400000)||!bounded(wait,0,550)||!bounded(inside,0,1)||
     !bounded(elapsed,0,20000)||!bounded(view,0,5)||!bounded(turn,-31416,31416))return false;
  const ok=api.restoreRide({line,stop,dir,along:along/100,wait:wait/100,inside:Boolean(inside),
   elapsed:elapsed/100,view,turn:turn/1e4,mode,pitch:pose.pitch,paused:!!paused},
   {precise:true,still:paused?{x,z,h,yaw:pose.yaw,pitch:pose.pitch}:null});
  if(ok===false)return false;
  setSky(sky);return true
 }
 if(mode==='car'){
  const [carX,carZ,a,lens]=extra;
  if(state.mode!=='car'||!(extra.length===3||extra.length===4&&lens===1)||!bounded(a,-31416,31416)||
    !bounded(carX,-240000,240000)||!bounded(carZ,-195000,195000))return false;
  // Seasonal decorations affect road clearance. Validate against the
  // pictured season and put it back if the car cannot stand there.
  const previous=api.getSky();
  setSky(sky);
  if(!world.nav.valid(carX/100,carZ/100,'walk')){setSky(previous);return false}
  Object.assign(state,{x:carX/100,z:carZ/100,h,heading:a/1e4,...pose});
  if(lens)state.carLens={x,z,h,...pose,postcard:true,carX:state.x,carZ:state.z};
  return true
 }
 if(extra.length)return false;
 setSky(sky);
 if((mode==='walk'||mode==='boat')&&move(x,z,mode)){Object.assign(state,pose);return true}
 setMode('fly');
 Object.assign(state,{x,z,h,...pose});
 let nearest=0,best=Infinity;
 for(let i=0;i<Math.min(13,world.nav.entries.length);i++){
  const [,,u,v]=world.nav.entries[i],dist=Math.hypot(u-(940+x*.40938),v-(760+z*.40938));
  if(dist<best){nearest=i;best=dist}
 }
 if(location.hash==='#castle')label(0,'castle');
 else if(location.hash==='#island')label(3,'island');
 else label(nearest);
 msg('Вид с открытки');return true
}

// Draw the photographic plate, mount and postal cancellation at export resolution.
// Keep the full original capture to allow several crops without another GPU readback.
function cancellation(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/100,r/100);g.rotate(-.24);g.globalAlpha=.91;
 g.strokeStyle=g.fillStyle='#883932';g.lineWidth=2.7;
 for(const n of [99,92,77]){
  g.beginPath();g.arc(0,0,n,0,Math.PI*2);g.stroke()
 }
 for(let j=0;j<20;j++){
  const a=j*Math.PI/10;
  g.beginPath();g.arc(84*Math.cos(a),84*Math.sin(a),1.6,0,Math.PI*2);g.fill()
 }
 for(const line of [-23,21]){
  g.beginPath();g.moveTo(-72,line);g.lineTo(72,line);g.stroke()
 }
 g.textAlign='center';g.textBaseline='middle';
 g.font='600 28px Golos, sans-serif';g.fillText('01.01.27',0,-2);
 g.font='600 14px Golos, sans-serif';g.fillText('ПРЕГЕЛЬ',0,39);
 g.font='500 16px Literata, serif';g.fillText('✦',0,58);
 // Three towers on the riverside.
 g.lineJoin='round';g.beginPath();g.moveTo(-31,-31);
 for(const p of [[-31,-43],[-24,-55],[-17,-43],[-17,-35],[-9,-35],[-9,-49],[0,-68],[9,-49],[9,-35],[17,-35],[17,-43],[24,-55],[31,-43],[31,-31],[-31,-31]])g.lineTo(...p);
 g.stroke();g.restore()
}
function mount(canvas,photo,title,index){
 const [w,h]=formats[index];
 canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d',{alpha:false}),unit=Math.min(w,h)/1080,vertical=h>w;
 const m=40*unit,bottom=h-(vertical?286:217)*unit,pw=w-2*m,ph=bottom-m;
 const paper=g.createLinearGradient(0,0,w,h);
 paper.addColorStop(0,'#e4ceaa');paper.addColorStop(.47,'#fff6dc');paper.addColorStop(1,'#ecd7af');
 g.fillStyle=paper;g.fillRect(0,0,w,h);
 let seed=127;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.fillStyle='#563a2316';for(let i=0;i<18000;i++)g.fillRect(rand()*w,rand()*h,rand()*3,1.3);
 const zoom=Math.max(pw/photo.width,ph/photo.height),sw=pw/zoom,sh=ph/zoom;
 g.imageSmoothingQuality='high';
 g.drawImage(photo,(photo.width-sw)/2,(photo.height-sh)/2,sw,sh,m,m,pw,ph);
 g.strokeStyle='#7b5d3b';g.lineWidth=1.6*unit;
 for(const edge of [18,23])g.strokeRect(edge*unit,edge*unit,w-2*edge*unit,h-2*edge*unit);
 g.strokeRect(m,m,pw,ph);
 const x=65*unit,limit=w-x-269*unit;
 const text=(s,y,size,color,face)=>{
  g.fillStyle=color;g.font='500 '+size*unit+'px '+face;
  if(g.measureText(s).width>limit)g.font='500 '+size*unit*limit/g.measureText(s).width+'px '+face;
  g.fillText(s,x,y)
 };
 const greeting=title.trim()||'С Новым годом!';
 text(greeting,bottom+(vertical?112:91)*unit,vertical?75:67,'#233c3a','Koenigsberg,Georgia,serif');
 text('Кёнигсберг  ·  Начало XX века',bottom+(vertical?175:150)*unit,vertical?32:30,'#745539','Golos,sans-serif');
 if(vertical)text('KENIGSBERG.LIVE',bottom+222*unit,22,'#815433','Golos,sans-serif');
 else{
  g.font='500 '+21*unit+'px Golos,sans-serif';g.textAlign='right';
  g.fillText('KENIGSBERG.LIVE',w-310*unit,bottom+149*unit)
 }
 cancellation(g,w-155*unit,bottom+(vertical?104:61)*unit,104*unit)
}

export function postcard(api){
 const d=document.createElement('dialog');
 d.className='kl-memory';d.id='klPostcard';d.setAttribute('aria-labelledby','klPostTitle');
 d.innerHTML=`
 <div class="kl-heading"><div><small>Почта Кёнигсберга</small><h2 id="klPostTitle">Открытка из прошлого</h2></div>
 <button type="button" class="kl-close" aria-label="Закрыть">×</button></div>
 <div class="kl-print"><canvas id="klPrint" aria-label="Предпросмотр открытки"></canvas></div>
 <div class="kl-form">
 <label>Пожелание<input id="klWish" maxlength="46" type="text" value="С Новым годом!" placeholder="С Новым годом!" autocomplete="off"></label>
 <label>Формат<select id="klFormat">${formats.map(([w,h,name],i)=>'<option value="'+i+'">'+name+' · '+w+' × '+h+'</option>').join('')}</select></label>
 </div>
 <div class="kl-actions">
 <button class="kl-main" id="klSave">Скачать открытку</button>
 <button class="kl-quiet" id="klLink">Скопировать ссылку</button>
 </div>
 <p class="kl-help" id="klStatus" role="status">Ссылка откроет этот вид в 3D. Ваше пожелание останется только на картинке.</p>
 <input id="klAddress" aria-label="Ссылка на этот вид" hidden readonly>`;
 document.body.append(d);
 const find=id=>d.querySelector(id),preview=find('canvas'),wish=find('#klWish'),select=find('#klFormat');
 const status=find('#klStatus'),output=find('#klAddress'),caption=status.textContent;
 let photo=null,link,pending=false,frame=0,attempt=0;
 function draw(){if(photo)mount(preview,photo,wish.value,+select.value)}
 function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 select.onchange=refresh;wish.oninput=refresh;
 find('.kl-close').onclick=()=>d.close();
 d.onclose=()=>{
  if(d.open)return;
  attempt++;
  cancelAnimationFrame(frame);photo=null;preview.width=preview.height=1;
  status.textContent=caption;output.hidden=true;output.value=''
 };
 find('#klLink').onclick=async()=>{
  const id=++attempt,target=link;
  try{
   await navigator.clipboard.writeText(target);
   if(!d.open||id!==attempt)return;
   output.hidden=true;output.value='';status.textContent='Ссылка на вид скопирована'
  }catch{
   if(!d.open||id!==attempt)return;
   output.value=target;output.hidden=false;output.focus();output.select();
   status.textContent='Скопируйте ссылку из поля ниже'
  }
 };
 find('#klSave').onclick=()=>{
  cancelAnimationFrame(frame);draw();
  const file='Koenigsberg-2027-'+preview.width+'x'+preview.height+'.jpg';
  preview.toBlob(blob=>{
   if(!blob){status.textContent='Не удалось создать файл. Попробуйте ещё раз.';return}
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/jpeg',.965)
 };
 return {
  open(){if(!d.open)pending=true},
  capture(){
   // Hold the photographed tracking shot only until the first manual
   // move or look. A new automatic drive owns its own lens.
   const s=api.state,lens=s.carLens;
   if(lens?.postcard&&(s.mode!=='car'||s.x!==lens.carX||s.z!==lens.carZ||
      s.yaw!==lens.yaw||s.pitch!==lens.pitch))delete s.carLens;
   if(!pending)return;
   pending=false;
   try{
    const src=api.world.canvas;
    photo=document.createElement('canvas');photo.width=src.width;photo.height=src.height;
    photo.getContext('2d',{alpha:false}).drawImage(src,0,0);
    link=shareURL(api);draw();d.showModal();find('.kl-close').focus();
    document.fonts.ready.then(refresh)
   }catch(e){photo=null;api.msg('Не удалось снять кадр. Попробуйте ещё раз.');console.warn('Открытка',e)}
  }
 }
}
