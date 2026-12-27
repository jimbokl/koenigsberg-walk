import {NoColorSpace,Vector3} from 'three';
const {hypot,min,max,floor,sin,cos,abs}=Math;

function sheet(canvasMap){
 let seed=3814;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 return canvasMap(512,512,g=>{
  g.fillStyle='#98b0cc';g.fillRect(0,0,512,512);
  // All strokes crossing a tile edge are repeated on the other side.
  function tile(x,y,r,paint){
   for(let u=x-512;u<512+r;u+=512)for(let v=y-512;v<512+r;v+=512){
    if(u< -r||v< -r)continue;
    g.save();g.translate(u,v);paint();g.restore()
   }
  }
  for(let i=0;i<620;i++){
   const x=rand()*512,y=rand()*512,r=2+rand()**3*109,scale=.35+rand()*.65;
   tile(x,y,r,()=>{
    g.rotate(.63);g.scale(1,scale);
    const p=g.createRadialGradient(0,0,0,0,0,r);
    p.addColorStop(0,i%3?'#d9f3ff2a':'#2c486b56');p.addColorStop(1,'#a4ced800');
    g.fillStyle=p;g.fillRect(-r,-r,r*2,r*2)
   })
  }
  function seam(x,y,a,n,branch){
   const path=new Path2D();path.moveTo(0,0);
   let u=0,v=0;
   for(let j=0;j<n;j++){
    a+=(rand()-.5)*.51;
    const k=2+rand()*7;
    u+=cos(a)*k;v+=sin(a)*k;path.lineTo(u,v);
    if(!branch&&rand()<.085)seam((x+u+512)%512,(y+v+512)%512,a+rand()*2-1,4+rand()*6,true)
   }
   tile(x,y,n*9,()=>{
    g.lineWidth=branch?.6:1.55;g.strokeStyle='#364f766f';g.stroke(path);
    g.translate(.52,.61);g.strokeStyle='#ebffffab';g.lineWidth=branch?.4:.86;g.stroke(path)
   })
  }
  for(let j=0;j<12;j++)seam(rand()*512,rand()*512,rand()*6.28,7+rand()*18,false);
  g.lineWidth=.54;g.strokeStyle='#eefbff73';
  for(let i=0;i<55;i++){
   const r=43+rand()*135,a=rand()*6.28,len=.2+rand();
   tile(rand()*512,rand()*512,r+3,()=>{
    g.beginPath();g.arc(0,0,r,a,a+len);g.stroke();
    if(i%3===0){g.beginPath();g.arc(0,0,r+2,a,a+len*.85);g.stroke()}
   })
  }
  const pixels=g.getImageData(0,0,512,512),d=pixels.data;
  for(let i=0;i<d.length;i+=4){
   const f=(rand()+rand()-1)*11;
   d[i]+=f;d[i+1]+=f;d[i+2]+=f
  }
  g.putImageData(pixels,0,0)
 },true)
}

// Only collect actual quay walls. The island uses bottom-bottom-top-top
// faces, the mainland uses bottom-top-top-bottom.
function banks(quay,island){
 const lines=[];
 for(const o of [quay,island.children.find(o=>o.name==='Остров@quay')]){
  if(!o)continue;
  const p=o.geometry.attributes.position;
  for(let i=0;i+3<p.count;i+=4){
   if(p.getY(i)>-3)continue;
   const j=i+(o===quay?3:1),x=p.getX(i),z=p.getZ(i),u=p.getX(j),v=p.getZ(j);
   if(hypot(x-u,z-v)>.25)lines.push({x,z,u,v})
  }
 }
 return lines
}
function shade(lines,bridges,canvasMap){
 const map=canvasMap(512,512,g=>{
  g.fillStyle='#fff';g.fillRect(0,0,512,512);
  g.translate(256,256);g.scale(512/1860,512/1860);
  g.lineCap='round';g.lineJoin='round';g.beginPath();
  for(const a of lines){g.moveTo(a.x,a.z);g.lineTo(a.u,a.v)}
  for(const w of [18,9,4]){
   g.lineWidth=w;g.strokeStyle='#13233e4f';g.stroke()
  }
  for(const a of bridges){
   const r=.93*a.radius;
   const p=g.createRadialGradient(a.x,a.z,0,a.x,a.z,r);
   p.addColorStop(0,'#000000c4');p.addColorStop(1,'#00000000');
   g.fillStyle=p;g.fillRect(a.x-r,a.z-r,2*r,2*r)
  }
  g.strokeStyle='#fff';g.lineWidth=16;g.strokeRect(-930,-930,1860,1860)
 });
 map.colorSpace=NoColorSpace;
 return map
}

// Find the nearest waterfront elevations once. Read a small version of each
// existing emissive mask, not the renderer or the screen. A reflected window
// is a diffused spot on the ice, not another render pass.
function lights(scene,island,lines,lamps){
 const cells=new Map(),samples=[];
 const key=(x,z)=>floor(x/32)+floor(z/32)*1024;
 for(const {x,z,u,v} of lines){
  const n=Math.ceil(hypot(u-x,v-z)/8);
  for(let i=0;i<n;i++){
   const f=(i+.5)/n,a=x+(u-x)*f,b=z+(v-z)*f;
   if(abs(a)>840||abs(b)>840)continue;
   const k=key(a,b);
   if(!cells.has(k))cells.set(k,[]);
   const p={x:a,z:b,score:34*34};
   cells.get(k).push(p);samples.push(p)
  }
 }
 const facades=[],images=new Map(),ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 // The exchange has modelled arched glazing instead of an emissive atlas.
 // Each tall pane has one triangle with the bottom edge and a high corner.
 const a=new Vector3(),b=new Vector3(),c=new Vector3();
 scene.traverse(o=>{
  if(o.material?.name!=='shade'||!o.geometry?.index)return;
  const {index,attributes:{position:p}}=o.geometry;
  for(let i=0;i<index.count;i+=3){
   a.fromBufferAttribute(p,index.getX(i)).applyMatrix4(o.matrixWorld);
   if(a.y<4||a.y>7||!cells.has(key(a.x,a.z)))continue;
   b.fromBufferAttribute(p,index.getX(i+1)).applyMatrix4(o.matrixWorld);
   c.fromBufferAttribute(p,index.getX(i+2)).applyMatrix4(o.matrixWorld);
   if(abs(a.y-b.y)>.1||c.y-a.y<6||a.distanceTo(b)<2)continue;
   const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5;
   facades.push({x,z,y:(a.y+c.y)*.5,brightness:.84,bankX:x+a.z-b.z,bankZ:z+b.x-a.x})
  }
 });
 ctx.canvas.width=ctx.canvas.height=128;
 for(const o of [...scene.children,...island.children]){
  const mask=o.material?.emissiveMap?.image,local=o.parent===island;
  if(!mask||!o.isMesh||!o.material.isMeshLambertMaterial||!mask.getContext)continue;
  if(local?!o.name.includes('@fac'):mask.width!==2048)continue;
  const {position:p,uv}=o.geometry.attributes;
  if(!uv||p.count%4)continue;
  if(!images.has(mask)){
   ctx.drawImage(mask,0,0,128,128);
   images.set(mask,ctx.getImageData(0,0,128,128).data)
  }
  for(let i=0;i<p.count;i+=4){
   const j=i+(local?1:3),low=p.getY(i),high=p.getY(i+2);
   if(high<6||high-low<3||low>8)continue;
   const x=p.getX(i),z=p.getZ(i),dx=p.getX(j)-x,dz=p.getZ(j)-z;
   const a=x+dx*.5,b=z+dz*.5;
   if(abs(a)>860||abs(b)>860)continue;
   const k=key(a,b),w=hypot(dx,dz);
   if(w<4)continue;
   let face;
   for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++){
    const row=cells.get(k+q*1024+r);
    if(!row)continue;
    for(const s of row){
     const u=s.x-a,v=s.z-b,along=(dx*u+dz*v)/w,d=u*u+v*v+along*along*2;
     if(d>=s.score)continue;
     s.score=d;
     face??={x,z,dx,dz,w,low,high,uv,i,j,pixels:images.get(mask)};
     s.face=face
    }
   }
  }
 }
 const selected=new Set();
 for(const {face:f,x,z} of samples){
  if(!f||selected.has(f))continue;
  selected.add(f);
  const {uv,i,j,pixels}=f;
  const bays=min(10,max(3,Math.round(f.w/3.5)));
  for(let k=0;k<bays;k++){
   const u=(k+.5)/bays;
   let lum=0,h=0;
   for(let row=0;row<12;row++)for(let col=-1;col<=1;col++){
    const a=uv.getX(i)+(uv.getX(j)-uv.getX(i))*(u+col*.25/bays);
    const b=uv.getY(i)+(uv.getY(i+2)-uv.getY(i))*(row+.5)/12;
    const value=pixels[((floor((1-b)*128)&127)*128+(floor(a*128)&127))*4];
    if(value>lum){lum=value;h=f.low+(f.high-f.low)*(row+.5)/12}
   }
   if(lum>62)facades.push({x:f.x+u*f.dx,z:f.z+u*f.dz,y:h,brightness:lum/255,bankX:x,bankZ:z})
  }
 }
 for(const l of lamps)if(l.bridge)facades.push({...l,brightness:1});
 return facades
}

export function frozenRiver(lake,quay,island,scene,lamps,bridges,canvasMap){
 const ice=lake.material,lines=banks(quay,island);
 const {width,height}=lake.geometry.parameters;
 if(!width||!height)return {};
 function project(map,size){
  map.repeat.set(width/size,height/size);
  map.offset.set((1-map.repeat.x)*.5,(1-map.repeat.y)*.5);
  return map
 }
 ice.map=project(sheet(canvasMap),31);
 ice.aoMap=project(shade(lines,bridges,canvasMap),1860);
 ice.color.setHex(0xdce9fa);
 ice.bumpMap=ice.map;ice.bumpScale=.035;ice.roughness=.51;ice.metalness=.025;ice.needsUpdate=true;
 let all,cx=Infinity,cz=Infinity;
 const nearby=[];
 function reflect(camera,hour,flat){
  const p=camera.position,y=lake.position.y,eye=p.y-y;
  if(hour<2||eye<.2||eye>64)return;
  all??=lights(scene,island,lines,lamps);
  if((cx-p.x)**2+(cz-p.z)**2>8**2){
   cx=p.x;cz=p.z;nearby.length=0;
   for(const l of all){
    const d=(l.x-p.x)**2+(l.z-p.z)**2;
    if(d<156**2){l.d=d;nearby.push(l)}
   }
   nearby.sort((a,b)=>a.d-b.d);nearby.length=min(nearby.length,220)
  }
  const intensity=(hour===2?.52:.68)*min(1,(64-eye)/30);
  for(const l of nearby){
   const dx=l.x-p.x,dz=l.z-p.z,d=hypot(dx,dz);
   if(d<4||d>148)continue;
   if(l.bankX!==undefined&&dx*(l.bankX-l.x)+dz*(l.bankZ-l.z)>0)continue;
   // Intersect the ray to the virtual image with the actual river plane.
   const k=eye/(eye+l.y-y),x=p.x+k*dx,z=p.z+k*dz;
   const length=min(k*d*.54,k*d*(3.45+.53*sin(l.x))/(eye+l.y-y));
   const width=(l.bridge?3.7:2.55+.33*cos(l.z))*k+.07;
   const a=intensity*l.brightness*min(1,(148-d)/53)*min(1,d/22);
   flat(3,x,y+.007,z,dx/d,dz/d,width,length,1,.48,.145,a)
  }
 }
 return {reflect}
}
