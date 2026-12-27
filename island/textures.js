import * as T from 'three';
let s=375;
const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
function texture(w,h,draw,grain=0){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const c=cv.getContext('2d');
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function path(pts,col){c.fillStyle=col;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()}
 draw(c,rect,path);
 if(grain){
 let a=c.getImageData(0,0,w,h),d=a.data;
 for(let i=0;i<d.length;i+=4){let g=grain*(rand()+rand()-1);d[i]+=g;d[i+1]+=g;d[i+2]+=g}
 c.putImageData(a,0,0)
 }
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
function bricks(kind){
 const tile=kind=='roof',pave=kind=='paving',stone=kind=='quay';
 const rows=tile?24:stone?12:32,cols=pave?26:tile?28:stone?6:14, w=1024/cols,h=1024/rows;
 return texture(1024,1024,(c,R)=>{
 R(0,0,1024,1024,tile?'#6a5442':pave?'#968d84':stone?'#766957':'#cebaa3');
 for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
 const x=w*(j+((i%2&&!tile)?.5:0)),y=i*h;let b=Math.round((stone?144:pave?176:tile?194:176)+rand()*59);
 const fill='rgb('+b+','+(b-rand()*(pave?9:18))+','+(b-rand()*(pave?18:32))+')'
 R(x+1,y+1,w-2,h-2,fill);
 if(tile){R(x+1,y+2,w*.25,h-4,'#35211544');R(x+w*.28,y+1,w*.15,h-2,'#fff8df55');R(x,y+h-5,w,5,'#35201555')}
 else{R(x+2,y+2,w-5,h*.07,'#ffffee75');R(x,y+h-3,w,2,'#462c1f60')}
 }
 },tile?32:42)
}
const shops=[
 ['Bücher','Kunstdruck','Papier','Buchbinderei'],
 ['Bäckerei','Conditorei','Kaffee','Thee'],
 ['Uhren','Goldwaren','Silber','Optik']
];
const millwork=['#244e4c','#752f22','#242c3a'];
function ellipse(c,x,y,w,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function ovalFrame(c,x,y,w,h){
 ellipse(c,x,y,w,h,'#6b5336');
 ellipse(c,x,y-1,w-.7,h-.75,'#eed298');
 ellipse(c,x,y-1,w-2,h-2,'#64503f')
}
function stroke(c,x,y,u,v,col,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function moulding(c,x,y,w,h,dark,light){
 c.fillStyle=dark;c.fillRect(x,y,w,h);
 c.fillStyle=light;c.fillRect(x+2,y+2,w-4,h-4);
 c.fillStyle=dark;c.fillRect(x+4,y+4,w-8,h-8)
}
// A common drawing for the daylight map and its emissive twin. The second pass
// consumes no architectural or texture entropy, keeping all other maps stable.
function room(g,style,j,w,h,y,night){
 const shop=style>=5,x=(192-w)/2,index=j+4*style;
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 g.save();g.beginPath();g.rect(x+5,y+5,w-10,h-10);g.clip();
 const colour=g.createLinearGradient(0,y,0,y+h);
 if(night){
  colour.addColorStop(0,'#74351b');colour.addColorStop(.35,['#ffd991','#ffc671','#ffebbd','#daa05b'][(index*3+style)%4]);
  colour.addColorStop(.82,'#e49342');colour.addColorStop(1,'#6d301a')
 }else{
  colour.addColorStop(0,'#07131d99');colour.addColorStop(.28,'#96b2c560');
  colour.addColorStop(1,'#090f15ba')
 }
 rect(x,y,w,h,colour);
 const shadow=night?'#31160e':'#271d1a';
 for(const side of [-1,1]){
  const X=96+side*(w/2-5);
  for(let i=0;i<5;i++){
   const off=side*i*3, width=shop?10:17;
   g.beginPath();g.moveTo(X-off,y);g.quadraticCurveTo(X+side*width-off,y+h*.57,X-off,y+h);
   g.strokeStyle=i%2?'#a16b384c':'#f9d69377';g.lineWidth=3;g.stroke()
  }
 }
 if(shop){
  const n=style-5;
  for(let k=0;k<2;k++){
   const X=31+75*k;
   stroke(g,X+25,y,X+25,y+27,shadow,2);
   ellipse(g,X+25,y+26,13,6,'#755533');ellipse(g,X+25,y+29,10,5,'#fff0c1');
   for(let floor=0;floor<2;floor++){
    const Y=y+112+floor*38;
    rect(X-2,Y,61,6,shadow);rect(X-2,Y,61,1,'#edc576');
    if(n===0&&j===1){
     // Framed landscapes in the print seller's window.
     moulding(g,X+3,Y-35,52,35,shadow,'#ffd388');
     rect(X+8,Y-29,42,23,'#aec1be');rect(X+8,Y-15,42,9,'#667968');
     ellipse(g,X+16+k*25,Y-24,3,3,'#f9e3ac');
     for(let z=0;z<3;z++){
      const a=X+17+9*z,z0=Y-14-(z+k+floor)%3*3;
      rect(a,z0,6,Y-10-z0,'#bb7b5c');stroke(g,a,z0,a+3,z0-3,shadow,2);stroke(g,a+3,z0-3,a+7,z0,shadow,2)
     }
    }else if(n===0&&j===2&&floor===0){
     for(let a=0;a<5;a++){
      rect(X+4+a,Y-4*(a+1),32,4,a%2?'#76442e':'#fbe1ad')
     }
     rect(X+41,Y-10,13,10,shadow);stroke(g,X+46,Y-9,X+51,Y-37,shadow,2);
     ellipse(g,X+53,Y-32,3,10,'#f6ead3')
    }else if(n===0){
     for(let q=0;q<7;q++){
      const high=16+(q*7+k*3+j*5+floor*2)%16;
      rect(X+q*8,Y-high,7,high,['#183633','#692c1c','#47362e','#815441'][(q+j+k)%4]);
      rect(X+q*8+1,Y-high+3,5,1,'#efca7b');rect(X+q*8+1,Y-5,5,2,'#e4b979')
     }
    }else if(n===1&&j>=2){
     for(let a=0;a<3;a++){
      const xx=X+3+18*a,high=24+(k+j+a+floor)%3*4;
      rect(xx,Y-high,15,high,['#1a4135','#924325','#422a22'][(a+k+floor)%3]);
      rect(xx-1,Y-high,17,3,'#b68742');
      ovalFrame(g,xx+7,Y-high*.6,5,6)
     }
    }else if(n===1){
     for(let q=0;q<3;q++){
      const xx=X+10+q*18;
      ellipse(g,xx,Y-5,10,5,'#843714');ellipse(g,xx,Y-7,9,4,'#e3a442');
      if(floor)ellipse(g,xx-2,Y-9,3,2,'#fff5ce')
     }
     if(floor===0){
      ellipse(g,X+29,Y-18,18,8,'#8a401b');ellipse(g,X+29,Y-20,16,6,'#f8deb4');
      for(let q=0;q<5;q++)ellipse(g,X+18+5*q,Y-24,2,2,'#c84428')
     }
    }else if(j===1||j===2){
     const x0=X+29,glint=j===1?'#ffc949':'#eee8df';
     if(floor===0){
      ellipse(g,x0,Y-21,11,15,shadow);ellipse(g,x0,Y-10,22,10,shadow);
      for(let q=0;q<13;q++){
       const a=q/12*Math.PI;
       ellipse(g,x0-12*Math.cos(a),Y-25+13*Math.sin(a),1.75,1.75,glint)
      }
      ellipse(g,x0,Y-9,3,4,glint)
     }else{
      for(let q=0;q<3;q++){
       const xx=X+11+q*18;
       rect(xx-8,Y-10,16,10,shadow);
       ellipse(g,xx,Y-16,6,6,glint);ellipse(g,xx,Y-16,4,4,'#653d21')
      }
     }
    }else if(j===3){
     for(let q=0;q<2;q++){
      const yy=Y-10-14*q;
      stroke(g,X+13,yy,X+45,yy,shadow,3);
      for(const xx of [X+17,X+41]){
       ellipse(g,xx,yy,8,7,'#48291a');ellipse(g,xx,yy,6,5,'#dcdfc9')
      }
     }
    }else{
     for(let q=0;q<2;q++){
      const xx=X+13+q*28;
      rect(xx-10,Y-5,20,5,shadow);ellipse(g,xx,Y-15,12,12,shadow);
      ellipse(g,xx,Y-15,10,10,'#edc378');ellipse(g,xx,Y-15,8,8,'#f5e1b5');
      stroke(g,xx-4,Y-18,xx,Y-15,shadow,1.5);stroke(g,xx,Y-15,xx+4,Y-20,shadow,1.5)
     }
    }
   }
  }
 }else{
  const side=j%2?-1:1;
  g.translate(96,0);g.scale(side,1);g.translate(-96,0);
  rect(x+4,y+114,w-8,4,shadow);
  if(index%3===0){
   ellipse(g,78,y+100,9,15,shadow);ellipse(g,78,y+86,7,7,shadow);
   for(const a of [71,80]){g.beginPath();g.moveTo(a,y+84);g.lineTo(a,y+75);g.lineTo(a+6,y+84);g.fill()}
  }else if(index%3===1){
   rect(72,y+78,3,37,shadow);rect(63,y+112,21,3,shadow);
   g.fillStyle=night?'#fff9cf':'#f6dabd';g.beginPath();g.moveTo(64,y+62);g.lineTo(82,y+62);g.lineTo(87,y+82);g.lineTo(58,y+82);g.fill()
  }else{
   rect(66,y+103,16,12,shadow);
   for(let j=0;j<5;j++)ellipse(g,64+5*j,y+98-10*Math.sin(j*.83),5,7,'#3f351c')
  }
 }
 g.restore();
 rect(94,y,4,h,night?'#23160e':'#e0c49d');
 for(let i=1;i<3;i++)rect(x,y+h*i/3,w,4,night?'#23160e':'#dbc5a1');
 rect(x,y,w,8,'#1b100ca0');rect(x,y,6,h,'#23141099')
}
function facade(style){
 const shop=style>=5,col=['#f5eee0','#fffbec','#e2c6af','#ebe0d0','#fbefd8','#efe4d4','#f2eee5','#e7dfd1'][style];
 const w=shop?149:[86,92,98,78,88][style],x=(192-w)/2,y=shop?66:46,h=shop?162:148;
 function nameplate(c,R,j,night){
  const trim=millwork[style-5],gold=night?'#ffc068':'#f7d99d';
  R(0,0,192,66,night?'#150d08':trim);
  for(const yy of [9,13,55,59])R(0,yy,192,yy%5?1:2,gold);
  for(const xx of [7,185]){
   ellipse(c,xx,34,4,4,gold);ellipse(c,xx,34,2,2,trim)
  }
  c.font='400 25px Koenigsberg, Georgia';c.fillStyle=night?'#ffc56f':'#ffe6b4';c.textAlign='center';
  c.fillText(shops[style-5][j],96,43,153)
 }
 const map=texture(768,256,(c,R,P)=>{
  R(0,0,768,256,col);
  if(style===2){
   for(let row=0;row<20;row++)for(let i=-1;i<29;i++){
    const xx=i*27.43+(row%2)*13.7,yy=row*12.8;
    R(xx,yy,26.2,11.8,['#81513a59','#8e3f2479','#ae684860','#a4553355'][(row*7+i*i+3*i)%4]);
    R(xx,yy+11,26,1,'#773d284b')
   }
  }else if([1,3].includes(style)){
   for(let i=0;i<8;i++){
    R(0,i*32,768,2,'#55453348');R(0,i*32+2,768,2,'#fff9');
    for(let k=0;k<8;k++)R(k*96+i%2*48,i*32,1,31,'#69534238')
   }
  }
  for(let j=0;j<4;j++){
   c.save();c.translate(j*192,0);
   if(style===4){
    R(0,0,8,256,'#644937');R(184,0,8,256,'#644937');
    for(const k of [0,1])stroke(c,7+178*k,160,50+92*k,0,'#604633',11);
    R(0,240,192,16,'#654830');R(0,241,192,2,'#946d4e')
   }
   if(style===0||style===3){
    for(const xx of [7,171]){
     R(xx,2,13,250,'#a494774a');R(xx+2,5,7,250,'#fff9ed');
     for(const yy of [21,218])R(xx-3,yy,17,7,'#eedfc5')
    }
   }
   R(x-10,y-7,w+32,h+26,'#48291044');R(x-10,y-10,w+20,h+22,'#fff9e9');R(x-5,y-5,w+10,h+10,'#746857');
   R(x,y,w,h,shop?'#252627':'#3b3b38');
   for(let k=0;k<2;k++)for(let n=0;n<3;n++){
    const b=Math.round(44+rand()*53),px=x+6+k*w/2,py=y+7+n*(h/3);
    R(px,py,w/2-9,h/3-7,'rgb('+b+','+(b+9)+','+(b+13)+')')
   }
   room(c,style,j,w,h,y,false);
   R(x-16,y+h+10,w+37,11,'#3b241466');R(x-17,y+h+6,w+34,8,'#fffae9');
   if(style===1||style===0){
    R(x-19,y-17,w+40,13,'#6a523886');R(x-22,y-20,w+44,9,'#fffbef');
    if(style===1){P([[x-22,y-20],[96,3],[x+w+22,y-20]],'#fff9e8');P([[x,y-20],[96,10],[x+w,y-20]],'#bbaa94')}
    else{ellipse(c,96,26,29,18,'#c4ac87');ellipse(c,96,28,26,16,'#fff9e9');ovalFrame(c,96,27,9,9)}
    for(let z=0;z<7;z++)R(x-6+z*16,y-10,8,6,'#9b79544a')
   }
   if(style===2){
    for(let k=-4;k<=4;k++){
     c.save();c.translate(96,87);c.rotate(k*.149);R(-6,-79,12,22,k?'#c08860':'#fae0b3');c.restore()
    }
   }
   if(style===3){
    for(const xx of [22,149]){
     moulding(c,xx,45,21,154,'#374f4b','#929373');
     for(let i=0;i<23;i++)R(xx+4,52+i*6,13,2,'#9d967b')
    }
   }
   if(shop){
    nameplate(c,R,j,false);
    for(const xx of [0,171]){
     R(xx,66,21,190,millwork[style-5]);R(xx+3,66,1,190,'#e0be81');R(xx+6,66,5,190,'#ffefcb3d')
    }
    R(0,232,192,24,millwork[style-5]);R(0,234,192,2,'#dab676')
   }
   c.restore()
  }
  R(0,0,768,6,'#47342236');R(0,250,768,6,'#fff9')
 },16);
 map.userData.windowLight=texture(768,256,(c,R)=>{
  R(0,0,768,256,'#000');
  for(let j=0;j<4;j++){
   if(!shop&&(j+style)%2)continue;
   c.save();c.translate(j*192,0);room(c,style,j,w,h,y,true);
   if(shop)nameplate(c,R,j,true);
   c.restore()
  }
 });
 return map
}
function portals(){
 return texture(1024,512,(c,R,P)=>{
  for(let i=0;i<4;i++){
   c.save();c.translate(i*256,0);
   const paint=['#346761','#974631','#584034','#3f5968'][i],gilt='#f4c679';
   R(0,0,256,512,'#211812');
   moulding(c,7,3,242,379,paint,gilt);
   for(const x of [18,132]){
    moulding(c,x,90,106,267,'#251d15',paint);
    for(const [y,h] of [[94,147],[250,94]]){
     moulding(c,x+6,y,94,h,paint,'#bf9062');
     R(x+12,y+7,83,h-14,'#140c0a55');
     R(x+17,y+14,73,h-22,paint)
    }
   }
   R(14,11,228,70,'#193338');
   for(let x=14;x<244;x+=38){
    R(x,12,3,68,gilt);
    stroke(c,x,12,x+38,81,'#d7ac76',2);stroke(c,x+38,12,x,81,'#d7ac76',2)
   }
   for(const x of [105,151]){ovalFrame(c,x,238,8,13);ellipse(c,x,235,6,6,gilt)}
   R(0,384,256,128,paint);moulding(c,5,389,246,118,paint,gilt);
   if(i===0){
    for(const k of [-1,1]){
     P([[128,423],[128+k*25,414],[128+k*65,416],[128+k*65,471],[128+k*25,469],[128,477]],gilt);
     for(const y of [431,441,451,461])stroke(c,128+9*k,y,128+54*k,y-5,paint,3)
    }
   }else if(i===1){
    ellipse(c,131,470,61,6,gilt);ellipse(c,172,433,24,17,gilt);ellipse(c,172,433,17,11,paint);
    ellipse(c,122,429,45,38,gilt);R(69,394,103,30,paint);
    ellipse(c,122,424,45,6,'#482d1f')
   }else if(i===2){
    ellipse(c,128,450,50,45,gilt);ellipse(c,128,450,41,37,paint);
    stroke(c,128,450,106,436,gilt,6);stroke(c,128,450,153,430,gilt,6);
    for(let n=0;n<12;n++)ellipse(c,128+35*Math.cos(n*Math.PI/6),450+30*Math.sin(n*Math.PI/6),2,2,gilt)
   }else{
    c.clearRect(0,384,256,128);
    R(0,384,256,9,'#4e433d');R(0,390,256,3,'#b39362');R(0,503,256,9,'#362f29');
    for(let j=0;j<8;j++){
     const x=16+j*32;
     R(x-2,390,4,120,'#382f29');R(x,390,1,120,'#988163');
     for(const y of [416,472]){
      c.beginPath();c.ellipse(x,y,11,21,0,0,Math.PI*2);c.strokeStyle='#4b453f';c.lineWidth=4;c.stroke()
     }
     ellipse(c,x,444,4,5,gilt)
    }
   }
   if(i!==3)for(const x of [42,214])ovalFrame(c,x,449,7,7);
   c.restore()
  }
 })
}
function arch(blind=false){
 return texture(256,512,(c,R,P)=>{
 R(0,0,256,512,'#904c35');
 for(let y=0;y<512;y+=9){R(0,y,256,1,'#dda88999');for(let x=(y%2)*10;x<256;x+=22)R(x,y,1,9,'#ecb68566')}
 function lancet(x,y,w,h,col){
 c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w*.8);c.quadraticCurveTo(x-w*.5,y-h+w*.36,x,y-h);
 c.quadraticCurveTo(x+w*.5,y-h+w*.36,x+w*.5,y-h+w*.8);c.lineTo(x+w/2,y);c.closePath();c.fillStyle=col;c.fill()
 }
 lancet(128,487,228,478,'#c5815a');lancet(128,482,213,465,'#4e2a21');lancet(128,472,195,443,blind?'#d8c6a6':'#202325');
 if(blind)return;
 for(let x=68;x<=188;x+=60){lancet(x,468,49,326,'#475159');for(let i=0;i<14;i++){R(x-24,196+i*19,48,3,'#222627');R(x-2,163,3,305,'#232222')}R(x-30,175,5,293,'#cab19b')}
 for(let [x,y,r] of [[128,107,29],[90,127,17],[166,127,17]]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle='#c9a88a';c.lineWidth=6;c.stroke();c.fillStyle='#434848';c.fill()}
 R(12,484,232,8,'#ddb590')
 },25)
}
export function generate(){
 const tex={};for(let id of ['roof','brick','quay','paving'])tex[id]=bricks(id);
 for(let i=0;i<8;i++)tex['fac'+i]=facade(i)
 tex.goth=arch();tex.niche=arch(true);
 tex.clock=texture(512,512,(c,R)=>{
 R(0,0,512,512,'#1c272b');c.translate(256,256);
 for(let r of [241,234,157]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=6;c.strokeStyle='#ffcf73';c.stroke()}
 c.font='bold 56px Georgia';c.fillStyle='#ffe593';c.textAlign='center';
 for(let i=1;i<=12;i++){let a=Math.PI*i/6;c.fillText(i,Math.sin(a)*194,18-Math.cos(a)*194)}
 c.rotate(-Math.PI*.33);R(-7,-135,14,175,'#ffdf89');c.rotate(Math.PI*.64);R(-5,-194,10,224,'#ffdf89')
 })
 tex.portals=portals();
 return tex
}
