import * as T from 'three';
import {batch, material, X, Z} from './blocks.js';

const {sin,cos,PI}=Math;
const stone=0xb99f80,pale=0xd7bf99,shade=0x745a48,iron=0x352f2d,copper=0x907049,oak=0x5c3a26;
const pair=[-1,1];

// The castle model uses 1.10 horizontal metres per authored unit and true heights.
// Each facade faces local +Z, with positive X to the viewer's right.
function facade(scene,x,y,a){
 const f=new T.Group();
 f.position.set(X(893)+1.1*(cos(.378)*(x-1)+sin(.378)*(y+32)),0,
                Z(701)+1.1*(sin(.378)*(x-1)-cos(.378)*(y+32)));
 f.rotation.y=PI/2-.378+a;f.scale.set(1.1,1,1.1);scene.add(f);
 return f
}

// Cut stones have a front, inner reveal and raised outer edge. No back caps.
function masonry(){
 const b=batch();
 function arch(x,y,d,rx,ry,w,depth,color,n=18){
  const pt=(i,r,z)=>[x+(rx+r)*cos(PI*i/n),y+(ry+r)*sin(PI*i/n),z];
  for(let i=0;i<n;i++){
   const a=pt(i,0,d),c=pt(i+1,0,d),e=pt(i,w,d),h=pt(i+1,w,d);
   const v=i%3===0?.85:1;
   b.face([a,e,h,c],color,null,[v,v,v,v]);
   b.face([c,a,pt(i,0,d-depth),pt(i+1,0,d-depth)],shade);
   b.face([e,h,pt(i+1,w,d-depth),pt(i,w,d-depth)],stone)
  }
 }
 function rim(x,y,d,r,w,color){
  const p=(a,R,z)=>[x+R*cos(a),y+R*1.1*sin(a),z];
  for(let j=0;j<32;j++){
   const a=PI*j/16,h=PI*(j+1)/16;
   b.face([p(a,r,d),p(a,r+w,d),p(h,r+w,d),p(h,r,d)],color);
   b.face([p(a,r+w,d),p(a,r+w+.025,d-.053),p(h,r+w+.025,d-.053),p(h,r+w,d)],shade)
  }
 }
 // A sloping lip for stone sills and folded sheet metal.
 function lip(x,y,d,w,h,depth,tint){
  const quad=(height,z)=>[x-w/2,height,z];
  const a=quad(y,d),e=quad(y+h,d),p=quad(y+h+.043,d-depth);
  const right=([x,y,z])=>[x+w,y,z];
  b.face([a,right(a),right(e),e],tint,null,[.55,.55,1,1]);
  b.face([e,right(e),right(p),p],tint);
  b.face([a,e,p,quad(y,d-depth)],shade);
  b.face([right(a),right(e),right(p),right(quad(y,d-depth))],shade)
 }
 return {...b,arch,rim,lip}
}

// Reuse one printed sheet. The signboards and dial follow LC-DIG-ppmsca-00739
// and postcard E118. The bills are an interpretation, without invented dates.
function printSheet(){
 const c=document.createElement('canvas');c.width=c.height=1024;
 const g=c.getContext('2d');g.textAlign='center';g.fillStyle='#504035';g.fillRect(0,0,1024,1024);
 const disk=(x,y,r,tint)=>{g.fillStyle=tint;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
 const text=(x,y,str,size,width,color,font='Georgia')=>{
  g.fillStyle=color;g.font='bold '+size+'px '+font+',serif';g.fillText(str,x,y,width)
 };
 disk(256,256,251,'#2b2118');disk(256,256,233,'#a9834c');disk(256,256,225,'#f3dfb2');
 g.save();g.translate(256,256);
 for(let j=0;j<60;j++){
  g.fillStyle='#31261c';g.fillRect(-2,-218,j%5?3:6,j%5?7:15);g.rotate(PI/30)
 }
 for(const s of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
  text(0,-150,s,59,86,'#31261c');g.rotate(PI/6)
 }
 // Same fixed hand angles as on the castle tower.
 for(const [a,d] of [[.42,129],[2.57,183]]){
  g.save();g.rotate(-a);g.fillStyle='#241e17';g.fillRect(-45,-8,d+23,16);
  g.beginPath();g.moveTo(d-49,-18);g.lineTo(d,0);g.lineTo(d-49,18);g.fill();g.restore()
 }
 disk(0,0,19,'#352219');disk(0,0,11,'#cc9d4d');g.restore();
 function inscription(y,h,label,width){
  g.fillStyle='#c1a17c';g.fillRect(0,y,width,h);
  text(width/2,y+h*.76+3,label,h*.76,width*.94,'#e1c89d');
  text(width/2,y+h*.76,label,h*.76,width*.94,'#442e21')
 }
 inscription(536,108,'TURRIS FORTISSIMA NOMEN DOMINI',1024);
 inscription(680,119,'M D X X X I I',480);
 function poster(x,y,w,h,paper,ink,title){
  g.fillStyle=paper;g.fillRect(x,y,w,h);g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(x+6,y+6,w-12,h-12);
  const mid=x+w/2;
  text(mid,y+32,'Königsberg i. Pr.',21,w*.86,ink);
  text(mid,y+73,title,39,w*.86,ink);
  g.fillStyle=ink;g.fillRect(x+13,y+87,w-26,3);
  for(let n=0;n<2;n++)for(let j=0;j<Math.floor((h-114)/7);j++){
   const len=(w*.43-5)*(.78+.18*cos(j*22.2+x+n));
   g.fillRect(x+15+n*w*.45,y+100+j*7,len,3.8)
  }
  g.fillRect(x+14,y+h-15,w-28,2)
 }
 poster(516,6,284,264,'#d9b272','#39291c','Theater');
 poster(802,5,217,332,'#d47c61','#4c281d','Konzert');
 poster(516,272,151,250,'#ceb774','#372216','Musik');
 poster(668,272,132,250,'#af5140','#fff2c8','Ball');
 poster(802,339,217,183,'#f1dfb8','#423426','Ausstellung');
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}

function albrechtstor(group){
 const b=masonry(),ink=batch(),box=b.box;
 function sign(x,y,z,w,h,l,t,r,b){
  const p=(u,v)=>[u/1024,1-v/1024];
  ink.face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],0xffffff,[p(l,b),p(r,b),p(r,t),p(l,t)])
 }
 // The public clock stood at the meeting room window between the two oriels.
 box(0,13.2,.32,1.64,.1,.23,copper);
 box(0,13.31,.332,1.58,2.77,.125,iron);
 for(const side of pair)box(side*.36,15.51,.402,.58,.45,.03,0x758188);
 sign(0,13.687,.455,1.6,1.76,3,3,509,509);
 b.rim(0,14.567,.468,.771,.058,copper);
 b.lip(0,16.18,.506,1.94,.104,.29,iron);
 // Raised profiles, archivolt and round heraldic panels.
 b.arch(0,3.256,.349,1.911,1.78,.057,.092,pale,30);
 b.arch(0,7.045,.679,2.461,.966,.101,.23,stone,24);
 sign(0,6.323,.577,4.49,.446,2,538,1022,642);
 sign(0,7.142,.418,1.96,.355,4,683,476,796);
 for(const k of pair){
  b.rim(3.93*k,5.04,.52,.672,.074,shade);
  b.rim(3.93*k,5.04,.539,.757,.067,pale);
  // Two contrasting quarters are legible on the right shield in the photochrom.
  const sx=3.93+k*.229,sy=5.04-k*.252;
  box(sx,sy-.246,.562,.43,.492,.185,0xd4c19a);
  box(sx,sy-.241,.666,.076,.482,.023,shade);
  box(sx,sy-.043,.669,.427,.086,.024,shade);
  box(2.38*k,1.029,.54,.052,4.464,.038,pale);
  for(const y of [.72,.93,5.57,5.88])b.lip(k*2.38,y,.63,.818,.081,.235,stone);
  for(const y of [9.13,10.826])b.lip(1.63*k,y,.311,1.715,.081,.265,shade);
  // Crossbars stand proud of the two glazed corner bays.
  for(const side of pair){
   const f=(t,y,z)=>[4.29*k+side*(1.203+z)+t*.7071,y,1.323+z-side*t*.7071];
   const bar=(x,y,w,h,color)=>b.face([f(x,y,.089),f(x+w,y,.089),f(x+w,y+h,.089),f(x,y+h,.089)],color);
   bar(-.065,12.95,.13,3.39,iron);bar(-.767,14.57,1.534,.129,iron)
  }
 }
 for(const [y,z,w] of [[5.92,.632,5.49],[6.17,.668,5.74],[6.827,.573,5.3],[7.02,.715,5.94],[8.733,.576,11.67],[17.987,.583,11.91]])b.lip(0,y,z,w,.071,.29,stone);
 // Poster case to the left. The right pier is reserved for the photo viewer.
 box(-4.22,1.13,.205,2.096,2.145,.162,oak);
 sign(-4.22,1.236,.306,1.904,1.948,517,7,1018,520);
 for(const k of pair)box(-4.22+k*.985,1.18,.312,.051,2.05,.049,copper);
 b.lip(-4.22,3.262,.406,2.231,.112,.317,iron);
 b.lip(-4.22,1.137,.339,2.132,.063,.17,copper);
 b.done(group,material({emissive:0x171006}),false);
 ink.done(group,new T.MeshLambertMaterial({map:printSheet(),emissive:0x281e12}),false)
}

function kirche(group,plaster){
 const b=masonry(),box=b.box;
 // Fade the jambs into the existing dark openings, keeping each threshold clear.
 function reveal(x,d,w,bottom,y,ry){
  const p=(s,v,t)=>[x+w*s*(1-t*.27),v*(1-t*.23)+t*.46,d-.113*t];
  const panel=(a,c,e,f)=>b.face([a,c,e,f],0x725947,null,[.42,.42,.004,.004]);
  for(const s of pair)panel(p(s,bottom,0),p(s,y,0),p(s,y,1),p(s,bottom,1));
  const arch=(i,t)=>p(cos(i*PI/14),y+ry*sin(i*PI/14),t);
  for(let i=0;i<14;i++)panel(arch(i,0),arch(i+1,0),arch(i+1,1),arch(i,1));
  for(let i=0;i<4;i++){
   const y0=bottom+i*.114,r=w*(1-i*.069),z=d-i*.022;
   b.face([[x-r,y0,z],[x+r,y0,z],[x+r-.063*w,y0+.11,z-.022],[x-r+.063*w,y0+.11,z-.022]],
    0x756454,null,[.64-i*.15,.64-i*.15,.46-i*.15,.46-i*.15])
  }
 }
 // A flush masonry pediment in front of the existing pitched roof.
 b.face([[-7.21,24.25,6.664],[5.21,24.25,6.664],[-1,29.78,6.664]],0xb5aa99,null,[.87,.91,.73]);
 box(-1,23.934,6.055,12.37,.415,1.256,stone);
 box(-1,26.747,6.772,.216,.159,.229,iron);
 for(const k of pair){
  const x=-1+k*6.06;
  b.face([[x,24.22,6.8],[-1,29.74,6.8],[-1,29.98,6.8],[x+k*.331,24.22,6.8]],iron);
  b.face([[x,24.22,6.8],[-1,29.74,6.8],[-1,29.54,6.69],[x-k*.241,24.22,6.69]],shade);
  b.face([[x+k*.331,24.22,6.8],[-1,29.98,6.8],[-1,29.77,6.52],[x+k*.11,24.22,6.52]],iron);
  box(-1+k*5.81,.06,5.34,.234,23.61,.156,0xb79979)
 }
 for(const [y,d] of [[23.34,5.557],[23.74,5.76],[23.933,6.38],[24.182,6.84]])b.lip(-1,y,d,12.47,.17,.64,stone);
 for(let i=-3;i<=3;i++){
  const x=i===0?-1:i===1?8.4:i*9.3,d=i===0?5.31:i===1?4.73:0;
  b.lip(x,7.025,d+.463,4.29,.178,.453,stone);
  for(const side of pair)box(x+side*1.928,7.17,d+.23,.173,8.635,.12,stone);
  for(let j=1;j<=4;j++)box(x,7.15+j*1.657,d+.223,3.692,.061,.071,iron);
  box(x,14.32,d+.234,3.71,.122,.091,shade);
  b.lip(x,15.779,d+.317,4.134,.124,.324,stone);
  if(i===1)continue;
  b.arch(x,21.18,d+.25,1.882,1.396,.12,.166,shade);
  b.lip(x,18.028,d+.35,4.26,.105,.35,stone);
  box(x,19.584,d+.186,3.793,.06,.058,iron)
 }
 // Narrow iron gallery above the passage, with a hooded arched doorway.
 box(9.28,16.26,.172,7.23,7.031,.228,0x94816e);
 b.arch(8.4,20.006,.565,1,.95,.208,.22,pale);
 box(8.4,16.36,.41,1.95,3.65,.12,0x3e2d24);
 for(let j=0;j<12;j++){
  const a=j*PI/12,q=a+PI/12;
  b.face([[8.4,19.995,.47],[8.4+cos(a),20+sin(a)*.95,.47],[8.4+cos(q),20+sin(q)*.95,.47]],0x3e2d24)
 }
 for(const k of pair)box(8.4+k*1.104,16.36,.476,.21,3.65,.195,pale);
 b.lip(8.4,21.32,.743,2.933,.123,.446,stone);
 b.lip(8.4,16.242,5.294,7.174,.122,.729,pale);
 for(let j=0;j<=18;j++)box(5.31+j*.344,16.425,5.074,.042,.959,.049,iron);
 for(const y of [16.542,17.264,17.363])box(8.406,y,5.074,6.27,.064,.11,iron);
 for(const x of [5.31,11.502]){
  for(let j=1;j<=13;j++)box(x,16.425,5.074-j*.347,.046,.954,.049,iron);
  for(const y of [16.542,17.264,17.363])box(x,y,2.686,.093,.064,4.78,iron)
 }
 b.arch(8.4,4.25,4.99,1.88,1.75,.121,.137,pale);
 reveal(8.4,4.919,1.88,.047,4.25,1.75);
 for(const k of pair)box(8.4+k*1.94,.11,4.9,.121,4.14,.167,pale);
 for(const k of pair){
  const x=18.6*k;
  for(const y of [4.966,5.378,5.693])b.lip(x,y,2.381,10.374,.129,.406,pale);
  for(let j=-1;j<2;j++){
   b.arch(x+j*3.02,3.72,2.18,1.29,1.2,.254,.19,pale);
   reveal(x+j*3.02,.198,1.46,.86,3.79,1.22)
  }
  for(let j=0;j<4;j++){
   const p=x+(j-1.5)*3.02;
   box(p,.167,2.158,.694,1.337,.076,stone);
   box(p,1.646,2.106,.446,1.943,.086,pale);
   for(const y of [1.507,3.497])b.lip(p,y,2.242,.856,.156,.237,pale)
  }
 }
 // Timber doors and dark ironwork on the central axis.
 b.arch(-1,2.18,5.592,1.575,1.363,.125,.129,stone);
 for(const k of pair){
  const x=-1+k*.769;
  box(-1+1.723*k,.064,5.49,.195,2.131,.166,stone);
  for(let i=-2;i<3;i++)box(x+i*.31,.071,5.391,.018,2.086,.026,iron);
  for(const y of [.43,1.885])box(x+k*.283,y,5.427,.983,.077,.068,iron);
  b.rim(-1+k*.203,1.17,5.528,.075,.027,copper);
  box(-1+k*.203,1.244,5.461,.081,.11,.15,iron)
 }
 box(-1,.03,5.421,.048,3.412,.041,iron);
 b.lip(-1,2.093,5.493,3.176,.105,.126,oak);
 const m=material({emissive:0x100b06});
 const mesh=b.done(group,m,false);
 if(plaster){
  // Match the existing facade, without creating or downloading a new map.
  m.map=plaster;m.color.multiplyScalar(2.65);
  const {position:p,uv}=mesh.geometry.attributes;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+p.getZ(i))*.18,(p.getY(i)+p.getZ(i)*.45)*.18)
 }
}

export function createRoyalDetails(scene){
 const group=new T.Group();group.name='Royal details';scene.add(group);
 albrechtstor(facade(group,144,36,.147));
 let plaster;
 scene.traverse(o=>{if(o.material?.name==='ochre')plaster=o.material.map});
 kirche(facade(group,0,0,0),plaster);
 return group
}
