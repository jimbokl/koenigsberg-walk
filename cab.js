import * as T from 'three';
import {instruments} from './cab-instruments.js';
import {batch,material} from './blocks.js';

export function cab(train,bell){
 const equipment=new T.Group();
 train.add(equipment);
 bell.position.set(3.43,1.545,.025);equipment.add(bell);
 const parts=batch(),brass=0xb48447,wood=0x5c3421,cream=0xe6c78a;
 for(const k of [-1,1]){
  parts.box(k*3.48,1.446,0,.196,.091,2.1,wood);
  parts.box(k*3.62,1.50,0,.074,.044,2.11,brass);
  parts.box(k*3.63,2.51,0,.16,.135,2.15,wood);
  for(const z of [-.61,.61]){
   parts.box(k*3.62,1.49,z,.046,1.07,.041,cream);
   parts.box(k*3.63,1.49,z,.025,1.03,.026,brass);
   parts.box(k*3.62,1.5,z,.067,.135,.067,wood)
  }
  for(const z of [-.71,0,.71])parts.box(k*3.62,.67,z,.035,.68,.045,0x672120);
  parts.box(k*3.625,.627,0,.036,.034,2.061,brass)
 }
 const control=new T.Group();equipment.add(control);control.position.set(3.43,1.72,-.276);
 const interior=instruments(equipment,control);
 parts.done(equipment,material(),false);
 const coachwork=exterior(train);
 return s=>{
  coachwork(s);
  equipment.visible=s.mode==='tram';
  if(!equipment.visible)return;
  control.rotation.y=-s.vehicle.controller*Math.PI/2;
  interior(s);
 }
}

// One sheet for the destination blinds, fluted glass, axle caps and coach lining.
// All three destinations stay resident. Only the two top quads scroll on reversal.
function livery(){
 const c=document.createElement('canvas');
 c.width=c.height=matchMedia('(max-width:760px), (pointer:coarse)').matches?512:1024;
 const g=c.getContext('2d'),tau=2*Math.PI;
 g.scale(c.width/1024,c.width/1024);
 function gradient(grad,...colors){
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad
 }
 function disk(x,y,r,color){
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()
 }
 const gold=gradient(g.createLinearGradient(0,0,0,160),'#ac6941','#ffeac1','#f5cd7f','#8a512f');
 g.textAlign='center';
 for(const [row,title] of ['DOM','BÖRSE','SCHLOSS'].entries()){
  g.save();g.translate(0,row*160);
  g.fillStyle=gold;g.fillRect(0,0,1024,160);
  g.fillStyle=gradient(g.createLinearGradient(0,7,0,153),'#101d20','#244040','#142728','#0f191a');
  g.fillRect(7,7,1010,146);
  g.strokeStyle='#c89c5b';g.lineWidth=2;g.strokeRect(16,16,992,128);
  g.font='400 120px Koenigsberg, Georgia, serif';
  const m=g.measureText(title);
  const y=80+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
  g.fillStyle='#ffedbe';g.fillText(title,512,y,670);
  for(const k of [-1,1]){
   g.save();if(k<0){g.translate(1024,0);g.scale(-1,1)}
   g.fillStyle=gold;
   g.fillRect(104,78,Math.max(28,372-m.width/2),4);
   g.beginPath();g.moveTo(50,80);g.lineTo(73,65);g.lineTo(96,80);g.lineTo(73,95);g.fill();
   for(const h of [32,128]){
    disk(32,h,6,'#261e16');disk(32,h-1,5,gold)
   }
   g.restore()
  }
  g.restore()
 }
 for(let n=0;n<2;n++){
  g.save();g.translate(n*512,480);
  g.fillStyle=gradient(g.createLinearGradient(0,0,0,360),'#450f19','#891f31','#781327','#530e1d');
  g.fillRect(0,0,512,360);
  g.strokeStyle='#e3ae63';g.lineWidth=3;
  for(let k of [-1,1])for(let s of [-1,1]){
   g.save();g.translate(k===1?0:512,s===1?0:360);g.scale(k,s);
   g.beginPath();g.moveTo(256,22);g.lineTo(66,22);g.arc(22,22,44,0,Math.PI/2);
   g.lineTo(22,180);g.stroke();
   disk(28,28,8,'#e7b463');
   g.restore()
  }
  if(n){
   g.font='400 296px Koenigsberg, Georgia, serif';
   g.fillStyle='#451222';g.fillText('27',258,290,310);
   g.fillStyle=gradient(g.createLinearGradient(0,68,0,296),'#ffecc2','#ffd58a','#eab966');
   g.fillText('27',256,283,310)
  }else{
   // Symmetrical lining in the recessed panels.
   g.lineWidth=3;g.strokeStyle='#b4613b';g.beginPath();g.moveTo(256,34);
   g.bezierCurveTo(275,114,356,152,478,180);g.bezierCurveTo(356,208,275,246,256,326);
   g.bezierCurveTo(237,246,156,208,34,180);g.bezierCurveTo(156,152,237,114,256,34);g.stroke();
   disk(256,180,13,'#edc473')
  }
  g.restore()
 }
 for(let i=0;i<3;i++){
  const x=100+200*i;
  g.save();g.translate(x,932);
  const palette=[['#fffffc','#fffae5','#ffd58a','#d97b31','#904922'],
   ['#ffbd91','#ff7352','#dd251a','#952224','#61111a'],
   ['#292b2e','#494442','#997d60','#383838','#151619']][i];
  disk(0,0,90,gradient(g.createRadialGradient(-7,-8,3,0,0,90),...palette));
  if(i===2){
   disk(0,0,34,'#16191b');disk(0,-4,25,'#786552');
   for(let j=0;j<6;j++){g.rotate(tau/6);disk(0,55,8,'#2f261c');disk(0,56,5,'#c7bd98')}
  }else{
   g.strokeStyle='#fff9d162';g.lineWidth=2;
   for(let r=23;r<90;r+=12){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
   for(let j=0;j<40;j++){g.rotate(tau/40);g.fillStyle='#fff3cc65';g.fillRect(-1,32,2,52)}
   disk(-27,-39,10,'#fffadaaf')
  }
  g.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}

function exterior(train){
 const shell=new T.Group();shell.name='Wagen 27 · Beschläge';train.add(shell);
 let roof;
 train.traverse(o=>{if(o.material?.name==='Roof')roof=o.material});
 const body=batch(),paint=batch(),snow=batch(),brass=0xd6a259,steel=0x383536;
 const uv=(x,y)=>[x/1024,1-y/1024];
 const signs=[-1,1];
 // Front and side UVs are viewed from outside, on both ends of the car.
 function quad(point,w,h,x,y,a,b){
  paint.face([point(-w,-h),point(w,-h),point(w,h),point(-w,h)],0xffffff,
   [uv(x,y+b),uv(x+a,y+b),uv(x+a,y),uv(x,y)])
 }
 function lens(point,r,tile,N=16){
  const px=100+tile*200;
  const p=Array.from({length:N},(_,i)=>[Math.cos(2*Math.PI*i/N),Math.sin(2*Math.PI*i/N)]);
  paint.face(p.map(([u,v])=>point(r*u,r*v)),0xffffff,p.map(([u,v])=>uv(px+u*87,932-v*87)))
 }
 function drift(point,n){
  const edge=(i,top)=>point(i/n-.5,top ? .017+.011*Math.sin(1.7*i)+.008*Math.cos(.92*i) : -.008,0);
  const back=i=>point(i/n-.5,.005,.038);
  for(let j=0;j<n;j++){
   const a=edge(j,1),b=edge(j+1,1);
   snow.face([edge(j,0),edge(j+1,0),b,a],0xe2eafa,null,[.67,.67,1,1]);
   snow.face([a,b,back(j+1),back(j)],0xf2f5ff)
  }
 }
 for(const k of signs)quad((u,v)=>[k*3.85,2.606+v,-k*u],.93,.146,2,2,1020,156);
 for(const k of signs){
  body.box(3.769*k,2.443,0,.156,.321,1.906,steel);
  body.box(3.753*k,2.766,0,.209,.017,1.938,brass);
  drift((u,v,w)=>[k*(3.86-w),2.784+v,-k*u*1.93],12);
  drift((u,v,w)=>[u*5.58,1.532+v,k*(1.132-w)],22);
  drift((u,v,w)=>[u*7.58,2.746+v,k*(1.164-w)],26);
  // Stepped spun-brass bezel with a dark return around the glass.
  const profile=[[3.754,.2],[3.813,.215],[3.842,.192],[3.842,.17],[3.831,.154]];
  for(let i=0;i<24;i++){
   const edge=(a,j)=>{
    const [x,r]=profile[j];return [k*x,1.017+r*Math.sin(a*Math.PI/12),-k*r*Math.cos(a*Math.PI/12)]
   };
   for(let j=0;j<4;j++)body.face([edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1)],
    [0x6a4830,brass,0xffcb76,0x56372a][j])
  }
  lens((u,v)=>[k*3.833,1.017+v,-k*u],.157,0,24);
  lens((u,v)=>[k*4.123,.411+v,-k*u],.105,2);
  for(const a of signs){
   lens((u,v)=>[k*3.733,1.26+v,a*.794-k*u],.061,1);
   lens((u,v)=>[k*3.86,.507+v,a*.884-k*u],.04,2,10);
   lens((u,v)=>[a*1.63+k*u,.332+v,k*1.093],.068,2);
   // Mounts reach the open platform posts. No widening of the original step.
   for(const end of [2.83,3.54]){
    body.box(a*end,.696,k*1.114,.033,1.017,.033,brass);
    body.box(a*end-.007,.733,k*1.131,.006,.914,.003,0xffdb8c);
    for(const y of [.68,1.67]){
     body.box(a*end,y,k*1.03,.049,.043,.213,steel);
     body.box(a*end,y-.012,k*1.114,.053,.064,.053,brass)
    }
   }
  }
  for(let j=-3;j<=3;j++)quad((u,v)=>[j*5.434/7+k*u,1.046+v,k*1.096],.278,.198,j?2:514,482,508,356)
 }
 body.done(shell,material({emissive:0x1d1309}),false);
 const trim=paint.done(shell,new T.MeshBasicMaterial({map:livery()}),false);
 const powder=snow.done(shell,material({emissive:0x464959}),false);
 const uvAttr=trim.geometry.attributes.uv,initial=uvAttr.array.slice(0,16);
 let shown=0;
 return s=>{
  shell.visible=s.mode==='tram'&&!s.vehicle.cab;
  if(!shell.visible)return;
  // The shared Roof material already tracks winterSurfaces' snow toggle.
  powder.visible=roof?.color.r>.28;
  if(shown===s.vehicle.board)return;
  shown=s.vehicle.board;
  for(let i=0;i<8;i++)uvAttr.setY(i,initial[i*2+1]-shown*160/1024);
  uvAttr.needsUpdate=true
 }
}
