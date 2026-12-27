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
 // Two signs from the photograph reproduced in Boetticher (1897).
 // Leave the uncertain names off the boards rather than guess the lettering.
 const pigment='#3e332a';
 function panel(x,y,w,h){
  g.fillStyle='#efe2bd';g.fillRect(x,y,w,h);g.strokeStyle=pigment;g.lineWidth=5;
  g.strokeRect(x+4,y+4,w-8,h-8);g.lineWidth=1.5;g.strokeRect(x+10,y+10,w-20,h-20)
 }
 panel(8,813,300,206);
 text(158,849,'Billigste Bezugsquelle',21,260,pigment);
 text(158,904,'Tapeten',59,260,pigment);
 text(158,941,'Dekorations',29,248,pigment);
 text(158,983,'Artikel',35,215,pigment);
 panel(524,670,289,349);
 const line=(w,...p)=>{
  g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.stroke()
 };
 for(const x of [597,740]){
  for(let j=0;j<12;j++)line(.96,x,785,x+49*cos(j*PI/6),785+49*sin(j*PI/6));
  g.lineWidth=5;g.beginPath();g.arc(x,785,49,0,PI*2);g.stroke();disk(x,785,5,pigment)
 }
 line(5,597,785,634,713,646,701,660,701);
 line(5,631,723,714,723,740,785,679,788,631,723);
 line(5,679,788,714,723,709,711);
 line(8,694,709,725,709);
 disk(679,788,12,pigment);disk(679,788,7,'#efe2bd');
 line(3,670,774,688,802,697,802);
 g.save();g.translate(670,923);g.rotate(-.368);
 for(const s of [-1,1])line(3,-115,s*32,115,s*32);
 text(0,14,'Fahrräder',43,221,pigment);g.restore();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}

function signWriter(ink){
 return function sign(x,y,z,w,h,l,t,r,b){
  const p=(u,v)=>[u/1024,1-v/1024];
  ink.face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],0xffffff,[p(l,b),p(r,b),p(r,t),p(l,t)])
 }
}

function albrechtstor(group,print){
 const b=masonry(),ink=batch(),box=b.box,sign=signWriter(ink);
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
 // South returns. On postcards D066/D067 the small connecting bay has
 // two high windows, a single low one and a narrow blind arch beyond it.
 const jamb=(x,y,d,w,h,t,c)=>box(d,y,x,t,h,w,c);
 for(const [x,y,w,h] of [[-16.68,11.38,1.56,2.71],[-13.65,11.38,1.53,2.71],[-13.65,7.23,1.25,1.58]]){
  jamb(x,y,-10.115,w+.24,h+.28,.195,shade);
  jamb(x,y+.13,-10.236,w,h,.067,0x596066);
  jamb(x,y-.07,-10.312,w+.31,.141,.32,stone);
  jamb(x,y+.13,-10.32,.068,h,.092,iron);
  for(let j=1;j<=2;j++)jamb(x,y+.13+h*j/3,-10.32,w,.079,.092,iron)
 }
 jamb(-9.32,11.354,-5.868,1.056,2.33,.073,shade);
 jamb(-9.32,11.41,-5.912,.884,2.25,.058,0x897d6d);
 for(let i=0;i<12;i++){
  const p=j=>[-5.934,13.67+.366*sin(PI*j/12),-9.32+.528*cos(PI*j/12)];
  b.face([[-5.934,13.66,-9.32],p(i),p(i+1)],iron)
 }
 b.done(group,material({emissive:0x171006}),false);
 ink.done(group,print,false)
}

// The plate names the street but supplies no house number. Use an analogous
// south return, leaving the adjacent door and through street unobstructed.
function steindamm(group,print){
 const b=batch(),sign=signWriter(b);
 b.box(0,.84,.231,3.257,6.127,.328,0xffffff);
 b.box(0,6.967,.246,3.42,.09,.43,0xffffff);
 sign(0,.953,.419,3.091,3.719,524,670,813,1019);
 sign(0,4.745,.419,3.091,2.113,8,813,308,1019);
 const shop=b.done(group,print,false);
 shop.scale.x=.848;shop.position.set(X(844.79),0,Z(593.66))
}

// The return of the new palace and its five-bay end share the same east
// axis as the guardroom. Use the actual window centres of the GLB model.
function unfriedt(b){
 const box=b.box,mid=-40.83;
 for(const [x,d,count,w] of [[mid,18,5,19.6],[-25.36,0,3,12.49]]){
  for(const [y,v] of [[1.387,.64],[9.862,.64],[21.815,.831],[22.387,.958]]){
   b.lip(x,y,d+v,w+.44,.147,v,pale)
  }
  for(let i=0;i<count;i++){
   const u=x+w/count*(i-(count-1)*.5);
   for(const y of [10.816,16.688,20.49])b.lip(u,y,d+.432,2.404,.125,.432,stone);
   for(const k of pair){
    const r=u+1.328*k;
    b.face([[u,15.913,d+.426],[r,15.095,d+.426],[u,15.095,d+.426]],stone);
    b.face([[u,15.913,d+.46],[r,15.095,d+.46],[r,15.31,d+.46],[u,16.158,d+.46]],pale);
    box(u+k*1.081,11.065,d+.256,.168,4.106,.193,stone)
   }
  }
  for(const k of pair){
   const u=x+k*(w*.5-.51);
   box(u,10.633,d+.311,.721,10.391,.182,pale);
   for(const y of [10.21,20.84,21.18])b.lip(u,y,d+.636,1.306,.212,.356,pale)
  }
 }
 // Central double doors, transom and the short flight facing the square.
 box(mid,.57,18.384,2.435,5.64,.18,0x3c271c);
 for(const k of pair){
  const u=mid+k*1.436;
  box(u,.56,18.378,.437,5.636,.551,stone);
  b.lip(u,5.964,18.855,.744,.273,.51,pale);
  for(const y of [1.035,2.79])box(mid+k*.573,y,18.505,.832,1.504,.088,oak);
  box(mid+k*.135,2.456,18.565,.067,.382,.123,copper);
  box(mid+k*.572,4.61,18.52,.98,1.249,.055,iron)
 }
 for(let i=0;i<5;i++){
  const y=.141*i,z=20.762-i*.322;
  box(mid,y,(18+z)/2,4.35-i*.154,.148,z-18,stone)
 }
 b.lip(mid,6.195,18.949,4.124,.238,.91,pale)
}

// Low lean-to of the Hauptwache against the east wing. The outer roof
// line and three supports follow the earlier facade photograph (LC 00739).
function guardhouse(group){
 const b=masonry(),box=b.box;
 unfriedt(b);
 const slate=0x47474a,paving=0xb3a38e,truss=0x503b2b,ivory=0xe6d7b8;
 const x=8.46;
 // Three continuous courses of shallow steps, with jointed nosings.
 for(let j=0;j<3;j++){
  const z=4.8-.39*j,y=.14*j,w=13.72-.33*j;
  box(x,y,z/2,w,.14,z,paving);
  for(let i=0;i<10;i++)b.lip(x+(i-4.5)*w/10,y+.076,z+.035,w/10-.02,.055,.26,stone)
 }
 // Coal-dark fascia, standing seams and slender curved brackets.
 const slope=(l,r,h,c)=>{
  const p=(u,d)=>[x+u,5.643+h-d*.417,d];
  b.face([p(l,0),p(r,0),p(r,4.27),p(l,4.27)],c,null,[.67,.67,1,1])
 };
 slope(-6.75,6.75,0,slate);
 slope(-6.75,6.75,-.126,truss);
 for(let j=-10;j<=10;j++)slope(.67*j-.024,.67*j+.024,.035,0x8e8980);
 box(x,3.664,4.218,13.68,.207,.19,iron);
 box(x,3.481,3.58,13.22,.23,.251,truss);
 for(const k of pair){
  const u=x+k*6.75;
  b.face([[u,5.64,0],[u,3.86,4.27],[u,3.67,4.27],[u,5.454,0]],iron)
 }
 for(const i of [-1,0,1]){
  const u=x+i*6.24;
  box(u,.42,3.58,.29,.48,.29,stone);
  box(u,.9,3.58,.16,2.59,.16,truss);
  box(u,3.301,3.58,.34,.18,.27,oak);
  for(const k of pair){
   if(k===i)continue;
   const p=(j,r)=>[u+k*(1.025-r*cos(j*PI/16)),2.464+r*sin(j*PI/16),3.7];
   for(let j=0;j<8;j++)b.face([p(j,.928),p(j+1,.928),p(j+1,1.035),p(j,1.035)],truss)
  }
 }
 // Recessed sentry box beside the steps, with oblique alternating stripes.
 const c=-.41,z=1.496;
 box(c,0,.864,1.492,.145,1.485,paving);
 box(c,.145,.315,1.29,2.359,.085,0x261e1b);
 for(const k of pair){
  const u=c+.533*k;
  box(u,.145,.91,.204,2.23,1.163,iron);
  for(let j=0;j<6;j++){
   const y=.18+.358*j;
   b.face([[u+k*.101,y,z],[u-k*.101,y+.16,z],[u-k*.101,y+.327,z],[u+k*.101,y+.167,z]],ivory);
   const v=u+k*.108;
   b.face([[v,y,z],[v,y+.167,z],[v,y+.56,.352],[v,y+.394,.352]],ivory)
  }
  const r=c+k*.784;
  b.face([[r,2.24,1.672],[c,2.875,1.672],[c,2.875,.107],[r,2.24,.107]],slate);
  b.face([[c,2.826,z],[r,2.19,z],[c,2.19,z]],iron);
  b.face([[c,2.806,z+.033],[r,2.176,z+.033],[r,2.032,z+.033],[c,2.657,z+.033]],ivory)
 }
 // The strip of light stone in front of the steps meets the cobbled square.
 for(let j=0;j<2;j++)for(let n=0;n<16;n++){
  const l=-1.24+n*1.214+j*.56,d=4.81+j*.765;
  b.face([[l,.038,d],[l+1.195,.038,d],[l+1.195,.038,d+.746],[l,.038,d+.746]],n%3===0?0x9d8c77:0xa99984)
 }
 b.done(group,material({emissive:0x0d0904}),false)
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
 // West front, opposite the post office. The shadowed ground-floor arch
 // occupies the first complete bay beyond the northern round tower.
 const west=27.9;
 box(west,.028,-24.302,4.26,3.231,.112,0x251f1d);
 for(let i=0;i<16;i++){
  const p=(j,r)=>[west+(2.13+r)*cos(j*PI/16),3.255+(1.46+r)*sin(j*PI/16),-24.41];
  b.face([[west,3.241,-24.41],p(i,0),p(i+1,0)],0x211c19);
  b.face([p(i,0),p(i,.297),p(i+1,.297),p(i+1,0)],stone)
 }
 for(const k of pair)box(west+2.28*k,.032,-24.263,.29,3.23,.359,stone);
 for(let j=0;j<8;j++){
  const u=(j-3.5)*9.3;
  for(const y of [16.34,20.265,23.315])box(u,y,-26.91,2.2,.154,.412,pale)
 }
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
 const print=new T.MeshLambertMaterial({map:printSheet(),emissive:0x281e12});
 albrechtstor(facade(group,144,36,.147),print);
 steindamm(group,print);
 guardhouse(facade(group,125,6.88,0));
 let plaster;
 scene.traverse(o=>{if(o.material?.name==='ochre')plaster=o.material.map});
 kirche(facade(group,0,0,0),plaster);
 return group
}
