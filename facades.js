import {CanvasTexture,SRGBColorSpace} from 'three';

// Bays, render, dressed stone, joinery, shop paint, trade. Coordinates are in a
// 512-square elevation, from the eaves down. No dependence on the town seed.
export const houses=[
 [3,'#e1ba86','#fff0d3','#faf0d7','#3a544a',''],
 [4,'#a4b9af','#ece1c7','#f4e4cc','#2b463d','Buchhandlung'],
 [5,'#b66546','#f1cd96','#eedabc','#583028','Café Central'],
 [4,'#efd8b5','#fff5dc','#635045','#773e43','Conditorei'],
 [4,'#b9bec5','#efe8d8','#faf5e8','#384f59',''],
 [3,'#e4ceaa','#c99e74','#f9eacc','#563527','Weinstube'],
 [4,'#965342','#d8b88b','#e6dac5','#293844','Uhrmacher'],
 [5,'#efca84','#fff2ce','#4a544b','#1f514e','Apotheke'],
 [5,'#cee0c8','#f8f2d6','#f5ede1','#365748',''],
 [4,'#ce9b68','#ffebc5','#604835','#395548','Blumenhaus'],
 [3,'#cb9182','#ffead6','#ece2cf','#603049','Mode-Salon'],
 [4,'#e8e1ca','#c2ad92','#493e3a','#334653','Hutmacher'],
 [4,'#d39463','#fde6bd','#ece5cd','#4a4031',''],
 [5,'#99523b','#e7c499','#f4e8cf','#653228','Bäckerei'],
 [4,'#cfb596','#ead6b2','#f9eed1','#48352b','Bierstube'],
 [3,'#90aeb8','#f7eed5','#f8efdf','#293f5a','Porzellan']
];
export const windowWidth={3:64,4:56,5:46};
export const bays={3:[96,256,416],4:[77,196,315,434],5:[60,158,256,354,452]};
const ink='#38291f',shade='#33201668',glint='#fff9da99',gold='#e3ba73';
function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function canvas(size){
 const c=document.createElement('canvas');c.width=c.height=size;return c.getContext('2d')
}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function oval(g,x,y,w,h,c){
 g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()
}
function path(g,c,p,width=0){
 g.beginPath();g.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
 if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function wash(g,y,h,...colors){
 const a=g.createLinearGradient(0,y,0,y+h);
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
}
function arch(x,y,w,h,r){
 const a=new Path2D();a.moveTo(x,y+h);a.lineTo(x,y+r);
 if(r)a.ellipse(x+w/2,y+r,w/2,r,0,Math.PI,2*Math.PI);
 else a.lineTo(x+w,y);
 a.lineTo(x+w,y+h);a.closePath();return a
}
function paint(g,a,c){g.fillStyle=c;g.fill(a)}
function rule(g,x,y,w,h,c){
 rect(g,x+1,y+3,w,h,shade);rect(g,x,y,w,h,c);
 rect(g,x,y,w,1,glint);rect(g,x,y+h-1,w,1,shade)
}
function gem(g,x,y,r,c){
 path(g,shade,[x-r,y+2,x,y-r+2,x+r,y+2,x,y+r+2]);
 path(g,c,[x-r,y,x,y-r,x+r,y,x,y+r]);
 path(g,glint,[x-r,y,x,y-r,x+r,y,x,y-1])
}
function swag(g,x,y,w,c){
 // A string of cast leaves suspended between two rosettes.
 for(let j=-7;j<=7;j++){
  const u=x+w*j/14,v=y+9-9*j*j/49;
  oval(g,u,v+2,3,3,shade);oval(g,u,v,3,2.4,c)
 }
 for(let t of [x-w/2,x+w/2])gem(g,t,y,4,c);
 gem(g,x,y+11,4,c)
}
// A single reusable grain tile. Layer low and high frequencies without
// touching pixels of either full-size texture on the CPU.
function grain(g){
 const a=canvas(256),r=random(67353),im=a.createImageData(256,256);
 for(let i=0;i<im.data.length;i+=4){
  const v=r()>.5?250:48;
  im.data[i]=v;im.data[i+1]=v-9;im.data[i+2]=v-23;im.data[i+3]=r()*29
 }
 a.putImageData(im,0,0);
 return g.createPattern(a.canvas,'repeat')
}
function pillar(g,x,y,h,c){
 rect(g,x-8,y+3,22,h,shade);rect(g,x-9,y,18,h,c);
 rect(g,x-8,y,3,h,glint);rect(g,x+5,y,4,h,'#442d234f');
 for(let i=-4;i<=2;i+=3)rect(g,x+i,y+12,1,h-25,'#4d322839');
 rule(g,x-13,y,26,6,c);rule(g,x-11,y+6,22,4,c);
 rule(g,x-11,y+h-12,22,5,c);rule(g,x-13,y+h-7,26,7,c)
}
function wall(g,id,r,stone,trim,xs){
 rect(g,0,0,512,512,stone);
 const brick=[2,6,9,13].includes(id),oak=id===5||id===14;
 if(brick){
  const h=id===6?8:6,w=id===13?17:14;
  for(let y=0;y<355;y+=h){
   rect(g,0,y,512,1,'#ffdeae7d');
   if(id===2&&y%36===0)rect(g,0,y,512,h,'#ffdb8d8c');
   for(let x=(y/h%2)*-w/2;x<512;x+=w){
    rect(g,x,y+1,w-1,h-1,r()<.25?'#ffcb821e':r()<.86?'#36141222':'#32182966');
    rect(g,x,y+1,1,h-1,'#fce5b857')
   }
  }
 }else{
  // Limewash blooms, old patches and mineral deposits.
  for(let i=0;i<430;i++){
   const x=r()*512,y=r()*512,s=2+r()*22,c=r()<.45?'#fffbdd10':'#50331909';
   oval(g,x,y,s,s*.66,c);oval(g,x+s*.6,y-5,s*.8,s*.8,c)
  }
 }
 for(let y of [0,118,236,354]){
  rect(g,0,y,512,24,wash(g,y,24,'#38211654','#38211600'));
  if(id===4||id===11||id===12||y===354){
   for(let j=0;j<7;j++){
    const t=y+18*j;
    rect(g,0,t,512,2,shade);rect(g,0,t+2,512,1,glint);
    for(let x=j%2*37;x<512;x+=74)rect(g,x,t,1,18,shade)
   }
  }
  if(oak){
   const beam=(...p)=>{path(g,'#301d19a8',p,13);path(g,'#563527',p,10);path(g,'#754833',p,6)};
   beam(0,y+7,512,y+7);
   for(let i=0;i<=xs.length;i++){
    const x=i===0?10:i===xs.length?502:(xs[i]+xs[i-1])/2;
    beam(x,y,x,y+118);
    for(const s of [-1,1])if((i||s>0)&&(i<xs.length||s<0)){
     beam(x,y+104,x+s*(id===5?34:24),y+17);
     if(id===5)beam(x,y+15,x+s*33,y+103)
    }
   }
  }else{
   if(id!==6&&id!==10)rule(g,0,y+3,512,id===9?9:5,trim);
   for(let x of [18,494]){
    if([1,3,7,10,15].includes(id))pillar(g,x,y+7,112,trim);
    else if(id!==2&&id!==13)for(let j=0;j<6;j++){
     const w=j%2?20:28;
     rule(g,x<256?1:511-w,y+8+j*19,w,17,trim)
    }
   }
   if(id===3||id===15||id===2)
    for(let x=6;x<510;x+=12)rule(g,x,y+8,6,5,trim);
  }
  if(y===354)break;
  if(id===10||id===15||id===6||id===8){
   for(let i=1;i<xs.length;i++){
    const x=(xs[i]+xs[i-1])/2;
    if(id===10||id===6)pillar(g,x,y+5,118,trim);
    else{
     rect(g,x-6,y+12,12,99,'#4d321524');rect(g,x-5,y+13,11,98,glint);
     rect(g,x-3,y+13,7,98,stone)
    }
    gem(g,x,y+48,12,trim);gem(g,x,y+48,7,id===6?'#356264':stone);
    oval(g,x,y+48,3,3,trim)
   }
  }
 }
 for(let i=0;i<310;i++){
  const y=8+118*(r()*4|0),h=10+80*r();
  rect(g,r()*512,y,r()*5,h,wash(g,y,h,'#3f2a161a','#3f2a1600'))
 }
 rect(g,0,0,512,32,wash(g,0,32,'#281e1aad','#43250b00'))
}

function interior(g,w,n){
 const c='#462622',a=w/2,k=n%8;
 g.save();if(n%2)g.scale(-1,1);
 for(let s of [-1,1])path(g,'#6b322e83',[s*a,1,s*(a-11),2,s*(a-5),46,s*(a-10),71,s*a,71]);
 if(!k){
  for(let i=0;i<4;i++)path(g,c,[-5,13+i*10,-13-i*3,32+i*10,3+i*3,32+i*10]);
  for(let i=0;i<10;i++)oval(g,-6+Math.sin(i*2)*i,25+4*i,1.3,1.4,'#fff6b8')
 }else if(k===1){
  oval(g,11,64,7,10,c);oval(g,11,54,5,5,c);
  path(g,c,[6,55,6,47,10,51,16,47,16,56]);path(g,c,[8,66,2,65,-3,61,-4,57],2.5)
 }else if(k===2){
  for(let j=0;j<4;j++){
   rect(g,5,20+j*13,22,2,c);
   for(let i=0;i<4;i++)rect(g,6+i*5,10+j*13+(i+j)%4,4,10-(i+j)%4,c)
  }
 }else if(k===3||k===4){
  rect(g,-22,58,44,4,c);
  for(let x of k===3?[-13,13]:[-13]){
   oval(g,x,39,5,7,c);oval(g,x,55,8,12,c);oval(g,x+3,40,3,2,c)
  }
  rect(g,5,48,2,10,c);oval(g,6,45,2,4,'#fffac4')
 }else if(k===5){
  rect(g,-11,32,2,38,c);path(g,'#fff6b5',[-15,22,-5,22,0,36,-20,36]);rect(g,-20,35,20,2,c)
 }else if(k===6){
  rect(g,5,56,14,10,c);
  for(let i=-2;i<3;i++)path(g,c,[11,58,9+i*6,39+i*i,13+i*5,49])
 }else{
  rect(g,9,0,1.5,26,c);oval(g,10,28,8,6,c);oval(g,10,31,5,3,'#fff5b4')
 }
 g.restore()
}
function windowBay(g,m,id,x,y,w,row,j,r,trim,frame,lit){
 const a=w/2,shutters=[0,5,12].includes(id)&&(row<3||id===0),brick=[2,6,9,13].includes(id);
 const rise=[2,6,10,15].includes(id)?(row===2?21:13):[1,4,9,13].includes(id)&&row!==0?9:0;
 const stained=[2,5,7,10,14,15].includes(id);
 g.save();m.save();g.translate(x,y);m.translate(x,y);
 const opening=(d,dx=0,dy=0)=>arch(-a-d+dx,-d+dy,w+2*d,71+2*d,rise?rise+d:0);
 rect(g,-a-10,74,w+24,18,wash(g,74,18,'#21161385','#50260500'));
 paint(g,opening(9,3,4),'#40272071');paint(g,opening(8),trim);paint(g,opening(6),'#53361e42');
 paint(g,opening(4),trim);
 if(rise){
  for(let t=0;t<=10;t++){
   const u=Math.PI*t/10,b=Math.cos(u),v=Math.sin(u);
   path(g,shade,[(a+2)*b,rise-(rise+2)*v,(a+8)*b,rise-(rise+8)*v],1.3)
  }
  path(g,shade,[-8,-10,10,-10,6,4,-3,4]);path(g,trim,[-8,-13,8,-13,4,1,-4,1]);
  if(!brick)gem(g,0,-7,4,gold)
 }else{
  rule(g,-a-11,-12,w+22,5,trim);
  if([0,3,7,11].includes(id)&&row>0){
   path(g,shade,[-a-12,-9,2,-23,a+14,-9]);
   path(g,trim,[-a-13,-11,0,-24,a+13,-11]);
   path(g,'#57382665',[-a+1,-13,0,-20,a-1,-13]);gem(g,0,-16,4,trim)
  }
 }
 if(shutters)for(let s of [-1,1]){
  const l=s<0?-a-25:a+8,c=id===12?'#435866':id===5?'#893e31':'#425d4a';
  rect(g,l+3,3,18,72,shade);rect(g,l,0,17,71,c);
  for(let k=4;k<68;k+=5){rect(g,l+2,k,13,2,'#221b19aa');rect(g,l+2,k+2,13,1,'#fff2c359')}
  for(let k of [8,60])rect(g,l+3,k,11,3,ink)
 }
 if((id===10||id===15||id===3)&&row!==3){
  for(let s of [-1,1])swag(g,s*(a+(id===3?19:26)),4,id===3?19:32,trim)
 }
 paint(g,opening(1),'#35251f');paint(g,opening(-1),frame);
 const glass=opening(-4),on=r()<.44||(row===2&&!lit.length&&j===0);
 const trans=rise>15?24:21,bar=id===5||id===14?2:3;
 const dark=['#222e32','#2f3838','#322d2b','#434444'][r()*4|0];
 paint(g,glass,wash(g,2,66,'#243137',r()<.55?'#899a9c':'#65787b',dark,'#1f2729'));
 g.save();g.clip(glass);
 if(r()<.78){
  const c=r()<.6?'#f8eaca94':'#b293808f';
  for(let s of [-1,1])path(g,c,[a*s,0,(a-15)*s,0,(a-9)*s,48,(a-14)*s,71,a*s,71])
 }
 if(r()<.24)rect(g,-a,0,w,12+26*r(),'#d7c7aa9e');
 path(g,'#d4f1ff33',[-a,48,a,9,a,24,-a,61]);rect(g,-a,2,w,8,'#180d005e');
 rect(g,-a+6,0,2,67,'#fffce74a');g.restore();
 if(on){
  if(row<3)lit.push({x,y:y+36,w});
  m.save();m.clip(glass);
  rect(m,-a,0,w,71,wash(m,0,71,'#a45529',['#ffe1a3','#ffc264','#f0a04b','#ffd798'][r()*4|0],'#cf7536'));
  interior(m,w,id*31+row*5+j*3);m.restore()
 }
 for(let ctx of on?[g,m]:[g]){
  const c=ctx===g?frame:'#000';
  ctx.save();ctx.clip(glass);
  if(stained){
   rect(ctx,-a,0,w,trans,ctx===g?'#477577':'#ce8446');
   for(let t=-2;t<=2;t++){
    const u=t*12;
    path(ctx,t%2?'#9e4941':'#edb552',[u-6,13,u,4,u+6,13,u,22]);
    path(ctx,ink,[u-6,13,u,4,u+6,13,u,22,u-6,13],1.3)
   }
  }else if(rise){
   for(let s of [-1,1])path(ctx,c,[0,trans,s*(a-5),4],2)
  }
  rect(ctx,-2,0,4,71,c);rect(ctx,-a,trans-2,w,4,c);
  if(id!==1&&id!==10&&id!==11)rect(ctx,-a,45,w,bar,c);
  if(id===5||id===14)for(let t of [-a/2,a/2])rect(ctx,t,trans,1.5,50,c);
  ctx.restore()
 }
 rule(g,-a-11,71,w+22,5,trim);
 if([0,1,3,7,10,15].includes(id)){
  for(let s of [-1,1])rule(g,s*(a-1)-4,76,8,7,trim);
  rect(g,-a+6,78,w-12,9,shade);rect(g,-a+7,79,w-14,7,trim);
  gem(g,0,82,6,trim)
 }
 g.restore();m.restore()
}

// Objects sit on a common shelf baseline. Draw them in the emission pass too,
// so the stock and pendulums read against the light at night.
function stock(g,id,x,y,k,night,scale=1){
 const dark=night?'#401c10':'#39291f',ivory=night?'#efa650':'#fff0c7';
 const c=(night?['#692510','#9e441b','#552111','#813412']:['#ba5840','#e6b461','#517c73','#ae8256'])[k%4];
 g.save();g.translate(x,y);g.scale(scale,scale);
 switch(id){
  case 1:
   if(k%3===0){
    for(let i=0;i<4;i++){
     rect(g,-12+i,-4-i*4,22,4,i%2?dark:c);rect(g,-9+i,-3-i*4,19,2,ivory)
    }
    break
   }
   for(let j=0;j<5;j++){
    const h=10+(j*7+k*3)%10,u=j*5-12;
    rect(g,u,-h,5,h,[c,ivory,dark,gold,c][j]);rect(g,u,-h+3,4,1,gold);rect(g,u,-3,4,1,dark)
   }break;
  case 2:case 15:
   if(id===2&&k%2){
    oval(g,9,-11,6,7,gold);oval(g,9,-11,4,5,dark);
    path(g,gold,[-5,-20,5,-20,10,-3,6,0,-9,0,-10,-14,-16,-20,-9,-18,-6,-12]);
    oval(g,0,-20,6,2,ivory);rect(g,-1,-24,3,4,dark);rect(g,-6,-14,2,9,glint)
   }else if(k%2){
    oval(g,0,-12,10,11,ivory);rect(g,-6,-25,12,8,ivory);oval(g,0,-24,8,2,gold);
    rect(g,-7,-3,14,3,ivory);
    for(let i=-1;i<=1;i++)gem(g,i*6,-12,3,night?dark:'#375b85')
   }else{
    oval(g,9,-8,6,5,ivory);oval(g,10,-8,3,3,dark);
    oval(g,0,-8,9,7,ivory);rect(g,-9,-12,18,4,ivory);
    oval(g,0,-12,9,2,dark);oval(g,0,-2,13,2,gold)
   }break;
  case 3:
   rect(g,-2,-8,4,8,gold);rect(g,-11,-1,22,1,ivory);oval(g,0,-7,15,2,ivory);
   rect(g,-12,-17,24,10,c);rect(g,-12,-14,24,2,ivory);oval(g,0,-17,12,3,ivory);
   for(let i=-1;i<=1;i++)oval(g,i*7,-20,2,2,'#b63d2b');break;
  case 14:
   oval(g,8,-11,7,8,ivory);oval(g,8,-11,5,6,dark);
   rect(g,-9,-19,18,19,ivory);rect(g,-7,-17,14,14,'#bf762f');
   for(let j=-1;j<2;j++)oval(g,j*6,-19,5,4,ivory);
   rect(g,-6,-16,2,11,glint);break;
  case 5:
   for(let i=-1;i<=1;i++){
    const u=i*10,h=12+(k*7+i*3+9)%8;
    rect(g,u-2,-h-9,4,10,dark);rect(g,u-3,-h-10,6,3,c);
    oval(g,u,-h+4,4,5,dark);rect(g,u-4,-h+4,8,h-4,dark);
    rect(g,u-3,-h+6,6,6,ivory);rect(g,u-3,-h+2,1,5,glint)
   }break;
  case 6:
   if(k%3===0){
    path(g,dark,[-15,-32,0,-44,15,-32,11,-32,11,0,-11,0,-11,-32]);
    path(g,gold,[-16,-32,0,-45,16,-32],2)
   }
   rect(g,-9,-23,18,23,dark);oval(g,0,-22,11,11,dark);oval(g,0,-22,9,9,gold);oval(g,0,-22,7,7,ivory);
   path(g,dark,[-4,-27,0,-22,k%2?3:5,k%3?-24:-20],1.6);
   rect(g,-1,-13,2,9,gold);oval(g,0,-6,3,3,gold);rect(g,-12,-2,24,3,c);break;
  case 7:
   for(let u of [-7,7]){
    rect(g,u-6,-15,12,15,c);oval(g,u,-15,6,3,c);rect(g,u-5,-20,10,4,ivory);
    rect(g,u-5,-12,10,9,ivory);rect(g,u-3,-9,6,1,dark)
   }break;
  case 9:
   for(let j=0;j<8;j++){
    const u=Math.sin(j*4+k)*10,t=-12-j*2;
    path(g,night?dark:'#73804c',[0,-3,u,t],2);
    oval(g,u,t,4,4,[ivory,c,'#cd5744',gold][j%4])
   }
   path(g,'#ae6944',[-8,-11,8,-11,5,0,-5,0]);break;
  case 10:
   rect(g,-1,-39,2,39,dark);oval(g,0,-42,5,6,ivory);
   path(g,c,[-5,-38,-11,-35,-5,-24,-14,-4,14,-4,5,-24,11,-35,5,-38]);
   path(g,ivory,[-6,-38,0,-30,6,-38]);rect(g,-6,-24,12,2,gold);break;
  case 11:
   rect(g,-2,-11,4,11,gold);oval(g,0,-11,15,3,dark);oval(g,0,-19,10,7,c);
   rect(g,-10,-20,20,9,c);rect(g,-10,-16,20,4,ivory);oval(g,8,-16,3,4,gold);break;
  case 13:
   for(let i=0;i<3;i++){
    const u=i===2?0:i*15-7,v=i===2?-14:-5;
    oval(g,u,v,9,6,night?c:'#d48d42');
    for(let j=-1;j<2;j++)path(g,ivory,[u+j*4,v-4,u+j*4-2,v],1.5)
   }
 }
 g.restore()
}
function showcase(g,m,id,x,shop,trim){
 const w=176,rounded=[2,3,7,9,10,15].includes(id),tall=id===10||id===6;
 for(let ctx of [g,m]){
  const night=ctx===m,bar=night?'#000':shop;
  ctx.save();ctx.translate(x,407);
  if(!night){
   paint(g,arch(-5,-5,w+10,91,rounded?18:0),gold);
   paint(g,arch(-3,-3,w+6,87,rounded?16:0),ink)
  }
  ctx.clip(arch(0,0,w,81,rounded?14:0));
  rect(ctx,0,0,w,81,night?wash(ctx,0,81,'#7f361b','#ffca78','#e3873b'):wash(ctx,0,81,'#222622','#677677','#39332a','#241c19'));
  if([2,3,10,11,14].includes(id)){
   const curtain=night?'#863519':'#773b34';
   for(let a=0;a<3;a++)oval(ctx,29+a*59,14,30,10,curtain);
   for(let s of [-1,1]){
    const b=s<0?0:w;
    path(ctx,curtain,[b,18,b-s*21,18,b-s*7,54,b-s*15,81,b,81]);
    rect(ctx,b-(s>0?10:0),53,10,3,gold)
   }
  }
  for(let i=0;i<3;i++){
   const u=29+i*59,k=i+(x>200?3:0)+id*2;
   rect(ctx,u-1,10,2,17,bar);path(ctx,night?'#fffac9':gold,[u-4,24,u+4,24,u+9,29,u-9,29]);
   oval(ctx,u,30,4,2,'#ffecaa');
   const feature=(k+(x>200?1:0))%3===0;
   if(!tall&&!feature){
    stock(ctx,id,u-4+(k%2)*9,53,k+1,night,.82);
    rect(ctx,u-25,53,50,3,night?'#69361e':'#ac825b')
   }
   if(feature||(id===10&&k%2)){
    stock(ctx,id,u,78,k,night,id===10?1:id===6?(k%3?1.34:1.08):1.55)
   }else{
    stock(ctx,id,u-12,78,k,night,.79);stock(ctx,id,u+13,78,k+3,night,.63+k%4*.08)
   }
  }
  if(!night){
   for(let u of [-62,26,114])path(g,'#d7f3ff2d',[u,81,u+74,0,u+100,0,u+26,81]);
   rect(g,0,0,w,16,'#c7e9ef48')
  }
  for(let i=1;i<6;i++)rect(ctx,i*w/6-1,0,2,16,bar);
  for(let u of [57,116])rect(ctx,u,0,4,81,bar);
  rect(ctx,0,15,w,4,bar);rect(ctx,0,78,w,3,bar);
  for(let i=0;i<6;i++)gem(ctx,15+29*i,9,5,night?'#ffcd68':i%2?gold:'#a94e37');
  ctx.restore()
 }
 rule(g,x-6,489,w+12,5,trim);
 for(let i=0;i<3;i++){
  const u=x+i*59;
  rect(g,u,497,57,9,shade);rect(g,u+2,498,54,7,shop);rect(g,u+4,504,50,1,'#ffda9088')
 }
}
function door(g,m,y,w,shop,trim,home){
 const l=256-w/2,h=507-y;
 rect(g,l-4,y-4,w+8,h+4,'#291c18');rect(g,l,y,w,h,shop);
 for(let s of [-1,1]){
  const x=256+s*w/4,d=w/2-9;
  for(let ctx of [g,m]){
   const night=ctx===m;
   rect(ctx,x-d/2,y+5,d,home?23:56,night?wash(ctx,y,60,'#a85e30','#ffcf85','#8e451d'):wash(ctx,y,60,'#263232','#7b8b8b','#242420'));
   rect(ctx,x-d/2,y+20,d,3,night?'#000':shop);
   if(home)path(ctx,night?'#000':shop,[x-d/2,y+21,x,y+5,x+d/2,y+21],2)
  }
  for(let j of home?[0,1]:[1]){
   const top=j?475:y+33;
   rect(g,x-d/2,top,d,j?26:470-top,shade);
   rect(g,x-d/2+2,top+2,d-4,j?22:466-top,shop);
   rect(g,x-d/2+2,top+2,d-4,1,glint);gem(g,x,j?488:(top+470)/2,6,gold)
  }
  rect(g,256+s*6-1,454,3,13,gold);oval(g,256+s*6,454,3,3,gold)
 }
 rule(g,l-5,506,w+10,5,trim)
}
function street(g,m,id,r,trim,frame,shop,name,xs){
 if(!name){
  rect(g,0,477,512,35,'#736558');rule(g,0,475,512,6,trim);
  const centers=xs.length===3?[96,416]:[65,151,361,447];
  for(let x of centers)windowBay(g,m,id,x,387,centers.length===2?62:44,3,1,r,trim,frame,null);
  for(let x of [205,307])pillar(g,x,379,126,trim);
  rule(g,188,375,136,9,trim);
  path(g,shade,[186,377,258,355,331,377]);path(g,trim,[183,375,256,353,329,375]);
  path(g,shade,[206,373,256,359,306,373]);gem(g,256,367,8,trim);
  door(g,m,390,74,shop,trim,true);
  rect(g,246,378,20,13,'#243b4e');g.font='12px Koenigsberg, serif';g.fillStyle='#ffefd0';g.textAlign='center';g.fillText(String(id*2+3),256,389);
  return
 }
 rect(g,0,355,512,157,shop);rule(g,0,355,512,7,trim);
 rect(g,0,362,512,37,wash(g,362,37,'#140e0b99','#fff9de12','#1c111144'));
 for(let y of [365,396])rect(g,13,y,486,1.5,gold);
 g.textAlign='center';g.font='400 29px Koenigsberg, Georgia, serif';
 const title=name.toUpperCase().split('').join('\u2009');
 const tw=Math.min(g.measureText(title).width,355);
 g.fillStyle='#21130f';g.fillText(title,257,392,355);
 g.fillStyle='#ffe3a4';g.fillText(title,256,390,355);
 m.textAlign='center';m.font=g.font;m.fillStyle='#86552d';m.fillText(title,256,390,355);
 for(let s of [-1,1]){
  const x=256+s*(tw/2+22);
  path(g,gold,[x,381,256+s*227,381],1);
  gem(g,x,381,6,gold);gem(g,256+s*227,381,4,gold)
 }
 for(let x of [12,210,302,500])pillar(g,x,401,106,shop);
 for(let x of [23,313])showcase(g,m,id,x,shop,trim);
 door(g,m,406,66,shop,trim,false)
}
export function facades(){
 const g=canvas(2048),m=canvas(2048),lit=houses.map(()=>[]);
 rect(m,0,0,2048,2048,'#000');
 for(const [id,[count,stone,trim,frame,shop,name]] of houses.entries()){
  const r=random(912783+id*173379),xs=bays[count],w=windowWidth[count];
  for(let ctx of [g,m]){
   ctx.save();ctx.translate(id%4*512,(id>>2)*512);
   ctx.beginPath();ctx.rect(0,0,512,512);ctx.clip()
  }
  wall(g,id,r,stone,trim,xs);
  for(let row=0;row<3;row++)for(let j=0;j<count;j++)
   windowBay(g,m,id,xs[j],27+row*118,w,row,j,r,trim,frame,lit[id]);
  street(g,m,id,r,trim,frame,shop,name,xs);
  g.restore();m.restore()
 }
 const patina=grain(g);
 rect(g,0,0,2048,2048,patina);
 g.save();g.scale(5,5);g.globalAlpha=.48;rect(g,0,0,410,410,patina);g.restore();
 const texture=ctx=>{
  const t=new CanvasTexture(ctx.canvas);t.colorSpace=SRGBColorSpace;t.anisotropy=4;return t
 };
 return [texture(g),texture(m),lit]
}
