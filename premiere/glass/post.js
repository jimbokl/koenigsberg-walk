import {clamp} from './pane.js';

// Keep the corners of letters when reducing a long line for the URL.
export function reduce(stroke,aspect,tolerance){
 if(stroke.length<=2)return stroke;
 const keep=new Uint8Array(stroke.length),stack=[0,stroke.length-1];
 keep[0]=keep[stroke.length-1]=1;
 while(stack.length){
  const j=stack.pop(),i=stack.pop(),[x,y]=stroke[i];
  const dx=(stroke[j][0]-x)*aspect,dy=stroke[j][1]-y;
  let best=tolerance*tolerance,k;
  for(let n=i+1;n<j;n++){
   const u=(stroke[n][0]-x)*aspect,v=stroke[n][1]-y;
   const t=clamp((u*dx+v*dy)/(dx*dx+dy*dy||1));
   const d=(u-t*dx)**2+(v-t*dy)**2;
   if(d>best){best=d;k=n}
  }
  if(k){keep[k]=1;stack.push(i,k,k,j)}
 }
 return stroke.filter((_,i)=>keep[i])
}
export function address(art,trip,sky){
 const {line,stop,dir,wait,elapsed}=trip;
 const flags=(line&1)+(dir<0?2:0)+(wait?4:0)+8*sky.time+32*sky.weather+(sky.festive?128:0);
 const ticks=Math.round(elapsed*100);
 // The high bit of the stop byte marks a circular ride. Earlier cards use 0–5.
 const fields=[flags,stop|(line===2?128:0),ticks>>8,ticks&255,Math.round(32*art.aspect)];
 let tolerance=.002*Math.min(1,art.aspect),strokes;
 do{
  strokes=art.strokes.map(points=>reduce(points,art.aspect,tolerance));
  tolerance*=1.6
 }while(strokes.reduce((n,s)=>n+1+s.length,0)>635);
 for(const points of strokes){
  fields.push(points.length>>8,points.length&255);
  for(const [x,y] of points)fields.push(Math.round(255*clamp(x)),Math.round(255*clamp(y)))
 }
 const token=btoa(String.fromCharCode(...fields)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 return location.origin+location.pathname+'#glass=v1.'+token
}

export function lineName({line,dir}){
 if(line===2)return 'Вокруг Королевского замка';
 const ends=line?['Замок','Кнайпхоф','Биржа']:['Замок','Собор','Ломзе'];
 return (dir<0?ends.reverse():ends).join(' — ')
}
export async function fileToken(file){
 // Only inspect our own small comment. Never navigate to or fetch the
 // embedded URL, decode arbitrary image contents or upload the file.
 const bytes=new Uint8Array(await file.slice(0,2048).arrayBuffer());
 if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes[3]!==254)return '';
 const end=bytes[4]*256+bytes[5]+4;
 if(end>bytes.length)return '';
 const value=new TextDecoder().decode(bytes.subarray(6,end));
 return value.match(/#glass=v1\.[a-zA-Z0-9_-]+$/)?.[0]||''
}

// Mark the route on the photograph itself. The original, unprocessed JPEG
// also carries the replay address in a standard COM record.
export function download(city,glass,trip,url,done){
 const photo=document.createElement('canvas'),s=Math.min(1920/Math.max(city.width,city.height),2);
 const w=photo.width=Math.round(city.width*s),h=photo.height=Math.round(city.height*s);
 const g=photo.getContext('2d',{alpha:false}),unit=Math.min(w,h)/1000;
 g.imageSmoothingQuality='high';
 g.drawImage(city,0,0,w,h);
 g.drawImage(glass,0,0,w,h);
 const shade=g.createLinearGradient(0,h-346*unit,0,h);
 shade.addColorStop(0,'rgba(9,24,32,0)');shade.addColorStop(.71,'rgba(9,24,32,.81)');shade.addColorStop(1,'#0c1e25');
 g.fillStyle=shade;g.fillRect(0,0,w,h);
 g.translate(w/2,h);g.scale(unit,unit);g.textAlign='center';
 g.fillStyle='#ffedcd';g.font='italic 400 74px Koenigsberg, Georgia, serif';
 g.fillText('Место у окна',0,-128);
 g.fillStyle='#ffe9bb';g.font='500 24px Golos, sans-serif';
 g.fillText('Вагон № 27    ·    '+lineName(trip),0,-78,930);
 g.font='500 18px Golos, sans-serif';g.letterSpacing='3px';g.fillStyle='#d9d4c9';
 g.fillText('KENIGSBERG.LIVE',0,-34);
 photo.toBlob(blob=>{
  if(!blob){done(false);return}
  const text=new TextEncoder().encode(url),n=text.length+2;
  const jpeg=new Blob([blob.slice(0,2),new Uint8Array([255,254,n>>8,n&255]),text,blob.slice(2)],{type:'image/jpeg'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(jpeg);a.download='Kenigsberg-27.jpg';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);done(true)
 },'image/jpeg',.952)
}
