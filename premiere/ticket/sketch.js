// The same fingertip, corner reduction and one-touch heart as the moving pane.
// This editor has a fixed aspect so a phone and a landscape window agree.
import {finger,brush,clamp} from '../glass/pane.js';
import {reduce} from '../glass/post.js';
import {heart} from '../glass/window.js';
import {engraving} from './engraving.js';

const aspect=1.6,maxStrokes=12,limit=76;
function compact(strokes){
 if(!strokes.length)return null;
 let tolerance=.003,paths;
 do{
  paths=strokes.map(points=>reduce(points,aspect,tolerance));
  tolerance*=1.35
 }while(paths.reduce((total,s)=>total+s.length,0)>limit);
 // Match the exact points the recipient will see, including the JPEG sketch.
 const unit=x=>Math.round(clamp(x)*255)/255;
 return {aspect,strokes:paths.map(s=>s.map(([x,y])=>[unit(x),unit(y)]))}
}

export function editor(panel,change){
 const canvas=panel.querySelector('canvas'),g=canvas.getContext('2d');
 canvas.width=640;canvas.height=400;
 const {width:w,height:h}=canvas,r=h*.049;
 const note=panel.querySelector('[role=status]'),button=key=>panel.querySelector('[data-draw='+key+']');
 function layer(){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;return c.getContext('2d')
 }
 const ground=layer(),frost=layer(),mask=layer(),dab=finger();
 const image=new Image();
 let strokes=[],active,frame,cacheLine;
 function background(line){
  if(line===cacheLine)return;
  cacheLine=line;
  ground.save();ground.fillStyle='#153734';ground.fillRect(0,0,w,h);
  ground.translate(-109,7);ground.scale(1.23,1.26);engraving(ground,line);ground.restore();
  // A glass proof of the ticket's engraving, available even without a GPU.
  ground.fillStyle='#09282d7d';ground.fillRect(0,0,w,h);
  frost.save();
  frost.filter='blur(12px)';frost.drawImage(ground.canvas,-28,-28,w+56,h+56);
  frost.restore();
  frost.fillStyle='rgba(195,218,237,.73)';frost.fillRect(0,0,w,h);
  if(image.naturalWidth)frost.drawImage(image,0,0,w,h)
 }
 image.onload=()=>{
  const line=cacheLine;
  if(line===undefined)return;
  cacheLine=undefined;background(line);render()
 };
 image.src=new URL('../glass/mist.webp',import.meta.url);
 function render(){
  cancelAnimationFrame(frame);
  mask.clearRect(0,0,w,h);
  mask.save();mask.translate(-r,-r);
  for(const s of strokes)brush(mask,dab,s,r,1,w,h);
  mask.restore();
  g.save();
  g.drawImage(frost.canvas,0,0);
  g.globalAlpha=.76;g.drawImage(mask.canvas,-1,3);
  g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.drawImage(mask.canvas,0,0);
  g.globalCompositeOperation='destination-over';g.drawImage(ground.canvas,0,0);
  g.restore()
 }
 function commit(){
  const sketch=compact(strokes);
  strokes=sketch?.strokes||[];
  render();controls();change(sketch)
 }
 function controls(){
  button('undo').disabled=button('clear').disabled=!strokes.length;
  button('heart').disabled=strokes.length>=maxStrokes;
  note.textContent=strokes.length===maxStrokes?'Все 12 штрихов на месте. Лишнее можно стереть.':
   strokes.length?'Рисунок появится в вагоне получателя.':'Проведите пальцем или мышью по стеклу.'
 }
 function point(e){
  if(active!==e.pointerId)return;
  const box=canvas.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const x=clamp((e.clientX-box.x)/box.width),y=clamp((e.clientY-box.y)/box.height);
  const stroke=strokes.at(-1),prev=stroke.at(-1);
  if(prev&&Math.hypot((x-prev[0])*w,(y-prev[1])*h)<3)return;
  if(stroke.length>=384)strokes[strokes.length-1]=stroke.filter((_,i)=>!(i%2));
  strokes.at(-1).push([x,y]);
  cancelAnimationFrame(frame);frame=requestAnimationFrame(render)
 }
 canvas.onpointerdown=e=>{
  if(active!=null||!e.isPrimary||e.button!==0||strokes.length>=maxStrokes)return;
  canvas.setPointerCapture(e.pointerId);
  active=e.pointerId;strokes.push([]);point(e)
 };
 canvas.onpointermove=point;
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(active!==e.pointerId)return;
  if(e.type==='pointerup')point(e);
  active=null;
  if(!strokes.at(-1).length)strokes.pop();
  commit()
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 button('undo').onclick=()=>{if(active==null){strokes.pop();commit()}};
 button('clear').onclick=()=>{if(active==null){strokes=[];commit()}};
 button('heart').onclick=()=>{
  if(active!=null||strokes.length>=maxStrokes)return;
  const shape=heart();
  strokes.push(shape.strokes[0].map(([x,y])=>[.5+(x-.5)*shape.aspect/aspect,y]));
  commit()
 };
 button('done').onclick=()=>{
  panel.open=false;
  panel.querySelector('summary').focus({preventScroll:true})
 };
 return {
  show(drawing,line){
   active=null;strokes=drawing?.strokes.slice()||[];
   background(line);render();controls()
  },
  close(){active=null;cancelAnimationFrame(frame);strokes=[]},
  dispose(){
   this.close();image.onload=null;
   canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=null;
   canvas.onpointercancel=canvas.onlostpointercapture=canvas.oncontextmenu=null;
   for(const name of ['heart','undo','clear','done'])button(name).onclick=null;
   for(const ctx of [g,ground,mask,frost])ctx.canvas.width=ctx.canvas.height=1
  }
 }
}
