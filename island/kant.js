import * as T from 'three';

// See book/kant.md. Units below are metres. Positive z points towards
// the north wall of the choir. The first six piers face the courtyard.
export function memorial({at,prism,face,wall,up,beam,textures}){
 let seed=1924;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function surface(name,w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'));
  const texture=new T.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  textures[name]=texture
 }
 function grain(g,w,h,base){
  g.fillStyle=base;g.fillRect(0,0,w,h);
  const a=g.getImageData(0,0,w,h),v=a.data;
  for(let i=0;i<v.length;i+=4){
   const b=38*(rnd()+rnd()-1)+(rnd()<.06?-53:0);
   v[i]+=b;v[i+1]+=b;v[i+2]+=b
  }
  g.putImageData(a,0,0);
  for(let i=0;i<w*h/82;i++){
   g.fillStyle=rnd()>.5?'#74452f29':'#fffffa5f';
   g.fillRect(rnd()*w,rnd()*h,1+3*rnd(),1+2*rnd())
  }
 }
 surface('porphyry',256,256,g=>grain(g,256,256,'#edeae6'));
 surface('granite',256,256,g=>{
  grain(g,256,256,'#d7cfc9');
  for(let n=0;n<2900;n++){
   g.fillStyle=rnd()<.48?'#3a302a66':'#f5f3ed98';
   g.fillRect(256*rnd(),256*rnd(),.5+2*rnd(),.4+1.15*rnd())
  }
 });
 surface('kantName',768,256,g=>{
  grain(g,768,256,'#e2af93');
  g.strokeStyle='#493129';g.lineWidth=12;g.strokeRect(7,7,754,242);
  g.textAlign='center';
  for(const [text,y,size] of [['IMMANUEL  KANT',135,68],['1 7 2 4 – 1 8 0 4',207,51]]){
   g.font='bold '+size+'px Georgia, serif';
   g.fillStyle='#ffdab0';g.fillText(text,385,y+2,685);
   g.fillStyle='#231d1b';g.fillText(text,384,y,685)
  }
 });
 surface('coffers',128,128,g=>{
  for(const [k,c] of [[0,'#e6c19a'],[5,'#563c30'],[18,'#c89164'],[30,'#62432f'],[34,'#ebc38e'],[38,'#53463a']]){
   g.fillStyle=c;g.fillRect(k,k,128-k*2,128-k*2)
  }
  g.fillStyle='#ecc285';
  for(const [x,y] of [[57,68],[71,68],[64,57]]){
   g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.fill()
  }
 });
 // Repeated forged scrolls, spears and horizontal ties on the pre-war postcards.
 surface('kantIron',384,448,g=>{
  g.fillStyle=g.strokeStyle='#2d2b2c';g.lineWidth=4;
  for(let j=0;j<=5;j++)g.fillRect(0,27+j*82,384,7);
  for(let i=0;i<=6;i++){
   const x=i*64;
   g.fillRect(x-3,13,6,435);
   g.beginPath();g.moveTo(x,0);g.lineTo(x+7,17);g.lineTo(x-7,17);g.fill();
   for(let j=0;j<5;j++)for(const a of [-1,1])for(const b of [-1,1]){
    g.save();g.translate(x,71+j*82);g.scale(a,b);
    g.beginPath();g.moveTo(1,0);g.bezierCurveTo(35,0,35,34,16,30);
    g.bezierCurveTo(3,27,15,12,18,22);g.stroke();g.restore()
   }
  }
 });
 const rose='#ffc3a2',shade='#c78570',edge='#ffd4b0',base='#c3ae99',metal='#5b5048';
 const pt=(x,z)=>at(108+x/1.14,-11+(z-.87)/1.15);
 const slab=(x,z,w,d)=>[pt(x-w/2,z-d/2),pt(x+w/2,z-d/2),pt(x+w/2,z+d/2),pt(x-w/2,z+d/2)];
 const Y=y=>y/1.03;
 function block(x,z,w,d,lo,hi,col=rose){
  prism(slab(x,z,w,d),Y(lo),Y(hi),col,'porphyry',1.64)
 }
 // Stylobate, stepped stone flags, and the abutment at the corner of the choir.
 for(let i=0;i<3;i++)block(0,-3.95,12.76-.65*i,10.2-.63*i,.03+i*.135,.17+i*.135,i===0?'#ab9686':base);
 const nx=10,nz=8;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const w=11.46/nx,d=8.94/nz;
  block((i-4.5)*w,-3.95+(j-3.5)*d,w-.012,d-.012,.438,.454,rnd()<.42?'#beafa2':'#cdbfb1')
 }
 const piers=[];
 for(let i=3;i>0;i--)piers.push([-5.025,-8.04+i*2.01]);
 for(let i=0;i<6;i++)piers.push([-5.025+i*2.01,-8.04]);
 for(let i=1;i<=4;i++)piers.push([5.025,-8.04+i*2.01]);
 for(let i=0;i<piers.length;i++){
  const [x,z]=piers[i];
  block(x,z,.533,.533,.45,8.06,shade);
  for(let n=0;n<6;n++){
   const lo=.45+n*1.25;
   block(x,z,.55,.55,lo,lo+1.238,n===0?'#d59980':rnd()<.4?'#efae90':rose)
  }
  for(const [l,h,w,c] of [[7.94,8,.61,edge],[8,8.06,.57,shade],[8.06,8.16,.72,edge],[8.16,8.42,.59,rose]])
   block(x,z,w,w,l,h,c);
  if(!i)continue;
  const [a,b]=piers[i-1],dx=(x-a)/2.01,dz=(z-b)/2.01;
  const from=pt(a+dx*.27,b+dz*.27),to=pt(x-dx*.27,z-dz*.27);
  wall(from,to,Y(.45),Y(2.16),'#ffffff','kantIron');
  beam(from,to,.049,Y(2.03),Y(2.08),metal)
 }
 block(0,-3.98,10.94,8.96,8.38,8.54,shade);
 block(0,-3.98,11.04,9.02,8.54,9.10,rose);
 block(0,-3.98,11.33,9.32,9.10,9.16,edge);
 block(0,-3.98,11.48,9.46,9.16,9.22,metal);
 face(slab(0,-3.98,10.94,8.96).map(p=>up(p,Y(8.37))),'#fff','coffers',[[0,0],[10,0],[10,8],[0,8]]);
 // Stone facing, light/dark joints and the dates over the cenotaph.
 block(0,-.96,6.21,2.38,.43,8.4,'#a8755e');
 for(let i=0;i<13;i++)for(let j=0;j<5;j++){
  const y=.46+i*.61;
  block((j-2)*1.21,-2.16,1.2,.09,y,y+.598,rnd()<.5?'#e4a68b':'#f3b89a')
 }
 for(const s of [-1,1])block(s*2.86,-2.21,.47,.35,.45,8.37,rose);
 wall(pt(1.71,-2.22),pt(-1.71,-2.22),Y(3.55),Y(4.69),'#fff','kantName',1,1,1);
 for(const x of [-1.723,1.723])block(x,-2.24,.032,.08,3.54,4.7,metal);
 for(const y of [3.53,4.69])block(0,-2.24,3.48,.08,y,y+.018,metal);
 const granite=(w,d,z,l,h,col)=>prism(slab(0,z,w,d),Y(l),Y(h),col,'granite',1.22);
 granite(6.11,2.94,-3.62,.454,.462,'#655749');
 granite(6.01,2.85,-3.62,.462,.585,'#b5a698');
 granite(4.73,2.32,-3.4,.585,.6,'#665748');
 granite(4.64,2.25,-3.4,.6,.72,'#e5d6c5');
 granite(3.88,1.4,-3.53,.72,.735,'#463d38');
 granite(3.77,1.29,-3.53,.735,1.01,'#8e8176');
 granite(3.77,1.29,-3.53,1.01,1.037,'#f1e4ce');
 granite(3.54,1.15,-3.53,1.037,1.059,'#514640');
 granite(3.48,1.11,-3.53,1.059,1.09,'#d8cbb8');
 for(const z of [-4.18,-2.88])block(0,z,.012,.014,.735,1.01,'#57463d');
 const low=slab(0,-3.53,3.35,1.08),high=slab(0,-3.53,2.14,.36);
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  face([up(low[i],Y(1.09)),up(low[j],Y(1.09)),up(high[j],Y(1.78)),up(high[i],Y(1.78))],
   i%2?'#b8a798':'#f0e2d1','granite',[[0,0],[3,0],[2.5,1],[.5,1]],[.78,.78,1,1])
 }
 for(const x of [-.54,.54]){
  const seam=(z,h)=>[up(pt(x-.005,z),Y(h)),up(pt(x+.005,z),Y(h))];
  face([...seam(-4.076,1.09),...seam(-3.716,1.78).reverse()],'#766760')
 }
 face(high.map(p=>up(p,Y(1.78))),'#dfceba')
}
