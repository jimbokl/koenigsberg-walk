// The front pane is 80 cm from the eye. Local X runs across the tram.
// Match the stanchions in cab.js and the existing ice in street.js. The
// native camera follows each bend with a little lag, so reproject every frame.
const {cos,sin,round,min,max,hypot,sqrt}=Math;
export const clamp=x=>min(1,max(0,x));
function layer(w=1,h=1){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 return canvas.getContext('2d')
}
function resize(g,w,h){
 w=max(round(w),1);h=max(round(h),1);
 if(w===g.canvas.width&&h===g.canvas.height)return false;
 g.canvas.width=w;g.canvas.height=h;
 return true
}
function view(state,camera,w,h){
 const angle=state.vehicle.a-state.yaw,c=cos(angle),s=sin(angle);
 const f=h/2*camera.projectionMatrix.elements[5];
 function project(x,y,d=.802){
  const k=f/(c*d-s*x);
  return [w/2+k*(x*c+s*d),h/2-k*y,k]
 }
 const [l,yl,kl]=project(-.594,.43),[r,yr,kr]=project(.594,.43);
 const top=max(yl,yr,0),left=max(l,0),right=min(r,w);
 // The brake and controller sit in front of the bottom of the glass.
 const base=h/2+f*.206;
 const pad={x:left,y:top,w:right-left,h:base-top};
 const a=.39-state.vehicle.controller*1.14;
 const grip=project(-.276+.304*cos(a),-.15,.64+.304*sin(a));
 return {l,r,yl,yr,kl,kr,pad,grip,f}
}
export function fit(box,aspect){
 const {x,y,w,h}=box;
 const height=min(h,w/aspect),width=height*aspect;
 return {x:x+(w-width)*.5,y:y+(h-height)*.5,w:width,h:height}
}

// A rounded finger pad. The narrow grooves hold water even on a fresh line.
export function finger(){
 const g=layer(96,96),a=g.createRadialGradient(48,48,0,48,48,48);
 for(const [t,o] of [[0,1],[.5,.99],[.61,.91],[.67,.67],[.7,.54],[.74,.65],[.79,.31],[.82,.18],[.855,.28],[.93,.035],[1,0]])
  a.addColorStop(t,'rgba(215,237,251,'+o+')');
 g.fillStyle=a;g.fillRect(0,0,96,96);return g.canvas
}
export function brush(g,dab,points,r,portion,w,h){
 let ox,oy;
 // Quadratic interpolation through the midpoints keeps rapid, sparsely
 // sampled touch strokes soft. A tap leaves a single wet fingerprint.
 const end=portion*points.length;
 for(let i=0;i<points.length&&i<=end;i++){
  const p=points[i],a=points[i-1]||p,b=points[i+1]||p;
  const x=p[0]*w,y=p[1]*h;
  const dx=(a[0]*w-x)/2,dy=(a[1]*h-y)/2,ex=(b[0]*w-x)/2,ey=(b[1]*h-y)/2;
  // Bound work even for a hand-edited link alternating opposite corners.
  const length=hypot(dx,dy)+hypot(ex,ey);
  const count=min(60,max(1,Math.ceil(length/(r*.24))));
  // Limit rounding to a fraction of a fingertip. Collinear points are
  // simplified for the URL, so adjacent samples can be very far apart.
  const corner=1-min(1,1.3*r/(length||r));
  for(let k=0;k<=count;k++){
   const t=k/count;
   if(i+t>end&&points.length>1)break;
   const cut=min(t,1-t)**2*corner,prev=(1-t)**2-cut,next=t*t-cut;
   const u=x+dx*prev+ex*next,v=y+dy*prev+ey*next;
   if(ox!==undefined&&hypot(u-ox,v-oy)<r*.13)continue;
   const radius=r*(.96+.065*sin(i*.57+t*.57)+.035*sin(.055*v+.037*u));
   g.drawImage(dab,u+r-radius,v+r-radius,radius*2,radius*2);
   ox=u;oy=v
  }
 }
}

export function pane(canvas,world,state){
 const g=canvas.getContext('2d'),mid=layer(),soft=layer(),mask=layer(),dab=finger();
 const image=new Image(),lite=()=>world.getQuality()==='low';
 image.src=new URL(lite()?'./mist.webp':'./rime.webp',import.meta.url);
 let cache,css,margin;
 function renderMask({strokes,aspect,progress,revision}){
  if(cache===revision)return;
  cache=revision;
  const size=lite()?420:764,scale=size/Math.max(1,aspect);
  const width=scale*aspect,height=scale;
  const r=margin=min(width,height)*.049;
  resize(mask,width+2*r,height+2*r);
  mask.clearRect(0,0,mask.canvas.width,mask.canvas.height);
  // Share out replay time by length, leaving a short beat between strokes.
  let budget=progress*(strokes.reduce((n,s)=>n+s.length+3,0));
  for(let i=0;i<strokes.length&&budget>0;i++){
   const stroke=strokes[i];
   brush(mask,dab,stroke,r,min(1,budget/stroke.length),width,height);
   budget-=stroke.length+3
  }
 }
 function render(art){
  const low=lite();
  const W=innerWidth,H=innerHeight,k=min(devicePixelRatio,low?1:1.75,sqrt((low?450000:1510000)/(W*H)));
  resize(g,W*k,H*k);
  const {width:w,height:h}=canvas;
  const {l,r,yl,yr,kl,kr,pad,grip,f}=view(state,world.camera,w,h);
  css={x:pad.x*W/w,y:pad.y*H/h,w:pad.w*W/w,h:pad.h*H/h};
  const src=world.canvas;
  // Both renderers discard the framebuffer after this task. Reduce in two
  // passes, so tiny light sources survive diffusion. No pixel readback.
  const blur=max(4,f/(low?71:82));
  resize(mid,w/blur*3,h/blur*3);
  resize(soft,w/blur,h/blur);
  mid.drawImage(src,0,0,mid.canvas.width,mid.canvas.height);
  soft.drawImage(mid.canvas,0,0,soft.canvas.width,soft.canvas.height);
  g.clearRect(0,0,w,h);
  g.save();
  g.beginPath();g.moveTo(l,yl);g.lineTo(r,yr);
  g.lineTo(r,yr+.867*kr);g.lineTo(l,yl+.867*kl);g.closePath();g.clip();
  g.globalAlpha=.76;g.drawImage(soft.canvas,0,0,w,h);
  g.globalAlpha=1;
  if(image.naturalWidth){
   const dh=.867*(kl+kr)*.5;
   g.save();g.transform(1,(yr-yl)/(r-l),0,1,l,yl);
   g.drawImage(image,0,0,r-l,dh);g.restore()
  }else{
   g.fillStyle='rgba(195,218,237,.37)';g.fillRect(0,0,w,h)
  }
  if(art.strokes.length&&art.fade>0){
   renderMask(art);
   const p=fit(pad,art.aspect);
   const m=margin*p.w/(mask.canvas.width-2*margin);
   p.x-=m;p.y-=m;p.w+=2*m;p.h+=2*m;
   const d=min(p.w,p.h)*.005;
   // Water displaced by the fingertip catches the light on the lower lip.
   g.globalAlpha=.64*art.fade;
   g.drawImage(mask.canvas,p.x-d*.55,p.y+d,p.w,p.h);
   g.globalCompositeOperation='destination-out';g.globalAlpha=art.fade;
   g.drawImage(mask.canvas,p.x,p.y,p.w,p.h)
  }
  g.globalCompositeOperation='destination-in';g.globalAlpha=1;
  // The film thins just before it meets the brass seals. This small fade
  // lets the original geometric rim and fern ice show through.
  const sides=g.createLinearGradient(l,0,r,0);
  for(const [x,a] of [[0,0],[.007,.5],[.023,1],[.977,1],[.993,.5],[1,0]])
   sides.addColorStop(x,'rgba(0,0,0,'+a+')');
  g.fillStyle=sides;g.fillRect(0,0,w,h);
  const slope=(yr-yl)/(r-l),edgeWidth=.017*(r-l);
  const rim=g.createLinearGradient(l,yl,l-slope*edgeWidth,yl+edgeWidth);
  rim.addColorStop(0,'transparent');rim.addColorStop(1,'#000');
  g.fillStyle=rim;g.fillRect(0,0,w,h);
  const edge=g.createLinearGradient(0,h/2+f*.1,0,h/2+f*.415);
  edge.addColorStop(0,'#000');edge.addColorStop(.55,'rgba(0,0,0,.7)');edge.addColorStop(1,'transparent');
  g.fillStyle=edge;g.fillRect(0,0,w,h);
  const [x,y,z]=grip;
  g.globalCompositeOperation='destination-out';
  g.fillStyle='#000';g.beginPath();g.arc(x,y,z*.036,Math.PI,0);
  g.lineTo(x+.033*z,y+.169*z);g.lineTo(x-.033*z,y+.169*z);g.fill();
  g.restore()
 }
 return {render,box:()=>css}
}
