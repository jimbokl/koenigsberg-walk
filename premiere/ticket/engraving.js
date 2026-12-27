// Original two-ink illustration, not a reconstruction of a specific viewpoint.
// The façade, lantern tower, pantograph and destination boards follow the walk.
export const ink='#19393a',red='#a32e20',cream='#faebc9';
const gold='#d89d55',deep='#6f271e',pine='#42605a',light='#fbf1d4';

export function engraving(g,line){
 const path=(p,c,w=0)=>{
  const shape=typeof p==='string'?new Path2D(p):p;
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(shape)}
  else{g.fillStyle=c;g.fill(shape)}
 };
 const bar=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const pen=(x,y,a,b,w=1,c=ink)=>path('M'+x+' '+y+'L'+a+' '+b,c,w);
 const dot=(x,y,r,c=ink)=>{
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
 };
 let seed=1927;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.save();g.lineJoin='round';
 const sky=new Path2D('M0 308 V45 Q2 0 52 0 H658 Q708 0 710 45 V308Z');
 g.clip(sky);
 bar(0,0,710,310,'#efd5a1');
 // Copperplate sky. Leave a low, unprinted disc above the roofs.
 for(let y=1;y<176;y+=3){
  for(let x=-45;x<710;){
   const w=30+rnd()*175;
   pen(x,y,x+w,y,.55+1.6*(1-y/176),'#678079');x+=w+2+rnd()*5
  }
 }
 for(let i=0;i<80;i++){
  const x=rnd()*710,y=30+rnd()*95;
  pen(x,y,x+rnd()*70,y,1+rnd()*4,cream)
 }
 dot(239,93,61,cream);dot(239,93,55,'#eaa75f');
 for(let i=0;i<58;i++){
  const t=i*Math.PI/29;
  pen(239+65*Math.cos(t),93+65*Math.sin(t),239+95*Math.cos(t),93+95*Math.sin(t),1.25,cream)
 }
 for(let i=0;i<3;i++)pen(184,103+7*i,298,103+7*i,1.8+i*1.1,cream);

 function house(x,y,w,h,c){
  const x1=x+w/2;
  bar(x,y,w,h,c);
  path('M'+x+' '+y+'l'+w/2+' -'+w*.7+' '+w/2+' '+w*.7,c);
  pen(x-1,y,x1,y-w*.7,2.4,cream);pen(x1,y-w*.7,x+w,y,1.8,cream);
  bar(x+2,y-9,w*.12,9,c);
  for(let a=4;a<w-2;a+=7)for(let b=y+4;b<y+h-3;b+=10){
   bar(x+a,b,2.5,5,rnd()<.42?gold:'#eee1bb')
  }
 }
 for(let x=0;x<715;){
  const w=14+rnd()*28,h=28+rnd()*41;house(x,194-h,w,h,'#677c6c');x+=w-1
 }
 // The west front of the Dom and its long steep roof.
 path('M93 192V109L105 89 128 105 145 77 165 103 180 89 195 102 303 102 334 136V192Z',ink);
 path('M176 89L309 89 341 131 203 131Z',cream);
 path('M181 92H307L336 129H210Z',pine);
 path('M192 97H310L333 126H210Z',ink);
 for(let i=0;i<35;i++)pen(196+3.3*i,95,217+3.3*i,125,1.2,pine);
 for(let i=0;i<4;i++){
  const x=227+i*23;
  path('M'+x+' 115l5 -8 6 8z',cream);bar(x+3,114,6,5)
 }
 bar(191,133,145,54,pine);bar(204,133,128,2,cream);
 for(let x=205;x<335;x+=13){
  bar(x,136,2,51);bar(x+1,136,1.3,36,cream);
  path('M'+(x+4)+' 171v-24l3 -8 3 8v24z',ink);
  pen(x+7,146,x+7,166,1.7,gold)
 }
 path('M283 94l3 -6v-8l3 -19 3 19v8l4 6Z',ink);
 bar(285,85,8,1,cream);bar(288,57,1,10);
 path('M116 112L137 84 159 112V183H116Z',ink);
 path('M161 175V105L181 77 201 104V175Z',ink);
 pen(160,105,181,77,2.9,cream);pen(181,77,202,105,2.9,cream);
 pen(139,91,139,74,2.4);bar(134,78,10,1.8);
 for(let x=169;x<=195;x+=5){
  const top=89+Math.abs(181-x)*1.15;
  pen(x,top,x,119,1.8,cream)
 }
 path('M96 109V74H128V109L135 113V182H91V113Z',ink);
 path('M91 74Q106 55 112 19Q118 55 133 74Z',ink);
 path('M97 71Q108 54 112 33L109 70Z',pine);
 pen(112,34,112,11,1.8);path('M112 12l14 3 -14 3z',red);
 dot(112,21,2.5,gold);
 for(let x=99;x<128;x+=5)bar(x,77,2,31,cream);
 dot(112,89,12);dot(112,89,9,cream);dot(112,89,7,ink);
 pen(112,89,112,83,1.5,cream);pen(112,89,117,91,1.7,cream);
 for(let y of [111,135,156]){
  bar(94,y,104,1.6,cream);
  for(let x=96;x<198;x+=6){
   pen(x,y+6,x,y+18,1.5,cream);
   pen(x-1,y+7,x,y+4,1.2,cream)
  }
 }
 for(let x=4;x<107;x+=26)house(x,151+rnd()*15,28,40,ink);
 for(let x=244;x<456;x+=29)house(x,155+rnd()*13,30,40,ink);
 // Quay, reflections in the Pregel and the rails in the snow.
 bar(0,188,710,119,cream);bar(0,189,710,5);
 for(let i=0;i<220;i++){
  const x=rnd()*340,y=195+rnd()*29;
  bar(x,y,2+rnd()*32,rnd()*1.7,pine)
 }
 path('M-3 222L698 175 720 219V310H0Z',light);
 for(let i=0;i<180;i++){
  const x=710*rnd(),y=232+rnd()*80;
  pen(x,y,x+15+rnd()*53,y-1.6-rnd()*7,.6+rnd(),rnd()<.7?'#bbad8a':pine)
 }
 for(let i=0;i<18;i++){
  const x=i*22,y=225-x*.063;
  bar(x,y-20,2,21);pen(x,y-20,x+22,y-1.4,1.4);pen(x,y,x+22,y-21.4,1.2);
  if(i%3===0){bar(x-1,y-22,5,24);dot(x+1,y-24,3)}
 }
 for(let y of [205,223,227])pen(0,y,370,y-23,2.6);
 path('M32 319Q184 263 702 186Q209 269 56 319Z',ink);
 path('M223 319Q372 253 702 186Q396 252 245 319Z',ink);
 path('M57 319Q187 267 650 194',pine,1.8);
 path('M263 319Q384 260 702 186',pine,2);
 // A lit street lantern and ironwork.
 function lantern(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);
  bar(-2,-133,4,130);bar(-4,-31,8,30);bar(-7,-8,14,9);
  for(let a of [-33,-28,-121,-112])bar(-5,a,10,3);
  path('M0 -104Q-22 -110 -16 -128H16Q22 -110 0 -104',ink,2.2);
  path('M-9 -125L-15 -158 -19 -158 -3 -172 0 -182 3 -172 19 -158 15 -158 9 -125Z',ink);
  path('M-6 -130L-11 -155H11L6 -130Z',gold);
  path('M-3 -132L-5 -154H5L3 -132Z',light);
  pen(-12,-161,0,-171,2,cream);g.restore()
 }
 lantern(44,245,1.03);lantern(284,211,.46);
 function fir(x,y,h){
  bar(x-2,y-h,4,h);
  for(let i=1;i<17;i++){
   let yy=y-h+i*h/17,w=h*(.04+i*.014);
   for(const side of [-1,1]){
    let v=side*(w+rnd()*8);
    path('M'+x+' '+(yy-18)+'l'+v+' 26 -'+v*.42+' -3 1 4L'+x+' '+(yy+4),ink);
    pen(x,yy-14,x+v*.93,yy+7,2.5,cream)
   }
  }
 }
 fir(643,202,136);fir(700,223,225);
 // Suspended wire and bow collector.
 path('M-5 25Q260 46 521 23L716 4M215 -6L541 23 720 60',ink,2.6);
 path('M677 6V136M643 16H708M675 56Q669 18 645 17',ink,3.8);
 path('M424 89L501 25 556 27 502 92M501 25L505 88M484 22H564',ink,4.2);
 pen(437,81,542,28,2.5);pen(480,22,560,22,2.7,cream);
 // Running gear, iron buffers, long shadow.
 path('M135 278L379 237 646 197 711 211 513 245Z',pine);
 path('M332 194L624 167 622 208 448 253 329 239Z',ink);
 for(const [x,y,a,b] of [[489,227,12,22],[585,206,8,16]]){
  g.beginPath();g.ellipse(x,y,a,b,.08,0,Math.PI*2);g.fillStyle=ink;g.fill();
  g.lineWidth=2;g.strokeStyle=cream;g.stroke();dot(x,y,4,gold)
 }
 path('M327 222L315 251 454 265 467 242',ink,5);
 for(let i=0;i<16;i++)pen(331+i*8.6,228+i*.66,319+i*8.6,250+i*.9,2.9);
 dot(387,244,10);dot(385,243,6,pine);
 // Red enamel side with mouldings and divided lights.
 path('M447 80L639 113V200L449 236Z',ink);
 path('M452 93L634 116V151L451 156Z',cream);
 path('M450 163L635 154V196L450 227Z',deep);
 path('M456 166L631 157V191L456 217Z',red);
 const xs=[457,493,524,550,573,592,608,622,635];
 for(let i=1;i<xs.length;i++){
  const x=xs[i-1]+2,w=xs[i]-x-2,t=(x-450)/185,y=98+t*20,h=52-22*t;
  bar(x,y,w,h,ink);bar(x+3,y+3,w-6,h-6,gold);
  bar(x+3,y+4,w-6,h*.5,light);bar(x+1,y+h*.32,w-2,2);
  bar(x-1,y-6,1,h+14,deep);
  if(i%3!==0){
   dot(x+w*.52,y+h*.69,h*.103);
   path('M'+(x+w*.21)+' '+(y+h)+'q0 -'+(h*.32)+' '+w*.35+' -'+(h*.25)+'q'+w*.25+' 0 '+w*.25+' '+(h*.25),ink)
  }
  pen(x,169-10*t,x,213-23*t,1.5,gold)
 }
 for(let j=0;j<3;j++)pen(453,158+j*3,635,152+j*2,1.5,j===1?ink:gold);
 pen(454,220,632,193,2,gold);pen(456,232,640,199,3,cream);
 path('M497 168L550 164V201L497 208Z',red);
 g.save();g.translate(522,199);g.rotate(-.083);g.fillStyle=cream;g.font='34px Koenigsberg,serif';g.textAlign='center';g.fillText('27',0,0);g.restore();
 // Roof with layers of snow and the illuminated front platform.
 path('M305 84Q309 60 382 61L478 62 611 92 618 102 649 110V120L449 94 310 99Z',ink);
 path('M310 85Q316 63 385 65L473 65 610 94 454 74Q339 67 310 85',light);
 path('M463 84L648 110 637 111 456 90Z',cream);
 path('M315 93L453 90 455 237 316 225Z',ink);
 path('M321 100H447V155L321 151Z',cream);
 bar(329,100,110,48);
 for(let j=0;j<3;j++){
  bar(333+j*36,101,31,43,j===2?gold:'#f1bc72');
  bar(333+j*36,101,31,19,light);bar(333+j*36,111,31,2,ink)
 }
 dot(404,124,8);bar(394,116,22,4);bar(396,113,15,4);
 path('M388 146L391 136Q402 124 416 136L421 146Z',ink);
 path('M322 156L447 160 447 226 322 216Z',red);
 for(let x of [327,340,428,441])pen(x,161,x,215+(x-327)*.074,1.9,gold);
 pen(323,161,447,165,1.5,cream);pen(322,215,448,224,2,gold);
 pen(316,225,454,236,4.4);pen(317,229,454,241,2,cream);
 for(let x of [335,433]){dot(x,171,5,deep);dot(x,171,3.6,gold)}
 for(let i=0;i<26;i++){
  const t=Math.PI*i/13,x=384+Math.cos(t)*26,y=189+Math.sin(t)*26;
  dot(x,y,5.5,i%2?pine:ink);
  if(i%3===0)dot(x,y,2.6,gold)
 }
 dot(384,189,20);dot(384,189,16,gold);dot(384,189,12,light);
 path('M369 153L384 159 400 153 398 168 384 163 369 169Z',red);
 bar(337,79,92,25,ink);
 for(const y of [80,102])bar(337,y,92,1.5,gold);
 g.fillStyle=cream;g.font='21px Koenigsberg,serif';g.textAlign='center';
 g.fillText(line?'BÖRSE':'DOM',383,99,88);
 // Broken flecks of white over both plates.
 for(let j=0;j<330;j++){
  const x=rnd()*710,y=rnd()*261;
  if(x>320&&x<637&&y>65&&rnd()>.22)continue;
  dot(x,y,.5+rnd()*1.8,light)
 }
 path(sky,ink,6);g.restore()
}
