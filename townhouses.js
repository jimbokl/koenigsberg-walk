// Relief is separate from the building footprints. Each detail batch spans one
// street segment. Distant blocks retain the painted shadows on the elevation.
import {houses,bays,windowWidth} from './facades.js';
const paint=[0xd5a66c,0x92aca2,0xa8593b,0xefdbbd,0xb7b7bd,0xe2c79f,0x945044,0xeabf78,0xb8cdbc,0xc88957,0xbe8272,0xe5d6bd,0xcb8851,0x985039,0xc5ac91,0x82a1ac];
const joinery=houses.map(h=>Number.parseInt(h[4].slice(1),16));
const iron=0x29302d,brass=0xb48b47,glass=0x39464d;
export function townhouses(scene,nav,tracks,batch,material){
 const streets=new Map(),finish=material(),tiles=[],samples=[];
 for(const [which,start,end] of [[16,24,944],[11,2690,3404]]){
  const route=tracks[which];
  for(let t=route.station(start)-12;t<route.station(end)+12;t+=5) samples.push(route.at(t))
 }
 // Prefer an unrepresented shop within one street crossing. Blind party walls
 // must not exhaust the choice of trades available to the visible fronts.
 const recent=new Map(),nearest=new Float64Array(16);
 function choose(s,f,initial,theta,side){
  const x=(s[0]+f[0])*.5,z=(s[1]+f[1])*.5;
  if(nav.cell(x+Math.sin(theta)*side*1.6,z-Math.cos(theta)*side*1.6)===3)return null;
  const i=Math.floor(x/52),j=Math.floor(z/52);
  nearest.fill(52*52);
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   const group=recent.get((i+di)*1000+j+dj);
   if(group)for(const p of group)nearest[p.type]=Math.min(nearest[p.type],(p.x-x)**2+(p.z-z)**2)
  }
  let type=initial;
  for(let k=1;k<16&&nearest[type]<52*52;k++){
   const alt=(initial+k*7)%16;
   if(nearest[alt]>nearest[type])type=alt
  }
  const key=i*1000+j;
  if(!recent.has(key))recent.set(key,[]);
  recent.get(key).push({x,z,type});return type
 }
 function segment(x,z){
  const i=Math.floor(x/96),j=Math.floor(z/96),key=i+':'+j;
  if(!streets.has(key))streets.set(key,{x:(i+.5)*96,z:(j+.5)*96,b:batch()});
  return streets.get(key).b
 }
 function dress(s,f,h,theta,side,ix,seed,pediment){
  const x=(s[0]+f[0])*.5,z=(s[1]+f[1])*.5,w=Math.hypot(f[0]-s[0],f[1]-s[1]);
  if(w<6||h<8)return;
  const dx=Math.cos(theta),dz=Math.sin(theta),nx=side*dz,nz=-side*dx;
  if(nav.cell(x+nx*1.65,z+nz*1.65)===3||nav.cell(x+nx*.4,z+nz*.4)===3)return;
  let d2=Infinity,facing=false;
  for(let i=0;i<samples.length;i++){
   const u=samples[i].x-x,v=samples[i].z-z,dist=u*u+v*v;
   if(dist<d2){d2=dist;facing=u*nx+v*nz>-4}
  }
  const main=d2<53**2&&facing;
  if(!main&&(d2>96**2||!facing))return;
  const dst=segment(x,z),timber=ix===5||ix===14,red=[2,6,9,13].includes(ix);
  const wood=joinery[ix],limestone=timber?0x664334:red?0xeed7b1:ix%3===0?0xf9eccd:0xeee2ca;
  const pt=(u,y,v)=>[x+dx*u+nx*v,y,z+dz*u+nz*v];
  function bar(u,y,v,l,a,b,c){dst.box(x+dx*u+nx*v,y,z+dz*u+nz*v,l,a,b,c,theta)}
  function face(points,c,ao){dst.face(points.map(q=>pt(...q)),c,null,ao)}
  const Y=pixel=>h-(pixel-4)*(h+.08)/506;
  const low=Y(356),shop=ix%4;
  // A double cornice, recessed fascia and a water table above the footpath.
  bar(0,h-.68,.105,w,.14,.26,limestone);
  bar(0,h-.4,.17,w,.14,.4,limestone);
  bar(0,low-.04,.126,w,.17,.29,limestone);
  bar(0,.15,.043,w,.15,.13,shop?wood:0x897060);
  if(pediment&&pediment>3.7&&w<24){
   const rise=pediment,brick=paint[ix],ornate=ix%4===0||ix===2||ix===6||ix===13;
   // A narrow return hides the edge of stepped gables when viewed obliquely.
   const lip=.145;
   if(ornate){
    const steps=w<12?4:5;
    for(let i=0;i<steps;i++){
     const span=w*(steps-i)/steps-.12,y=h+i*rise/steps;
     bar(0,y,-.012,span,rise/steps+.06,.32,brick);
     bar(0,y+rise/steps-.09,.02,span+.16,.15,.48,limestone)
    }
    bar(0,h+rise,0,.4,.52,.33,brick);
    bar(0,h+rise+.5,0,.63,.1,.49,limestone)
   }else{
    face([[-w/2,h,.08],[0,h+rise,.08],[w/2,h,.08]],brick,[.76,.94,.76]);
    for(const k of [-1,1])face([[0,h+rise,.11],[k*w/2,h,.11],[k*w/2,h+.19,.11],[0,h+rise+.22,.11]],limestone)
   }
   for(const u of (w>10?[-w*.113,w*.113]:[0])){
    const base=h+.61,dh=Math.min(rise*.32,1.56),ww=Math.min(w*.107,1.03);
    bar(u,base,lip+.077,ww+.2,dh+.2,.13,limestone);
    bar(u,base+.1,lip+.16,ww,dh,.05,glass);
    bar(u,base+.1,lip+.2,.06,dh,.055,limestone);
    bar(u,base+dh*.68,lip+.2,ww,.064,.055,limestone);
    bar(u,base-.035,lip+.161,ww+.52,.16,.29,limestone)
   }
   if(rise>4.5){
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4,b=a+Math.PI/4;
     for(const [r,v,c] of [[.46,.31,limestone],[.31,.32,glass]]){
      const o=t=>[r*Math.cos(t),h+rise*.66+r*Math.sin(t),v];
      face([[0,h+rise*.66,v],o(a),o(b)],c)
     }
    }
   }
  }
  if(!main)return;
  for(let k of [-1,1]){
   bar(k*(w/2-.23),low,.064,.26,h-low-.64,.17,limestone);
   bar(k*(w/2-.22),.2,.074,.25,low-.21,.19,shop?wood:limestone)
  }
  const columns=bays[houses[ix][0]],dw=w*windowWidth[columns.length]/504;
  for(let j=0;j<columns.length;j++){
   const u=w*(.5-(columns[j]-4)/504);
   for(let floor=0;floor<3;floor++){
    const y=Y(100+118*floor);
    bar(u,y-.073,.108,dw+.35,.105,.26,limestone);
    if(floor===2&&!timber){
     const top=Y(252);
     bar(u,top,.09,dw+.48,.114,.24,limestone);
     if((ix===3||ix===10||ix===15)&&dw>1.17){
      const d=(dw+.4)/2;
      face([[u-d,top+.11,.15],[u,top+.47,.15],[u+d,top+.11,.15]],limestone,[.8,1,.8])
     }
    }
   }
  }
  // Two carved consoles, an iron apron and projecting rails.
  if(!timber&&seed%4===1&&w>8.5&&d2>28){
   const width=w*(columns.length===4?.37:.25),y=Y(341),cap=Math.min(1.02,(h-low)*.083);
   bar(0,y,.38,width+.34,.15,.88,limestone);
   for(let k of [-1,1]){
    const u=k*width*.36;
    face([[u,y,.11],[u,y,.75],[u,y-.58,.11]],limestone,[1,.68,.5]);
    bar(k*width/2,y+cap,.4,.053,.069,.81,iron);
    bar(k*width/2,y+.14,.77,.067,cap-.12,.071,iron);
    bar(k*width/2,y+.13,.34,.044,cap-.13,.041,iron)
   }
   const count=Math.ceil(width/.24);
   for(let i=1;i<count;i++)bar((i/count-.5)*width,y+.15,.77,.035,cap-.15,.035,iron);
   for(const v of [.21,cap-.13,cap])bar(0,y+v,.77,width+.07,.045,.067,iron)
  }
  if(shop){
   for(let k of [-1,1]){
    bar(k*w*.113,.16,.078,.152,low*.68,.176,wood);
    bar(k*w*.113,low*.70,.1,.226,.103,.25,brass)
   }
   bar(0,Y(401),.069,w,.096,.2,wood);
   if((ix===2||ix===3||ix===10||ix===7||ix===15)&&Y(401)>3.36&&d2>30){
    const base=Y(401);
    for(const k of [-1,1]){
     const u=k*w*.29,span=w*.354,stripes=2*Math.ceil(span*1.05)+1;
     for(let j=0;j<stripes;j++){
      const left=u+span*(j/stripes-.5),right=left+span/stripes;
      const col=j%2?0xeedcba:wood;
      face([[left,base,.09],[left,base-.5,1.19],[right,base-.5,1.19],[right,base,.09]],col);
      face([[left,base-.5,1.19],[right,base-.5,1.19],[right,base-.65,1.19],[(right+left)/2,base-.71,1.19],[left,base-.65,1.19]],col,[1,1,.75,.72,.75])
     }
     bar(u,base-.56,1.16,span,.037,.039,iron)
    }
   }else if(seed%3===0&&d2>22&&low>3.56){
    // Wrought-iron blade sign, read from along the street.
    const u=w*.34,y=low-.11;
    bar(u,y,.72,.066,.074,1.5,iron);
    for(const v of [.56,1.24])bar(u,y-.35,v,.041,.37,.046,iron);
    for(const k of [-1,1]){
     const center=[u+.048*k,y-.73,.87];
     for(const [radius,depth,c] of [[.54,0,brass],[.489,.015,wood],[.224,.022,0xf3db99],[.15,.027,wood]]){
      const edges=[];
      for(let j=0;j<12;j++){
       const t=Math.PI*2*j/12;
       edges.push([center[0]+k*depth,center[1]+Math.sin(t)*radius,center[2]+Math.cos(t)*radius])
      }
      face(edges,c)
     }
    }
   }
  }
 }
 function finishBatches(){
  for(const {x,z,b} of streets.values()){
   const obj=b.done(scene,finish,false);
   if(obj)tiles.push({x,z,obj})
  }
  streets.clear();recent.clear();samples.length=0;
  return (x,z,limit)=>{
   const reach=Math.min(237,limit*.52+44);
   for(const t of tiles)t.obj.visible=(x-t.x)**2+(z-t.z)**2<reach*reach
  }
 }
 return {dress,choose,finishBatches}
}
