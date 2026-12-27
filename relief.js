// Close views of residential streets. The measurements belong to the two
// window atlases. Ornaments are interpretations of the Langgasse photographs,
// never substitutions for individually surveyed buildings.
import * as T from 'three';
import {batch,material} from './blocks.js';
import {bays,houses,windowWidth} from './facades.js';

const stone=0xfff1d8,shadow=0x9e886e,cream=0xe6d4b8,gilt=0xc39a54,iron=0x243133;
const {sin,cos,PI}=Math;

// Local +Z points into the street. Give projecting parts real soffits:
// most of the time the viewer is looking up from below the balcony.
function sculpture(){
 const dst=batch();
 function block(x,y,z,w,h,d,c){
  dst.box(x,y,z,w,h,d,c);
  dst.face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,k])=>[x+i*w/2,y,z+k*d/2]),c,null,[.42,.42,.72,.72])
 }
 // A moulding follows the profile from the wall to its outermost lip.
 function course(x,y,w,profile,c){
  for(let i=1;i<profile.length;i++){
   const [a,d]=profile[i-1],[b,e]=profile[i];
   const p=(s,h,v)=>[x+w*s/2,y+h,v];
   dst.face([p(-1,a,d),p(1,a,d),p(1,b,e),p(-1,b,e)],c,null,
    d<e?[.39,.39,.86,.86]:[.86,.86,1,1]);
   for(const s of [-1,1])if(b>a)
    dst.face([p(s,a,0),p(s,a,d),p(s,b,e),p(s,b,0)],c,null,[.52,.8,.96,.58])
  }
 }
 // Flat forged iron strip or stone archivolt. Mitre adjacent sections.
 function ribbon(path,r,z,d,c){
  const strip=path.map(([x,y],i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
   const dx=b[0]-a[0],dy=b[1]-a[1],f=r/Math.hypot(dx,dy);
   return [[x-dy*f,y+dx*f],[x+dy*f,y-dx*f]]
  });
  for(let i=1;i<strip.length;i++){
   const [a,b]=strip[i-1],[k,l]=strip[i];
   dst.face([[...a,z],[...b,z],[...l,z],[...k,z]],c);
   if(d)for(const [p,q] of [[a,k],[l,b]])
    dst.face([[...p,z-d],[...p,z],[...q,z],[...q,z-d]],c,null,[.42,1,1,.42])
  }
 }
 function medallion(x,y,z,r,c){
  const p=(i,t,v)=>[x+r*t*cos(i*PI/6),y+r*t*sin(i*PI/6),z+v];
  for(let i=0;i<12;i++){
   dst.face([p(i,1,0),p(i+1,1,0),p(i+1,.65,.052),p(i,.65,.052)],c,null,[.58,.58,1,1]);
   dst.face([p(i,.65,.052),p(i+1,.65,.052),p(0,0,.1)],i%2?stone:c)
  }
 }
 return {dst,block,course,ribbon,medallion}
}

// One unit window is 1.5 × 2.1 m. The outer reveal has a wide return
// and a dark inner step. Light and curtains remain behind its transom.
function surround(mode){
 const {dst,block,course,ribbon,medallion}=sculpture();
 const oak=mode==='oak'||mode==='beam',arc=mode==='round'?.61:mode==='bow'?.32:0;
 const trim=oak?0x724737:stone,bar=oak?0xdeb988:0xe9dabc;
 const grouped=mode==='sash'||mode==='beam';
 const rail=grouped?1.372:arc>.45?1.38:1.48;
 for(const s of [-1,1]){
  block(s*.777,0,.088,.177,2.1-arc,.185,trim);
  block(s*.877,-.01,.066,.059,2.11-arc,.14,oak?0x392c22:cream);
  dst.face([[s*.687,0,.18],[s*.661,0,.018],[s*.661,2.1-arc,.018],[s*.687,2.1-arc,.18]],shadow,null,[.78,.41,.42,.87])
 }
 // The central glazing bar stands proud of the moving fabric and shadow.
 block(0,.068,.062,.060,1.98,.058,bar);
 block(0,rail-.028,.068,1.39,.056,.069,bar);
 if(grouped)block(0,.64,.068,1.39,.054,.068,bar);
 course(0,-.17,2.08,[[0,.01],[.06,.22],[.06,.34],[.17,.34],[.20,0]],trim);
 if(arc){
  const curve=Array.from({length:13},(_,i)=>[-.78*cos(i*PI/12),2.1-arc+arc*sin(i*PI/12)]);
  ribbon(curve,.097,.192,.192,trim);
  for(let k=2;k<12;k+=2){
   const [x,y]=curve[k];
   ribbon([[x*.884,y-.088*sin(k*PI/12)],[x*1.127,y+.088*sin(k*PI/12)]],.013,.199,0,shadow)
  }
  dst.face([[-.1,2.035,.21],[.1,2.035,.21],[.174,2.34,.26],[-.174,2.34,.26]],stone,null,[.65,.65,1,1]);
  medallion(0,2.235,.259,.095,cream)
 }else{
  block(0,2.015,.084,1.73,.143,.17,trim);
  course(0,2.12,2.03,[[0,.01],[.064,.19],[.108,.28],[.168,.28],[.17,0]],trim)
 }
 return dst
}
function pediment(curved){
 const {dst,block,course,ribbon,medallion}=sculpture();
 const span=1.09;
 const path=curved?Array.from({length:13},(_,i)=>[(i-6)*span/6,.39*(1-((i-6)/6)**2)]):[[-span,0],[0,.44],[span,0]];
 dst.face(path.map(([x,y])=>[x,y,.121]),shadow);
 ribbon(path,.066,.35,.34,stone);
 ribbon(path.map(([x,y])=>[x*.78,y*.73+.007]),.031,.22,.11,cream);
 course(0,-.12,2.23,[[0,0],[.04,.27],[.084,.358],[.13,.358],[.13,0]],stone);
 medallion(0,.164,.217,.132,stone);
 for(const s of [-1,1]){
  block(.89*s,-.295,.13,.15,.205,.28,cream);
  block(.89*s,-.205,.172,.208,.09,.334,stone);
  // A pair of cast leaves beside the boss.
  dst.face([[s*.112,.12,.23],[s*.4,.043,.202],[s*.51,.094,.201],[s*.25,.163,.245]],cream)
 }
 return dst
}
function apron(){
 const {dst,block,ribbon,medallion}=sculpture();
 for(const s of [-1,1]){
  block(s*.76,-.22,.13,.15,.24,.25,cream);
  const a=Array.from({length:7},(_,i)=>[s*(.12+i*.092),-.14-.126*sin(i*PI/6)]);
  ribbon(a,.04,.162,.09,stone);
  for(let i=1;i<6;i++){
   const [x,y]=a[i];
   dst.face([[x-.082,y,.162],[x,y-.108,.125],[x+.062,y,.17],[x,y+.063,.20]],cream)
  }
 }
 medallion(0,-.15,.115,.162,stone);return dst
}
function shutter(){
 const {dst,block}=sculpture();
 for(const s of [-1,1]){
  block(s*1.158,0,.084,.44,2.1,.138,0x354742);
  for(const k of [-1,1])block(s*1.158+k*.204,0,.15,.057,2.1,.064,0x687a66);
  for(let i=0;i<13;i++){
   const y=.083+i*.15;
   dst.face([[-1,0],[1,0],[1,1],[-1,1]].map(([k,j])=>[s*1.158+k*.19,y+.115*j,.205-j*.063]),0x88957c,null,[.93,.93,.58,.58])
  }
  for(const y of [.17,1.78])block(s*1.158,y,.21,.442,.075,.039,iron)
 }
 return dst
}
function post(){
 const {dst,block,course}=sculpture();
 block(0,0,.105,.38,3.8,.22,cream);
 for(const s of [-1,1])block(s*.143,0,.236,.064,3.8,.064,stone);
 for(const x of [-.061,.061])block(x,.24,.22,.046,3.08,.054,stone);
 for(const y of [0,3.51])course(0,y,.55,[[0,0],[.06,.26],[.14,.287],[.21,.385],[.285,.385],[.29,0]],stone);
 return dst
}
function cornice(){
 const {dst,course,block}=sculpture();
 course(0,0,3.5,[[0,.01],[.08,.18],[.11,.26],[.18,.26],[.26,.415],[.31,.53],[.411,.53],[.42,.01]],stone);
 for(let i=-2;i<=2;i++)block(i*.7,-.14,.11,.214,.245,.24,cream);
 return dst
}

function balcony(kind){
 const {dst,block,course,ribbon,medallion}=sculpture();
 const pale=kind===1,front=1.19,end=1.83;
 // The lower slab projects beyond the ironwork and returns to the wall.
 course(0,-.285,4.03,[[0,.01],[.05,1.05],[.096,1.14],[.113,1.31],[.22,1.31],[.25,1.25],[.26,0]],cream);
 block(0,-.055,.648,3.98,.067,1.296,stone);
 for(const s of [-1,1]){
  const x=s*1.41;
  // Curved underside of the corbel. Close both sides of the profile.
  const path=[[.03,-.69],[.24,-.69],[.33,-.64],[.38,-.54],[.52,-.44],[.74,-.414],[1,-.378],[1.087,-.27],[1.087,-.206],[.03,-.206]];
  for(let i=1;i<path.length;i++){
   const [u,h]=path[i-1],[v,t]=path[i];
   dst.face([[x-.141,h,u],[x+.141,h,u],[x+.141,t,v],[x-.141,t,v]],cream);
   for(const k of [-1,1])dst.face([[x+k*.141,h,u],[x+k*.141,t,v],[x+k*.141,-.215,.024]],stone,null,[.84,1,.48])
  }
  block(x,-.34,.57,.405,.148,1.135,stone);
  medallion(x,-.324,1.14,.119,cream);
  const c=pale?stone:iron;
  block(s*end,.012,front,pale?.216:.094,1.09,pale?.216:.094,c);
  block(s*end,1.076,front,.18,.074,.18,pale?cream:gilt);
  block(s*end,1.015,.6,.112,.088,1.19,c);
  block(s*end,.109,.6,.076,.064,1.19,c);
  for(let i=1;i<6;i++)block(s*end,.13,i*.2,pale?.076:.036,.935,pale?.076:.036,c)
 }
 if(pale){
  // Turned balusters, with a square foot and a narrow neck.
  block(0,.01,front,3.77,.172,.226,cream);
  block(0,.932,front,3.91,.158,.24,stone);
  for(let i=-5;i<=5;i++){
   const r=[[.17,.097],[.286,.076],[.416,.119],[.572,.105],[.816,.052],[.947,.11]];
   for(let j=1;j<r.length;j++){
    const [y,a]=r[j-1],[u,b]=r[j];
    for(let n=0;n<6;n++){
     const v=(i0,h,k)=>[i*.321+k*cos(i0*PI/3),h,front+k*sin(i0*PI/3)];
     dst.face([v(n,y,a),v(n+1,y,a),v(n+1,u,b),v(n,u,b)],stone,null,[.77,.77,1,1])
    }
   }
  }
 }else{
  for(const y of [.126,.872,1.03])block(0,y,front,3.72,y===1.03?.071:.041,.083,iron);
  block(0,1.102,front,3.81,.033,.098,0x765030);
  for(let i=-4;i<=4;i++){
   const x=i*.404;
   block(x,.13,front,.032,.919,.046,iron);
   for(const s of [-1,1]){
    const points=kind===2?[[x,.17],[x+s*.186,.502],[x,.859]]:
     Array.from({length:13},(_,j)=>{
      const a=j*PI/6;return [x+s*(.097+.087*cos(a)),.518+.303*sin(a)]
     });
    ribbon(points,.017,front+.029,0,iron)
   }
   if(i%2===0)block(x,.897,front,.064,.115,.066,gilt)
  }
  // Stamped centrepiece and a brass pin on the central spindle.
  ribbon([[0,.19],[.24,.519],[0,.847],[-.24,.519],[0,.19]],.036,1.24,0,iron);
  medallion(0,.516,1.257,.103,gilt)
 }
 return dst
}

function mainland(f){
 const {style:i,w,h,lit,seed,side}=f,n=houses[i][0],wid=windowWidth[n],step=(h+.08)/506;
 const timber=i===5||i===14,red=[2,6,9,13].includes(i),shutters=[0,5,12].includes(i);
 const columns=bays[n].map(u=>side*w*((u-4)/504-.5));
 const rows=[];
 for(let k=2;k>=0;k--){
  const arch=[2,6,10,15].includes(i)?k===2?'round':'bow':[1,4,9,13].includes(i)&&k?'bow':null;
  rows.push({bottom:h-(94+k*118)*step,height:71*step,mode:arch||(timber?'oak':'plain'),
   crown:!arch&&!timber&&k>0&&[0,3,7,8,11].includes(i),
   apron:!red&&!timber&&k<2,shutters,lit:bays[n].map(x=>lit.some(a=>a.x===x&&a.y===63+k*118))})
 }
 return {rows,columns,width:w*wid/504,base:h-352*step,step:118*step,
  dress:!timber&&!red,colour:houses[i][2],balcony:!timber&&w>7.5&&(seed%4===1||seed%5===2||i===3||i===10)}
}
function kneiphof(f){
 const {style:i,n,h,w,floors,offset,base}=f,step=(h-base)/floors;
 const columns=Array.from({length:n},(_,j)=>w*(.5-(j+.5)/n)),rows=[];
 const lit=columns.map((_,j)=>(offset+j+1+i)%2===0);
 for(let k=0;k<floors;k++){
  rows.push({bottom:base+(k+62/256)*step,height:148*step/256,mode:i===4?'beam':'sash',
   crown:(i===0||i===1||i===2)&&k<floors-1,apron:i!==4&&k>0,shutters:i===3,lit})
 }
 return {rows,columns,width:w/n*[86,92,98,78,88][i]/192,base,step,
  dress:i!==4&&i!==2,colour:i===2?'#e4be94':'#f9ecd4',
  balcony:f.balcony||i!==4&&w>7.6&&f.seed%7<3}
}


// Snow collects on the horizontal ironwork, not on the house texture.
function snow(){
 const {dst,block}=sculpture();
 const white=0xe6ecf4;
 block(0,.026,.64,3.98,.061,1.3,white);
 block(0,1.118,1.19,3.78,.044,.127,white);
 for(const s of [-1,1])block(s*1.83,1.116,.62,.129,.042,1.17,white);
 return dst
}
function entrance(shop){
 const {dst,block,course,medallion}=sculpture();
 const wood=shop?0x513b30:0xe9d2ac;
 // Local reference is a 14 metre frontage with a 3 metre door.
 for(const s of [-1,1]){
  const x=s*(shop?1.27:1.415);
  block(x,.11,.119,.32,2.88,.248,wood);
  block(x,.12,.19,.19,2.71,.19,shop?0x846448:stone);
  for(const y of [.08,2.73])course(x,y,.431,[[0,.03],[.077,.24],[.107,.354],[.22,.354],[.23,0]],wood);
  block(.17*s,1.28,.071,.053,.31,.112,gilt);
  for(const y of [1.32,1.55])block(.17*s,y,.059,.086,.061,.14,gilt);
  if(shop){
   block(s*6.736,0,.104,.267,3.05,.247,wood);
   block(s*6.736,.19,.212,.12,2.54,.103,0x966f4d);
   course(s*4.006,.425,5.06,[[0,.055],[.07,.23],[.12,.275],[.14,.074]],wood)
  }
 }
 if(!shop)medallion(0,3.343,.18,.159,cream);
 course(0,2.954,shop?13.95:3.88,[[0,.01],[.046,.23],[.11,.29],[.16,.33],[.169,.012]],wood);
 if(shop)block(0,3.085,.344,13.89,.034,.033,gilt);
 return dst
}

// Soft contact under the lips even with a small shadow map. A single
// transparent draw, staying clear of the glass, handles all scales.
function contact(){
 const dst=batch();
 dst.face([[-.5,0,.014],[.5,0,.014],[.5,-1,.014],[-.5,-1,.014]],0xffffff,[[0,1],[1,1],[1,0],[0,0]]);
 const cvs=document.createElement('canvas');cvs.width=128;cvs.height=64;
 const g=cvs.getContext('2d'),a=g.createLinearGradient(0,0,0,64);
 a.addColorStop(0,'#1b1009d5');a.addColorStop(.37,'#21150d60');a.addColorStop(1,'#21150d00');
 g.fillStyle=a;g.fillRect(0,0,128,64);
 const e=g.createLinearGradient(0,0,128,0);g.globalCompositeOperation='destination-in';
 for(const [x,c] of [[0,'#0000'],[.11,'#000'],[.89,'#000'],[1,'#0000']])e.addColorStop(x,c);
 g.fillStyle=e;g.fillRect(0,0,128,64);
 const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false});
 mat.forceSinglePass=true;return [dst,mat]
}

// Keep full geometry only within walking distance. One draw per ornament
// family, independent of the number of streets or repeated windows.
export function residentialDetails(scene,nav,fronts,island,plots,clearance){
 const glass=island.getObjectByName('Остров@fac0');
 const instances={},tiles=new Map(),paint=material(),rooms=[];
 function family(name,shape,capacity,mat=paint){
  const g=shape.done(new T.Group(),paint,false).geometry;
  if(!mat.map)g.deleteAttribute('uv');
  const obj=new T.InstancedMesh(g,mat,capacity);
  obj.frustumCulled=false;obj.receiveShadow=true;obj.castShadow=false;obj.count=0;
  obj.name='Фасады · '+name;obj.visible=false;
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
  obj.setColorAt(0,new T.Color());obj.instanceColor.setUsage(T.DynamicDrawUsage);
  instances[name]=obj;scene.add(obj)
 }
 for(const name of ['plain','round','bow','oak','sash','beam'])family(name,surround(name),720);
 family('gable',pediment(false),260);family('arc',pediment(true),260);
 family('plaster',apron(),360);family('shutters',shutter(),288);
 family('cornice',cornice(),440);family('fluted',post(),256);
 for(let i=0;i<3;i++)family('balcony'+i,balcony(i),80);
 const [shade,shadeMat]=contact();
 family('shade',shade,1440,shadeMat);
 family('snow',snow(),150);
 family('door',entrance(false),120);family('shop',entrance(true),120);
 let winter=false;
 const grid=48,key=(x,z)=>Math.floor(x/grid)*2048+Math.floor(z/grid);
 for(const f of [...fronts,...plots]){
  if(f.island&&nav.cell(f.x+f.nx*1.6,f.z+f.nz*1.6)===3)continue;
  const k=key(f.x,f.z);
  if(!tiles.has(k))tiles.set(k,[]);
  tiles.get(k).push(f)
 }
 // Only build records (including the moving rooms) as a street comes into view.
 function prepare(f){
  const {w,x,z,nx,nz,h,seed}=f;
  const a=f.island?kneiphof(f):mainland(f);
  const {rows,columns,width}=a;
  const c=new T.Color(a.colour).lerp(white,.57);
  const shopTint=f.island?white:new T.Color(houses[f.style][4]).lerp(white,.42);
  const spacing=w/columns.length;
  const origin=(u,d)=>[x+nz*u+nx*d,z-nx*u+nz*d];
  const windows=[];
  for(const [k,row] of rows.entries()){
   for(const [j,u] of columns.entries()){
    if(!row.lit[j])continue;
    const [px,pz]=origin(u,.024),q=(seed*173+j*491+k*71)>>>0;
    windows.push({x:px,z:pz,theta:Math.atan2(-nx,nz),
     y:row.bottom+row.height*.43,width:width*.81,height:row.height*.695,seed:q,
     island:!!f.island})
   }
  }
  let balconyWidth=0,balconyCenter=0;
  if(a.balcony&&spacing>1.78){
   const n=columns.length,even=n%2===0;
   balconyWidth=f.balcony?3.53*f.scale:Math.min(w-.9,even?5.25:4.15,spacing*(even?1.64:1.04));
   if(!f.balcony&&even&&spacing>3.9){
    balconyWidth=3.68;balconyCenter=columns[n/2-(seed%2)]
   }
   for(const delta of [-.54,0,.54]){
    const [u,v]=origin(balconyCenter+delta*balconyWidth,1.42);
    if(nav.cell(u,v)===3||clearance(u,v)<2.42){balconyWidth=0;break}
   }
  }
  return f.parts={...a,c,shopTint,spacing,windows,balconyCenter,balconyWidth}
 }
 const matrix=new T.Matrix4(),white=new T.Color(),stoneTint=new T.Color(0xffead1);
 function place(f,name,u,y,w,h,d,c=white){
  const obj=instances[name];
  if(obj.count>=obj.instanceMatrix.count)return;
  const {nx,nz}=f;
  matrix.set(nz*w,0,nx*d,f.x+nz*u, 0,h,0,y, -nx*w,0,nz*d,f.z-nx*u, 0,0,0,1);
  obj.setMatrixAt(obj.count,matrix);
  obj.setColorAt(obj.count++,c)
 }
 function show(f,d,near){
  const {w,h,seed}=f;
  const {rows,columns,width,step,spacing,c,dress,base,windows,balconyCenter,balconyWidth}=f.parts||prepare(f);
  const close=d<near*near;
  if(d<48*48&&windows.length){
   // One gesturing household, occasionally another on a different floor.
   const i=seed%windows.length;
   rooms.push(windows[i]);
   if(windows.length>3)rooms.push(windows[(i+Math.ceil(windows.length/2))%windows.length])
  }
  if(balconyWidth){
   const type=f.balcony?0:dress&&seed%3===0?1:seed%2===0?0:2;
   const upper=!f.island&&(rows[0].bottom<4.2||seed%5===3);
   const y=f.balcony?base+step*.19:rows[upper?1:0].bottom-.063;
   function ledge(type,y,depth){
    const w=balconyWidth/3.82;
    place(f,'balcony'+type,balconyCenter,y,w,1,depth);
    place(f,'shade',balconyCenter,y-.20,4.7*w,.97,1);
    if(winter)place(f,'snow',balconyCenter,y,w,1,depth)
   }
   ledge(type,y,f.balcony?f.scale*.872:1);
   if(rows.length>=3&&!f.balcony&&!upper&&seed%5===1)
    ledge(type===1?2:type,rows[1].bottom-.084,.86)
  }
  if(dress&&seed%3!==1){
   for(const u of [-1,1])place(f,'fluted',u*(w/2-.26),base+.04,1,(h-base-.46)/3.8,1,c)
  }
  for(const u of columns)place(f,'cornice',u,h-.674,spacing/3.5,1,1,c);
  if(!close)return;
  place(f,'shade',0,h-.51,w+.21,.449,1);
  if(!f.island&&w>6.5){
   const shop=f.style%4!==0;
   const pixels=(h+.08)/506;
   place(f,shop?'shop':'door',0,0,w/14,(h-((shop?398:379)-4)*pixels)/3.08,1,shop?f.parts.shopTint:c);
   if(!shop){
    const axes=columns.length===3?[96,416]:[65,151,361,447];
    for(const x of axes)place(f,f.style===4?'bow':'plain',w*(x-256)/504,
     h-454*pixels,w*(axes.length===2?62:44)/(504*1.5),71*pixels/2.1,1,c)
   }
  }
  for(const row of rows)for(const u of columns){
   const sx=width/1.5,sy=row.height/2.1;
   place(f,row.mode,u,row.bottom,sx,sy,1,c);
   place(f,'shade',u,row.bottom-.111*sy,sx*2.35,.344*sy,1);
   if(row.crown)place(f,seed%2?'arc':'gable',u,row.bottom+row.height+.16*sy,sx,sy,1,stoneTint);
   if(row.shutters&&spacing>width*1.9)place(f,'shutters',u,row.bottom,sx,sy,1);
   if(row.apron)place(f,'plaster',u,row.bottom-.14*sy,sx,sy,1,c)
  }
 }
 const candidates=[],all=Object.values(instances);
 let lastX=Infinity,lastZ=Infinity,lastH=Infinity,prevProfile,lastCity,lastYaw;
 return (camera,profile,snowing)=>{
  const {x,z,y}=camera.position,city=glass?.visible!==false;
  const yaw=camera.rotation.y;
  if(winter===snowing&&city===lastCity&&profile===prevProfile&&Math.abs(yaw-lastYaw)<.24&&
   (x-lastX)**2+(z-lastZ)**2+(y-lastH)**2<2.25)return rooms;
  winter=snowing;lastX=x;lastH=y;lastZ=z;lastCity=city;prevProfile=profile;lastYaw=yaw;
  const near=profile.rooms<5?41:profile.rooms<12?57:72,limit=near+37;
  for(const obj of all)obj.count=0;
  rooms.length=candidates.length=0;
  const dx=-sin(yaw),dz=-cos(yaw);
  for(let i=Math.floor((x-limit)/grid);i<=Math.floor((x+limit)/grid);i++)
  for(let j=Math.floor((z-limit)/grid);j<=Math.floor((z+limit)/grid);j++){
   const list=tiles.get(i*2048+j);if(!list)continue;
   for(const f of list){
    if(f.island&&!city)continue;
    const u=f.x-x,v=f.z-z,d=u*u+v*v+Math.max(0,y-f.h)**2;
    if(d>=limit*limit||u*f.nx+v*f.nz>2||u*dx+v*dz< -f.w-7&&Math.abs(camera.rotation.x)<.72)continue;
    f.d=d;candidates.push(f)
   }
  }
  candidates.sort((a,b)=>a.d-b.d);
  for(const f of candidates)show(f,f.d,near);
  for(const o of all){
   o.visible=o.count>0;
   if(o.visible)for(const attr of [o.instanceMatrix,o.instanceColor]){
    attr.clearUpdateRanges();attr.addUpdateRange(0,o.count*attr.itemSize);attr.needsUpdate=true
   }
  }
  return rooms
 }
}
