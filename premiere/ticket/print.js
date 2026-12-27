import {engraving,ink,red,cream} from './engraving.js';
import {cityClock} from '../../memories/clock.js';
import {matrix} from './qr.js';

const title='Koenigsberg, Georgia, serif',script='italic',sans='Kaliningrad, Golos, sans-serif';
const halfTurn=Math.PI;
export const serial=n=>'027-'+String(n).padStart(6,'0').replace(/^(...)/,'$1-');
export const lines=['Замок — Собор — Ломзе','Замок — Кнайпхоф — Биржа'];

export function loadFaces(){
 if(!document.fonts)return Promise.resolve();
 return Promise.allSettled(['400 32px Koenigsberg','italic 400 32px Koenigsberg','400 32px Kaliningrad']
  .map(face=>document.fonts.load(face,'Кёнигсберг № 27')))
}

// Static, repeatable grain. Use a little tile rather than reading a 4 MP canvas.
let grain;
function paper(g){
 if(!grain){
  grain=document.createElement('canvas');
  grain.width=grain.height=223;
  const ctx=grain.getContext('2d'),im=ctx.createImageData(223,223);
  let seed=127;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<im.data.length;i+=4){
   const bright=rnd()>.55;
   im.data[i]=bright?255:74;im.data[i+1]=bright?241:46;im.data[i+2]=bright?188:22;
   im.data[i+3]=rnd()**3*38+(rnd()>.989?rnd()*100:0)
  }
  ctx.putImageData(im,0,0);
  for(let i=0;i<135;i++){
   const x=rnd()*223,y=rnd()*223;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y+2,x+7*rnd(),y+rnd()*4-2);
   ctx.strokeStyle=i%3?'#5c240a26':'#fffbd76a';ctx.lineWidth=rnd()*1.25;ctx.stroke()
  }
 }
 g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,800,1280)
}

function wrap(g,wish){
 // Keep emoji clusters and names intact when possible, and handle unspaced messages.
 const chars=typeof Intl.Segmenter==='function'?
  Array.from(new Intl.Segmenter('ru').segment(wish),x=>x.segment):Array.from(wish);
 for(let size=53;size>=20;size-=1){
  g.font='italic 400 '+size+'px '+title;
  let row='',rows=[];
  for(const ch of chars){
   if(row&&g.measureText(row+ch).width>658){
    const space=row.lastIndexOf(' ');
    if(space>0&&space>row.length*.54&&ch!==' '){
     rows.push(row.slice(0,space));row=row.slice(space+1)
    }else{rows.push(row);row=''}
   }
   row+=ch;if(row===' ')row=''
  }
  if(row)rows.push(row);
  if(size===20||rows.length*size*1.14<=126){
   // Balance the handwritten lines and keep short prepositions with the
   // following word. Do not lose characters from unspaced messages.
   if(rows.length===2&&rows.join(' ')===wish){
    let best=Infinity;
    for(let i=1;i<wish.length;i++)if(wish[i]===' '){
     const a=wish.slice(0,i),b=wish.slice(i+1);
     const left=g.measureText(a).width,right=g.measureText(b).width;
     const score=Math.abs(left-right)+(/(?:^| )[вксуаои]$/iu.test(a)?220:0);
     if(Math.max(left,right)<=658&&score<best){best=score;rows=[a,b]}
    }
   }
   return {rows,size}
  }
 }
}

function stamp(g,start){
 const date=cityClock(start*1000),pad=n=>String(n).padStart(2,'0');
 g.save();g.translate(156,1128);g.rotate(-.16);
 g.strokeStyle=g.fillStyle=red;
 function roundText(s,r,delta){
  g.save();g.rotate(-delta*(s.length-1)/2);g.font='19px '+sans;
  for(let ch of s){g.fillText(ch,0,-r);g.rotate(delta)}
  g.restore()
 }
 for(let r of [103,97,72]){
  g.beginPath();g.arc(0,0,r,0,halfTurn*2);g.lineWidth=r===103?4:2;g.stroke()
 }
 roundText(start?'ОТПРАВЛЕНИЕ':'МЕСТО У ОКНА',78,.202);
 roundText(start?'КАЛИНИНГРАД':'КЁНИГСБЕРГ',-91,-.186);
 for(let y of [-22,22])g.fillRect(-94,y,188,3);
 g.font='26px '+sans;
 const day=start?[pad(date.getUTCDate()),pad(date.getUTCMonth()+1),date.getUTCFullYear()].join('.'):'БЕЗ ДАТЫ';
 g.fillText(day,0,10,135);
 g.font=(start?'21px ':'26px ')+sans;
 g.fillText(start?[date.getUTCHours(),date.getUTCMinutes(),date.getUTCSeconds()].map(pad).join(':'):'ЗИМА',0,50,97);
 for(let i=0;i<8;i++){
  g.save();g.translate(0,-46);g.rotate(i*halfTurn/4);
  g.fillRect(-1.5,-17,3,17);g.rotate(.75);g.fillRect(-10,-8,8,2);g.restore()
 }
 g.restore()
}

function barcode(g,modules,u,x,y){
 // Whole pixels and at least four white modules on each side, even on Lite.
 const n=modules.length,side=(n+8)*u;
 g.save();g.resetTransform();g.fillStyle='#fffae8';
 g.fillRect(x,y,side,side);
 g.fillStyle='#142629';
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(modules[j][i])g.fillRect(x+(i+4)*u,y+(j+4)*u,u,u);
 g.restore()
}

// Keep an integer number of pixels per module for the enlarged phone view.
export function enlarge(canvas,url){
 const modules=matrix(url),n=modules.length,u=Math.ceil(760/(n+8));
 canvas.width=canvas.height=(n+8)*u;
 barcode(canvas.getContext('2d'),modules,u,0,0)
}

// One source for the live preview, JPEG, and the 100 × 160 mm print.
export function draw(canvas,ticket,url,width=800,white=false){
 const {name,wish,line,number,start,punched}=ticket,k=width/800;
 canvas.width=width;canvas.height=1280*k;
 const g=canvas.getContext('2d');
 if(!g)throw Error('Canvas unavailable');
 g.scale(k,k);g.textAlign='center';g.textBaseline='alphabetic';
 function type(s,x,y,size,face=title,color=ink,max=698,space=0){
  g.font=(face===script?'italic 400 ':'400 ')+size+'px '+(face===script?title:face);
  g.fillStyle=color;g.letterSpacing=space+'px';g.fillText(s,x+space*.5,y,max);g.letterSpacing='0px'
 }
 function rule(x,y,w,h=2,c=ink){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,halfTurn*2);g.fill()}
 function star(x,y,r,c){
  g.save();g.translate(x,y);g.scale(r,r);
  g.fillStyle=c;g.fill(new Path2D('M0 -1Q.1 -.1 1 0Q.1 .1 0 1Q-.1 .1 -1 0Q-.1 -.1 0 -1'));g.restore()
 }
 // Paper tint, shaded edges and faint security printing.
 const tint=g.createLinearGradient(0,0,800,1250);
 for(const [t,c] of [[0,'#e8c994'],[.18,'#f8e6bf'],[.46,'#fff0cf'],[.76,'#f4dfb6'],[1,'#e8c794']])tint.addColorStop(t,c);
 rule(0,0,800,1280,tint);
 g.strokeStyle='#a059261d';g.lineWidth=1;
 for(let y=37;y<1248;y+=4.5){
  g.beginPath();g.moveTo(31,y);
  for(let x=31;x<771;x+=2)g.lineTo(x,y+5*Math.sin(x*.056+y*.14)*Math.sin(x*.024-y*.035));
  g.stroke()
 }
 // Narrow type rules, stepped corner ornaments.
 for(let [a,w] of [[22,4],[32,1.8]]){
  g.strokeStyle=ink;g.lineWidth=w;g.strokeRect(a,a+5,800-2*a,1270-a*2);
  rule(a,978,800-a*2,w);rule(a,1005,800-a*2,w)
 }
 for(let side of [-1,1]){
  g.save();g.translate(400,0);g.scale(side,1);
  for(const y of [48,55,62])rule(275+(y-48)*1.6,y,54-(y-48)*1.6,y===55?3:2,red);
  star(342,56,14,red);star(263,56,5,red);
  for(let n=0;n<3;n++)rule(187+n*10,112+n*7,145-n*20,2);
  star(345,119,10,ink);
  for(let n=0;n<6;n++){
   const x=296+n*9;rule(x,166,2,68-n*5,red)
  }
  star(320,249,10,red);
  g.restore()
 }
 type('Городской трамвай',400,73,39,title,ink,506,4);
 rule(148,87,504,1.5,red);
 type('КАЛИНИНГРАД',400,130,34,sans,ink,342,5);
 g.fillStyle=red;g.fill(new Path2D('M385 140L400 145 415 140 400 154Z'));
 type('Кёнигсберг',401.5,264,135,title,'#b3713e60',578);
 type('Кёнигсберг',400,261,135,title,red,578);
 g.save();g.translate(45,282);engraving(g,line);g.restore();
 // Five or six stations. Only label three, including the actual terminus.
 const places=line?[116,258,400,542,684]:[116,212,306,400,542,684];
 rule(116,618,568,5,red);
 places.forEach(x=>{
  const big=x===116||x===400||x===684;
  circle(x,620,big?13:8,red);
  circle(x,620,big?8:4,cream);
  if(big)circle(x,620,3.8,red)
 });
 for(const [i,s] of lines[line].split(' — ').entries())type(s,116+i*284,671,35,title,ink,i===1?258:144,1);
 rule(48,693,704,2);rule(48,698,704,1);
 type('ПАССАЖИР',146,754,24,sans,ink,185,2);
 type(name||'На предъявителя',497,758,name?56:47,script,red,467);
 for(let x=253;x<735;x+=8)rule(x,773,4,1.7);
 const {rows,size}=wrap(g,wish||'Действителен в любой зимний вечер');
 rows.forEach((s,i)=>type(s,400,852+size*(.32+1.14*(i-(rows.length-1)/2)),size,script,ink,667));
 rule(47,918,706,46,red);
 type('ВАГОН № 27',224,950,25,sans,cream,260,3);
 type('МЕСТО У ОКНА',563,950,25,sans,cream,300,3);
 star(394,941,16,cream);
 for(const x of [79,373,415,721])circle(x,941,3,cream);
 // Control coupon. The date seal is either the edition or the local departure.
 g.textAlign='center';stamp(g,start);
 type('№ '+serial(number),400,1067,33,sans,red,267,1);
 rule(277,1082,246,1.5,red);
 g.save();
 if(ticket.drawing){
  // The actual strokes are also visible in print, without scanning the code.
  g.translate(320,1092);g.strokeStyle=ink;g.lineWidth=6;
  g.lineCap='round';g.lineJoin='round';
  for(const s of ticket.drawing.strokes){
   g.beginPath();g.moveTo(160*s[0][0],100*s[0][1]);
   for(const [x,y] of s)g.lineTo(160*x,100*y);
   g.stroke()
  }
  star(-22,49,9,red);star(182,49,9,red)
 }else{
  g.translate(401,1145);g.rotate(-.08);
  type('Кондуктор',0,0,42,script,ink,230);g.strokeStyle=ink;g.lineWidth=2;
  g.stroke(new Path2D('M-108 19Q126 10 101 17Q89 22 47 20M-36 19Q126 16 117 21Q114 25 86 24'))
 }
 g.restore();
 type('KENIGSBERG.LIVE',400,1219,20,sans,ink,252,2);
 // Wear and real cut-outs. JPEG uses white paper under the perforations.
 paper(g);
 let qr=true;
 try{
  const modules=matrix(url),n=modules.length+8,u=Math.floor(212*k/n);
  barcode(g,modules,u,Math.round(642*k-n*u/2),Math.round(1127*k-n*u/2))
 }
 catch{qr=false;type('✦',640,1167,125,title,red,173)}
 g.save();
 if(!white)g.globalCompositeOperation='destination-out';
 for(let x=10;x<800;x+=20){
  circle(x,0,6,'white');circle(x,1280,6,'white')
 }
 for(let x=22;x<800;x+=18)circle(x,992,4,'white');
 for(let x of [0,800])circle(x,992,21,'white');
 if(punched){
  for(const [x,y] of [[0,0],[-15,-12],[15,-12],[-15,12],[15,12]]){
   circle(79+x,942+y,7,'white')
  }
 }
 g.restore();
 return qr
}
