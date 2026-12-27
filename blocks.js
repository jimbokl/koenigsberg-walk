import {merchantProfile,merchantFront} from './history/altstadt.js';
import * as T from 'three';
export const K=100/40.938, X=x=>(x-940)*K,Z=z=>(z-760)*K,M=(x,z)=>[x/K+940,z/K+760];
let sd=92728;
export const rand=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296);
const pick=a=>a[Math.floor(rand()*a.length)],pi=Math.PI;
export function mesh(scene,g,m,shadow=true){
 let obj=new T.Mesh(g,m);obj.receiveShadow=true;obj.castShadow=shadow;scene.add(obj);return obj
}
// The generated town uses packed, indexed triangles with separate vertices
// for adjoining faces. Accumulate normals in the same precision as Three.
function finishGeometry(g){
 const p=g.attributes.position.array,indices=g.index.array;
 const normals=new Float32Array(p.length);
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
  const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2];
  const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2];
  const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
  for(let k=i;k<i+3;k++){
   const j=indices[k]*3;
   normals[j]+=nx;normals[j+1]+=ny;normals[j+2]+=nz
  }
 }
 let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
 for(let i=0;i<p.length;i+=3){
  const x=normals[i],y=normals[i+1],z=normals[i+2],inv=1/(Math.sqrt(x*x+y*y+z*z)||1);
  normals[i]=x*inv;normals[i+1]=y*inv;normals[i+2]=z*inv;
  minX=Math.min(minX,p[i]);maxX=Math.max(maxX,p[i]);
  minY=Math.min(minY,p[i+1]);maxY=Math.max(maxY,p[i+1]);
  minZ=Math.min(minZ,p[i+2]);maxZ=Math.max(maxZ,p[i+2])
 }
 g.setAttribute('normal',new T.BufferAttribute(normals,3));
 const cx=(minX+maxX)*.5,cy=(minY+maxY)*.5,cz=(minZ+maxZ)*.5;
 let r2=0;
 for(let i=0;i<p.length;i+=3){
  const x=p[i]-cx,y=p[i+1]-cy,z=p[i+2]-cz;
  r2=Math.max(r2,x*x+y*y+z*z)
 }
 g.boundingSphere=new T.Sphere(new T.Vector3(cx,cy,cz),Math.sqrt(r2))
}
export function batch(){
 const p=[],t=[],c=[],i=[],col=new T.Color();
 let previous;
 function face(points,color,uv,ao){
  const n=p.length/3;
  if(color!==previous||typeof color!=='number'){col.set(color);previous=color}
  for(let k=0;k<points.length;k++){
   const f=ao?.[k]??1,vertex=points[k],coord=uv?.[k];
   p.push(vertex[0],vertex[1],vertex[2]);
   if(coord)t.push(coord[0],coord[1]);else t.push(0,0);
   c.push(col.r*f,col.g*f,col.b*f);
   if(k>1)i.push(n,n+k-1,n+k)
  }
 }
 function box(x,y,z,w,h,d,color,angle=0,capTop=true){
  const a=Math.cos(angle),b=Math.sin(angle);
  const x1=w*a/2,z1=w*b/2,x2=d*b/2,z2=d*a/2;
  const v=(u,r,H)=>[x+(u*x1-r*x2),H,z+(u*z1+r*z2)];
  const low=[v(-1,-1,y),v(1,-1,y),v(1,1,y),v(-1,1,y)];
  const high=low.map(([u,_,r])=>[u,y+h,r]);
  for(let k=0;k<4;k++){
   const j=(k+1)%4;face([low[k],high[k],high[j],low[j]],color,null,[.67,1,1,.67])
  }
  face(capTop?[high[3],high[2],high[1],high[0]]:low,color)
 }
 function done(scene,m,shadow=true){
  if(!i.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(t,2));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(i);finishGeometry(g);return mesh(scene,g,m,shadow)
 }
 return {face,box,done}
}

export const material=(o={})=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,...o});
export const pavement=(p)=>[X(p[0]),Z(p[1])];
export function corners(a){const b=[];for(let j=0;j<a.length;j+=2)b.push(new T.Vector2(X(a[j]),Z(a[j+1])));return b}
export function floor(dst,r,h,color,scale=3){
 const [edge,...holes]=r.map(corners),tris=T.ShapeUtils.triangulateShape(edge,holes),v=[edge,...holes].flat();
 for(let tri of tris){
  const pts=tri.map(i=>v[i]);dst.face(pts.map(e=>[e.x,h,e.y]),color,pts.map(e=>[e.x/scale,e.y/scale]))
 }
}
import {facades} from './facades.js';
import {townhouses} from './townhouses.js';
const mix=(p,q,t=.5)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const V=(a,h)=>[a[0],h,a[1]];
export async function buildBlocks(scene,data,tex,progress,nav,tracks){
 const merchantWalls=batch(),merchantLight=batch();
 const houses=townhouses(scene,nav,tracks,batch,material);
 // Advance past the old atlas generator's 525233 draws in one LCG step.
 // This leaves all existing heights, peaks and surrounding street life in place.
 sd=(Math.imul(sd,1061474765)+792677135)>>>0;
 const [map,mask,lit]=facades(),walls=material({map,emissiveMap:mask,emissive:0xffe6c6,emissiveIntensity:0}),roof=material({map:tex.tile}),extra=material();
 const warm=[0xb45532,0xc1653b,0x96432d,0xaf5936,0xc3744d,0x8c4c34,0x755446,0x4c5153,0x62625d,0x994832];
 const groups=new Map();
 for(let n=0;n<data.lots.length;n++){
  let row=data.lots[n],key=Math.floor(X(row[1])/240)+':'+Math.floor(Z(row[2])/240);
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row)
 }
 roof.color.setRGB(6.7,6.1,5.9);
 const blocks=[],details={smoke:[],shops:[],fronts:[]};
 let t=performance.now();
 for(let rows of groups.values()){
  const w=batch(),r=batch(),e=batch();let cx=0,cz=0;
  for(let row of rows){
   let p=[];for(let j=1;j<row.length;j+=2)p.push([X(row[j]),Z(row[j+1])]);
   const center=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0]);cx+=center[0];cz+=center[1];
   const dist=Math.hypot(...center),near=dist<1000,attr=row[0];
   let h=(attr?15.6:dist<750?10.4:7.1)+rand()*(near?6.7:7.5),hh=3.8+rand()*3.7;
   let ix=Math.floor(rand()*16),color=pick([0xfffaf0,0xffedde,0xeeeae3,0xf5f2ee,0xe3e6e2,0xfdf6f2]),tile=pick(warm);
   // A317: round upper bay on the corner facing the Holzbrücke.
   if(row[1]===1009.15&&row[2]===852.43&&p.length===4){
    h=16.25;hh=4.4;cornerBay(e,...p[3],h)
   }
   const profile=merchantProfile(row);
   let at=rand()>.43?0:1;
   if(profile){
    h=profile.height;hh=profile.rise;
    at=(profile.front+(profile.kind==='press'||profile.kind==='volutes'?0:1))%2;
    merchantFront(merchantWalls,merchantLight,p[profile.front],p[(profile.front+1)%4],profile)
   }
   let A=p[at],B=p[at+1],C=p[(at+2)%p.length],D=p[(at+3)%p.length],l=mix(A,B),o=mix(C,D);
   if(p.length===4&&len(l,o)<6){at=1-at;A=p[at];B=p[at+1];C=p[at+2];D=p[(at+3)%4];l=mix(A,B);o=mix(C,D)}
   let hip=rand()>.56?.20:.01,L=mix(l,o,hip),O=mix(o,l,hip);
   if(profile&&(profile.kind==='press'||profile.kind==='volutes')){
    hip=.01;L=mix(l,o,hip);O=mix(o,l,hip)
   }
   // A narrow corner house wraps one material around both street fronts.
   const corner=p.length===4&&p.every((q,i)=>len(q,p[(i+1)%4])<21);
   let streetStyle=null;
   for(let k=0;k<p.length;k++){
    let u=p[k],v=p[(k+1)%p.length],size=len(u,v),m=mix(u,v);
    const N=Math.max(1,Math.round(size/14)),gableIndex=(k+4-at)%4;
    const gableStreet=p.length===4&&gableIndex%2===0&&hip<.05;
    if(profile?.front!==k)for(let j=0;j<N;j++){
     let s=mix(u,v,j/N),f=mix(u,v,(j+1)/N);
     const angle=Math.atan2(f[1]-s[1],f[0]-s[0]);
     const normal=(m[0]-center[0])*Math.sin(angle)-(m[1]-center[1])*Math.cos(angle)>0?1:-1;
     const initial=(ix+(k%2)*3+j*7)%16;
     const choice=streetStyle??(near&&size>6?houses.choose(s,f,initial,angle,normal):null);
     if(corner)streetStyle=choice;
     const style=choice??(corner?ix:initial);
     const a=(style%4)/4,b=1-(Math.floor(style/4)+1)/4;
     const uv=[[a+.248,b+.001],[a+.248,b+.248],[a+.002,b+.248],[a+.002,b+.001]];
     // Keep the window grid attached to this exact stretch of wall.
     if(near&&size>6){
      const theta=angle,nx=Math.sin(theta),nz=-Math.cos(theta),side=normal;
      const seed=(Math.abs(Math.round(s[0]*137+f[1]*79))+style*5+k*13+j*23)>>>0;
      houses.dress(s,f,h,theta,side,style,seed,gableStreet&&N===1?hh:0);
      if(style%4!==0){
       const [x,z]=mix(s,f);
       details.shops.push({x:x+nx*side*.94,z:z+nz*side*.94,theta,width:size/N,seed})
      }
      const [x,z]=mix(s,f);
      if(h>=8&&nav.cell(x+nx*side*1.6,z+nz*side*1.6)!==3)
       details.fronts.push({x,z,nx:nx*side,nz:nz*side,w:size/N,h,seed,style,lit:lit[style],side})
     }
     w.face([V(s,-.08),V(s,h),V(f,h),V(f,-.08)],color,uv,[.62,1,1,.62])
    }
    const ridge=p.length===4?[L,L,O,O].map(q=>V(q,h+hh)):null;
    let j=(k+4-at)%4,peak=p.length===4?ridge[j]:V(center,h+hh);
    let pts=[V(u,h),peak,V(v,h)],H=Math.min(3,size/5);
    if(p.length===4&&j%2===1)pts.splice(2,0,ridge[(j+1)%4]);
    const gable=p.length===4&&j%2===0&&hip<.05;
    let uvR=pts.length===4?[[0,0],[0,1.3],[H,1.3],[H,0]]:[[0,0],[H/2,1.3],[H,0]];
    if(!gable||profile?.front!==k)r.face(pts,gable?0xd2b491:tile,uvR,[.81,1,1,.81]);
    if(near&&size>6){
     let ang=Math.atan2(v[1]-u[1],v[0]-u[0]),dx=Math.sin(ang),dz=-Math.cos(ang);
     e.box(m[0],h-.28,m[1],size+.09,.29,.49,0x726055,ang);
     if(dist<630){
      e.box(m[0]+dx*.4,-.01,m[1]+dz*.4,size+.05,.14,1.22,0xae9e87,ang);
      if(ix%4!==0&&rand()>.67){
       rand(); // Preserve original layout when the old solid awning is replaced.
      }
     }
    }
   }
   if(near&&p.length===4){
    let m=mix(L,O,.29),ang=Math.atan2(o[1]-l[1],o[0]-l[0]);
    if(details.smoke.length%2===0||ix%3===0)details.smoke.push({x:m[0],y:h+hh+1.33,z:m[1],seed:details.smoke.length*7+ix});
    e.box(m[0],h+hh-2.6,m[1],.96,3.8,.78,0x795141,ang);e.box(m[0],h+hh+1.15,m[1],1.2,.23,.98,0xb5a089,ang);
    if(dist<650)for(let [u,v] of [[B,C],[D,A]]){
     if(len(u,v)>9&&rand()>.28){
      let m=mix(mix(u,v,.59),center,.245),ang=Math.atan2(v[1]-u[1],v[0]-u[0]);
      e.box(m[0],h+.1,m[1],1.91,2.1,2.24,0xc7ae91,ang);e.box(m[0]+Math.sin(ang)*1.13,h+.43,m[1]-Math.cos(ang)*1.13,1.22,1.52,.045,0x423e39,ang);
      e.box(m[0],h+2.18,m[1],2.42,.23,2.55,0x653f33,ang)
     }
    }
   }
  }
  blocks.push([cx/rows.length,cz/rows.length,w.done(scene,walls),r.done(scene,roof),e.done(scene,extra)]);
  if(performance.now()-t>40){progress(blocks.length/groups.size);await new Promise(r=>setTimeout(r,0));t=performance.now()}
 }
 // Local, seeded limewash grain. The rest of the city keeps its original atlas.
 const pixels=new Uint8Array(256*256*4);
 let noise=515;
 for(let j=0;j<pixels.length;j+=4){
  noise=(Math.imul(noise,1664525)+1013904223)>>>0;
  const shade=229+(noise>>>27)*.81;
  pixels[j]=pixels[j+1]=pixels[j+2]=shade;pixels[j+3]=255
 }
 const grain=new T.DataTexture(pixels,256,256);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;
 grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;
 const historical=merchantWalls.done(scene,material({map:grain}));
 if(historical){
  historical.name='Альтштадт · Типография и торговые дома';
  const {uv,position:p}=historical.geometry.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)-p.getZ(i))/8,p.getY(i)/7)
 }
 const merchantGlass=material({emissive:0xffae5f,emissiveIntensity:0});
 merchantLight.done(scene,merchantGlass);
 return {walls,roof,blocks,details,merchantGlass,cullHouses:houses.finishBatches()}
}

// An approximate corner footprint on the plan. Keep the shop entrance
// unobstructed. Stone bands tie all the upper windows into a single bay.
function cornerBay(dst,x,z,h){
 const stone=0xd9c4a4,brick=0x9e593c,slate=0x4a514f,brass=0xb1874b;
 const at=(a,y,r)=>[x+Math.cos(a*pi/6)*r,y,z+Math.sin(a*pi/6)*r];
 function ring(y,end,r,top,color){
  for(let i=0;i<12;i++)
   dst.face([at(i,y,r),at(i,end,top),at(i+1,end,top),at(i+1,y,r)],color,null,[.67,1,1,.67])
 }
 ring(3.21,4.32,.19,1.94,brick);
 ring(4.32,h,1.95,1.95,stone);
 for(let y of [4.32,8.36,12.4,16.3]){
  ring(y,y+.21,2.13,2.13,stone);
  if(y>h)break;
  ring(y+.21,y+.79,1.99,1.99,brick);
  for(let i=0;i<12;i++){
   for(let [a,b] of [[.095,.478],[.52,.905]])
    dst.face([at(i+a,y+.96,2),at(i+a,y+3.46,2),at(i+b,y+3.46,2),at(i+b,y+.96,2)],0x3e4d4d);
   ringBar(i,y+2.9)
  }
 }
 function ringBar(i,y){dst.face([at(i,y,2.03),at(i,y+.093,2.03),at(i+1,y+.093,2.03),at(i+1,y,2.03)],stone)}
 ring(h+.18,h+1.23,2.36,1.37,slate);
 ring(h+1.23,h+2.69,1.26,1.26,stone);
 for(let i=0;i<12;i++)dst.face([at(i+.14,h+1.33,1.3),at(i+.14,h+2.61,1.3),at(i+.86,h+2.61,1.3),at(i+.86,h+1.33,1.3)],0x473e35);
 ring(h+2.69,h+3.69,1.65,.42,slate);ring(h+3.69,h+5.23,.42,.04,slate);
 ring(h+5.21,h+5.52,.14,.12,brass);ring(h+5.52,h+6.32,.04,.02,brass)
}
