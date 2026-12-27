// Winter theatre in the city, after boarding. The survey uses the actual
// facade and room identifiers, never the elapsed time of the narration.
import {art,src} from './shop/star.js';
const {cos,sin,abs,min,max}=Math;
const ease=n=>{n=max(0,min(1,n));return n*n*(3-2*n)};
const paper=0xffedc3,honey=0xffba57,white=0xffffff;
const shops=new Map([
 [6915,['ginger','breadMark',-1]],
 [7759,['popup','pagesMark',1]],
 [8044,['workshop','railMark',-1]],
 [8021,['astral','dial',-1]],
 [67251,['snowglobe','ballMark',-1]]
]);
// The room keys come from relief.js, not from house numbers. Check the
// coordinates too, as unrelated windows can share the same key.
const flats=new Map([
 [1784337,[108.1,-57.9,'teaTime']], [770196,[55,-17.3,'reader']],
 [1342798,[52.9,-6.9,'candles']], [1474222,[35,31.6,'gifts']],
 [1871112,[39.7,67.2,'catTree']], [2145360,[-4.6,161.5,'midnight']],
 [1241911,[-89.2,254.4,'pianist']], [1843905,[-35.5,402.1,'shipyard']],
 [1869583,[-13.2,413.9,'violinist']], [1933219,[37.9,442.2,'couple']]
]);
// The art sheet is narrower than the original shop sheet. Paint just once
// in the empty strip to its right. No new texture, loading or frame uploads.
function dials(g,rects,left,top){
 const ink='#19192a',gold='#ffd77e',brown='#704125',cream='#fff0bb';
 function tile(name,x,y,w,h,paint){
  x+=left;y+=top;
  // panel() addresses a 2048-unit atlas stored at three-quarter scale.
  rects[name]=[x*4/3,y*4/3,w*4/3,h*4/3];
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint();g.restore()
 }
 function disc(x,y,r,fill){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill()
 }
 function gradient(x,y,u,v,...colors){
  const f=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));
  return f
 }
 function shape(fill,d){g.fillStyle=fill;g.fill(new Path2D(d))}
 tile('orrery',0,0,456,128,()=>{
  g.fillStyle=gradient(0,0,0,128,'#0e1226','#253f59','#102736','#140f20');g.fillRect(0,0,456,128);
  // Velvet curtains, paired sun and crescent, fine brass suspension chains.
  for(const k of [-1,1]){
   g.save();g.translate(k<0?456:0,0);g.scale(k,1);
   for(let j=0;j<20;j++){
    const x=36+(j*43)%170,y=12+(j*167)%108;
    disc(x,y,j%3?.8:1.6,j%4?cream:gold)
   }
   for(const [x,y] of [[50,50],[83,39],[161,25],[181,48]]){
    g.fillStyle='#be8749';g.fillRect(x-.65,0,1.3,y);
    g.save();g.translate(x,y);shape(gold,'M0 -10 L2 -2 8 0 2 2 0 10 -2 2 -8 0 -2 -2Z');g.restore()
   }
   for(let j=2;j>=0;j--){
    g.save();g.translate(10*j,0);
    shape(gradient(0,0,28,0,'#481c30','#bb3034','#500f24'),'M0 0 H39 Q34 32 12 68 L34 128 H0Z');
    g.restore()
   }
   g.fillStyle=gold;g.fillRect(0,62,38,5);
   disc(53,84,11,gold);
   if(k<0)disc(58,81,10.5,'#233c54');
   else for(let j=0;j<16;j++)disc(53+14*cos(j*Math.PI/8),84+14*sin(j*Math.PI/8),1.2,gold);
   g.fillStyle=gradient(0,81,0,122,brown,gold,brown);
   g.fillRect(124,76,10,46);g.fillRect(103,117,51,5);
   g.restore()
  }
  g.fillStyle=gradient(0,0,456,0,brown,gold,brown);g.fillRect(0,122,456,6)
 });
 tile('enamel',0,140,256,256,()=>{
  g.translate(128,128);
  const brass=gradient(-90,-100,95,95,brown,gold,'#ad6329',cream,brown,gold);
  disc(0,0,126,ink);disc(0,0,123,brass);disc(0,0,113,ink);
  for(let j=0;j<60;j++){
   const a=j*Math.PI/30;
   disc(108*cos(a),108*sin(a),j%5?1.6:3.1,gold)
  }
  disc(0,0,103,brass);disc(0,0,100,gradient(0,-100,0,100,'#e1ba7e','#fffdea','#fffae4','#f2ca84'));
  g.fillStyle=ink;
  for(let j=0;j<60;j++){
   if(j%5)g.fillRect(-1,-98,2,7);
   else shape(ink,'M-4 -98 H4 L0 -82Z');
   g.rotate(Math.PI/30)
  }
  g.font='bold 22px Georgia, serif';g.textAlign='center';
  for(const [n,x,y] of [['XII',0,-57],['III',68,8],['VI',0,78],['IX',-67,8]])g.fillText(n,x,y);
  g.lineWidth=1.5;g.strokeStyle='#c48d4b';g.beginPath();g.arc(0,0,46,0,Math.PI*2);g.stroke()
 });
 tile('blued',268,140,176,176,()=>{
  shape(ink,'M88 21 L96 49 92 70 93 98 88 107 83 98 84 70 80 49Z');
  disc(88,53,9,ink);disc(88,53,3.8,gold);disc(88,88,9,ink)
 });
 tile('ruby',268,328,176,176,()=>{
  const red='#bf1d30';
  shape(red,'M88 16 L95 43 91 47 91 111 H85 V47 L81 43Z');
  disc(88,109,6,red);disc(88,109,2,cream);
  disc(88,88,9,brown);disc(88,88,6.5,gold);disc(88,88,3,red)
 })
}
// The axle travels from +u to −u in front of this shop. Time here is
// indexed by the track, so stopping or restoring the trip cannot skip a cue.
function wind(s,v,t){
 if(s.feature[0]!=='astral')return t;
 s.clockRide=s.ride&&v.board===0;
 if(!s.clockRide)return t;
 return min(0,(11.4-s.tramU)/3)+max(0,(8.9-s.tramU)/3.5)
}
function release(s,k,t){
 // All movements lock together. The key turns in the cabinet by the lamp,
 // then in the hanging clock, then in the orrery beyond the doorway.
 s.turn=0;s.chill=0;s.spark=0;
 if(!s.clockRide)return t;
 const u=s.tramU,start=k>0?8.9:k===0?6.65:2.48,span=k>0?2.42:k===0?3.7:4.15;
 const q=(start-u)/span;
 s.turn=ease(q);
 s.chill=ease((14.8-u)/3.4)*(1-ease((q+.15)*1.4));
 s.spark=sin(Math.PI*s.turn);
 return min(0,(11.4-u)/3)+max(0,(start-span-u)/5.4)
}
function dial(p,s,x,y,z,d,minutes,t,show=1,wing=0){
 const q=s.turn,c=s.chill,f=s.spark;
 const tint=((255-122*c)<<16)|((249-72*c)<<8)|(230-12*c);
 // Each dial tells a different time. A missing minute unwinds, the red
 // counterweight settles at twelve, and the escapement takes over again.
 const tick=Math.floor(t),sec=tick+ease((t-tick-.86)/.14);
 const hand=-(.25+.75*q+sec/60)*2*Math.PI,m=minutes+q+sec/60;
 if(!wing)p('glow',x-d*.89,y-d*.83,z-.001,d*1.78,d*1.66,honey,.15+.17*(1-c)+f*.48);
 const left=wing?x:x-d*.5;
 p('enamel',left,y-d*.5,z,d,d,tint,show,0,0,0,0,0,wing);
 p('blued',wing?x:x-d*.353,y-d*.353,z+.001,d*.706,d*.706,white,show,0,0,0,0,-Math.PI*m/360,wing);
 p('blued',left,y-d*.5,z+.002,d,d,white,show,0,0,0,0,-Math.PI*m/30,wing);
 p('ruby',left,y-d*.5,z+.003,d,d,white,show,0,0,0,0,hand,wing);
 if(!wing&&f>.01){
  const u=x-.451*d*sin(hand),v=y+.451*d*cos(hand),r=d*(.115+.084*f);
  p('littleStar',u-r,v-r,z+.004,r*2,r*2,white,f)
 }
}
function workshop(p,s,k,x,y,w,h,t,pan,tint){
 const sec=release(s,k,t),phase=sec+s.turn;
 const cx=x+.017*pan*w;
 if(k>0){
  // The watchmaker bends over the movement just as the first dial wakes.
  const lamp=cx+w*.237,desk=cx-w*.23,reach=s.spark;
  p('salon',x-w*.5,y,.014,w,h,tint,1,0,0,-pan*.073,.075);
  const lean=.115+.16*reach;
  p('owner',cx+.028*w,y+h*(.048-.022*reach),.015,h*.81,h*(.847-.041*reach),white,1,0,0,0,0,lean)
  p('lantern',lamp-h*.422,y,.016,h*.844,h*.84);
  p('glow',lamp-h*.6,y-h*.13,.017,h*1.2,h*1.14,honey,.18+.57*reach);
  const a=h*.95,b=h*.86;
  p('tall',cx-a/2,y+h*.03,.018,a,a);
  const bob=a*.087*sin(phase*Math.PI);
  p('pendulum',cx-a*.16+bob,y+h*.127,.019,a*.32,a*.33,white,1,-bob);
  p('mantel',desk-b/2,y+h*.018,.018,b,b);
  dial(p,s,cx,y+h*.64,.020,h*.546,185,sec);
  dial(p,s,desk,y+h*.414,.020,h*.59,474,sec)
 }else{
  p('orrery',x-w*.5,y,.014,w,h,tint,1,0,0,-pan*.016,.018);
  for(const j of [-1,1]){
   const d=h*.326;
   p('gear',cx+j*.134*w-d/2,y+.043*h,.018,d,d,white,1,0,0,0,0,j*(.46*sec+2.9*s.turn));
   dial(p,s,cx+j*.222*w,y+h*.51,.020,h*.598,j<0?548:103,sec)
  }
  dial(p,s,cx,y+h*.507,.020,h*.914,719,sec)
 }
 return true
}
function light(s,t){
 // Darker shopkeepers' back rooms set off the five stage lights. Slow,
 // asynchronous variation and a warm welcome from the approaching tram.
 const level=s.feature?1.18:.64+(s.seed%11)*.03;
 const near=s.ride?ease((18-abs(s.tramU))/11):0;
 return level+.045*sin(t*(.37+(s.seed%7)*.043)+s.seed)+near*(s.feature?.21:.07)
}
function play(p,s,k,x,y,w,h,t,moving,pan,tint){
 const [id,,side]=s.feature,model=id==='workshop'&&k>0;
 if(id==='astral')return workshop(p,s,k,x,y,w,h,t,pan,tint);
 if(k!==side&&!model)return false;
 const a=x-w*.5,b=y+h*.5,at=pan*w*.016;
 if(model){
  p('town',a,y,.014,w,h,tint,1,0,0,-pan*.024,.024);
  // At Altstadt our axles stop at local u=5.6. A second car runs up
  // alongside, stops in the left window and leaves with the real tram.
  const blend=s.ride?ease((23-abs(s.tramU))/10):0;
  const phase=moving?.29*sin(t*.71+.55):.177;
  const follow=blend?.29*Math.tanh((s.tramU-1.38)*.17):0;
  const centre=x+w*(phase*(1-blend)+follow*blend)+at;
  const cw=.268*w,ch=.412*h,bed=y+.468*h;
  p('viaduct',a,y,.016,w,h*.5);
  p('carriage',centre-cw*.5,bed,.018,cw,ch);
  const wheel=.184*ch;
  for(const k of [-1,1]){
   p('wheelPins',centre+k*.284*cw-wheel*.5,bed+.159*ch-wheel*.5,.019,wheel,wheel,
    white,1,0,0,0,0,-2*(centre-x-at)/wheel)
  }
  const greet=!moving?1:s.ride?ease((12-abs(s.tramU-5.6))/7):0;
  const size=h*(.148+.061*greet);
  const girl=centre+cw*.149,base=bed+.418*ch;
  const wave=-.47+.41*sin(3.67*t)*(.44+.56*greet),arm=size*.47;
  p('mitten',girl+size*.06-.5*arm*sin(wave),base+.245*size-.5*arm*(1-cos(wave)),
   .020,.278*size,arm,white,1,0,0,0,0,wave);
  p('redScarf',girl-size*.5,base,.021,size,size);
  p('littleStar',centre-h*.072,y+h*.85,.023,h*.144,h*.144);
  p('glow',centre+cw*.40-h*.23,bed-.034*h,.024,h*.46,h*.36,honey,.15+.58*greet);
  return true
 }
 const crop=id==='snowglobe'?.24:.026;
 p(id,a,y,.014,w,h,tint,1,0,0,-pan*.025,crop);
 const pulse=sin(t*1.83+s.seed);
 if(id==='ginger'){
  const d=min(w*.24,h*.69);
  p('biscuit',x-d*.5+at,y+h*(.12+.043*pulse),.021,d,d*1.11,white,1,0,0,0,0,.1*sin(t*2.85));
  p('steam',x-w*.30,b,.023,w*.13,h*.31,paper,.4+.29*pulse)
 }else if(id==='popup'){
  const d=min(w*.135,h*.36);
  p('sail',x-w*(.22+.073*sin(t*.55))+at-d*.5,b-.12*h,.021,d,d*.68,white,1,0,0,0,0,.13*pulse);
  p('letter',x+w*.21+at,b+.086*h+.06*h*pulse,.022,d*.85,d*.6,white,1,0,0,0,0,-.17+.12*sin(t))
 }else if(id==='snowglobe'){
  const d=min(h*.65,w*.36);
  p('carriage',x-d*.5+d*.33*sin(.85*t)+at,y+.216*h,.02,d,d*.49);
  p('littleStar',x-d*.31,y+.51*h+.06*h*pulse,.021,d*.62,d*.62)
 }else{
  const d=min(h*.32,w*.13);
  p('littleStar',x-d*.5+at,y+h*.64,.021,d,d,white,1,0,0,0,0,.2*pulse)
 }
 return true
}
function frame(p,s,H,near,t,night){
 const w=s.width,model=s.type===16;
 // Two scalloped fir ropes with a ribbon above the door, below the lettering.
 const top=H*110-.10;
 for(const k of [-1,1]){
  const h=min(1.24,w*.083);
  p('garland',k*w*.285-w*.194,top-h,.17,w*.388,h,night?white:paper);
  if(near&&night)p('glow',k*w*.285-h*.68,top-h,.174,h*1.36,h*1.37,honey,.27+.061*sin(t*1.33+s.seed+k))
 }
 if(near)p('trail',-w*.18,.145,.16,w*.36,0,white,.74,0,.84);
 const show=ease((38-s.distance)/10);
 if(show){
  // A double-sided projecting sign, out of the way of the overhead line.
  const clock=s.feature[0]==='astral';
  const d=model?.9:clock?1.57:1.26,u=model?w*.12:-w*.19;
  const y=max(2.49,151*H-1.11*d),z=.735*d;
  p('bracket',u,y+d*.64,d*.5,d,d*.61,white,show,0,0,0,0,0,1);
  const face=s.u>u?-1:1;
  if(clock){
   const sec=release(s,0,t);
   if(night)p('glow',u,y-d*.31,z,d*1.51,d*1.51,honey,(.22+.58*s.spark)*show,0,0,0,0,0,face);
   dial(p,s,u,y+d*.42,z,d*.84,719,sec,show,face)
  }else{
   p(s.feature[1],u,y,z,d*.84,d*.84,white,show,0,0,0,0,0,face);
   if(night)p('glow',u-face*.005,y-d*.22,z,d*1.32,d*1.32,honey,.14*show,0,0,0,0,0,face)
  }
 }
}
export async function theatre(image,tiles,opts){
 // Join the two ready-made plates once so the whole street still has a
 // single transparent material and a single indexed draw on both backends.
 const detail=new Image();detail.src=src;await detail.decode();
 const canvas=document.createElement('canvas');
 canvas.width=image.width;canvas.height=image.height+detail.height;
 const g=canvas.getContext('2d');g.drawImage(image,0,0);g.drawImage(detail,0,image.height);
 const rects={...tiles};
 dials(g,rects,detail.width+12,image.height+8);
 for(const [name,[x,y,w,h]] of Object.entries(art)){
  const scale=detail.width/1536*4/3;
  rects[name==='tea'?'teaTime':name]=[x*scale,1600+y*scale,w*scale,h*scale]
 }
 const shown=new Set(),room={};
 const households=opts.get('rooms')!=='0';
 function finish(display,cast,rooms,camera,state,t,moving,night,low,winter){
  shown.clear();
  if(!winter||camera.position.y>38)return;
  const p=display.panel,eye=camera.position;
  if(households&&rooms)for(const a of rooms){
   const f=flats.get(a.seed);
   if(!f||abs(f[0]-a.x)>.17||abs(f[1]-a.z)>.17)continue;
   const d=Math.hypot(a.x-eye.x,a.z-eye.z,a.y-eye.y);
   const v=ease(((low?31:41)-d)/9);
   if(!v)continue;
   shown.add(a);
   room.x=a.x;room.z=a.z;room.dx=cos(a.theta);room.dz=sin(a.theta);
   const pulse=sin(t*(.55+(a.seed%8)*.047)+a.seed);
   const w=a.width*1.075,h=a.height*1.15;
   display.begin(room,v,night?.91+.08*pulse:.69);
   p(f[2],-w/2,a.y-h*.47,.019,w,h);
   if(night)p('glow',-w*.67,a.y-h*.4,.022,w*1.34,h*.95,0xffbc5b,.15+.08*pulse);
   if(f[2]==='teaTime')p('steam',-w*.2,a.y+h*.097,.023,w*.32,h*.27,paper,.57+.31*pulse);
   if(f[2]==='candles')p('glow',-w*.27,a.y,.023,w*.54,h*.42,paper,.29+.16*sin(4.7*t));
   if(f[2]==='midnight'){
    const swing=.12*w*sin(3.14*t);
    p('roomBob',-w*.11+swing,a.y-h*.357,.023,w*.212,h*.318,white,1,-swing)
   }
   if(f[2]==='violinist'){
    const bow=sin(3.2*t+.45*sin(t));
    p('roomBow',w*(.02+.037*bow),a.y-h*(.171+.083*bow),.023,.27*w,.5*h)
   }
  }
  cast?.encounter?.(display,camera,state,t,moving,night,low)
 }
 return {canvas,rects,light,wind,frame,play,finish,feature:s=>shops.get(s.seed),owns:a=>shown.has(a)}
}
