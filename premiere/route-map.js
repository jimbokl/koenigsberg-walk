// The diagram is a crop of the same 1905 plan and the same smoothed rails
// as the scene. The parallel list of real buttons works without a pointer.
import {M} from '../blocks.js';
const $=id=>document.getElementById(id);
export function routeMap(w,lines){
 const c=$('lineMap'),ctx=c.getContext('2d'),side=376,scale=c.width/side;
 const left=709,top=641;
 const colors=['#a03d20','#126964'];
 const hint=$('stopHint'),idle=hint.textContent,toggle=$('unfold');
 let base,stops,current,hover;
 const project=p=>{const [u,v]=M(p.x,p.z);return [u-left,v-top]};
 function dot(x,y,r,fill,stroke,width=1.5){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function label(text,x,y,font='600 13px Golos, sans-serif',color='#283433'){
  ctx.font=font;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#fcf1da';
  ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y)
 }
 function compose(){
  w.nav.draw(c,left+side/2,top+side/2,scale,0,0,0,'base');
  ctx.save();ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';
  ctx.fillStyle='#fffae574';ctx.fillRect(0,0,side,side);
  stops=[];
  lines.forEach(({stops:points,track},line)=>{
   const path=w.tracks[track],dist=points.map(([,d])=>path.station(d));
   const stroke=colors[line];
   ctx.beginPath();
   for(let p=dist[0];p<dist.at(-1);p+=1)ctx.lineTo(...project(path.at(p)));
   ctx.lineTo(...project(path.at(dist.at(-1))));
   ctx.lineWidth=8;ctx.strokeStyle='#fff7e2';ctx.stroke();
   ctx.lineWidth=4.4;ctx.strokeStyle=stroke;ctx.stroke();
   points.forEach(([name],i)=>{
    const [x,y]=project(path.at(dist[i]));
    const end=i===0||i===points.length-1;
    dot(x,y,end?8:6.7,stroke,'#fff7e2',1.8);
    dot(x,y,end?3.9:3,'#fff7e2');
    stops.push({x,y,name,line,i})
   })
  });
  label('Королевский замок',225,28,'400 19px Koenigsberg, Georgia, serif');
  label('Альтштадт',201,109);
  label('Кнайпхоф',158,245,'italic 400 21px Koenigsberg, Georgia, serif');
  label('Собор',258,249);
  label('Биржа',55,344,'400 19px Koenigsberg, Georgia, serif',colors[1]);
  label('Ломзе',319,356,'400 19px Koenigsberg, Georgia, serif',colors[0]);
  ctx.restore();
  base=document.createElement('canvas');base.width=c.width;base.height=c.height;
  base.getContext('2d').drawImage(c,0,0)
 }
 function mark(stop){
  hover?.btn?.classList.remove('litStop');hover=stop;
  ctx.drawImage(base,0,0);ctx.save();ctx.scale(scale,scale);
  if(current){
   const path=w.tracks[lines[current.line].track],p=project(path.at(current.along));
   dot(...p,9,'#ffd582','#253837',2.2);dot(...p,3.8,'#253837')
  }
  if(stop){
   dot(stop.x,stop.y,12,'#ffecb9',colors[stop.line],2.7);
   dot(stop.x,stop.y,6,colors[stop.line]);
   stop.btn.classList.add('litStop')
  }
  ctx.restore();hint.textContent=stop?stop.name+' · '+(stop.line?'К Бирже':'К собору'):idle
 }
 function near(e){
  const box=c.getBoundingClientRect();
  const x=(e.clientX-box.left)*side/box.width,y=(e.clientY-box.top)*side/box.height;
  let found,dist=Math.max(16,19*side/box.width);
  for(const s of stops){
   const d=Math.hypot(s.x-x,s.y-y);
   if(d<dist){dist=d;found=s}
  }
  return found
 }
 c.onpointermove=e=>{const s=near(e);c.style.cursor=s?'pointer':'default';if(s!==hover)mark(s)};
 c.onpointerleave=()=>mark();
 c.onclick=e=>near(e)?.btn.click();
 toggle.onclick=()=>{
  const on=toggle.getAttribute('aria-expanded')!=='true';
  toggle.setAttribute('aria-expanded',String(on))
 };
 return ride=>{
  current=ride;
  if(!base)compose();
  const buttons=$('lines').querySelectorAll(':scope>button');
  stops.forEach((s,i)=>{
   s.btn=buttons[i];
   s.btn.onpointerenter=s.btn.onfocus=()=>mark(s);
   s.btn.onpointerleave=s.btn.onblur=()=>mark()
  });
  mark();$('itinerary').scrollTop=0
 }
}
