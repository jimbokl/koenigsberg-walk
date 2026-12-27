// Final vignette. One perspective projection, painted once, with no second
// WebGL context. Dimensions in metres, relative to the empty bay (j=2)
// of Wagen 27 in build/walk/wintertram.py. Hardware and ticket are props.
export function drawSeat(canvas){
 const W=1200,H=720,scale=devicePixelRatio>1?1:.8;
 canvas.width=W*scale;canvas.height=H*scale;
 const g=canvas.getContext('2d',{alpha:false});
 g.scale(scale,scale);g.lineCap='round';g.lineJoin='round';
 const {sin,cos,PI}=Math;
 let seed=1927;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function fill(color){g.fillStyle=color;g.fill()}
 function stroke(color,w=1){g.strokeStyle=color;g.lineWidth=w;g.stroke()}
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*PI);fill(c)}
 function poly(points,c,w=0){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(w)stroke(c,w);else{g.closePath();fill(c)}
 }
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function stops(v,colors){colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v}
 const fade=(a,b,...c)=>stops(g.createLinearGradient(...a,...b),c);
 function glow(x,y,r,c){
  const light=stops(g.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00']);
  box(x-r,y-r,2*r,2*r,light)
 }
 function curve(path,c,w=0){
  const p=new Path2D(path);
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}
  else{g.fillStyle=c;g.fill(p)}
 }
 // A seated eye looks slightly to the right, across the aisle, towards the
 // window and bench opposite. Each slat has independent grain and bevels.
 const yaw=.16,pitch=.322,step=5.434/7;
 function view(x,y,z){
  const u=x+.20,v=z+.43,d=u*sin(yaw)+v*cos(yaw),h=1.89-y;
  const f=804/(d*cos(pitch)+h*sin(pitch));
  return [600+f*(u*cos(yaw)-v*sin(yaw)),360+f*(h*cos(pitch)-d*sin(pitch))]
 }
 const brass=['#45251b','#88502a','#f7b963','#ffebac','#bd7939','#74421f','#f4bd6f','#422012'];
 const oak=['#341819','#743413','#cf7b40','#924322','#54261c'];
 const dark=['#190f15','#3d1c19','#6f301d','#4d1f15','#221214'];
 const gold=(x,y,r)=>fade([x-r,y-r],[x+r,y+r],...brass);
 function screw([x,y],r=4){
  dot(x,y+1,r+1,'#29140da0');dot(x,y,r,gold(x,y,r));dot(x-1,y-1,r*.48,'#ffe7b078');
  poly([[x-r*.5,y+r*.24],[x+r*.5,y-r*.24]],'#461e12',r*.32)
 }
 function board(plane,palette,n=0){
  const a=plane(0,0),b=plane(1,0),c=plane(1,1),d=plane(0,1);
  // Keep the bevel perpendicular to the long edge in screen space.
  const v=plane(.5,0),t=plane(.5,1),dx=b[0]-a[0],dy=b[1]-a[1];
  const k=((t[1]-v[1])*dx-(t[0]-v[0])*dy)/(dx**2+dy**2);
  poly([a,b,c,d],fade(v,[v[0]-k*dy,v[1]+k*dx],...palette));
  if(!n)return;
  g.save();g.clip();
  const knot=rand();
  for(let i=0;i<n;i++){
   const v=rand(),u=rand()*.32-.2,end=u+.24+rand(),phase=rand()*6.28;
   const line=[];
   for(let j=0;j<=13;j++){
    const t=u+(end-u)*j/13;
    const wave=sin(phase+t*11)*.016+.052*Math.exp(-((t-knot)**2)*140)*sin(phase*3);
    line.push(plane(t,v+wave))
   }
   poly(line,i%3?'#1a060d38':'#ffb65825',.25+rand()*1.7)
  }
  g.restore()
 }
 // Distant lamps, wire garlands and rooflines behind the steamed-up glass.
 function city(){
  box(0,0,W,420,fade([0,0],[0,350],'#0c2946','#557691','#8e9193','#314968'));
  glow(559,136,380,'#9cc3d750');
  for(let i=0;i<100;i++)dot(rand()*W,rand()*215,.6+rand()*1.2,'#d7eaffac');
  for(let x=-70;x<W;){
   const w=42+rand()*86,y=108+rand()*86,top=y-w*(.30+rand()*.36);
   box(x,y,w,171,'#112538');
   poly([[x-4,y],[x+w*.5,top],[x+w+5,y]],'#172c40');
   poly([[x-3,y],[x+w*.5,top],[x+w+3,y]],'#adc1cf',4);
   box(x+12,top+6,10,y-top,'#172c40');
   for(let py=y+10;py<295;py+=32){
    for(let px=x+11;px<x+w-12;px+=18){
     if(rand()<.38)continue;
     const c=rand()<.4?'#ffd494':'#ffa95b';
     glow(px,py,22,'#ffa54e78');
     box(px-4,py,9,16,c);box(px-4,py+5,9,2,'#844827')
    }
   }
   x+=w
  }
  for(const [x,y] of [[292,123],[853,110],[447,189]]){
   box(x-22,y,44,154,'#17293d');
   poly([[x-26,y],[x,y-103],[x+26,y]],'#132536');
   dot(x,y-98,4,'#ffc77b');dot(x,y+24,10,'#ffc978');glow(x,y+24,31,'#ffb05a94')
  }
  box(0,273,W,101,'#587288');
  for(let x=-17;x<W;x+=186){
   box(x,171,5,129,'#162a35');box(x-9,152,23,26,'#11232c');
   glow(x,161,80,'#fdb257b2');dot(x,161,9,'#ffeb9e');glow(x,161,30,'#ffde81b8')
  }
  for(let i=0;i<24;i++){
   const x=i*55+6,y=40+sin(i*.28-1)*36;
   glow(x,y,34,'#f9b74b97');dot(x,y,4,'#ffe598')
  }
  // Diffusion from the glass, in a low-resolution buffer.
  const blur=document.createElement('canvas');
  blur.width=151;blur.height=51;
  blur.getContext('2d').drawImage(canvas,0,0,canvas.width,408*scale,0,0,151,51);
  g.drawImage(blur,0,0,W,408);
  blur.width=blur.height=1;
  for(let i=0;i<186;i++){
   const x=rand()*W,y=110+rand()*180;
   if(i%3===0)glow(x,y,14+rand()*25,'#ffc16250');
   dot(x,y,1+rand()*6,i%5?'#ffcd6d80':'#ffffefbf')
  }
  box(0,0,W,400,fade([0,0],[0,350],'#c4d2d342','#b7dae13a','#ffca8950','#e1e9dba3'));
  for(let i=0;i<930;i++){
   const x=rand()*W,y=rand()*336;
   dot(x,y,.4+rand()**3*3.1,i%3?'#e4f6fb88':'#d0ecffbf')
  }
  // Two overlapping sweeps on the glass, like the finger drawing in the
  // ticket editor. A faint edge of condensation catches the light.
  const heart='M599 218C577 205 498 147 493 111C487 65 550 56 576 121C595 76 626 54 652 69C695 93 648 168 561 229';
  curve(heart,'#f7f1d53d',26);
  curve(heart,'#14283b9e',18);
  curve(heart,'#11223681',11);
  g.save();g.translate(-3,-8);curve(heart,'#eafffcc4',2.2);g.restore();
  for(const [x,y,h] of [[534,179,22],[646,156,14],[576,221,43],[502,139,15]]){
   poly([[x,y],[x,y+h]],'#e0f6ff90',1.8);
   dot(x,y+h,3,'#285169ae');dot(x-1,y+h+1,1.4,'#ffefd2')
  }
 }
 city();
 // Frost follows the wooden sash. The pitched crystal branches do not move.
 function rime(x,y,angle,length){
  const dx=cos(angle),dy=sin(angle);
  poly([[x,y],[x+dx*length,y+dy*length]],'#e1f3ffd1',1.45);
  for(let t=4;t<length;t+=3){
   const len=(length-t)*.4*rand();
   for(const side of [-.7,.7]){
    const a=angle+side,ox=x+dx*t,oy=y+dy*t;
    poly([[ox,oy],[ox+cos(a)*len,oy+sin(a)*len]],'#c4e6f5be',1.1)
   }
  }
 }
 for(let i=0;i<168;i++){
  const p=view(rand()*2.2-1.08,1.51,1.006);
  rime(...p,-PI/2+(rand()-.5)*1.5,8+rand()**3*55)
 }
 for(let j=-1;j<3;j++){
  const x=(j-.5)*step;
  for(const side of [-1,1])for(let i=0;i<27;i++){
   const p=view(x+side*.043,1.51+rand()*.53,1.006);
   rime(...p,(side===-1?PI:0)+(rand()-.5)*2,rand()**3*37)
  }
  const upright=(a,b,z,palette,n)=>board((u,v)=>view(x+a+(b-a)*v,2.4-.97*u,z),palette,n);
  upright(-.064,.064,.99,dark,11);
  upright(-.049,.049,.95,oak,35);
  upright(-.023,.024,.94,dark,16);
  upright(-.029,-.021,.94,brass);
  upright(.02,.027,.94,brass);
  screw(view(x,1.615,.94))
 }
 function plane(a,b,y,z,Y,Z){return (u,v)=>view(a+(b-a)*u,y+(Y-y)*v,z+(Z-z)*v)}
 const across=(y,z,Y,Z,p,n)=>board(plane(-2,2,y,z,Y,Z),p,n);
 across(1.495,1.003,.55,1.003,['#44131d','#250c15','#230c11']);
 across(1.52,1.006,1.52,.917,oak,16);
 across(1.52,.916,1.492,.916,brass);
 // Backrests and seats. Widths, pitch and elevations match the car.
 across(1.48,.93,1.14,.93,dark);
 across(1.147,.92,1.147,.529,dark);
 across(1.143,.535,.57,.535,dark);
 function bench(x){
  const plank=(y,z,Y,Z,p,n=0,w=.356)=>board(plane(x-w,x+w,y,z,Y,Z),p,n);
  plank(1.486,.93,1.095,.93,dark,9);
  plank(1.486,.996,1.486,.907,oak,15);
  for(let i=0;i<6;i++){
   const y=1.486-i*.057;
   plank(y,.914,y-.055,.914,i%2?
    ['#e09751','#803b20','#75311a','#652a17','#321313']:
    ['#eea061','#863f23','#78351c','#632711','#311410'],23,.353)
  }
  for(let i=0;i<5;i++){
   const z=.915-i*.078;
   plank(1.151,z,1.151,z-.076,['#592517','#863515','#99461f','#aa5c28','#cf8141','#542411'],23)
  }
  plank(1.064,.535,.64,.535,dark,28);
  plank(1.151,.528,1.063,.528,['#f7ad5a','#8d411e','#602016','#401719','#2b1011'],25);
  plank(1.074,.527,1.067,.527,brass);
  const a=view(x-.355,1.151,.915),b=view(x+.355,1.151,.915);
  poly([a,b,view(x+.355,1.151,.53),view(x-.355,1.151,.53)],fade(a,view(x,1.151,.56),'#220e0acd','#190b0b35','#2d130600'));
  for(let k of [-1,1]){
   const edge=x+k*.328;
   for(let i=0;i<6;i++)screw(view(edge,1.457-i*.057,.913),3.7);
   for(let i=0;i<5;i++)screw(view(edge,1.151,.877-i*.078),3.3);
   screw(view(edge,1.11,.528),5)
  }
 }
 for(let i of [-1,1,0])bench(i*step);
 // The light from the conductor's lantern across the varnish.
 glow(561,487,365,'#ffb2403f');
 glow(1093,305,400,'#ff7b262f');
 for(const k of [-1,1]){
  const x=k*step*.5;
  const a=view(x,1.444,.914),b=view(x,1.185,.565);
  const c=view(x,1.265,.864),d=view(x,1.268,.53);
  const rail=new Path2D();
  rail.moveTo(...a);rail.bezierCurveTo(...c,...d,...b);
  g.lineCap='round';
  for(const [shift,width,color] of [[6,30,'#22100b71'],[2,25,'#4e251c'],[1,21,'#aa652a'],[0,16,'#e59742'],[-3,9,'#fed289'],[-4,3,'#fff7c0'],[-10,2,'#8e491f']]){
   g.save();g.translate(shift,shift*.5);g.strokeStyle=color;g.lineWidth=width;g.stroke(rail);g.restore()
  }
  for(const [px,py] of [a,b]){
   dot(px,py,18,'#3a1b0e');dot(px,py,16,gold(px,py,14));
   dot(px,py,10,'#4d260e');screw([px,py],8)
  }
 }
 // The paper and the conductor's punch lie on the seat, on the same
 // vanishing plane as the boards. The edges of the second ticket curl up.
 function prop(x,z,angle,w,d,tilt,draw){
  function axis(u,v){
   return view(x+u*cos(angle)-v*sin(angle),1.155-v*tilt,z+u*sin(angle)+v*cos(angle))
  }
  const o=axis(0,0),r=axis(w/2,0),l=axis(-w/2,0),t=axis(0,d/2),b=axis(0,-d/2);
  g.save();
  const h=d/w*200;
  g.transform((r[0]-l[0])/200,(r[1]-l[1])/200,(b[0]-t[0])/h,(b[1]-t[1])/h,...o);
  g.translate(-100,-h/2);draw(h);g.restore()
 }
 prop(.076,.7,.27,.34,.184,.075,h=>{
  g.shadowColor='#210d0c';g.shadowBlur=15;g.shadowOffsetX=6;g.shadowOffsetY=10;
  box(1,1,199,h,'#4e2416');
  g.shadowColor='transparent';
  box(0,0,200,h,fade([0,2],[200,0],'#fad591','#fef1be','#ffefbc','#f9d38c','#ffebb3'));
  const ink='#143733',wine='#9d361a';
  g.strokeStyle=wine;g.lineWidth=1.6;g.strokeRect(4,4,192,h-8);g.strokeRect(7,7,186,h-14);
  box(13,13,113,24,ink);box(13,h-23,113,10,ink);
  g.font='bold 15px Georgia';g.textAlign='center';g.fillStyle='#ffefb9';g.fillText('Königsberg',69,30);
  g.font='bold 53px Georgia';g.fillStyle=wine;g.fillText('27',69,79);
  poly([[14,60],[31,60]],wine,2);poly([[106,60],[126,60]],wine,2);
  for(let i=0;i<13;i++)dot(135,5+i*8,1.45,'#965831');
  g.strokeStyle=wine;g.lineWidth=2;g.beginPath();g.arc(164,54,23,0,2*PI);g.stroke();
  const points=Array.from({length:10},(_,i)=>{
   const a=i*.2*PI-1.42,r=i%2?7:19;return [164+r*cos(a),54+r*sin(a)]
  });
  poly(points,wine);
  for(let y of [16,h-19])for(let i=0;i<6;i++)box(147+i*6,y,3,3,wine)
 });
 prop(-.215,.732,-1.00,.217,.1,.04,()=>{
  const front='M4 55v-9h36C75 46 112 6 189 8c14 0 14 12 3 14-50 7-88 30-120 36-26 5-48 5-68-3Z';
  const back='M6 38V25c23-7 57-4 82 7 52 21 65 34 104 39 10 2 9 15-3 15-54-2-99-37-131-41L6 38Z';
  g.shadowColor='#220b0c';g.shadowOffsetX=4;g.shadowOffsetY=5;g.shadowBlur=6;
  for(let path of [back,front]){curve(path,'#41180b',5);curve(path,fade([76,14],[80,82],...brass))}
  g.shadowColor='transparent';box(9,33,16,16,gold(13,35,10));
  dot(65,40,17,'#391b0e');dot(65,40,14,gold(65,40,16));screw([65,40],9);
  curve('M105 30Q156 7 192 11M96 40Q155 68 191 73','#ffde91',3)
 });
 const rim=g.createRadialGradient(603,355,148,600,350,659);
 rim.addColorStop(0,'#1d0f1700');rim.addColorStop(.64,'#260f1b3d');rim.addColorStop(1,'#0e111baf');
 box(0,0,W,H,rim);
 // A small fixed grain tile avoids reading pixels back from the full frame.
 const paper=document.createElement('canvas');paper.width=paper.height=129;
 const grain=paper.getContext('2d'),im=grain.createImageData(129,129);
 for(let i=0;i<im.data.length;i+=4){
  const c=rand()<.5?0:255;
  im.data[i]=im.data[i+1]=im.data[i+2]=c;im.data[i+3]=rand()*19
 }
 grain.putImageData(im,0,0);
 box(0,0,W,H,g.createPattern(paper,'repeat'))
}
