import * as T from 'three';
export const K=100/40.938, X=x=>(x-940)*K,Z=z=>(z-760)*K,M=(x,z)=>[x/K+940,z/K+760];
let sd=92728;
export const rand=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296);
const pick=a=>a[Math.floor(rand()*a.length)],pi=Math.PI;
export function mesh(scene,g,m,shadow=true){
 let obj=new T.Mesh(g,m);obj.receiveShadow=true;obj.castShadow=shadow;scene.add(obj);return obj
}
export function batch(){
 const p=[],t=[],c=[],i=[],col=new T.Color();
 function face(points,color,uv,ao){
  const n=p.length/3;col.set(color);
  for(let k=0;k<points.length;k++){
   let f=ao?.[k]??1;p.push(...points[k]);t.push(...(uv?.[k]??[0,0]));c.push(col.r*f,col.g*f,col.b*f);
   if(k>1)i.push(n,n+k-1,n+k)
  }
 }
 function box(x,y,z,w,h,d,color,angle=0){
  let a=Math.cos(angle),b=Math.sin(angle),v=[];
  for(let H of [y,y+h])for(let [u,r] of [[-1,-1],[1,-1],[1,1],[-1,1]])v.push([x+(u*w*a-r*d*b)/2,H,z+(u*w*b+r*d*a)/2]);
  for(let k=0;k<4;k++){let j=(k+1)%4;face([v[k],v[k+4],v[j+4],v[j]],color,null,[.67,1,1,.67])}
  face([v[7],v[6],v[5],v[4]],color)
 }
 function done(scene,m,shadow=true){
  if(!i.length)return;
  let g=new T.BufferGeometry();
  for(let [key,ar,num] of [['position',p,3],['uv',t,2],['color',c,3]])g.setAttribute(key,new T.Float32BufferAttribute(ar,num));
  g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();return mesh(scene,g,m,shadow)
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
// Draw into the existing emissive map. Never consume the street layout RNG here.
function interior(g,x,y,w,seed){
 g.save();g.translate(x,y);
 g.beginPath();
 for(let side of [-1,1])for(let [t,h] of [[4,16],[24,21],[49,21]])
  g.rect(side<0?-w/2+4:4,t,w/2-7,h);
 g.clip();
 const k=seed%7,side=seed%2?1:-1;
 g.scale(side,1);
 g.fillStyle='#42241377';
 g.fillRect(-28,0,9+(seed%6),70);g.fillRect(18,0,12,70);
 g.fillStyle='#43231b';
 function oval(x,y,w,h){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
 if(k===0){ // Spruce and candles
  for(let i=0;i<4;i++){let p=19+i*9;g.beginPath();g.moveTo(-8,p);g.lineTo(-14-i*3,p+17);g.lineTo(-2+i*3,p+17);g.fill()}
  g.fillStyle='#fff9b7';for(let i=0;i<9;i++)oval(-8+Math.sin(i*2)*i,28+4*i,1.3,1.3)
 }else if(k===1){ // Cat on the sill
  oval(12,65,6,9);oval(12,55,5,4);
  for(let i of [7,14]){g.beginPath();g.moveTo(i,56);g.lineTo(i,48);g.lineTo(i+4,55);g.fill()}
 }else if(k===2){
  for(let i=0;i<5;i++){g.fillRect(7,12*i+12,21,3);for(let n=0;n<3;n++)g.fillRect(8+n*5,12*i+5+n,4,8-n)}
 }else if(k===3||k===4){
  g.fillRect(-22,57,38,5);
  for(let i of k===3?[-13,14]:[-13]){oval(i,39,5,6);oval(i,55,8,11)}
  g.fillStyle='#fff9cd';g.fillRect(5,46,2,11);oval(6,43,2,3)
 }else if(k===5){
  g.fillRect(-12,33,2,38);g.fillStyle='#fcf1ac';g.beginPath();g.moveTo(-17,24);g.lineTo(-5,24);g.lineTo(-1,37);g.lineTo(-21,37);g.fill()
 }
 g.restore()
}
// Sixteen drawn shopfronts. The same UVs index the warm window mask after dusk.
function facades(){
 const canvases=[0,1].map(()=>{let a=document.createElement('canvas');a.width=a.height=2048;return a});
 const [g,m]=canvases.map(c=>c.getContext('2d')),lit=Array.from({length:16},()=>[]);
 m.fillStyle='#000';m.fillRect(0,0,2048,2048);
 const names=['APOTHEKE','BUCHHANDLUNG','KAFFEE','CONDITOREI','GASTHAUS','WEINHANDLUNG','UHREN','SCHUHE','BÄCKEREI','KAUFMANN','HOTEL','DROGERIE','CIGARREN','SCHNEIDER','PAPIER','BÄCKEREI'];
 for(let index=0;index<16;index++){
  let b=index%4*512,d=(index>>2)*512;
  const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(b+x,d+y,w,h)};
  const stone=pick(['#dfcdb0','#d3c09d','#c5b7a3','#e5dbbf','#ceb196','#c48f6b','#dfba8a','#e8d3ad','#b4bebe','#b6bbab','#be8b6a']);
  const trim=pick(['#e6d9bb','#eee1c8','#f4e3bf','#d0b998']);
  const frame=pick(['#534336','#e3d1ba','#a5947a','#ebe3d5']),shop=pick(['#253d36','#564434','#612f26','#36444a','#452b23']);
  r(0,0,512,512,stone);
  if(index%5===1)for(let y=0;y<486;y+=6)for(let x=0;x<512;x+=13)r(x+(y%12?5:0),y,11,5,'rgba(87,46,16,'+rand()*.28+')');
  for(let n=0;n<6400;n++)r(rand()*507,rand()*487,rand()*4,rand()*5,rand()>.5?'#fff1':'#3211');
  for(let i=0;i<4;i++){
   let y=i*118+5;
   r(0,y,512,9,'#36261c24');r(0,y,512,4,trim);
   for(let x of [7,493]){r(x,y,12,116,'#442e1940');r(x-2,y,10,115,trim)}
   for(let j=0;j<4;j++){
    const x=77+j*119,w=pick([54,57,58]),h=71,top=y+22;
    r(x-w/2-7,top-5,w+17,h+16,'#4e302960');r(x-w/2-6,top-5,w+12,h+10,trim);
    r(x-w/2,top,w,h,'#332922');r(x-w/2+2,top+2,w-4,h-4,frame);
    const bulb=rand()<.43?pick(['#ffcc7b','#f4a54d','#fbe5ba','#b07b42']):null;
    for(let k=0;k<2;k++)for(let y0 of [0,20,45]){
     let x0=x-w/2+k*w/2+4;
     if(bulb){m.fillStyle=bulb;m.fillRect(b+x0,d+top+y0+4,w/2-7,y0===0?16:21)}
     r(x0,top+y0+4,w/2-7,y0===0?16:21,pick(['#485456','#5a6869','#384246','#312e2c','#6c7776','#293538']));
     r(x0,top+y0+4,w/2-7,3,'#191a1a66');r(x0+2,top+y0+9,3,11,'#ffffff28');
    }
    if(bulb&&i<3){
     const n=index*16+i*4+j;
     interior(m,b+x,d+top,w,n);
     lit[index].push({x,y:top+36,w})
    }
    r(x-40,top+h+3,80,5,'#493522');r(x-41,top+h,81,5,trim);
    r(x-36,top-11,72,5,'#54392a6e');r(x-38,top-12,76,4,trim);
    if(index%3===0)for(let k of [-1,1]){r(x+k*43-8,top,15,h,'#455849');for(let s=5;s<h;s+=5)r(x+k*43-7,top+s,13,1,'#192e22')}
   }
  }
  r(0,477,512,35,'#736152');r(0,480,512,4,trim);
  if(index%4!==0){
   r(0,355,512,157,shop);r(0,357,512,6,'#171714');r(0,365,512,3,'#ba9b69');r(0,398,512,2,'#b6905c');
   g.font='400 26px Koenigsberg, Georgia';g.textAlign='center';g.fillStyle='#fae1ac';g.fillText(names[index].split('').join(' '),b+256,d+391,455);
   for(let [x,w] of [[17,183],[220,73],[312,183]]){
    r(x-3,406,w+6,91,'#b48a52');r(x-1,408,w+2,86,'#171b17');r(x+3,411,w-6,77,'#516063');
    let rd=g.createLinearGradient(0,d+411,0,d+493);rd.addColorStop(0,'#1b2020');rd.addColorStop(.4,'#59615d');rd.addColorStop(1,'#272320');r(x+3,411,w-6,77,rd);
    const light=m.createLinearGradient(0,d+410,0,d+488);light.addColorStop(0,'#ac6329');light.addColorStop(.52,'#fdb957');light.addColorStop(1,'#844526');
    for(let j=0;j<4;j++){
     const px=b+x+w*j/4+3;
     m.fillStyle=light;m.fillRect(px,d+413,w/4-6,13);m.fillRect(px,d+431,w/4-6,54);
     m.fillStyle='#73361a';m.fillRect(px+1,d+471-j%2*4,w/4-8,16);
     if(w>100){
      m.fillStyle='#ffde9a';m.fillRect(px+11,d+436,8,7);
      m.fillStyle='#421c08';m.fillRect(px+4,d+464+j%3,6,9)
     }
    }
    for(let k=0;k<12;k++)r(x+rand()*(w-22),472+rand()*12,12,9,pick(['#875d42','#bbb29a','#9b8954']));
    for(let k=1;k<4;k++)r(x+k*w/4-2,410,4,79,shop);
    r(x,427,w,4,shop);r(x+2,411,w-4,3,'#0006')
   }
   r(222,475,69,32,shop);r(223,506,64,5,trim);r(282,458,3,12,'#ffc77a')
  }else{
   r(212,379,86,133,trim);r(221,388,69,124,'#4b3929');r(225,393,61,24,'#25272a');
   for(let x of [229,257]){r(x,428,23,66,'#291c13');r(x+2,431,18,60,'#553e2d')}
  }
  r(0,0,512,16,'#2223');r(0,0,512,7,'#523c2e90')
 }
 return [...canvases.map(a=>{let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}),lit]
}
const mix=(p,q,t=.5)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const V=(a,h)=>[a[0],h,a[1]];
export async function buildBlocks(scene,data,tex,progress){
 const [map,mask,lit]=facades(),walls=material({map,emissiveMap:mask,emissive:0xffe6c6,emissiveIntensity:0}),roof=material({map:tex.tile}),extra=material(),tiles=new Map();
 const warm=[0xb45532,0xc1653b,0x96432d,0xaf5936,0xc3744d,0x8c4c34,0x755446,0x4c5153,0x62625d,0x994832];
 const groups=new Map();
 for(let n=0;n<data.lots.length;n++){
  let row=data.lots[n],key=Math.floor(X(row[1])/240)+':'+Math.floor(Z(row[2])/240);
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row)
 }
 roof.color.setRGB(6.7,6.1,5.9);
 const blocks=[],details={smoke:[],shops:[],rooms:[]};
 let t=performance.now();
 for(let rows of groups.values()){
  const w=batch(),r=batch(),e=batch();let cx=0,cz=0;
  for(let row of rows){
   let p=[];for(let j=1;j<row.length;j+=2)p.push([X(row[j]),Z(row[j+1])]);
   const center=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0]);cx+=center[0];cz+=center[1];
   const dist=Math.hypot(...center),near=dist<1000,attr=row[0];
   let h=(attr?15.6:dist<750?10.4:7.1)+rand()*(near?6.7:7.5),hh=3.8+rand()*3.7;
   let ix=Math.floor(rand()*16),color=pick([0xfffaf0,0xffedde,0xeeeae3,0xf5f2ee,0xe3e6e2,0xfdf6f2]),tile=pick(warm);
   let a=(ix%4)/4,b=1-(Math.floor(ix/4)+1)/4,roofPts=[],at=rand()>.43?0:1;
   let A=p[at],B=p[at+1],C=p[(at+2)%p.length],D=p[(at+3)%p.length],l=mix(A,B),o=mix(C,D);
   if(p.length===4&&len(l,o)<6){at=1-at;A=p[at];B=p[at+1];C=p[at+2];D=p[(at+3)%4];l=mix(A,B);o=mix(C,D)}
   let hip=rand()>.56?.20:.01,L=mix(l,o,hip),O=mix(o,l,hip);
   for(let k=0;k<p.length;k++){
    let u=p[k],v=p[(k+1)%p.length],size=len(u,v),m=mix(u,v);
    let uv=[[a+.248,b+.001],[a+.248,b+.248],[a+.002,b+.248],[a+.002,b+.001]];
    let N=Math.max(1,Math.round(size/15));
    for(let j=0;j<N;j++){
     let s=mix(u,v,j/N),f=mix(u,v,(j+1)/N);
     // Reverse the same UV interpolation to pin room animations to lit casements.
     if(near&&size>6){
      const theta=Math.atan2(f[1]-s[1],f[0]-s[0]);
      const nx=Math.sin(theta),nz=-Math.cos(theta),side=(m[0]-center[0])*nx+(m[1]-center[1])*nz>0?1:-1;
      const seed=details.rooms.length*37+ix*5+k*13+j*23;
      if(ix%4!==0){
       const [x,z]=mix(s,f);
       details.shops.push({x:x+nx*side*.94,z:z+nz*side*.94,theta,width:size/N,seed})
      }
      const cell=lit[ix][seed%lit[ix].length];
      if(cell){
       const [x,z]=mix(f,s,(cell.x-4)/504);
       details.rooms.push({x:x+nx*side*.027,z:z+nz*side*.027,y:h-(cell.y-4)*(h+.08)/506,
        width:(cell.w-7)*size/(N*504),height:66*(h+.08)/506,theta,seed})
      }
     }
     w.face([V(s,-.08),V(s,h),V(f,h),V(f,-.08)],color,uv,[.62,1,1,.62])
    }
    const ridge=p.length===4?[L,L,O,O].map(q=>V(q,h+hh)):null;
    let j=(k+4-at)%4,peak=p.length===4?ridge[j]:V(center,h+hh);
    let pts=[V(u,h),peak,V(v,h)],H=Math.min(3,size/5);
    if(p.length===4&&j%2===1)pts.splice(2,0,ridge[(j+1)%4]);
    const gable=p.length===4&&j%2===0&&hip<.05;
    let uvR=pts.length===4?[[0,0],[0,1.3],[H,1.3],[H,0]]:[[0,0],[H/2,1.3],[H,0]];
    r.face(pts,gable?0xd2b491:tile,uvR,[.81,1,1,.81]);
    if(near&&size>6){
     let ang=Math.atan2(v[1]-u[1],v[0]-u[0]),dx=Math.sin(ang),dz=-Math.cos(ang);
     e.box(m[0],h-.28,m[1],size+.09,.29,.49,0x726055,ang);
     if(dist<630){
      e.box(m[0]+dx*.4,-.01,m[1]+dz*.4,size+.05,.14,1.22,0xae9e87,ang);
      if(ix%4!==0&&rand()>.67){
       let aw=pick([0x894637,0xe4c799,0x566958]);
       e.face([V(u,h*.305),V(v,h*.305),[v[0]+1.62*dx,h*.25,v[1]+1.62*dz],[u[0]+1.62*dx,h*.25,u[1]+1.62*dz]],aw);
       e.box(m[0]+dx*1.6,h*.25-.22,m[1]+dz*1.6,size,.26,.06,aw,ang)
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
 return {walls,roof,blocks,details}
}
